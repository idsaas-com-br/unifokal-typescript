// The FACE TOKEN read: the `face_token` module returns a stable identifier
// of the face inside YOUR organization (`fct_` + 26 characters). Equal tokens are the same person; a new person gets a
// new token; the same face in another client gets another token. The token only comes with the verification
// APPROVED: in review, denied or pending it is `null`, and a null is never stored nor compared.
import type { FaceTokenCheckData, WebhookCheckDetail } from './core/types';

/** The shape of a token: `fct_` and 26 base32 characters (ULID alphabet; the sandbox fixed token included). */
export const FACE_TOKEN_PATTERN = /^fct_[0-9A-Z]{26}$/;

/**
 * The face token of a verification, read from its `check_details`, or null when the module is not in the flow, the
 * verification is not approved, or the value is not a well-formed token. Store and compare only a non-null result.
 */
export function faceTokenOf(checkDetails: readonly WebhookCheckDetail[] | null | undefined): string | null {
  const check = (checkDetails ?? []).find((c) => c.module === 'face_token');
  const data = check?.data as Partial<FaceTokenCheckData> | undefined;
  const token = data?.face_token;
  return typeof token === 'string' && FACE_TOKEN_PATTERN.test(token) ? token : null;
}
