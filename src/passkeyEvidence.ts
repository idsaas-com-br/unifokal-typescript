// Verificacao OFFLINE da EVIDENCIA DE APROVACAO POR PASSKEY (formato `unifokal/passkey-assertion@1`), a
// que chega no webhook em `check_details[].data.evidence` do modulo `passkey`. PURO: so node:crypto,
// nenhuma chamada de rede, nenhum relogio. Espelha a serializacao do ato e o desafio do backend
// (actDigest.ts) e a verificacao de asserção da W3C WebAuthn Level 3 ("Verifying an Authentication
// Assertion"). O SDK Python (unifokal/passkey_evidence.py) faz a MESMA conta, na MESMA ordem, e os dois
// leem a mesma tabela de casos (sdk/fixtures/passkey-evidence-cases.json).
//
// O que a evidencia PROVA quando confere: a credencial vinculada aquela conta assinou um desafio derivado
// do ato exibido na pagina hospedada da UNIFOKAL, com verificacao do usuario no autenticador. O que ela
// NAO prova: que foi aquela pessoa (passkey sincronizada pode ser compartilhada), que a camera era do
// mesmo aparelho, nem que o navegador garantiu a exibicao do ato.
//
// ORDEM das checagens (a primeira que falha vira o `reason`; a ordem e contrato, igual nos dois SDKs):
//   1. forma do objeto (`malformed`) e `format` (`format_unknown`);
//   2. `simulated: true` recusado sem `allowSimulated` (`simulated_refused`);
//   3. forma de cada campo (`malformed`) e algoritmo da chave (`key_unsupported`);
//   4. digest do ato recalculado (`act_digest_mismatch`);
//   5. clientDataJSON: `type_mismatch`, `challenge_mismatch`, `origin_mismatch`, `cross_origin`;
//   6. authenticatorData: `rp_id_mismatch`, `user_not_present`, `user_not_verified`;
//   7. assinatura (`signature_invalid`).
// Por isso um bit UV zerado no authenticatorData devolve `user_not_verified` (passo 6), mesmo que a
// assinatura tambem deixe de conferir (passo 7).
import { createHash, createPublicKey, verify as cryptoVerify, type KeyObject } from 'node:crypto';
import { ownValue } from './ownProperty';

export const PASSKEY_EVIDENCE_FORMAT = 'unifokal/passkey-assertion@1';
export const ACT_SERIALIZATION_VERSION = 'act-v1';
export const ACT_CHALLENGE_LABEL = 'unifokal/passkey-act/v1';
const NONCE_BYTES = 32;
const SHA256_HEX_RE = /^[0-9a-f]{64}$/;
const B64URL_RE = /^[A-Za-z0-9_-]*$/;
const FLAG_UP = 0x01;
const FLAG_UV = 0x04;
const FLAG_BE = 0x08;
const FLAG_BS = 0x10;
const AUTH_DATA_MIN = 37;

/** O ato que o titular aprovou, como a evidencia o carrega (serializacao `act-v1`). */
export interface PasskeyAct {
  kind: string;
  summary?: string | null;
  amount_cents?: number | null;
  currency?: string | null;
  counterparty?: string | null;
  external_id: string;
}

export type PasskeyEvidenceReason =
  | 'malformed'
  | 'format_unknown'
  | 'simulated_refused'
  | 'key_unsupported'
  | 'act_digest_mismatch'
  | 'type_mismatch'
  | 'challenge_mismatch'
  | 'origin_mismatch'
  | 'cross_origin'
  | 'rp_id_mismatch'
  | 'user_not_present'
  | 'user_not_verified'
  | 'signature_invalid';

export interface PasskeyEvidenceResult {
  valid: boolean;
  /** Codigo estavel da PRIMEIRA checagem que falhou (ordem no cabecalho); `null` quando `valid`. */
  reason: PasskeyEvidenceReason | null;
  passkey_id: string | null;
  /** O digest RECALCULADO do ato (sha256 hex), `null` quando o ato nao tem forma. */
  act_digest: string | null;
  act: Record<string, unknown> | null;
  /** Flag BE do authenticatorData: a credencial pode ser sincronizada (passkey de varios aparelhos). */
  backup_eligible: boolean | null;
  /** Flag BS do authenticatorData: a credencial esta sincronizada agora. */
  backup_state: boolean | null;
  sign_count: number | null;
  simulated: boolean | null;
}

