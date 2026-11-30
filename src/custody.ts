// Verificacao OFFLINE da CUSTODIA DA AUTORIZACAO DE CONSULTA (pacote `unifokal/custody-authorization@2`).
// PURO: so node:crypto, nenhuma chamada de rede, nenhum relogio. Espelha a verificacao de referencia do
// backend (custodyPolicy.ts, `verifyCustodyPackage`) regra a regra; o gate de paridade do backend
// confere a lista de chaves pinadas abaixo contra a do servidor e a da doc.
//
// O que se confere, sem perguntar nada a UNIFOKAL:
//   · cada evento assinado (Ed25519, RFC 8032) por chave PINADA do mesmo ambiente, valida no instante
//     do evento; a chave que viaja no pacote NUNCA e usada como ancora;
//   · o SHA-256 de cada canonico, a cadeia `prev_sha256`, a sequencia 1..n e o primeiro `registered`;
//   · depois de uma revogacao, so o registro de consulta FEITA ate o dia dela (`revoked_on` assinado);
//   · o estado assinado aponta para a cabeca da cadeia e nunca promete MENOS guarda do que a cadeia
//     prova (a guarda so cresce);
//   · opcionalmente, que o compromisso ASSINADO do registro e do CPF informado, com o sal da ABERTURA
//     DO TITULAR (o pacote nao leva o sal: sem ele, o CPF cairia por forca bruta).
// · a variante PJ: o registro `@3` amarra a EMPRESA (CNPJ) e o
//     REPRESENTANTE (CPF), cada um num compromisso com sal proprio e aberturas separadas.
import { createHash, createHmac, createPublicKey, verify as cryptoVerify } from 'node:crypto';

export type CustodyEnvironment = 'sandbox' | 'production';

export interface CustodyPublicKey {
  /** `sbx-`/`prd-` + 12 hex do SHA-256 da chave publica crua. */
  readonly key_id: string;
  /** Chave publica Ed25519 crua (32 bytes), em base64. */
  readonly public_key: string;
  readonly environment: CustodyEnvironment;
  /** A chave so vale para eventos a partir deste instante (ISO-8601). */
  readonly not_before: string;
}

/** A LISTA PINADA: a ancora de confianca. Mudar aqui exige mudar no servidor e na doc (gate). */
export const CUSTODY_PUBLIC_KEYS: readonly CustodyPublicKey[] = Object.freeze([
  {
    key_id: 'sbx-86d06e439b84',
    public_key: 'vKO9oHr/kojzQ4Pyvk+LG8yN0Dm1fE0YfCm9T+5O3Rk=',
    environment: 'sandbox',
    not_before: '2026-09-23T00:00:00.000Z',
  },
]);

export const CUSTODY_PACKAGE_FORMAT = 'unifokal/custody-authorization@2';
/** A variante PJ: a empresa e o titular, o representante provado autoriza por ela. */
export const CUSTODY_COMPANY_PACKAGE_FORMAT = 'unifokal/custody-authorization@3';
const COMPANY_EVENT_TYPE = 'unifokal/custody-authorization-event@3';
const COMPANY_CANONICAL_VERSION = 3;
const EVENT_TYPE = 'unifokal/custody-authorization-event@2';
// the registration of a `credit_history` authorization carries its term inside the signed canonical
// (`@4`, only the first event of a CPF package); a consultation after the term is refused (Decreto 9.936, art. 8).
const HISTORY_EVENT_TYPE = 'unifokal/custody-authorization-event@4';
const HISTORY_CANONICAL_VERSION = 4;
const STATE_TYPE = 'unifokal/custody-authorization-state@2';
const CANONICAL_VERSION = 2;
// O evento `@1` gravado antes de 2026-10-18 (assinado e encadeado, nunca reescrito): aceito so na leitura, por
// evento, ao lado do `@2` (estudo rg1m, A5, regra R4). O pacote e o estado sao sempre `@2`.
const LEGACY_CUSTODY_EVENT_TYPE = 'unifokal/custodia-autorizacao-evento@1';
const LEGACY_CUSTODY_EVENT_VERSION = 1;
const GENESIS_PREV = '0'.repeat(64);
const SUBJECT_COMMITMENT_DOMAIN = 'unifokal/custodia/v1|cpf|';
const COMPANY_SUBJECT_COMMITMENT_DOMAIN = 'unifokal/custody/v3|cnpj|';
const REPRESENTATIVE_COMMITMENT_DOMAIN = 'unifokal/custody/v3|representative_cpf|';
const SHA256_HEX_RE = /^[0-9a-f]{64}$/;
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const SPKI_ED25519_PREFIX = Buffer.from('302a300506032b6570032100', 'hex');

