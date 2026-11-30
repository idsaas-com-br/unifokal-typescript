// Verificacao OFFLINE do ATESTADO DE PESSOA VERIFICADA (modulo `human_attestation`): um
// SD-JWT VC (RFC 9901 mais o rascunho SD-JWT VC, `typ` `dc+sd-jwt`) assinado em ES256 pela UNIFOKAL. PURO:
// so node:crypto, nenhuma chamada de rede. Espelha, regra a regra e NA MESMA ORDEM, o verificador de
// referencia do servidor da UNIFOKAL. O SDK Python
// (unifokal/attestation.py) faz a mesma conta, e os dois leem os mesmos vetores
// (sdk/fixtures/human-attestation-vectors.json e sdk/fixtures/rfc9901-vectors.json).
//
// ORDEM das checagens (a primeira que falha vira o `reason`; a ordem e contrato):
//   forma (`malformed`), KB-JWT ausente (`key_binding_not_supported`), cabecalho (`alg_not_allowed`,
//   `typ_invalid`, `kid_not_production`), chave pinada (`kid_unknown`), assinatura (`signature_invalid`),
//   corpo (`iss_invalid`, `vct_invalid`, `sd_alg_invalid`, `claims_invalid`), vigencia da chave
//   (`key_not_in_force`), validade (`not_yet_valid`, `expired`), divulgacoes (`disclosure_invalid`) e a
//   lista fechada de claims (`claims_invalid`).
//
// O que o atestado NAO promete: que a emissora nao consegue ligar. A UNIFOKAL, como emissora, consegue
// (RFC 9901, secao 10.1). O que ele promete e que dois servicos que recebem atestados nao ligam as contas
// entre si PELO atestado (o `sub` e um identificador por par).
import { createHash, createPublicKey, verify as cryptoVerify, type KeyObject } from 'node:crypto';

export interface AttestationPublicKey {
  /** `prd-` + 12 hex do SHA-256 do SPKI DER. */
  readonly key_id: string;
  /** A chave publica P-256 como SPKI DER em base64 (124 caracteres). */
  readonly public_key: string;
  /** SO producao: o sandbox nao emite. */
  readonly environment: 'production';
  /** Vigencia, sempre no COMECO de um dia UTC (ISO-8601). */
  readonly not_before: string;
}

// A LISTA PINADA: a ancora de confianca, VAZIA hoje (a chave de producao ainda nao existe). Mudar aqui exige
// mudar no servidor, no SDK Python e na doc: um portao de paridade confere as
// copias. Nunca entra aqui chave de sandbox, de desenvolvimento ou de teste (so `prd-`).
export const ATTESTATION_PUBLIC_KEYS: readonly AttestationPublicKey[] = Object.freeze([]);

/** O emissor: unico e estavel. */
export const ATTESTATION_ISSUER = 'https://unifokal.com';
/** O tipo da credencial. */
export const ATTESTATION_VCT = 'https://unifokal.com/vct/verified-person/v1';
/** O `typ` do cabecalho. */
export const ATTESTATION_TYP = 'dc+sd-jwt';
/** O unico algoritmo de assinatura aceito. */
export const ATTESTATION_ALG = 'ES256';
/** O unico algoritmo de hash das divulgacoes (`_sd_alg`). */
export const ATTESTATION_SD_ALG = 'sha-256';
/**
 * Validade MAXIMA de um token (`exp - iat`), em segundos: o atestado e de vida curta (24 h) e um novo e pedido
 * pelo replay do webhook ou pelo painel enquanto durar a janela de 180 dias desde a verificacao.
 */
export const ATTESTATION_MAX_VALIDITY_SECONDS = 86_400;
/** Quantidade FIXA de digests no `_sd` (reais mais falsos). */
export const ATTESTATION_DIGEST_COUNT = 4;
/** Folga de relogio aceita no `iat`, em segundos. */
export const ATTESTATION_IAT_SKEW_SECONDS = 300;
/** A lista FECHADA de claims divulgaveis, na ordem canonica. */
export const ATTESTATION_CLAIM_NAMES = ['sub', 'liveness', 'unique_in_service', 'legal_age'] as const;
export type AttestationClaimName = (typeof ATTESTATION_CLAIM_NAMES)[number];

