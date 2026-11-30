// Verification of the access tokens of your users, so your
// resource server checks a token without calling the API on every request.
//
//   alg      exactly RS256 (RFC 8725 3.1): `none`, HS256 with the public key as secret and every other algorithm
//            are refused before any key is touched.
//   typ      exactly `at+jwt` (RFC 9068 2.1 and 4; RFC 8725 3.11): an ID token or another JWT of the same issuer is
//            never accepted as an access token.
//   crit     any `crit` header is refused (RFC 7515 4.1.11: this verifier understands no extension).
//   kid      looked up ONLY in the JWKS of the EXPECTED issuer, `{issuer}/.well-known/jwks.json`; a `jku`, `x5u` or
//            `jwk` in the header is never followed (RFC 8725 3.10).
//   iss      exact string equality with the issuer you configured (RFC 9068 4; RFC 8725 3.8).
//   aud      at least one audience of the token in the list you accept (RFC 9068 4; ASVS 5.0 V9.2.3).
//   exp      required, with a leeway of 60 s for clock skew; `iat` and `nbf` in the future beyond the leeway refused.
//   key      RSA of 2048 bits or more (RFC 7518 3.3), `use` absent or `sig`, `alg` absent or RS256.
//
// JWKS cache: 600 s, the `max-age` of the endpoint (section 8.4.3), so the `next` key published 24 h ahead is always
// known before it signs. An unknown `kid` refetches the set at most once per minute per issuer, so a flood of tokens
// with invented kids never turns into a flood of requests to the JWKS endpoint.
import { createPublicKey, verify as cryptoVerify, type KeyObject } from 'node:crypto';
import { UnifokalError } from './core/errors';
import { hasOwnKey } from './ownProperty';

export const ACCESS_TOKEN_ALG = 'RS256';
export const ACCESS_TOKEN_TYP = 'at+jwt';
export const ACCESS_TOKEN_LEEWAY_S = 60;
export const JWKS_CACHE_TTL_MS = 600_000;
export const JWKS_UNKNOWN_KID_REFETCH_MS = 60_000;
export const JWKS_PATH = '/.well-known/jwks.json';
/** RFC 7518 3.3: a key of 2048 bits or larger MUST be used with RS256. */
export const MIN_RSA_MODULUS_BITS = 2048;

export type AccessTokenFailure =
  | 'malformed'
  | 'alg'
  | 'typ'
  | 'crit'
  | 'kid'
  | 'signature'
  | 'iss'
  | 'aud'
  | 'exp'
  | 'nbf'
  | 'iat'
  | 'jwks_unavailable';

/** The token was refused. Branch on `reason`, never on the message. */
export class AccessTokenVerificationError extends UnifokalError {
  readonly reason: AccessTokenFailure;
  readonly cause?: unknown;

  constructor(reason: AccessTokenFailure, message: string, cause?: unknown) {
    super(`access token refused (${reason}): ${message}`);
    this.name = 'AccessTokenVerificationError';
    this.reason = reason;
    if (cause !== undefined) this.cause = cause;
  }
}

/** The claims of an access token. User tokens carry `sid` to `md`. */
export interface AccessTokenClaims {
  iss: string;
  /** `usr_...` for a user, `m2m_...` for an M2M client. */
  sub: string;
  aud: string | string[];
  client_id: string;
  iat: number;
  exp: number;
  jti: string;
  sid?: string;
  auth_time?: number;
  amr?: string[];
  acr?: 'aal1' | 'aal2';
  /** Only M2M: the granted scopes, space separated. */
  scope?: string;
  /** The `public_metadata` of the user, up to 1,200 bytes. */
  md?: Record<string, unknown>;
  [claim: string]: unknown;
}

export interface VerifiedAccessToken {
  header: { alg: 'RS256'; typ: 'at+jwt'; kid: string };
  claims: AccessTokenClaims;
}

export interface VerifyAccessTokenOptions {
  /** The exact issuer: `https://api.unifokal.com/v1/auth/t/{org_public_id}/{environment}`. */
  readonly issuer: string;
  /** The audience (or list) your resource server accepts. */
  readonly audience: string | readonly string[];
}

/** A public JWK as the JWKS endpoint publishes it (RFC 7517). */
export interface PublicJwk {
  kty: string;
  kid?: string;
  use?: string;
  alg?: string;
  n?: string;
  e?: string;
  [member: string]: unknown;
}

const SEGMENT = /^[A-Za-z0-9_-]+$/;

