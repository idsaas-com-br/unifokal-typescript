// OFFLINE verification of the SEALED MONTHLY FRAUD REPORT (`unifokal/fraud-monthly-report@1`), the input of the
// consolidated monthly report of Res. BCB 142/2021, art. 4, par. 1, exported by the dashboard.
// PURE: only node:crypto, no network call, no clock. Mirrors the reference verification of the backend
// (fraudMonthlyReport.ts, `verifyFraudReportPackage`) rule by rule; the backend parity gate checks the pinned list
// below against the server one, the Python SDK one and the documentation one.
//
// What is checked, without asking the UNIFOKAL anything:
//   · known format, algorithm and environment;
//   · the SHA-256 of the canonical text (`canonical`, the signed bytes in UTF-8);
//   · the key is PINNED for the environment of the package and already valid at the signed `generated_at`; the key
//     that travels in the package is NEVER used as the anchor. The key is OF THIS PURPOSE: a package signed with the
//     key of the custody, of the PLD dossier or of the dispute evidence is refused (`key_not_pinned`);
//   · the Ed25519 signature (RFC 8032) over the bytes of the canonical text;
//   · the envelope (report, environment) is what the signed text says.
// The report is the input of the client's report, built with what passed through the UNIFOKAL; it is never a promise
// of compliance.
import { createHash, createPublicKey, verify as cryptoVerify } from 'node:crypto';

export type FraudReportEnvironment = 'sandbox' | 'production';

export interface FraudReportPublicKey {
  /** `sbx-`/`prd-` + 12 hex of the SHA-256 of the raw public key. */
  readonly key_id: string;
  /** Raw Ed25519 public key (32 bytes), in base64. */
  readonly public_key: string;
  readonly environment: FraudReportEnvironment;
  /** The key is valid only for a report generated from this instant (ISO-8601). */
  readonly not_before: string;
}

/** THE PINNED LIST of the monthly fraud report: the trust anchor. Changing it here requires the server and the doc (gate). */
export const FRAUD_REPORT_PUBLIC_KEYS: readonly FraudReportPublicKey[] = Object.freeze([
  {
    key_id: 'sbx-b3e5bb3d76f5',
    public_key: 'FxrdZYLFoegcrrmmaLUUU3uOY3tt/nBC1A7wPrw8IeA=',
    environment: 'sandbox',
    not_before: '2026-11-03T00:00:00.000Z',
  },
]);

export const FRAUD_REPORT_PACKAGE_FORMAT = 'unifokal/fraud-monthly-report@1';
const CONTENT_TYPE = 'unifokal/fraud-monthly-report-content@1';
const SHA256_HEX_RE = /^[0-9a-f]{64}$/;
const SPKI_ED25519_PREFIX = Buffer.from('302a300506032b6570032100', 'hex');

export interface FraudMonthlyReportVerification {
  valid: boolean;
  /** Stable codes of what failed (empty when `valid`). */
  errors: string[];
  report_id: string | null;
  environment: FraudReportEnvironment | null;
  /** `YYYY-MM`. */
  month: string | null;
  generated_at: string | null;
  key_id: string | null;
}

export interface VerifyFraudMonthlyReportOptions {
  /** Alternative pinned list (test or announced rotation). Default: `FRAUD_REPORT_PUBLIC_KEYS`. */
  readonly pinnedKeys?: readonly FraudReportPublicKey[];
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

/** Verifies the sealed monthly fraud report, offline. */
export function verifyFraudMonthlyReport(pkg: unknown, opts: VerifyFraudMonthlyReportOptions = {}): FraudMonthlyReportVerification {
  const errors: string[] = [];
  const out: FraudMonthlyReportVerification = {
    valid: false,
    errors,
    report_id: null,
    environment: null,
    month: null,
    generated_at: null,
    key_id: null,
  };
  const pinned = opts.pinnedKeys ?? FRAUD_REPORT_PUBLIC_KEYS;
  if (!pkg || typeof pkg !== 'object' || Array.isArray(pkg)) {
    errors.push('package_not_object');
    return out;
  }
  const p = pkg as Record<string, unknown>;
  if (p.format !== FRAUD_REPORT_PACKAGE_FORMAT) errors.push('format_unknown');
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
  const generatedAt = body && typeof body.generated_at === 'string' ? body.generated_at : null;
  const key = pinned.find((k) => k.key_id === p.key_id && k.environment === env);
  if (!key || generatedAt === null || generatedAt < key.not_before) errors.push('key_not_pinned');
  else if (!ed25519(key.public_key, canonical, p.signature)) errors.push('signature_invalid');

  if (body) {
    if ((body.report_id ?? null) !== (p.report_id ?? null)) errors.push('report_mismatch');
    if ((body.environment ?? null) !== env) errors.push('environment_mismatch');
    out.report_id = typeof body.report_id === 'string' ? body.report_id : null;
    out.month = typeof body.month === 'string' ? body.month : null;
    out.generated_at = generatedAt;
  }
  out.valid = errors.length === 0;
  return out;
}