export type AttestationVerifyReason =
  | 'malformed'
  | 'key_binding_not_supported'
  | 'alg_not_allowed'
  | 'typ_invalid'
  | 'kid_not_production'
  | 'kid_unknown'
  | 'key_not_in_force'
  | 'signature_invalid'
  | 'iss_invalid'
  | 'vct_invalid'
  | 'sd_alg_invalid'
  | 'claims_invalid'
  | 'not_yet_valid'
  | 'expired'
  | 'validity_too_long'
  | 'disclosure_invalid';

export interface VerifiedHumanAttestation {
  kid: string;
  iat: number;
  exp: number;
  /** As claims visiveis e as DIVULGADAS (so as que vieram na apresentacao). */
  claims: Record<string, unknown>;
  disclosed: AttestationClaimName[];
}

export type HumanAttestationVerifyResult =
  | { ok: true; attestation: VerifiedHumanAttestation }
  | { ok: false; reason: AttestationVerifyReason };

export interface AttestationTestKey {
  readonly key_id: string;
  readonly public_key: string;
  readonly not_before: string;
}

export interface VerifyHumanAttestationOptions {
  /** O instante da conferencia (padrao: agora). */
  readonly now?: Date;
  /** Lista pinada alternativa (rotacao anunciada). Padrao: `ATTESTATION_PUBLIC_KEYS`. So `prd-` vale dela. */
  readonly pinned?: readonly AttestationPublicKey[];
  /**
   * Chaves de TESTE ou de DESENVOLVIMENTO confiadas EXPLICITAMENTE (vetores fixados, e2e local). Sem esta
   * opcao, qualquer `kid` que nao seja `prd-` e recusado antes de procurar chave.
   */
  readonly trustedTestKeys?: readonly AttestationTestKey[];
}

const MAX_SD_JWT_LENGTH = 32_768;
const MAX_COMPACT_LENGTH = 16_384;
const MAX_DISCLOSURE_LENGTH = 4_096;
const MAX_DISCLOSURES = 64;
const MAX_JSON_DEPTH = 16;
const ES256_SIGNATURE_BYTES = 64;
const B64URL_RE = /^[A-Za-z0-9_-]*$/;
const B64_RE = /^[A-Za-z0-9+/]+={0,2}$/;
const PPI_RE = /^[A-Za-z0-9_-]{43}$/;
const HEADER_KEYS = new Set(['alg', 'typ', 'kid']);
const PAYLOAD_KEYS = new Set(['iss', 'iat', 'exp', 'vct', '_sd_alg', '_sd']);

// ─────────────────────────────────────────────────────────────────────────────────────────────────
// base64url e JSON estritos
// ─────────────────────────────────────────────────────────────────────────────────────────────────

function b64urlEncode(bytes: Uint8Array): string {
  return Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength).toString('base64url');
}

/** base64url ESTRITO: alfabeto url-safe, sem padding, forma canonica. `null` para o resto. */
export function b64urlDecodeStrict(text: string): Buffer | null {
  if (typeof text !== 'string' || !B64URL_RE.test(text) || text.length % 4 === 1) return null;
  const bytes = Buffer.from(text, 'base64url');
  return bytes.toString('base64url') === text ? bytes : null;
}

const WS = new Set([' ', '\t', '\n', '\r']);
const NUMBER_RE = /-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/y;
const LITERAL_RE = /true|false|null/y;

/** `true` quando o texto e UM valor JSON bem formado, sem membro repetido e sem passar da profundidade. */
export function jsonHasNoDuplicateMembers(text: string): boolean {
  let i = 0;
  const n = text.length;
  const ws = (): void => {
    while (i < n && WS.has(text[i])) i++;
  };
  const str = (): string | null => {
    const start = i;
    i++;
    while (i < n) {
      const c = text.charCodeAt(i);
      if (c === 0x5c) {
        i += 2;
        continue;
      }
      if (c === 0x22) {
        i++;
        try {
          return JSON.parse(text.slice(start, i)) as string;
        } catch {
          return null;
        }
      }
      if (c < 0x20) return null;
      i++;
    }
    return null;
  };
  const value = (depth: number): boolean => {
    if (depth > MAX_JSON_DEPTH) return false;
    ws();
    const c = text[i];
    if (c === '{') {
      i++;
      const seen = new Set<string>();
      ws();
      if (text[i] === '}') {
        i++;
        return true;
      }
      for (;;) {
        ws();
        if (text[i] !== '"') return false;
        const key = str();
        if (key === null || seen.has(key)) return false;
        seen.add(key);
        ws();
        if (text[i] !== ':') return false;
        i++;
        if (!value(depth + 1)) return false;
        ws();
        if (text[i] === ',') {
          i++;
          continue;
        }
        if (text[i] === '}') {
          i++;
          return true;
        }
        return false;
      }
    }
    if (c === '[') {
      i++;
      ws();
      if (text[i] === ']') {
        i++;
        return true;
      }
      for (;;) {
        if (!value(depth + 1)) return false;
        ws();
        if (text[i] === ',') {
          i++;
          continue;
        }
        if (text[i] === ']') {
          i++;
          return true;
        }
        return false;
      }
    }
    if (c === '"') return str() !== null;
    for (const re of [NUMBER_RE, LITERAL_RE]) {
      re.lastIndex = i;
      const m = re.exec(text);
      if (m) {
        i += m[0].length;
        return true;
      }
    }
    return false;
  };
  if (!value(0)) return false;
  ws();
  return i === n;
}

