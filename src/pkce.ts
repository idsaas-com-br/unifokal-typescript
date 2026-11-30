// PKCE (RFC 7636) for the sign-in of your users. Your backend creates the
// pair, sends `codeChallenge` in the `auth` block of the session and keeps `codeVerifier` for `auth.exchangeCode`.
//
//   verifier   32 bytes of the operating system CSPRNG, base64url without padding: 43 characters (RFC 7636 4.1 and
//              7.1, the 256 bits the RFC recommends).
//   challenge  BASE64URL(SHA-256(ASCII(verifier))), method S256 only (RFC 7636 4.2; `plain` is refused by the API,
//              RFC 9700 2.1.1).
import { createHash, randomBytes } from 'node:crypto';
import { UnifokalError } from './core/errors';

export const PKCE_VERIFIER_BYTES = 32;
export const PKCE_METHOD = 'S256';
/** RFC 7636 4.1: unreserved characters, 43 to 128 of them. */
export const PKCE_VERIFIER_PATTERN = /^[A-Za-z0-9._~-]{43,128}$/;

export interface PkcePair {
  codeVerifier: string;
  codeChallenge: string;
  codeChallengeMethod: 'S256';
}

/** The S256 challenge of a verifier. Throws on a verifier outside RFC 7636 4.1. */
export function challengeFor(codeVerifier: string): string {
  if (typeof codeVerifier !== 'string' || !PKCE_VERIFIER_PATTERN.test(codeVerifier)) {
    throw new UnifokalError('pkce: the code verifier must be 43 to 128 unreserved characters (RFC 7636 4.1)');
  }
  return createHash('sha256').update(codeVerifier, 'ascii').digest('base64url');
}

/** A new verifier and its S256 challenge. One pair per sign-in, never reused. */
export function create(): PkcePair {
  const codeVerifier = randomBytes(PKCE_VERIFIER_BYTES).toString('base64url');
  return { codeVerifier, codeChallenge: challengeFor(codeVerifier), codeChallengeMethod: PKCE_METHOD };
}

/** `pkce.create()` and `pkce.challengeFor(verifier)`. */
export const pkce = { create, challengeFor } as const;