export interface VerifyPasskeyEvidenceOptions {
  /** Origem(ns) aceitas (por exemplo `https://verify.unifokal.com`). Sem ela, so a coerencia interna. */
  readonly expectedOrigin?: string | readonly string[];
  /** RP ID esperado. Sem ele, confere so que o authenticatorData e do `rp_id` declarado. */
  readonly expectedRpId?: string;
  /** Aceita evidencia de sandbox (`simulated: true`). Default: recusa. */
  readonly allowSimulated?: boolean;
}

function isObject(v: unknown): v is Record<string, unknown> {
  return !!v && typeof v === 'object' && !Array.isArray(v);
}

function b64url(text: unknown): Buffer | null {
  if (typeof text !== 'string' || !B64URL_RE.test(text) || text.length % 4 === 1) return null;
  return Buffer.from(text, 'base64url');
}

function nfcOrNull(v: string | null | undefined): string | null {
  return typeof v === 'string' ? v.normalize('NFC') : null;
}

/** A serializacao canonica `act-v1`: chaves em ordem fixa, textos em NFC, ausente como `null`, sem espaco. */
export function canonicalAct(act: PasskeyAct): string {
  if (!actIsWellFormed(act)) throw new TypeError('ato fora da forma act-v1');
  return JSON.stringify({
    v: ACT_SERIALIZATION_VERSION,
    kind: act.kind.normalize('NFC'),
    summary: nfcOrNull(act.summary),
    amount_cents: act.amount_cents ?? null,
    currency: act.currency ?? null,
    counterparty: nfcOrNull(act.counterparty),
    external_id: act.external_id.normalize('NFC'),
  });
}

/** O digest do ato: SHA-256 da serializacao `act-v1`, em hex minusculo. */
export function actDigest(act: PasskeyAct): string {
  return createHash('sha256').update(canonicalAct(act), 'utf8').digest('hex');
}

/**
 * O desafio da asserção, em base64url sem padding:
 * SHA-256( "unifokal/passkey-act/v1" || nonce (32 bytes) || digest (32 bytes) ).
 */
export function actAssertionChallenge(nonceB64url: string, digestHex: string): string {
  const nonce = b64url(nonceB64url);
  if (!nonce || nonce.length !== NONCE_BYTES) throw new TypeError('nonce fora da forma (32 bytes em base64url)');
  if (typeof digestHex !== 'string' || !SHA256_HEX_RE.test(digestHex)) throw new TypeError('digest fora da forma (sha256 hex)');
  return createHash('sha256')
    .update(Buffer.from(ACT_CHALLENGE_LABEL, 'utf8'))
    .update(nonce)
    .update(Buffer.from(digestHex, 'hex'))
    .digest('base64url');
}

function optionalText(v: unknown): boolean {
  return v === undefined || v === null || typeof v === 'string';
}

function actIsWellFormed(act: unknown): act is PasskeyAct {
  if (!isObject(act)) return false;
  if (act.v !== undefined && act.v !== ACT_SERIALIZATION_VERSION) return false;
  if (typeof act.kind !== 'string' || typeof act.external_id !== 'string') return false;
  if (!optionalText(act.summary) || !optionalText(act.currency) || !optionalText(act.counterparty)) return false;
  const amount = act.amount_cents;
  return amount === undefined || amount === null || Number.isSafeInteger(amount);
}

/** Chave publica JWK da politica da casa (ES256, EdDSA, RS256) para KeyObject + algoritmo de hash. */
function importKey(jwk: Record<string, unknown>): { key: KeyObject; hash: string | null } | null {
  const text = (k: string): string | null => {
    const v = ownValue(jwk, k);
    return typeof v === 'string' ? v : null;
  };
  const alg = text('alg');
  try {
    if (jwk.kty === 'EC' && jwk.crv === 'P-256' && (alg === null || alg === 'ES256')) {
      const x = text('x');
      const y = text('y');
      if (!x || !y) return null;
      return { key: createPublicKey({ key: { kty: 'EC', crv: 'P-256', x, y }, format: 'jwk' }), hash: 'sha256' };
    }
    if (jwk.kty === 'OKP' && jwk.crv === 'Ed25519' && (alg === null || alg === 'EdDSA')) {
      const x = text('x');
      if (!x) return null;
      return { key: createPublicKey({ key: { kty: 'OKP', crv: 'Ed25519', x }, format: 'jwk' }), hash: null };
    }
    if (jwk.kty === 'RSA' && (alg === null || alg === 'RS256')) {
      const n = text('n');
      const e = text('e');
      if (!n || !e) return null;
      return { key: createPublicKey({ key: { kty: 'RSA', n, e }, format: 'jwk' }), hash: 'sha256' };
    }
  } catch {
    return null;
  }
  return null;
}