/** UTF-8 valido e JSON estrito; `undefined` para qualquer desvio. */
function parseJsonStrict(bytes: Buffer): { value: unknown } | undefined {
  const text = bytes.toString('utf8');
  if (!Buffer.from(text, 'utf8').equals(bytes)) return undefined;
  if (!jsonHasNoDuplicateMembers(text)) return undefined;
  return { value: JSON.parse(text) as unknown };
}

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return !!v && typeof v === 'object' && !Array.isArray(v);
}

interface DecodedCompact {
  header: Record<string, unknown>;
  payload: Record<string, unknown>;
  signingInput: Buffer;
  signature: Buffer;
}

/** Quebra a serializacao compacta do JWS (RFC 7515, secao 7.1). `null` em qualquer desvio de forma. */
export function decodeCompact(token: unknown): DecodedCompact | null {
  if (typeof token !== 'string' || token.length === 0 || token.length > MAX_COMPACT_LENGTH) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [h, p, s] = parts;
  const hb = b64urlDecodeStrict(h);
  const pb = b64urlDecodeStrict(p);
  const sb = b64urlDecodeStrict(s);
  if (!hb || !pb || !sb || hb.length === 0 || pb.length === 0) return null;
  const header = parseJsonStrict(hb)?.value;
  const payload = parseJsonStrict(pb)?.value;
  if (!isPlainObject(header) || !isPlainObject(payload)) return null;
  return { header, payload, signingInput: Buffer.from(`${h}.${p}`, 'ascii'), signature: sb };
}

// ─────────────────────────────────────────────────────────────────────────────────────────────────
// ES256 (ECDSA P-256 com SHA-256, RFC 7518 secao 3.4), assinatura JOSE R || S de 64 bytes
// ─────────────────────────────────────────────────────────────────────────────────────────────────

function isP256(key: KeyObject): boolean {
  return key.asymmetricKeyType === 'ec' && key.asymmetricKeyDetails?.namedCurve === 'prime256v1';
}

/** Chave publica P-256 a partir do base64 do SPKI DER. `null` para qualquer outra coisa. */
export function es256PublicKeyFromSpkiB64(spkiB64: string): KeyObject | null {
  if (typeof spkiB64 !== 'string' || !B64_RE.test(spkiB64)) return null;
  try {
    const key = createPublicKey({ key: Buffer.from(spkiB64, 'base64'), format: 'der', type: 'spki' });
    return isP256(key) ? key : null;
  } catch {
    return null;
  }
}

/** Chave publica P-256 a partir de um JWK (`kty` EC, `crv` P-256, `x` e `y`). `null` para o resto. */
export function es256PublicKeyFromJwk(jwk: unknown): KeyObject | null {
  if (!isPlainObject(jwk)) return null;
  if (jwk.kty !== 'EC' || jwk.crv !== 'P-256' || typeof jwk.x !== 'string' || typeof jwk.y !== 'string') return null;
  const x = b64urlDecodeStrict(jwk.x);
  const y = b64urlDecodeStrict(jwk.y);
  if (!x || !y || x.length !== 32 || y.length !== 32) return null;
  try {
    return createPublicKey({ key: { kty: 'EC', crv: 'P-256', x: jwk.x, y: jwk.y }, format: 'jwk' });
  } catch {
    return null;
  }
}