function decodeSegment(segment: string): Record<string, unknown> | null {
  try {
    const value: unknown = JSON.parse(Buffer.from(segment, 'base64url').toString('utf8'));
    return value !== null && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

/**
 * The issuer the verifier will trust, normalized. Only https (or http://localhost for a local stack): the JWKS is
 * fetched from it, and a key set over plain http would let anyone on the path sign tokens.
 */
export function normalizeIssuer(issuer: string): string {
  if (typeof issuer !== 'string' || !/^(https:\/\/[^\s/?#]+|http:\/\/localhost(:\d+)?)(\/[^\s?#]*)?$/.test(issuer)) {
    throw new UnifokalError('verifyAccessToken: issuer must be an https URL without query or fragment');
  }
  return issuer;
}

/** The JWKS URL of an issuer: always derived from the configured issuer, never from the token. */
export function jwksUrlFor(issuer: string): string {
  return `${normalizeIssuer(issuer).replace(/\/+$/, '')}${JWKS_PATH}`;
}

/** The RS256 keys of a JWKS body by kid. Keys that cannot verify RS256 (wrong type, short, other use) are dropped. */
export function keysFromJwks(body: unknown): Map<string, KeyObject> {
  const out = new Map<string, KeyObject>();
  if (body === null || typeof body !== 'object' || !hasOwnKey(body, 'keys')) return out;
  const keys = (body as { keys: unknown }).keys;
  if (!Array.isArray(keys)) return out;
  for (const raw of keys) {
    if (raw === null || typeof raw !== 'object') continue;
    const jwk = raw as PublicJwk;
    if (jwk.kty !== 'RSA' || typeof jwk.kid !== 'string' || jwk.kid === '') continue;
    if (jwk.use !== undefined && jwk.use !== 'sig') continue;
    if (jwk.alg !== undefined && jwk.alg !== ACCESS_TOKEN_ALG) continue;
    if (typeof jwk.n !== 'string' || typeof jwk.e !== 'string') continue;
    try {
      const key = createPublicKey({ key: { kty: 'RSA', n: jwk.n, e: jwk.e }, format: 'jwk' });
      const bits = key.asymmetricKeyDetails?.modulusLength ?? 0;
      if (bits < MIN_RSA_MODULUS_BITS) continue;
      out.set(jwk.kid, key);
    } catch {
      // a malformed key never breaks the others
    }
  }
  return out;
}

/** The header checks, before any key lookup: a refused algorithm never triggers a JWKS fetch. */
export function parseAccessTokenHeader(token: string): {
  header: { alg: 'RS256'; typ: 'at+jwt'; kid: string };
  signingInput: string;
  payload: string;
  signature: Buffer;
} {
  const parts = typeof token === 'string' ? token.split('.') : [];
  if (parts.length !== 3 || !parts.every((p) => SEGMENT.test(p))) {
    throw new AccessTokenVerificationError('malformed', 'not a compact JWS with three base64url segments');
  }
  const header = decodeSegment(parts[0]);
  if (header === null) throw new AccessTokenVerificationError('malformed', 'the header is not a JSON object');
  if (header.alg !== ACCESS_TOKEN_ALG) throw new AccessTokenVerificationError('alg', 'only RS256 is accepted');
  if (header.typ !== ACCESS_TOKEN_TYP) throw new AccessTokenVerificationError('typ', 'typ must be at+jwt');
  if (hasOwnKey(header, 'crit')) throw new AccessTokenVerificationError('crit', 'no critical header extension is understood');
  if (typeof header.kid !== 'string' || header.kid === '') throw new AccessTokenVerificationError('kid', 'the header has no kid');
  return {
    header: { alg: ACCESS_TOKEN_ALG, typ: ACCESS_TOKEN_TYP, kid: header.kid },
    signingInput: `${parts[0]}.${parts[1]}`,
    payload: parts[1],
    signature: Buffer.from(parts[2], 'base64url'),
  };
}

/**
 * Verifies the signature with `key` and then the claims. Pure apart from the crypto: the clock is a parameter.
 */
export function verifyWithKey(
  parsed: ReturnType<typeof parseAccessTokenHeader>,
  key: KeyObject,
  options: { issuer: string; audiences: readonly string[]; nowMs: number; leewayS?: number },
): VerifiedAccessToken {
  if (!cryptoVerify('RSA-SHA256', Buffer.from(parsed.signingInput, 'ascii'), key, parsed.signature)) {
    throw new AccessTokenVerificationError('signature', 'the signature does not match the key of the kid');
  }
  const payload = decodeSegment(parsed.payload);
  if (payload === null) throw new AccessTokenVerificationError('malformed', 'the payload is not a JSON object');
  if (payload.iss !== options.issuer) throw new AccessTokenVerificationError('iss', 'the issuer is not the expected one');
  const auds = Array.isArray(payload.aud) ? payload.aud : [payload.aud];
  if (!auds.some((a) => typeof a === 'string' && options.audiences.includes(a))) {
    throw new AccessTokenVerificationError('aud', 'no audience of the token is accepted');
  }
  const nowS = Math.floor(options.nowMs / 1000);
  const leeway = options.leewayS ?? ACCESS_TOKEN_LEEWAY_S;
  if (typeof payload.exp !== 'number' || nowS > payload.exp + leeway) throw new AccessTokenVerificationError('exp', 'the token expired');
  if (typeof payload.iat !== 'number' || payload.iat > nowS + leeway) throw new AccessTokenVerificationError('iat', 'iat is missing or in the future');
  if (payload.nbf !== undefined && (typeof payload.nbf !== 'number' || payload.nbf > nowS + leeway)) {
    throw new AccessTokenVerificationError('nbf', 'the token is not valid yet');
  }
  return { header: parsed.header, claims: payload as AccessTokenClaims };
}

interface JwksEntry {
  keys: Map<string, KeyObject>;
  fetchedAtMs: number;
  /** Last attempt (success or failure): the unknown-kid throttle counts attempts, not successes. */
  attemptedAtMs: number;
  inflight: Promise<void> | null;
}

export interface JwksFetcher {
  (url: string): Promise<unknown>;
}

/**
 * The JWKS cache of one client, by issuer. Concurrent verifications that need a fetch share ONE request.
 */
export class JwksCache {
  private readonly entries = new Map<string, JwksEntry>();

  constructor(
    private readonly fetchJwks: JwksFetcher,
    private readonly now: () => number = Date.now,
  ) {}

  private async load(issuer: string, entry: JwksEntry): Promise<void> {
    if (entry.inflight !== null) return entry.inflight;
    entry.attemptedAtMs = this.now();
    entry.inflight = (async () => {
      try {
        const body = await this.fetchJwks(jwksUrlFor(issuer));
        entry.keys = keysFromJwks(body);
        entry.fetchedAtMs = this.now();
      } finally {
        entry.inflight = null;
      }
    })();
    return entry.inflight;
  }

  /** The key of `kid` for `issuer`: cached for 600 s; unknown kid refetches at most once per minute. */
  async keyFor(issuer: string, kid: string): Promise<KeyObject> {
    let entry = this.entries.get(issuer);
    if (entry === undefined) {
      entry = { keys: new Map(), fetchedAtMs: Number.NEGATIVE_INFINITY, attemptedAtMs: Number.NEGATIVE_INFINITY, inflight: null };
      this.entries.set(issuer, entry);
    }
    const now = this.now();
    const fresh = now - entry.fetchedAtMs < JWKS_CACHE_TTL_MS;
    if (!fresh) {
      // Expired (or never fetched): the stale set is NOT used after 600 s, so an emergency rotation (old key out of
      // the JWKS) stops validating within one cache period, as section 8.4.4 intends.
      try {
        await this.load(issuer, entry);
      } catch (err) {
        entry.keys = new Map();
        throw new AccessTokenVerificationError('jwks_unavailable', 'the JWKS of the issuer could not be fetched', err);
      }
    }
    const cached = entry.keys.get(kid);
    if (cached !== undefined) return cached;
    if (fresh && now - entry.attemptedAtMs >= JWKS_UNKNOWN_KID_REFETCH_MS) {
      try {
        await this.load(issuer, entry);
      } catch (err) {
        throw new AccessTokenVerificationError('jwks_unavailable', 'the JWKS of the issuer could not be fetched', err);
      }
      const refetched = entry.keys.get(kid);
      if (refetched !== undefined) return refetched;
    }
    throw new AccessTokenVerificationError('kid', 'the kid is not in the JWKS of the expected issuer');
  }
}

/** Full verification: header, key of the expected issuer, signature, claims. */
export async function verifyAccessTokenWith(
  cache: JwksCache,
  token: string,
  options: VerifyAccessTokenOptions,
  nowMs: number,
): Promise<VerifiedAccessToken> {
  const issuer = normalizeIssuer(options.issuer);
  const audiences = typeof options.audience === 'string' ? [options.audience] : [...options.audience];
  if (audiences.length === 0 || audiences.some((a) => typeof a !== 'string' || a === '')) {
    throw new UnifokalError('verifyAccessToken: audience must be a non-empty string or list of strings');
  }
  const parsed = parseAccessTokenHeader(token);
  const key = await cache.keyFor(issuer, parsed.header.kid);
  return verifyWithKey(parsed, key, { issuer, audiences, nowMs });
}