/**
 * Confere a evidencia da passkey, OFFLINE. Nunca lanca: evidencia torta ou adulterada vira
 * `valid: false` com o codigo da primeira checagem que falhou.
 */
export function verifyPasskeyEvidence(evidence: unknown, opts: VerifyPasskeyEvidenceOptions = {}): PasskeyEvidenceResult {
  const out: PasskeyEvidenceResult = {
    valid: false,
    reason: null,
    passkey_id: null,
    act_digest: null,
    act: null,
    backup_eligible: null,
    backup_state: null,
    sign_count: null,
    simulated: null,
  };
  const fail = (reason: PasskeyEvidenceReason): PasskeyEvidenceResult => {
    out.reason = reason;
    return out;
  };
  if (!isObject(evidence)) return fail('malformed');
  const ev = evidence;
  out.passkey_id = typeof ev.passkey_id === 'string' ? ev.passkey_id : null;
  out.act = isObject(ev.act) ? ev.act : null;
  out.simulated = typeof ev.simulated === 'boolean' ? ev.simulated : null;
  const authData = b64url(ev.authenticator_data);
  if (authData && authData.length >= AUTH_DATA_MIN) {
    out.backup_eligible = (authData[32] & FLAG_BE) !== 0;
    out.backup_state = (authData[32] & FLAG_BS) !== 0;
    out.sign_count = authData.readUInt32BE(33);
  }
  if (actIsWellFormed(ev.act)) out.act_digest = actDigest(ev.act);

  // 1. formato
  if (ev.format !== PASSKEY_EVIDENCE_FORMAT) return fail('format_unknown');
  // 2. sandbox
  if (ev.simulated === true && opts.allowSimulated !== true) return fail('simulated_refused');
  // 3. forma de cada campo
  if (typeof ev.simulated !== 'boolean') return fail('malformed');
  if (typeof ev.rp_id !== 'string' || ev.rp_id === '' || typeof ev.origin !== 'string' || !out.passkey_id) {
    return fail('malformed');
  }
  if (out.act_digest === null || typeof ev.act_digest !== 'string' || !SHA256_HEX_RE.test(ev.act_digest)) {
    return fail('malformed');
  }
  const nonce = b64url(ev.nonce);
  if (!nonce || nonce.length !== NONCE_BYTES) return fail('malformed');
  if (!authData || authData.length < AUTH_DATA_MIN) return fail('malformed');
  const clientDataBytes = b64url(ev.client_data_json);
  const signature = b64url(ev.signature);
  if (!clientDataBytes || !signature || signature.length === 0) return fail('malformed');
  let clientData: unknown;
  try {
    clientData = JSON.parse(clientDataBytes.toString('utf8'));
  } catch {
    return fail('malformed');
  }
  if (!isObject(clientData)) return fail('malformed');
  if (!isObject(ev.public_key_jwk)) return fail('malformed');
  const imported = importKey(ev.public_key_jwk);
  if (!imported) return fail('key_unsupported');

  // 4. o ato
  if (out.act_digest !== ev.act_digest) return fail('act_digest_mismatch');

  // 5. clientDataJSON
  if (clientData.type !== 'webauthn.get') return fail('type_mismatch');
  if (clientData.challenge !== actAssertionChallenge(ev.nonce as string, out.act_digest)) return fail('challenge_mismatch');
  if (clientData.origin !== ev.origin) return fail('origin_mismatch');
  if (opts.expectedOrigin !== undefined) {
    const acceptedOnes = typeof opts.expectedOrigin === 'string' ? [opts.expectedOrigin] : opts.expectedOrigin;
    if (!acceptedOnes.includes(ev.origin)) return fail('origin_mismatch');
  }
  if (clientData.crossOrigin === true) return fail('cross_origin');

  // 6. authenticatorData
  if (opts.expectedRpId !== undefined && opts.expectedRpId !== ev.rp_id) return fail('rp_id_mismatch');
  const rpIdHash = createHash('sha256').update(ev.rp_id, 'utf8').digest();
  if (!authData.subarray(0, 32).equals(rpIdHash)) return fail('rp_id_mismatch');
  if ((authData[32] & FLAG_UP) === 0) return fail('user_not_present');
  if ((authData[32] & FLAG_UV) === 0) return fail('user_not_verified');

  // 7. assinatura sobre authenticatorData || SHA-256(clientDataJSON)
  const signed = Buffer.concat([authData, createHash('sha256').update(clientDataBytes).digest()]);
  let ok: boolean;
  try {
    ok = cryptoVerify(imported.hash, signed, imported.key, signature);
  } catch {
    ok = false;
  }
  if (!ok) return fail('signature_invalid');

  out.valid = true;
  return out;
}