/** Confere uma assinatura ES256 de 64 bytes. Qualquer desvio devolve `false`, nunca lanca. */
export function es256Verify(publicKey: KeyObject, data: Buffer, signature: Buffer): boolean {
  if (signature.length !== ES256_SIGNATURE_BYTES) return false;
  try {
    return cryptoVerify('sha256', data, { key: publicKey, dsaEncoding: 'ieee-p1363' }, signature);
  } catch {
    return false;
  }
}

/** O `key_id` de uma chave publica: prefixo, hifen e 12 hex do SHA-256 do SPKI DER. */
export function attestationKeyId(spkiB64: string, prefix = 'prd'): string {
  return `${prefix}-${createHash('sha256').update(Buffer.from(spkiB64, 'base64')).digest('hex').slice(0, 12)}`;
}

// ─────────────────────────────────────────────────────────────────────────────────────────────────
// SD-JWT (RFC 9901): divulgacoes, digests, processamento (secao 7.1) e apresentacao
// ─────────────────────────────────────────────────────────────────────────────────────────────────

/** base64url(SHA-256(ascii(divulgacao codificada))), RFC 9901 secao 4.2.3. */
export function disclosureDigest(encoded: string): string {
  return b64urlEncode(createHash('sha256').update(Buffer.from(encoded, 'ascii')).digest());
}

export interface DecodedDisclosure {
  encoded: string;
  digest: string;
  salt: string;
  /** `null` na divulgacao de item de array. */
  name: string | null;
  value: unknown;
}

/** Decodifica UMA divulgacao, estrito: `[sal, nome, valor]` ou `[sal, valor]`. `null` para qualquer desvio. */
export function decodeDisclosure(encoded: unknown): DecodedDisclosure | null {
  if (typeof encoded !== 'string' || encoded.length === 0 || encoded.length > MAX_DISCLOSURE_LENGTH) return null;
  const bytes = b64urlDecodeStrict(encoded);
  if (!bytes) return null;
  const arr = parseJsonStrict(bytes)?.value;
  if (!Array.isArray(arr) || typeof arr[0] !== 'string') return null;
  if (arr.length === 3) {
    if (typeof arr[1] !== 'string') return null;
    return { encoded, digest: disclosureDigest(encoded), salt: arr[0], name: arr[1], value: arr[2] };
  }
  if (arr.length === 2) {
    return { encoded, digest: disclosureDigest(encoded), salt: arr[0], name: null, value: arr[1] };
  }
  return null;
}

export interface SplitSdJwt {
  issuerJwt: string;
  disclosures: string[];
  /** O KB-JWT, quando a apresentacao termina nele; `null` quando termina em `~`. */
  keyBindingJwt: string | null;
}

/** Quebra `<JWT>~<d1>~...~<dn>~[KB]`. So a forma, sem decodificar. */
export function splitSdJwt(text: unknown): SplitSdJwt | null {
  if (typeof text !== 'string' || text.length === 0 || text.length > MAX_SD_JWT_LENGTH) return null;
  const parts = text.split('~');
  if (parts.length < 2) return null;
  const issuerJwt = parts[0];
  const last = parts[parts.length - 1];
  const disclosures = parts.slice(1, -1);
  if (issuerJwt === '' || disclosures.length > MAX_DISCLOSURES) return null;
  if (disclosures.some((d) => d === '')) return null;
  return { issuerJwt, disclosures, keyBindingJwt: last === '' ? null : last };
}

export type SdJwtProcessResult = { ok: true; claims: Record<string, unknown> } | { ok: false; reason: 'disclosure_invalid' };

/**
 * Processa o corpo do JWT da emissora com as divulgacoes (RFC 9901, secao 7.1, passos 3 a 5): troca cada
 * digest pela divulgacao, recursivamente, tira `_sd` e `_sd_alg`, e REPROVA digest repetido, divulgacao de
 * forma errada para o lugar, nome proibido ou ja presente, e divulgacao nao referenciada.
 */