export interface ConsultationAuthorizationProofResult {
  valid: boolean;
  /** Codigos estaveis do que falhou (vazio quando `valid`). */
  errors: string[];
  authorization_id: string | null;
  environment: CustodyEnvironment | null;
  retained_until: string | null;
  last_consulted_on: string | null;
  consultation_count: number | null;
  revoked: boolean | null;
  /** `true`/`false` quando o documento do titular (CPF, ou CNPJ no `@3`) e o sal da abertura foram informados. */
  subject_matches: boolean | null;
  /** `true`/`false` quando o CPF do representante e o sal da abertura dele foram informados (so no `@3`). */
  representative_matches: boolean | null;
}

export interface VerifyProofOptions {
  /** Lista pinada alternativa (teste ou rotacao anunciada). Default: `CUSTODY_PUBLIC_KEYS`. */
  readonly pinnedKeys?: readonly CustodyPublicKey[];
  /** CPF do titular (com ou sem mascara) para conferir o compromisso. Exige `subjectSalt`. */
  readonly cpf?: string;
  /**
   * O sal do compromisso, em base64: o `subject.salt` da ABERTURA DO TITULAR que o painel entrega a
   * quem informa o CPF. Nunca vem no pacote.
   */
  readonly subjectSalt?: string;
  /** CNPJ da empresa (pacote `@3`) para conferir o compromisso dela. Exige `subjectSalt`. */
  readonly cnpj?: string;
  /** CPF do representante (pacote `@3`). Exige `representativeSalt`, o `representative.salt` da abertura dele. */
  readonly representativeCpf?: string;
  readonly representativeSalt?: string;
}

function isIsoDate(d: unknown): d is string {
  if (typeof d !== 'string' || !ISO_DATE_RE.test(d)) return false;
  const [y, m, day] = d.split('-').map(Number);
  const probe = new Date(Date.UTC(y, m - 1, day));
  return probe.getUTCFullYear() === y && probe.getUTCMonth() === m - 1 && probe.getUTCDate() === day;
}

function sha256Hex(text: string): string {
  return createHash('sha256').update(text, 'utf8').digest('hex');
}

function sameHex(a: unknown, b: unknown): boolean {
  return typeof a === 'string' && typeof b === 'string' && SHA256_HEX_RE.test(a) && SHA256_HEX_RE.test(b) && a === b;
}

