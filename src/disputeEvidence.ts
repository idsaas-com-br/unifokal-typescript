// Verificacao OFFLINE do PACOTE DE EVIDENCIA DE DISPUTA (`unifokal/dispute-evidence@1`), exportado pelo painel.
// PURO: so node:crypto, nenhuma chamada de rede, nenhum relogio. Espelha a verificacao de referencia do backend
// (disputeEvidencePackage.ts, `verifyDisputeEvidencePackage`) regra a regra; o gate de paridade do backend confere a
// lista de chaves pinadas abaixo contra a do servidor, a do SDK Python e a da documentacao.
//
// O que se confere, sem perguntar nada a UNIFOKAL:
//   · formato, algoritmo e ambiente conhecidos;
//   · o SHA-256 do texto canonico (`canonical`, os bytes assinados em UTF-8);
//   · a chave e PINADA para o ambiente do pacote e ja vigia no `exported_at` assinado; a chave que viaja no pacote
//     NUNCA e usada como ancora. A chave e PROPRIA desta finalidade: pacote assinado com a chave da custodia ou do
//     dossie de PLD e recusado (`key_not_pinned`);
//   · a assinatura Ed25519 (RFC 8032) sobre os bytes do texto canonico;
//   · o envelope (evento, ambiente) e o que o texto assinado diz.
// O pacote e prova da autenticacao e localizador; ele nao garante o resultado de nenhuma disputa.
import { createHash, createPublicKey, verify as cryptoVerify } from 'node:crypto';

export type DisputeEvidenceEnvironment = 'sandbox' | 'production';

export interface DisputeEvidencePublicKey {
  /** `sbx-`/`prd-` + 12 hex do SHA-256 da chave publica crua. */
  readonly key_id: string;
  /** Chave publica Ed25519 crua (32 bytes), em base64. */
  readonly public_key: string;
  readonly environment: DisputeEvidenceEnvironment;
  /** A chave so vale para pacote exportado a partir deste instante (ISO-8601). */
  readonly not_before: string;
}

/** A LISTA PINADA do pacote de disputa: a ancora de confianca. Mudar aqui exige mudar no servidor e na doc (gate). */
export const DISPUTE_EVIDENCE_PUBLIC_KEYS: readonly DisputeEvidencePublicKey[] = Object.freeze([
  {
    key_id: 'sbx-adb4f0588b95',
    public_key: 'AAfOrHZOcq4nfePmU17Kyb6Rj8PmS2h6Rb8Vu2g6COY=',
    environment: 'sandbox',
    not_before: '2026-11-03T00:00:00.000Z',
  },
]);

export const DISPUTE_EVIDENCE_PACKAGE_FORMAT = 'unifokal/dispute-evidence@1';
const CONTENT_TYPE = 'unifokal/dispute-evidence-content@1';
const SHA256_HEX_RE = /^[0-9a-f]{64}$/;
const SPKI_ED25519_PREFIX = Buffer.from('302a300506032b6570032100', 'hex');

export interface DisputeEvidenceVerification {
  valid: boolean;
  /** Codigos estaveis do que falhou (vazio quando `valid`). */
  errors: string[];
  event_id: string | null;
  environment: DisputeEvidenceEnvironment | null;
  exported_at: string | null;
  key_id: string | null;
}

export interface VerifyDisputeEvidenceOptions {
  /** Lista pinada alternativa (teste ou rotacao anunciada). Default: `DISPUTE_EVIDENCE_PUBLIC_KEYS`. */
  readonly pinnedKeys?: readonly DisputeEvidencePublicKey[];
}

function ed25519(publicKeyB64: string, message: string, signatureB64: unknown): boolean {
  try {
    if (typeof signatureB64 !== 'string') return false;
    const raw = Buffer.from(publicKeyB64, 'base64');
    const sig = Buffer.from(signatureB64, 'base64');
    if (raw.length !== 32 || sig.length !== 64) return false;
    const key = createPublicKey({ key: Buffer.concat([SPKI_ED25519_PREFIX, raw]), format: 'der', type: 'spki' });
    return cryptoVerify(null, Buffer.from(message, 'utf8'), key, sig);
  } catch {
    return false;
  }
}

/** Confere o pacote de evidencia de disputa, offline. */
export function verifyDisputeEvidencePackage(pkg: unknown, opts: VerifyDisputeEvidenceOptions = {}): DisputeEvidenceVerification {
  const errors: string[] = [];
  const out: DisputeEvidenceVerification = { valid: false, errors, event_id: null, environment: null, exported_at: null, key_id: null };
  const pinned = opts.pinnedKeys ?? DISPUTE_EVIDENCE_PUBLIC_KEYS;
  if (!pkg || typeof pkg !== 'object' || Array.isArray(pkg)) {
    errors.push('package_not_object');
    return out;
  }
  const p = pkg as Record<string, unknown>;
  if (p.format !== DISPUTE_EVIDENCE_PACKAGE_FORMAT) errors.push('format_unknown');
  if (p.algorithm !== 'Ed25519') errors.push('algorithm_unknown');
  const env = p.environment === 'sandbox' || p.environment === 'production' ? p.environment : null;
  if (!env) errors.push('environment_unknown');
  out.environment = env;
  out.key_id = typeof p.key_id === 'string' ? p.key_id : null;

  if (typeof p.canonical !== 'string') {
    errors.push('canonical_invalid');
    return out;
  }
  const canonical = p.canonical;
  const digest = createHash('sha256').update(canonical, 'utf8').digest('hex');
  if (typeof p.sha256 !== 'string' || !SHA256_HEX_RE.test(p.sha256) || digest !== p.sha256) errors.push('sha256_mismatch');
  let body: Record<string, unknown> | null = null;
  try {
    const v = JSON.parse(canonical) as unknown;
    body = v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : null;
  } catch {
    body = null;
  }
  if (!body || body.v !== 1 || body.type !== CONTENT_TYPE) {
    errors.push('canonical_invalid');
    body = null;
  }
  const exportedAt = body && typeof body.exported_at === 'string' ? body.exported_at : null;
  const key = pinned.find((k) => k.key_id === p.key_id && k.environment === env);
  if (!key || exportedAt === null || exportedAt < key.not_before) errors.push('key_not_pinned');
  else if (!ed25519(key.public_key, canonical, p.signature)) errors.push('signature_invalid');

  if (body) {
    if ((body.event_id ?? null) !== (p.event_id ?? null)) errors.push('event_mismatch');
    if ((body.environment ?? null) !== env) errors.push('environment_mismatch');
    out.event_id = typeof body.event_id === 'string' ? body.event_id : null;
    out.exported_at = exportedAt;
  }
  out.valid = errors.length === 0;
  return out;
}