export function processSdJwtPayload(payload: Record<string, unknown>, disclosures: readonly string[]): SdJwtProcessResult {
  const byDigest = new Map<string, DecodedDisclosure>();
  for (const enc of disclosures) {
    const d = decodeDisclosure(enc);
    if (!d || byDigest.has(d.digest)) return { ok: false, reason: 'disclosure_invalid' };
    byDigest.set(d.digest, d);
  }
  const seenDigests = new Set<string>();
  const used = new Set<string>();
  let invalid = false;

  const walk = (node: unknown, depth: number): unknown => {
    if (invalid) return null;
    if (depth > MAX_JSON_DEPTH) {
      invalid = true;
      return null;
    }
    if (Array.isArray(node)) {
      const out: unknown[] = [];
      for (const el of node) {
        if (isPlainObject(el) && '...' in el) {
          if (Object.keys(el).length !== 1 || typeof el['...'] !== 'string') {
            invalid = true;
            return null;
          }
          const dg = el['...'];
          if (seenDigests.has(dg)) {
            invalid = true;
            return null;
          }
          seenDigests.add(dg);
          const d = byDigest.get(dg);
          if (!d) continue; // digest falso ou divulgacao nao apresentada: o item some
          if (d.name !== null) {
            invalid = true;
            return null;
          }
          used.add(dg);
          out.push(walk(d.value, depth + 1));
        } else {
          out.push(walk(el, depth + 1));
        }
      }
      return out;
    }
    if (node && typeof node === 'object') {
      const src = node as Record<string, unknown>;
      // Objeto SEM prototipo: `__proto__`, `constructor` e afins sao nomes de membro como outros quaisquer
      // (nem herdados, nem setter especial), o mesmo da referencia e do SDK Python.
      const out = Object.create(null) as Record<string, unknown>;
      for (const [k, v] of Object.entries(src)) {
        if (k === '_sd') continue;
        out[k] = walk(v, depth + 1);
      }
      if ('_sd' in src) {
        const sd = src._sd;
        if (!Array.isArray(sd) || sd.some((x) => typeof x !== 'string')) {
          invalid = true;
          return null;
        }
        for (const dg of sd as string[]) {
          if (seenDigests.has(dg)) {
            invalid = true;
            return null;
          }
          seenDigests.add(dg);
          const d = byDigest.get(dg);
          if (!d) continue;
          if (d.name === null || d.name === '_sd' || d.name === '...' || Object.prototype.hasOwnProperty.call(out, d.name)) {
            invalid = true;
            return null;
          }
          used.add(dg);
          out[d.name] = walk(d.value, depth + 1);
        }
      }
      return out;
    }
    return node;
  };

  const processed = walk(payload, 0);
  if (invalid || !isPlainObject(processed)) return { ok: false, reason: 'disclosure_invalid' };
  if (used.size !== byDigest.size) return { ok: false, reason: 'disclosure_invalid' };
  delete processed._sd_alg;
  return { ok: true, claims: processed };
}

/** Os nomes das divulgacoes de propriedade que um SD-JWT carrega (sem conferir nada). */
function disclosedNames(sdJwt: string): string[] {
  const split = splitSdJwt(sdJwt) as SplitSdJwt;
  return split.disclosures
    .map((enc) => decodeDisclosure(enc))
    .filter((d): d is DecodedDisclosure => d !== null && d.name !== null)
    .map((d) => d.name as string);
}

const isClaimName = (n: string): n is AttestationClaimName => (ATTESTATION_CLAIM_NAMES as readonly string[]).includes(n);

// ─────────────────────────────────────────────────────────────────────────────────────────────────
// O verificador e a apresentacao seletiva
// ─────────────────────────────────────────────────────────────────────────────────────────────────

/**
 * Confere um atestado (emitido ou apresentado) OFFLINE, contra a lista pinada. Fail-closed: o primeiro
 * desvio devolve o motivo, nunca lanca.
 */