function parseObject(text: string): Record<string, unknown> | null {
  try {
    const v = JSON.parse(text) as unknown;
    return v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

/** Ed25519 puro (RFC 8032) sobre os bytes UTF-8 da mensagem. Chave crua de 32 bytes, assinatura de 64. */
export function verifyEd25519(publicKeyB64: string, message: string | Uint8Array, signatureB64: string): boolean {
  try {
    const raw = Buffer.from(publicKeyB64, 'base64');
    const sig = Buffer.from(signatureB64, 'base64');
    if (raw.length !== 32 || sig.length !== 64) return false;
    const key = createPublicKey({ key: Buffer.concat([SPKI_ED25519_PREFIX, raw]), format: 'der', type: 'spki' });
    const bytes = typeof message === 'string' ? Buffer.from(message, 'utf8') : Buffer.from(message);
    return cryptoVerify(null, bytes, key, sig);
  } catch {
    return false;
  }
}

/** O compromisso do titular: HMAC-SHA256(chave = sal, msg = dominio + 11 digitos), em hex. */
export function consultationSubjectCommitment(cpf: string, saltB64: string): string {
  const digits = cpf.replace(/\D/g, '');
  return createHmac('sha256', Buffer.from(saltB64, 'base64')).update(SUBJECT_COMMITMENT_DOMAIN + digits, 'utf8').digest('hex');
}

/** O compromisso da empresa (variante PJ): HMAC-SHA256(chave = sal, msg = dominio + CNPJ de 14 posicoes). */
export function consultationCompanyCommitment(cnpj: string, saltB64: string): string {
  const canonical = cnpj.toUpperCase().replace(/[^0-9A-Z]/g, '');
  return createHmac('sha256', Buffer.from(saltB64, 'base64')).update(COMPANY_SUBJECT_COMMITMENT_DOMAIN + canonical, 'utf8').digest('hex');
}

/** O compromisso do representante (variante PJ): HMAC-SHA256(chave = sal dele, msg = dominio + 11 digitos). */
export function consultationRepresentativeCommitment(cpf: string, saltB64: string): string {
  const digits = cpf.replace(/\D/g, '');
  return createHmac('sha256', Buffer.from(saltB64, 'base64')).update(REPRESENTATIVE_COMMITMENT_DOMAIN + digits, 'utf8').digest('hex');
}

interface PackageEvent {
  seq?: unknown;
  canonical?: unknown;
  entry_sha256?: unknown;
  key_id?: unknown;
  signature?: unknown;
}

/**
 * Confere o pacote de prova da custodia, OFFLINE. Nunca lanca: pacote torto vira `valid: false` com o
 * codigo do que falhou.
 */
/** The `@4` registration of the `credit_history` scope, with its signed term. */
function isHistoryRegistered(body: Record<string, unknown>): boolean {
  const r = body.registered as Record<string, unknown> | null | undefined;
  return (
    body.type === HISTORY_EVENT_TYPE &&
    body.v === HISTORY_CANONICAL_VERSION &&
    body.kind === 'registered' &&
    !!r &&
    typeof r === 'object' &&
    r.scope === 'credit_history' &&
    (r.access_valid_until === null || isIsoDate(r.access_valid_until)) &&
    typeof r.access_until_relationship_end === 'boolean'
  );
}

export function verifyConsultationAuthorizationProof(
  pkg: unknown,
  opts: VerifyProofOptions = {},
): ConsultationAuthorizationProofResult {
  const errors: string[] = [];
  const out: ConsultationAuthorizationProofResult = {
    valid: false,
    errors,
    authorization_id: null,
    environment: null,
    retained_until: null,
    last_consulted_on: null,
    consultation_count: null,
    revoked: null,
    subject_matches: null,
    representative_matches: null,
  };
  const pinned = opts.pinnedKeys ?? CUSTODY_PUBLIC_KEYS;
  if (!pkg || typeof pkg !== 'object') {
    errors.push('package_not_object');
    return out;
  }
  const p = pkg as Record<string, unknown>;
  // O formato decide o tipo de titular; nunca o envelope (que ninguem assina).
  const company = p.format === CUSTODY_COMPANY_PACKAGE_FORMAT;
  const expectedKind = company ? 'cnpj' : 'cpf';
  if (p.format !== CUSTODY_PACKAGE_FORMAT && !company) errors.push('format_unknown');
  if (p.algorithm !== 'Ed25519') errors.push('algorithm_unknown');
  const env: CustodyEnvironment | null = p.environment === 'sandbox' || p.environment === 'production' ? p.environment : null;
  if (!env) errors.push('environment_unknown');
  out.environment = env;
  out.authorization_id = typeof p.authorization_id === 'string' ? p.authorization_id : null;
  const events = (Array.isArray(p.events) ? p.events : []) as PackageEvent[];
  if (events.length === 0) errors.push('events_missing');

  const pinnedKeyFor = (keyId: unknown, instant: string | null): CustodyPublicKey | null => {
    const k = pinned.find((x) => x.key_id === keyId && x.environment === env);
    if (!k) return null;
    if (instant && instant < k.not_before) return null;
    return k;
  };

  let prev = GENESIS_PREV;
  let registered = null as Record<string, unknown> | null;
  let chainRetained = null as string | null;
  let revokedSeen = false;
  let revokedOn = null as string | null;
  let historyTerm = null as string | null;
  for (let i = 0; i < events.length; i++) {
    const ev = events[i];
    const tag = `event_${i + 1}`;
    if (!ev || typeof ev.canonical !== 'string') {
      errors.push(`${tag}_malformed`);
      continue;
    }
    const body = parseObject(ev.canonical);
    if (
      !body ||
      !(
        (body.type === EVENT_TYPE && body.v === CANONICAL_VERSION) ||
        (body.type === LEGACY_CUSTODY_EVENT_TYPE && body.v === LEGACY_CUSTODY_EVENT_VERSION) ||
        (company && i === 0 && body.type === COMPANY_EVENT_TYPE && body.v === COMPANY_CANONICAL_VERSION && body.kind === 'registered') ||
        (!company && i === 0 && isHistoryRegistered(body))
      )
    ) {
      errors.push(`${tag}_canonical_invalid`);
      continue;
    }
    if (!sameHex(sha256Hex(ev.canonical), ev.entry_sha256)) errors.push(`${tag}_hash_mismatch`);
    if (body.seq !== i + 1 || ev.seq !== i + 1) errors.push(`${tag}_sequence_broken`);
    if (body.authorization_id !== out.authorization_id) errors.push(`${tag}_authorization_mismatch`);
    if (!sameHex(body.prev_sha256, prev)) errors.push(`${tag}_chain_broken`);
    const key = pinnedKeyFor(ev.key_id, typeof body.occurred_at === 'string' ? body.occurred_at : null);
    if (!key) errors.push(`${tag}_key_not_pinned`);
    else if (typeof ev.signature !== 'string' || !verifyEd25519(key.public_key, ev.canonical, ev.signature)) {
      errors.push(`${tag}_signature_invalid`);
    }
    if (
      revokedSeen &&
      !(body.kind === 'consulted' && revokedOn !== null && isIsoDate(body.consulted_on) && body.consulted_on <= revokedOn)
    ) {
      errors.push(`${tag}_after_revocation`);
    }
    if (i === 0) {
      if (body.kind !== 'registered' || !body.registered || typeof body.registered !== 'object') {
        errors.push('first_event_not_registered');
      } else {
        registered = body.registered as Record<string, unknown>;
        if (registered.environment !== env) errors.push('registered_environment_mismatch');
        if (registered.subject_kind !== expectedKind) errors.push('registered_subject_kind_mismatch');
        chainRetained = typeof registered.retained_until === 'string' ? registered.retained_until : null;
        if (body.type === HISTORY_EVENT_TYPE && registered.access_until_relationship_end !== true) {
          historyTerm = typeof registered.access_valid_until === 'string' ? registered.access_valid_until : null;
          if (historyTerm === null) errors.push('registered_term_missing');
        }
      }
    } else if (body.kind === 'registered') {
      errors.push(`${tag}_registered_twice`);
    } else if (body.kind === 'consulted') {
      const after = body.retained_until_after;
      if (!isIsoDate(after) || !isIsoDate(body.consulted_on)) {
        errors.push(`${tag}_consultation_invalid`);
      } else {
        if (chainRetained && after < chainRetained) errors.push(`${tag}_retention_shortened`);
        chainRetained = chainRetained && chainRetained > after ? chainRetained : after;
        if (historyTerm !== null && (body.consulted_on as string) > historyTerm) errors.push(`${tag}_after_term`);
      }
    } else if (body.kind === 'revoked') {
      if (!revokedSeen) {
        revokedSeen = true;
        if (isIsoDate(body.revoked_on)) revokedOn = body.revoked_on;
        else errors.push(`${tag}_revocation_invalid`);
      }
    } else {
      errors.push(`${tag}_kind_unknown`);
    }
    prev = typeof ev.entry_sha256 === 'string' ? ev.entry_sha256 : '';
  }

  const st = (p.state && typeof p.state === 'object' ? p.state : null) as Record<string, unknown> | null;
  const state = st && typeof st.canonical === 'string' ? parseObject(st.canonical) : null;
  if (!st || !state || state.type !== STATE_TYPE || state.v !== CANONICAL_VERSION) {
    errors.push('state_invalid');
  } else {
    const key = pinnedKeyFor(st.key_id, typeof state.exported_at === 'string' ? state.exported_at : null);
    if (!key) errors.push('state_key_not_pinned');
    else if (typeof st.signature !== 'string' || !verifyEd25519(key.public_key, st.canonical as string, st.signature)) {
      errors.push('state_signature_invalid');
    }
    if (state.authorization_id !== out.authorization_id) errors.push('state_authorization_mismatch');
    if (state.environment !== env) errors.push('state_environment_mismatch');
    if (!sameHex(state.chain_head_sha256, prev)) errors.push('state_head_mismatch');
    if (state.chain_length !== events.length) errors.push('state_length_mismatch');
    const retained = isIsoDate(state.retained_until) ? state.retained_until : null;
    if (!retained) errors.push('state_retention_invalid');
    else if (chainRetained && retained < chainRetained) errors.push('state_retention_shortened');
    if ((state.revoked_at !== null) !== revokedSeen) errors.push('state_revocation_mismatch');
    if (
      registered &&
      typeof state.retention_years === 'number' &&
      typeof registered.retention_years === 'number' &&
      state.retention_years < registered.retention_years
    ) {
      errors.push('state_retention_years_shortened');
    }
    out.retained_until = retained;
    out.last_consulted_on = typeof state.last_consulted_on === 'string' ? state.last_consulted_on : null;
    out.consultation_count = typeof state.consultation_count === 'number' ? state.consultation_count : null;
    out.revoked = state.revoked_at !== null && state.revoked_at !== undefined;
  }

  const subject = (p.subject && typeof p.subject === 'object' ? p.subject : null) as Record<string, unknown> | null;
  if (!subject || subject.kind !== expectedKind || typeof subject.commitment !== 'string') {
    errors.push('subject_invalid');
  } else if (registered && subject.commitment !== registered.subject_commitment) {
    errors.push('subject_commitment_mismatch');
  }
  if (company) {
    const rep = (subject && subject.representative && typeof subject.representative === 'object' ? subject.representative : null) as
      | Record<string, unknown>
      | null;
    if (!rep || rep.kind !== 'cpf' || typeof rep.commitment !== 'string') {
      errors.push('representative_invalid');
    } else if (registered && rep.commitment !== registered.representative_commitment) {
      errors.push('representative_commitment_mismatch');
    }
  }
  // O documento do titular tem de ser do tipo do pacote: CPF num `@3`, ou CNPJ num `@2`, e pergunta errada.
  const doc = company ? opts.cnpj : opts.cpf;
  if ((company ? opts.cpf : opts.cnpj) !== undefined || (!company && opts.representativeCpf !== undefined)) {
    errors.push('subject_kind_mismatch');
  }
  if (doc !== undefined) {
    if (typeof opts.subjectSalt !== 'string' || opts.subjectSalt === '') {
      errors.push('subject_salt_missing');
    } else if (registered && typeof registered.subject_commitment === 'string') {
      // O titular e decidido pelo compromisso ASSINADO do registro, nunca pelo envelope `subject`.
      const recomputed = company ? consultationCompanyCommitment(doc, opts.subjectSalt) : consultationSubjectCommitment(doc, opts.subjectSalt);
      out.subject_matches = sameHex(recomputed, registered.subject_commitment);
    }
  }
  if (company && opts.representativeCpf !== undefined) {
    if (typeof opts.representativeSalt !== 'string' || opts.representativeSalt === '') {
      errors.push('representative_salt_missing');
    } else if (registered && typeof registered.representative_commitment === 'string') {
      out.representative_matches = sameHex(
        consultationRepresentativeCommitment(opts.representativeCpf, opts.representativeSalt),
        registered.representative_commitment,
      );
    }
  }

  out.valid = errors.length === 0;
  return out;
}
