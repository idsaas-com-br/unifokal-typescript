// SDK fino oficial da UNIFOKAL (TypeScript). Cobre a superficie da chave secreta (as rotas de `API_ROUTES`) +
// verificador de webhook.
export { Unifokal } from './client';
export type { UnifokalOptions } from './client';
export {
  verifyWebhookSignature,
  verifyStandardWebhook,
  standardWebhooksSecret,
  STANDARD_WEBHOOK_ID_HEADER,
  STANDARD_WEBHOOK_TIMESTAMP_HEADER,
  STANDARD_WEBHOOK_SIGNATURE_HEADER,
  parseWebhookEvent,
  isPldAlertEvent,
  isPasskeyEvent,
  isActRejectedEvent,
  isPixPaymentEvent,
  isPixDestinationEvent,
  isEsignatureQualifiedEvent,
  isIpBlockEvent,
  SIGNATURE_HEADER,
  DEFAULT_TOLERANCE_SEC,
} from './webhooks';
export type { VerifyOptions, StandardWebhookHeaders } from './webhooks';
export {
  verifyClientSourceSignature,
  parseClientSourceRequest,
  verifyClientCreditSourceSignature,
  parseClientCreditSourceRequest,
  CLIENT_SOURCE_SIGNATURE_HEADER,
  CLIENT_SOURCE_SIGNATURE_DOMAIN,
  CLIENT_CREDIT_SOURCE_SIGNATURE_DOMAIN,
} from './clientSource';
export type { ClientSourceRequest, ClientSourceReply } from './clientSource';
export {
  decryptWebhookPayload,
  parseEncryptedWebhookEvent,
  parseEncryptedEnvelope,
  isEncryptedWebhookBody,
  encryptionInfo,
  PAYLOAD_ENCRYPTION_VERSION,
  PAYLOAD_ENCRYPTION_ALG,
  PAYLOAD_ENCRYPTION_INFO_LABEL,
} from './webhookCrypto';
export type { EncryptedWebhookEnvelope, WebhookPrivateKey } from './webhookCrypto';
export {
  UnifokalError,
  MissingApiKeyError,
  UnifokalApiError,
  ValidationError,
  AuthenticationError,
  InsufficientCreditError,
  PermissionError,
  NotFoundError,
  ConflictError,
  UnprocessableError,
  RateLimitedError,
  ServiceUnavailableError,
  EsignatureUploadError,
  SignedDocumentDownloadError,
  SignedDocumentIntegrityError,
  UnifokalConnectionError,
  WebhookSignatureError,
  WebhookDecryptionError,
  ClientSourceSignatureError,
} from './core/errors';
export {
  verifyConsultationAuthorizationProof,
  consultationSubjectCommitment,
  consultationCompanyCommitment,
  consultationRepresentativeCommitment,
  verifyEd25519,
  CUSTODY_PUBLIC_KEYS,
  CUSTODY_PACKAGE_FORMAT,
  CUSTODY_COMPANY_PACKAGE_FORMAT,
} from './custody';
export type {
  ConsultationAuthorizationProofResult,
  CustodyEnvironment,
  CustodyPublicKey,
  VerifyProofOptions,
} from './custody';
// O verificador OFFLINE do dossie de PLD/FT selado e a terceira lista pinada.
// The read of the face token block.
export { faceTokenOf, FACE_TOKEN_PATTERN } from './faceToken';
export { verifyPldDossierPackage, PLD_DOSSIER_PUBLIC_KEYS, PLD_DOSSIER_PACKAGE_FORMAT } from './pldDossier';
export type {
  PldDossierEnvironment,
  PldDossierPublicKey,
  PldDossierVerification,
  VerifyPldDossierOptions,
} from './pldDossier';
// O verificador OFFLINE do pacote de evidencia de disputa e a lista pinada propria dele.
export { verifyDisputeEvidencePackage, DISPUTE_EVIDENCE_PUBLIC_KEYS, DISPUTE_EVIDENCE_PACKAGE_FORMAT } from './disputeEvidence';
export type {
  DisputeEvidenceEnvironment,
  DisputeEvidencePublicKey,
  DisputeEvidenceVerification,
  VerifyDisputeEvidenceOptions,
} from './disputeEvidence';
// O verificador OFFLINE do relatorio mensal de fraude selado e a lista pinada propria dele.
export { verifyFraudMonthlyReport, FRAUD_REPORT_PUBLIC_KEYS, FRAUD_REPORT_PACKAGE_FORMAT } from './fraudMonthlyReport';
export type {
  FraudReportEnvironment,
  FraudReportPublicKey,
  FraudMonthlyReportVerification,
  VerifyFraudMonthlyReportOptions,
} from './fraudMonthlyReport';
export {
  verifyPasskeyEvidence,
  canonicalAct,
  actDigest,
  actAssertionChallenge,
  PASSKEY_EVIDENCE_FORMAT,
  ACT_SERIALIZATION_VERSION,
  ACT_CHALLENGE_LABEL,
} from './passkeyEvidence';
export type {
  PasskeyAct,
  PasskeyEvidenceReason,
  PasskeyEvidenceResult,
  VerifyPasskeyEvidenceOptions,
} from './passkeyEvidence';
export {
  verifyHumanAttestation,
  presentHumanAttestation,
  disclosureDigest,
  processSdJwtPayload,
  ATTESTATION_PUBLIC_KEYS,
  ATTESTATION_ISSUER,
  ATTESTATION_VCT,
  ATTESTATION_TYP,
  ATTESTATION_ALG,
  ATTESTATION_SD_ALG,
  ATTESTATION_MAX_VALIDITY_SECONDS,
  ATTESTATION_DIGEST_COUNT,
  ATTESTATION_IAT_SKEW_SECONDS,
  ATTESTATION_CLAIM_NAMES,
} from './attestation';
export type {
  AttestationClaimName,
  AttestationPublicKey,
  AttestationTestKey,
  AttestationVerifyReason,
  HumanAttestationVerifyResult,
  SdJwtProcessResult,
  VerifiedHumanAttestation,
  VerifyHumanAttestationOptions,
} from './attestation';
export {
  ACCOUNT_USAGE_LIMIT_REASON,
  SOURCE_QUEUED_REASON,
  SOURCE_QUEUE_EXPIRED_REASON,
  API_ERROR_CODES,
  API_ROUTES,
  DEFAULT_BASE_URL,
  LIMITS,
} from './core/contract';
export type { ApiErrorCode } from './core/contract';
export type * from './core/types';
// O login dos seus usuarios: verificacao do token de acesso e PKCE.
export {
  AccessTokenVerificationError,
  ACCESS_TOKEN_ALG,
  ACCESS_TOKEN_TYP,
  ACCESS_TOKEN_LEEWAY_S,
  JWKS_CACHE_TTL_MS,
  JWKS_UNKNOWN_KID_REFETCH_MS,
  jwksUrlFor,
} from './accessToken';
export type { AccessTokenClaims, AccessTokenFailure, VerifiedAccessToken, VerifyAccessTokenOptions } from './accessToken';
export { pkce, PKCE_METHOD, PKCE_VERIFIER_BYTES } from './pkce';
export type { PkcePair } from './pkce';
export { REFRESH_DEADLINE_MS, M2M_EXPIRY_MARGIN_MS } from './client';
export type { UploadedEsignatureDocument } from './client';
// A assinatura qualificada ICP-Brasil: os vocabularios fechados do pedido e da conferencia.
export {
  ESIGNATURE_REQUEST_STATUSES,
  ESIGNATURE_REQUEST_TERMINAL_STATUSES,
  ESIGNATURE_QUALIFIED_REASONS,
  ESIGNATURE_QUALIFIED_WEBHOOK_EVENT_TYPES,
  ESIGNATURE_DOCUMENT_STATES,
} from './core/contract';