export function verifyHumanAttestation(sdJwt: unknown, opts: VerifyHumanAttestationOptions = {}): HumanAttestationVerifyResult {
  const now = opts.now ?? new Date();
  const split = splitSdJwt(sdJwt);
  if (!split) return { ok: false, reason: 'malformed' };
  if (split.keyBindingJwt !== null) return { ok: false, reason: 'key_binding_not_supported' };
  const dec = decodeCompact(split.issuerJwt);
  if (!dec) return { ok: false, reason: 'malformed' };
  const { header, payload } = dec;
  if (Object.keys(header).some((k) => !HEADER_KEYS.has(k))) return { ok: false, reason: 'malformed' };
  if (header.alg !== ATTESTATION_ALG) return { ok: false, reason: 'alg_not_allowed' };
  if (header.typ !== ATTESTATION_TYP) return { ok: false, reason: 'typ_invalid' };
  const kid = header.kid;
  if (typeof kid !== 'string') return { ok: false, reason: 'kid_unknown' };
  const testKeys = opts.trustedTestKeys ?? [];
  const isTest = testKeys.some((k) => k.key_id === kid);
  if (!kid.startsWith('prd-') && !isTest) return { ok: false, reason: 'kid_not_production' };
  const pinned = (opts.pinned ?? ATTESTATION_PUBLIC_KEYS).filter((k) => k.key_id.startsWith('prd-') && k.environment === 'production');
  const entry = isTest ? testKeys.find((k) => k.key_id === kid) : pinned.find((k) => k.key_id === kid);
  if (!entry) return { ok: false, reason: 'kid_unknown' };
  const key = es256PublicKeyFromSpkiB64(entry.public_key);
  if (!key || attestationKeyId(entry.public_key, kid.slice(0, 3)) !== kid) return { ok: false, reason: 'kid_unknown' };
  if (!es256Verify(key, dec.signingInput, dec.signature)) return { ok: false, reason: 'signature_invalid' };
  if (payload.iss !== ATTESTATION_ISSUER) return { ok: false, reason: 'iss_invalid' };
  if (payload.vct !== ATTESTATION_VCT) return { ok: false, reason: 'vct_invalid' };
  if (payload._sd_alg !== ATTESTATION_SD_ALG) return { ok: false, reason: 'sd_alg_invalid' };
  if (Object.keys(payload).some((k) => !PAYLOAD_KEYS.has(k))) return { ok: false, reason: 'claims_invalid' };
  const { iat, exp } = payload;
  if (!Number.isSafeInteger(iat) || !Number.isSafeInteger(exp) || (exp as number) <= (iat as number)) {
    return { ok: false, reason: 'claims_invalid' };
  }
  if ((exp as number) - (iat as number) > ATTESTATION_MAX_VALIDITY_SECONDS) return { ok: false, reason: 'validity_too_long' };
  const sd = payload._sd;
  if (!Array.isArray(sd) || sd.length !== ATTESTATION_DIGEST_COUNT) return { ok: false, reason: 'claims_invalid' };
  const validFrom = Date.parse(entry.not_before);
  // Vigencia ilegivel e chave sem ancora: recusa, nunca "sem vigencia".
  if (!Number.isFinite(validFrom)) return { ok: false, reason: 'kid_unknown' };
  if ((iat as number) * 1000 < validFrom) return { ok: false, reason: 'key_not_in_force' };
  const nowS = Math.floor(now.getTime() / 1000);
  if ((iat as number) > nowS + ATTESTATION_IAT_SKEW_SECONDS) return { ok: false, reason: 'not_yet_valid' };
  if (nowS >= (exp as number)) return { ok: false, reason: 'expired' };
  const processed = processSdJwtPayload(payload, split.disclosures);
  if (!processed.ok) return { ok: false, reason: 'disclosure_invalid' };
  const names = disclosedNames(sdJwt as string);
  if (names.some((n) => !isClaimName(n))) return { ok: false, reason: 'claims_invalid' };
  const c = processed.claims;
  if ('sub' in c && !(typeof c.sub === 'string' && PPI_RE.test(c.sub))) return { ok: false, reason: 'claims_invalid' };
  return {
    ok: true,
    attestation: {
      kid,
      iat: iat as number,
      exp: exp as number,
      claims: c,
      disclosed: ATTESTATION_CLAIM_NAMES.filter((n) => names.includes(n)),
    },
  };
}

/**
 * Apresentacao seletiva: mantem o JWT da emissora e SO as divulgacoes de primeiro nivel cujo nome esta em
 * `keep`, na ordem do token original. Sem KB-JWT: o texto termina em `~`. Nome fora da lista fechada, token
 * sem forma de SD-JWT ou divulgacao ilegivel LANCAM (o token de entrada tem de ser um atestado recebido).
 */
export function presentHumanAttestation(sdJwt: string, keep: readonly AttestationClaimName[]): string {
  for (const n of keep) {
    if (!isClaimName(n)) throw new TypeError(`claim desconhecida: ${String(n)}`);
  }
  const split = splitSdJwt(sdJwt);
  if (!split) throw new TypeError('SD-JWT malformado');
  const wanted = new Set<string>(keep);
  const kept: string[] = [];
  for (const enc of split.disclosures) {
    const d = decodeDisclosure(enc);
    if (!d) throw new TypeError('divulgacao malformada');
    if (d.name !== null && wanted.has(d.name)) kept.push(enc);
  }
  return `${split.issuerJwt}~${kept.map((d) => `${d}~`).join('')}`;
}
