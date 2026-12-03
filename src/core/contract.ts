// A TABELA do contrato: espelho runtime do openapi.json da API, presa as interfaces
// de types.ts pelo PROPRIO tsc (shape<T>() cobre keyof T por completo e ainda confere quem e
// obrigatorio vs opcional pelos marcadores `?`). O gate tests/contract.gate.test.ts confere
// esta tabela contra o golden. Cadeia: golden <=> (jest) <=> SHAPES <=> (tsc) <=> interfaces.
import type {
  AccountDecision,
  PixPaymentDestinationInput,
  ActBlock,
  LinkActBlock,
  ActCurrency,
  AccountEvent,
  AccountEventDevice,
  EsignatureBlock,
  CreditRequest,
  CreditProduct,
  CreditAmortization,
  PayrollRegime,
  DeclaredIncomeBasis,
  BrUf,
  Capabilities,
  CapabilitiesContext,
  CapabilitiesPricing,
  CapabilityDecision,
  CapabilityModule,
  CapabilityModuleStatus,
  ConsultationAuthorizationBlock,
  UserAuthBlock,
  SourceInput,
  UserAuthIntent,
  UserAuthLocale,
  ConsultationScope,
  CreditRelationship,
  CreateLinkRequest,
  CreateSessionRequest,
  ScreeningCheckRequest,
  ScreeningCheckResponse,
  CreatePixPaymentRequest,
  PixPayment,
  PixPaymentCreated,
  RecordCreditOutcomesRequest,
  RecordCreditOutcomesResponse,
  CreateCreditAnalysisRequest,
  CreditAnalysis,
  CreditScorePerformance,
  CreditPortfolioDecision,
  CreditPortfolioDecisionCode,
  ApiKeySelfRevocation,
  CreditPortfolioDecisionList,
  CreditAuditPackage,
  CreditDeskAttachment,
  CreditDeskCase,
  CreditDeskCaseDetail,
  CreditDeskCaseKind,
  CreditDeskCaseList,
  CreditDeskCaseState,
  CreditDeskDecision,
  CreditDeskReasonCode,
  CreditScorePerformanceDrift,
  CreditScorePerformanceLine,
  CreditOutcomesInvalidError,
  PixPaymentStatus,
  PixPaymentFailureCode,
  PixPaymentAttemptCode,
  PixAccountType,
  PixPaymentWebhookEnvelope,
  PixPaymentPayer,
  SessionPixPaymentBlock,
  CreatePixDestinationRequest,
  PixDestination,
  PixDestinationCreated,
  PixDestinationSummary,
  PixDestinationList,
  PixDestinationPaymentList,
  PixDestinationEntry,
  PixDestinationEntryList,
  PixDestinationWebhookEnvelope,
  EsignatureDocument,
  EsignatureRequest,
  EsignatureVerification,
  EsignatureQualifiedWebhookData,
  EsignatureQualifiedWebhookEnvelope,
  PixOwnershipCheck,
  PixOwnershipWebhookEnvelope,
  BankAccountCheck,
  OpenFinanceConnection,
  OpenFinanceConnectionList,
  OpenFinanceConnectionWebhookData,
  BankAccountCheckWebhookEnvelope,
  CreditEngineWebhookEnvelope,
  CreditDeskCaseWebhookData,
  CreditReviewWebhookData,
  CreditPolicyChangeWebhookData,
  CreditPolicyExperimentWebhookData,
  CreditNotificationWebhookData,
  IpBlock,
  IpBlockWebhookEnvelope,
  EsignatureQualifiedCheckData,
  OpenFinanceCheckData,
  EsignatureRequestStatus,
  EsignatureQualifiedReason,
  EsignatureHolderKind,
  EsignatureDocumentState,
  SignedDocumentLink,
  VerifyEsignatureRequest,
  PixDestinationStatus,
  PixDestinationOwnership,
  PixDestinationEntryType,
  PixDestinationListParams,
  PixDestinationPaymentListParams,
  PixDestinationEntryListParams,
  AuthOrganizationGetParams,
  AuthOrganizationDomainListParams,
  AuthOrganizationDomainPage,
  AuthRefreshResponse,
  AuthRevokeRequest,
  AuthRevokeResponse,
  AuthIntrospectRequest,
  AuthIntrospectResponse,
  AuthTokenResponse,
  AuthTokenUser,
  AuthUser,
  AuthUserDeleted,
  AuthUserDetail,
  AuthUserList,
  AuthUserSessionsRevoked,
  AuthFaceReenrollRequest,
  AuthFaceReenrollGrant,
  AuthWaitlistEntry,
  AuthWaitlistList,
  AuditLogBatchRequest,
  AuditLogEvent,
  AuditLogEventList,
  AuditLogEventRequest,
  AuditLogExport,
  AuditLogExportRequest,
  AuditLogIngestResponse,
  AuditLogRetention,
  AuditLogRetentionRequest,
  AuditLogSchema,
  AuditLogSchemaRequest,
  AuthOrganization,
  AuthOrganizationCreateRequest,
  AuthOrganizationDomain,
  AuthPortalLink,
  AuthPortalLinkRequest,
  AuthSsoConnection,
  AuthUserUpdateRequest,
  FgaBatchCheckRequest,
  FgaBatchCheckResponse,
  FgaCheckRequest,
  FgaCheckResponse,
  FgaListObjectsRequest,
  FgaListObjectsResponse,
  FgaModelRequest,
  FgaModelResponse,
  FgaTupleKey,
  FgaTupleList,
  FgaWriteTuplesRequest,
  FgaWriteTuplesResponse,
  M2mTokenResponse,
  ScreeningPurpose,
  ScreeningResult,
  Environment,
  ErrorEnvelope,
  ExpectedAddress,
  ForeignEntityBlock,
  ForeignEntityOwner,
  IngestResponse,
  IngestCounters,
  IngestGateResult,
  StepUpBlock,
  KnownVerificationStatus,
  KnownWebhookEventType,
  LinkCreatedVia,
  MonitoringOption,
  PixDeviceBlock,
  PixDevicePlatform,
  PldActivityCode,
  PldAlertWebhookData,
  PldAlertWebhookEnvelope,
  PasskeyAssurance,
  PasskeyBoundBy,
  PasskeyRevokeReason,
  PasskeyWebhookData,
  PasskeyWebhookEnvelope,
  PasskeyWebhookStatus,
  PassiveLivenessBand,
  PassiveLivenessData,
  CreditDecisionData,
  DeclaredIncomeStatus,
  DocumentAuthenticityLevel,
  DocumentFindingCode,
  DocumentReadStatus,
  EmployerCheckCheckData,
  CompanyGroupCheckData,
  CompanyGroupDataStatus,
  CompanyGroupTruncation,
  EmploymentProofCheckData,
  RegistratoReportCheckData,
  CadinReportCheckData,
  CertificateUploadCheckData,
  CreditMonitoringCheckData,
  ClientCreditSourceCheckData,
  ClientCreditSourceStatus,
  FaceTokenCheckData,
  FaceTokenDecision,
  CreditMonitoringChangeKind,
  IncomeProofCheckData,
  CreditDecisionValue,
  CreditPdHorizonClass,
  CreditPdFusionRule,
  CreditPlanStopReason,
  CreditPlanSkipCause,
  CreditExperimentArm,
  CreditBureauRecommendationLevel,
  HouseScore,
  HouseScoreBand,
  HouseScoreUnscoredReason,
  CreditReasonCode,
  CreditIncomeBasisSource,
  CreditSourceStatus,
  CreditSourceOrigin,
  PassiveLivenessEvidenceLevel,
  PassiveLivenessMatchStatus,
  PassiveLivenessStatus,
  PassiveLivenessWarningCode,
  PassiveLivenessWarningSeverity,
  ActRejectedWebhookData,
  ActRejectedWebhookEnvelope,
  UserAuthWebhookData,
  UserAuthWebhookEnvelope,
  ScreeningCheckData,
  PldProfile,
  PldAlertKind,
  PldAlertSeverity,
  Recommendation,
  ReplayRequest,
  ReplayResponse,
  ReplayResult,
  RiskLevel,
  SessionMonitoringBlock,
  SessionPolicy,
  SessionPolicyOverride,
  SessionPolicySource,
  SessionStatus,
  StepUpFactor,
  StepUpReason,
  AttestationDisclosableClaim,
  GateVerdict,
  TransactionDevice,
  TransactionEvent,
  TransactionInstrument,
  UndeliveredEventType,
  UndeliveredWebhookEvent,
  VerificationLink,
  VerificationLinkStatus,
  VerificationSession,
  WebhookBillingWaived,
  WebhookData,
  WebhookEnvelope,
  WebhookEventList,
  WebhookEventCursorPage,
} from './types';

// Golden servers[0]; o gate confere a igualdade.
export const DEFAULT_BASE_URL = 'https://api.unifokal.com/v1';

// ── Rotas (superficie da chave secreta: toda rota publica dela, nada de inventar GET de verificacao) ──
export type Security = 'secret' | 'optional';

export interface ApiRoute {
  readonly method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  readonly path: string;
  readonly security: Security;
  /** true = o golden declara o header Idempotency-Key nesta rota (so a triagem avulsa). */
  readonly idempotencyKey: boolean;
}

export const API_ROUTES = {
  // 2026-09-03: `idempotencyKey: false`: a criacao de sessao deixou de ler header. O
  // `reference_id` (obrigatorio) e a chave, do lado do servidor.
  createSession: {
    method: 'POST',
    path: '/verification-sessions',
    security: 'secret',
    idempotencyKey: false,
  },
  createLink: { method: 'POST', path: '/verification-links', security: 'secret', idempotencyKey: false },
  listWebhookEvents: { method: 'GET', path: '/webhook-events', security: 'secret', idempotencyKey: false },
  replayWebhookEvents: {
    method: 'POST',
    path: '/webhook-events/replay',
    security: 'secret',
    idempotencyKey: false,
  },
  capabilities: { method: 'GET', path: '/capabilities', security: 'optional', idempotencyKey: false },
  // toda rota secreta usa a MESMA chave do ambiente (sem escopo, sem chave por operacao).
  // A triagem avulsa de PEP e sancoes por documento. Idempotency-Key obrigatoria (a repeticao reavalia sem cobrar de novo).
  screeningCheck: { method: 'POST', path: '/screening-checks', security: 'secret', idempotencyKey: true },
  // O pagamento por biometria. Sem header de idempotencia: o
  // `reference_id` do corpo e a chave, sem prazo.
  createPixPayment: { method: 'POST', path: '/pix-payments', security: 'secret', idempotencyKey: false },
  // A titularidade de conta por Pix de um centavo. Sem header: o
  // `reference_id` do corpo e a chave. O pagamento simulado so existe no sandbox.
  createPixOwnershipCheck: { method: 'POST', path: '/pix-ownership-checks', security: 'secret', idempotencyKey: false },
  getPixOwnershipCheck: { method: 'GET', path: '/pix-ownership-checks/{id}', security: 'secret', idempotencyKey: false },
  cancelPixOwnershipCheck: { method: 'POST', path: '/pix-ownership-checks/{id}/cancel', security: 'secret', idempotencyKey: false },
  simulatePixOwnershipPayment: { method: 'POST', path: '/sandbox/pix-ownership-checks/{id}/simulate-payment', security: 'secret', idempotencyKey: false },
  // A validacao de conta de destino antes de um pagamento. Sem header: o
  // `reference_id` do corpo e a chave.
  // a porta de API do Open Finance (a mesma chave secreta do ambiente; sem header de idempotencia: a
  // criacao nao cobra, a leitura cobra uma vez com chave unica no razao).
  createOpenFinanceConnection: { method: 'POST', path: '/open-finance/connections', security: 'secret', idempotencyKey: false },
  listOpenFinanceConnections: { method: 'GET', path: '/open-finance/connections', security: 'secret', idempotencyKey: false },
  getOpenFinanceConnection: { method: 'GET', path: '/open-finance/connections/{id}', security: 'secret', idempotencyKey: false },
  revokeOpenFinanceConnection: { method: 'DELETE', path: '/open-finance/connections/{id}', security: 'secret', idempotencyKey: false },
  createBankAccountCheck: { method: 'POST', path: '/bank-account-checks', security: 'secret', idempotencyKey: false },
  getBankAccountCheck: { method: 'GET', path: '/bank-account-checks/{id}', security: 'secret', idempotencyKey: false },
  // As contas de destino e o extrato. O cadastro e idempotente
  // pela identidade da conta, sem header; as quatro leituras usam a mesma chave.
  createPixDestination: { method: 'POST', path: '/pix-destinations', security: 'secret', idempotencyKey: false },
  listPixDestinations: { method: 'GET', path: '/pix-destinations', security: 'secret', idempotencyKey: false },
  getPixDestination: { method: 'GET', path: '/pix-destinations/{id}', security: 'secret', idempotencyKey: false },
  listPixDestinationPayments: { method: 'GET', path: '/pix-destinations/{id}/payments', security: 'secret', idempotencyKey: false },
  listPixDestinationEntries: { method: 'GET', path: '/pix-destinations/{id}/entries', security: 'secret', idempotencyKey: false },
  // O desfecho de pagamento do programa de desfecho do motor de credito. Sem header: o par analysis_id e period e a chave.
  recordCreditOutcomes: { method: 'POST', path: '/credit-outcomes', security: 'secret', idempotencyKey: false },
  // A API sincrona de credito e a reanalise. Idempotency-Key OBRIGATORIA no POST.
  createCreditAnalysis: { method: 'POST', path: '/credit-analyses', security: 'secret', idempotencyKey: true },
  getCreditAnalysis: { method: 'GET', path: '/credit-analyses/{id}', security: 'secret', idempotencyKey: false },
  // o pacote de auditoria da analise (cada leitura fica na trilha juridica com o SHA-256 do pacote).
  getCreditAnalysisAudit: { method: 'GET', path: '/credit-analyses/{id}/audit', security: 'secret', idempotencyKey: false },
  // a mesa de credito pela chave. O decide aceita Idempotency-Key (opcional no golden; o SDK sempre manda uma).
  listCreditDeskCases: { method: 'GET', path: '/credit-desk/cases', security: 'secret', idempotencyKey: false },
  getCreditDeskCase: { method: 'GET', path: '/credit-desk/cases/{id}', security: 'secret', idempotencyKey: false },
  decideCreditDeskCase: { method: 'POST', path: '/credit-desk/cases/{id}/decide', security: 'secret', idempotencyKey: true },
  // A medida do Score UNIFOKAL na sua carteira e o ultimo PSI do score.
  getCreditScorePerformance: { method: 'GET', path: '/credit-score/performance', security: 'secret', idempotencyKey: false },
  // a chave apresentada se revoga. Idempotente por natureza (chave ja revogada responde igual), sem header.
  selfRevokeApiKey: { method: 'POST', path: '/api-keys/self/revoke', security: 'secret', idempotencyKey: false },
  listCreditPortfolioDecisions: { method: 'GET', path: '/credit-portfolio-decisions', security: 'secret', idempotencyKey: false },
  getCreditPortfolioDecision: { method: 'GET', path: '/credit-portfolio-decisions/{id}', security: 'secret', idempotencyKey: false },
  // A assinatura qualificada ICP-Brasil: subir o PDF,
  // cancelar, ler, baixar e conferir.
  // the Idempotency-Key is required and keys the document (the same key = the same `esd_`).
  createEsignatureDocument: { method: 'POST', path: '/esignature/documents', security: 'secret', idempotencyKey: true },
  getEsignatureRequest: { method: 'GET', path: '/esignature/requests/{id}', security: 'secret', idempotencyKey: false },
  getSignedDocument: { method: 'GET', path: '/esignature/requests/{id}/signed-document', security: 'secret', idempotencyKey: false },
  cancelEsignatureRequest: { method: 'POST', path: '/esignature/requests/{id}/cancel', security: 'secret', idempotencyKey: false },
  verifyEsignature: { method: 'POST', path: '/esignature/verifications', security: 'secret', idempotencyKey: false },
  // O login dos seus usuarios. A chave secreta do ambiente; o client_credentials do cliente M2M vai com Basic, sem a chave.
  authToken: { method: 'POST', path: '/auth/token', security: 'secret', idempotencyKey: false },
  authRevoke: { method: 'POST', path: '/auth/revoke', security: 'secret', idempotencyKey: false },
  authIntrospect: { method: 'POST', path: '/auth/introspect', security: 'secret', idempotencyKey: false },
  authUsersList: { method: 'GET', path: '/auth/users', security: 'secret', idempotencyKey: false },
  authUsersGet: { method: 'GET', path: '/auth/users/{id}', security: 'secret', idempotencyKey: false },
  authUsersUpdate: { method: 'PATCH', path: '/auth/users/{id}', security: 'secret', idempotencyKey: false },
  authUsersDelete: { method: 'DELETE', path: '/auth/users/{id}', security: 'secret', idempotencyKey: false },
  authUsersUnlock: { method: 'POST', path: '/auth/users/{id}/unlock', security: 'secret', idempotencyKey: false },
  authUsersRevokeSessions: { method: 'POST', path: '/auth/users/{id}/sessions/revoke', security: 'secret', idempotencyKey: false },
  authUsersFaceReenroll: { method: 'POST', path: '/auth/users/{id}/face-reenroll', security: 'secret', idempotencyKey: false },
  authWaitlistList: { method: 'GET', path: '/auth/waitlist', security: 'secret', idempotencyKey: false },
  authWaitlistInvite: { method: 'POST', path: '/auth/waitlist/{id}/invite', security: 'secret', idempotencyKey: false },
  authWaitlistRevoke: { method: 'POST', path: '/auth/waitlist/{id}/revoke', security: 'secret', idempotencyKey: false },
  // A empresa do usuario final e o link do portal de admin (auth:organizations:read|write).
  authOrganizationsCreate: { method: 'POST', path: '/auth/organizations', security: 'secret', idempotencyKey: false },
  authOrganizationsGet: { method: 'GET', path: '/auth/organizations/{id}', security: 'secret', idempotencyKey: false },
  authOrganizationsListDomains: { method: 'GET', path: '/auth/organizations/{id}/domains', security: 'secret', idempotencyKey: false },
  authOrganizationsPortalLink: { method: 'POST', path: '/auth/organizations/{id}/portal-links', security: 'secret', idempotencyKey: false },
  // Os Audit Logs do seu app (a chave secreta do ambiente). A gravacao aceita Idempotency-Key (o mesmo corpo devolve o mesmo id).
  auditLogsIngest: { method: 'POST', path: '/audit-logs/events', security: 'secret', idempotencyKey: true },
  auditLogsList: { method: 'GET', path: '/audit-logs/events', security: 'secret', idempotencyKey: false },
  auditLogsExportCreate: { method: 'POST', path: '/audit-logs/exports', security: 'secret', idempotencyKey: false },
  auditLogsExportGet: { method: 'GET', path: '/audit-logs/exports/{id}', security: 'secret', idempotencyKey: false },
  auditLogsSchemaPut: { method: 'PUT', path: '/audit-logs/schemas/{action}', security: 'secret', idempotencyKey: false },
  auditLogsRetentionSet: { method: 'PUT', path: '/audit-logs/retention', security: 'secret', idempotencyKey: false },
  // A autorizacao fina (FGA): fga:check e fga:write.
  fgaCheck: { method: 'POST', path: '/fga/check', security: 'secret', idempotencyKey: false },
  fgaBatchCheck: { method: 'POST', path: '/fga/batch-check', security: 'secret', idempotencyKey: false },
  fgaReadTuples: { method: 'GET', path: '/fga/tuples', security: 'secret', idempotencyKey: false },
  fgaListObjects: { method: 'POST', path: '/fga/list-objects', security: 'secret', idempotencyKey: false },
  fgaWriteTuples: { method: 'POST', path: '/fga/tuples', security: 'secret', idempotencyKey: false },
  fgaWriteModel: { method: 'PUT', path: '/fga/model', security: 'secret', idempotencyKey: false },
} as const satisfies Record<string, ApiRoute>;

/**
 * Motivo de um check `pending` (`check_details[].reason`) quando as chamadas pagas da conta estao suspensas
 * pela UNIFOKAL (clausula 15.2 dos Termos; nao existe teto diario): `data` vem null e o modulo fica fora da
 * cobranca. O campo `reason` continua aberto: trate motivo desconhecido como
 * pendente, nunca como aprovado.
 */
export const ACCOUNT_USAGE_LIMIT_REASON = 'account_usage_limit';

/**
 * Motivo de um check `pending` (`check_details[].reason`) quando a consulta do modulo esta na fila da fonte: o
 * resultado chega por um novo webhook da mesma verificacao, sem reprocessar e sem cobranca a mais.
 */
export const SOURCE_QUEUED_REASON = 'source_queued';

/**
 * Motivo de um check `pending` (`check_details[].reason`) quando a fonte nao respondeu no prazo da fila: nada foi
 * cobrado pelo modulo e o reprocesso pelo painel continua disponivel.
 */
export const SOURCE_QUEUE_EXPIRED_REASON = 'source_queue_expired';

export const LIMITS = {
  /** POST /webhook-events/replay: 1..20 verification_ids unicos, ate 64 chars cada. */
  REPLAY_MAX_IDS: 20,
  REPLAY_ID_MAX_LENGTH: 64,
  /** reference_id (sessao e link): ate 255 chars. */
  REFERENCE_ID_MAX_LENGTH: 255,
  /** POST /verification-links: expires_in minimo 60s. */
  LINK_EXPIRES_MIN_SECONDS: 60,
  /** Envelope de webhook: schema_version const no golden. */
  WEBHOOK_SCHEMA_VERSION: 4,
  /** origin_tag (criacao de sessao): ate 64 chars, no alfabeto do padrao abaixo. */
  ORIGIN_TAG_MAX_LENGTH: 64,
  /** O MESMO padrao do golden e do CHECK do banco: comeca por letra ou digito, sem espaco nem arroba. */
  ORIGIN_TAG_PATTERN: '^[A-Za-z0-9][A-Za-z0-9._:-]{0,63}$',
  /** metadata (sessao e link): ate 20 chaves; chave ate 40 no padrao abaixo; valor de 1 a 500. */
  METADATA_MAX_KEYS: 20,
  METADATA_KEY_PATTERN: '^[A-Za-z0-9][A-Za-z0-9_.:-]{0,39}$',
  METADATA_VALUE_MAX_LENGTH: 500,
} as const;

// ── Codigos de erro (uniao de TODOS os responses.*.error.enum do golden; 95 hoje) ──
export type ApiErrorCode =
  // O login dos seus usuarios e a FGA.
  | 'external_id_conflict'
  | 'fga_filter_required'
  | 'fga_model_invalid'
  | 'fga_model_not_found'
  | 'fga_model_required'
  | 'fga_ref_invalid'
  | 'fga_resolution_limit'
  | 'fga_too_many_checks'
  | 'fga_too_many_tuples'
  | 'fga_tuple_invalid'
  | 'insufficient_balance'
  | 'invalid_client'
  | 'invalid_email'
  | 'invalid_grant'
  | 'invalid_phone'
  | 'invalid_scope'
  | 'invalid_target'
  | 'user_not_found'
  | 'user_pending'
  // O contrato do bloco `account_event`.
  | 'account_event_ip_not_public'
  | 'account_under_review'
  // A confirmacao fora de banda (`purpose: 'confirmation'` no link hospedado).
  | 'act_external_id_not_accepted'
  | 'act_external_id_required'
  | 'act_not_accepted'
  | 'act_required'
  | 'confirmation_rate_limited'
  | 'confirmation_requires_human_proof'
  | 'confirmation_unavailable'
  | 'expires_in_too_long_for_confirmation'
  | 'no_factor_enrolled'
  // As recusas da passkey na emissao do link comum.
  | 'passkey_bind_needs_authentication'
  | 'passkey_bind_needs_reproof'
  | 'passkey_not_enrolled'
  // O bloco `act` (sessao de prova e link de confirmacao): so em flow com `passkey`, a chave
  // desconhecida no bloco (400) e as seis regras semanticas do ato (422).
  | 'act_requires_passkey'
  | 'unknown_act_key'
  | 'act_hostile_char'
  | 'act_kind_invalid'
  | 'act_summary_invalid'
  | 'act_counterparty_invalid'
  | 'act_amount_invalid'
  | 'act_currency_invalid'
  // O texto do ato retirado por notificacao de conteudo nao volta em sessao nem em link novo (422).
  | 'content_removed_by_notice'
  // `cursor` que nao e um next_cursor da rota (GET /webhook-events).
  | 'invalid_cursor'
  // Transporte do corpo: JSON que nao se le (400) e corpo acima do teto (413),
  // devolvidos antes de qualquer rota em toda chamada com corpo.
  | 'invalid_json'
  | 'payload_too_large'
  | 'account_event_not_supported'
  | 'account_event_required'
  // Afericao de idade (ECA Digital): flow com `idade` em producao sem o canal de contestacao (Assist) ligado
  // (422), e o caminho de documento da afericao indisponivel no momento (503).
  | 'age_contest_channel_required'
  | 'age_document_path_unavailable'
  | 'already_settled'
  | 'amount_too_large'
  // Teto de valor por transacao do flow, configurado pela conta (422).
  | 'amount_above_flow_ceiling'
  // PLD/FT: pais da contraparte fora da lista fechada ISO 3166-1 alfa-2 (422).
  | 'counterparty_country_invalid'
  // O contrato do bloco `esignature`.
  | 'esignature_document_required'
  | 'esignature_not_supported'
  // O `document_id` do nivel qualificado na sessao e no link.
  | 'esignature_document_upload_required'
  | 'esignature_document_not_found'
  | 'esignature_document_hash_conflict'
  // As rotas /esignature da assinatura qualificada.
  | 'esignature_request_not_found'
  | 'esignature_request_not_signed'
  | 'esignature_request_not_cancelable'
  | 'esignature_verification_target_not_found'
  | 'esignature_document_not_uploaded'
  | 'document_too_large'
  // 503 com Retry-After: a conferencia esta fora agora (ServiceUnavailableError); o SDK repete sozinho.
  | 'esignature_verification_unavailable'
  // Teto duro de tentativas da mesma referencia (429 SEM Retry-After): nao repetir.
  | 'attempt_limit_reached'
  | 'batch_not_supported_for_gate'
  | 'batch_too_large'
  // the login session names neither the flow nor the account; the linked flow must be live.
  | 'flow_id_not_accepted'
  | 'reference_id_not_accepted'
  | 'linked_flow_not_live'
  // the release of a face re-enrollment.
  | 'face_reenroll_pending'
  | 'face_reenroll_unavailable'
  | 'user_not_active'
  | 'access_token_hint_invalid'
  // O contrato do bloco `consultation_authorization`.
  | 'consultation_authorization_not_supported'
  | 'consultation_authorization_required'
  | 'consultation_authorization_scope_mismatch'
  | 'consultation_authorization_term_invalid'
  // the flow collects the history authorization in the widget; the `credit_history` scope is refused.
  | 'credit_history_authorization_collected_by_widget'
  | 'credential_type_not_allowed'
  | 'credit_requester_unverified'
  | 'credit_purpose_required'
  // flow com `lawsuits` sem a finalidade da consulta de processos.
  | 'lawsuits_purpose_required'
  // `credit_monitoring: false` num flow sem o monitoramento de credito.
  | 'credit_monitoring_not_in_flow'
  | 'credit_relationship_not_supported'
  | 'credit_relationship_required'
  // o bloco `credit_request` do modulo `credit_decision`.
  | 'credit_request_invalid'
  | 'credit_request_not_supported'
  | 'credit_request_required'
  // Chave do `source_input` cujo modulo nao esta no flow.
  | 'source_input_not_supported'
  // o envio de desfecho (POST /credit-outcomes).
  | 'credit_outcomes_invalid'
  | 'credit_outcome_program_authorized_institution'
  // a API sincrona de credito e a reanalise (POST e GET /credit-analyses).
  | 'credit_analysis_in_progress'
  | 'credit_analysis_not_decided'
  | 'credit_analysis_not_found'
  | 'credit_decision_not_in_flow'
  | 'credit_document_missing'
  | 'credit_inquirer_unverified'
  | 'credit_reanalysis_subject_limit'
  // the holder asked a review of the live decision; answer it before a new analysis.
  | 'credit_review_open'
  | 'credit_desk_authority_insufficient'
  | 'credit_desk_case_claimed'
  | 'credit_desk_case_expired'
  | 'credit_desk_case_not_claimable'
  | 'credit_desk_case_not_claimed'
  | 'credit_desk_case_not_found'
  | 'credit_desk_check_unreadable'
  | 'credit_desk_legal_term_unknown'
  | 'credit_desk_limit_above_legal_term'
  | 'credit_desk_limit_above_request'
  | 'credit_desk_limit_not_allowed'
  | 'credit_desk_limit_required'
  | 'credit_desk_no_authority'
  | 'credit_desk_reason_mismatch'
  | 'credit_monitoring_not_found'
  | 'credit_portfolio_decision_not_found'
  | 'credit_review_already_resolved'
  | 'idempotency_key_required'
  | 'verification_erased'
  | 'verification_not_approved'
  | 'verification_not_found'
  | 'currency_not_supported'
  // O contrato do bloco `foreign_entity` (modulo `kyb_foreign`).
  | 'foreign_entity_lei_invalid'
  | 'foreign_entity_not_supported'
  | 'foreign_entity_required'
  | 'foreign_entity_too_many_owners'
  // `face_reauth`: matricula ausente/travada e documento bloqueado.
  | 'document_blocklisted'
  | 'email_not_verified'
  | 'email_not_accepted'
  | 'enrollment_locked'
  // the face_reauth compared by face_token.
  | 'face_token_locked'
  | 'face_token_not_found'
  | 'face_token_requires_face_reauth'
  | 'enrollment_not_found'
  | 'environment_mismatch'
  | 'event_too_old'
  // `expected_address` num flow sem `address_ocr`.
  | 'expected_address_not_supported'
  | 'expires_in_too_long'
  | 'external_id_required'
  | 'flow_not_found'
  | 'flow_not_live'
  | 'idempotency_conflict'
  | 'idempotency_key_reuse'
  | 'insufficient_credit'
  | 'invalid_api_key'
  // flow com modulo que le midia que nao captura (`face` sem documento): 422 na sessao e no link.
  | 'module_dependency_violation'
  | 'organization_suspended'
  // `origin_tag` junto do bloco de transacao (422): a ingestao nao tem
  // jornada a rotular.
  | 'origin_tag_not_supported'
  // `metadata` junto do bloco de transacao (422): a ingestao nao devolve sessao.
  | 'metadata_not_supported'
  // `metadata` acima de 15872 bytes em JSON UTF-8 (422), na sessao e no link.
  | 'metadata_too_large'
  | 'pending_lifecycle_not_enabled'
  // Loosening the flow `allow_pep` per session without the flow permission (422).
  | 'pep_override_not_enabled'
  | 'phone_not_accepted'
  | 'pii_shaped_value'
  // O contrato do bloco `pix_device`.
  | 'pix_device_module_not_in_flow'
  | 'pix_device_reference_required'
  | 'pix_device_required'
  // PLD/FT: bloco `pld_profile` com campo fora do formato (422), e o bloco num flow sem o modulo que o
  // consome (`pld_risk` na sessao, `pld_monitor` na ingestao): recusado, nunca aceito e ignorado.
  | 'pld_profile_invalid'
  | 'pld_profile_not_supported'
  | 'policy_module_not_in_flow'
  | 'policy_ubo_cap_above_flow'
  | 'rate_limited'
  | 'reauth_rate_limited'
  // The `reference_id` is on the organization blocklist for the flow; the session is not born (422).
  | 'reference_blocklisted'
  | 'reference_id_charset'
  | 'reference_id_required'
  // return_url https com host fora da lista de destinos do ambiente (400).
  | 'return_url_not_allowed'
  | 'sandbox_limit_reached'
  // O contrato do bloco `session_monitoring`.
  | 'session_monitoring_not_supported'
  // Flow cujo modulo de sistema so recebe alerta do monitoramento
  // transacional nao aceita sessao nem link (422).
  | 'session_not_supported'
  // Liquidacao ou reversao que chega com `status: pending` (422).
  | 'settlement_status_invalid'
  | 'test_key_used_in_production'
  | 'transaction_conflict'
  | 'transaction_not_supported'
  | 'transaction_required'
  // Chave desconhecida nos blocos fechados `policy` / `monitoring` (400).
  | 'unknown_consultation_authorization_key'
  // O bloco `foreign_entity` do modulo `kyb_foreign`: as chaves desconhecidas do bloco e
  // do item de beneficiario final.
  | 'unknown_foreign_entity_key'
  | 'unknown_beneficial_owner_key'
  // O bloco `esignature` do modulo de assinatura.
  | 'unknown_esignature_key'
  // o bloco `credit_request` (chave desconhecida recusada com nome).
  | 'unknown_credit_request_key'
  // O bloco `source_input` (chave desconhecida recusada com nome).
  | 'unknown_source_input_key'
  | 'unknown_monitoring_key'
  | 'unknown_policy_key'
  | 'unknown_settles_reference'
  | 'validation_error'
  // auth 26.3 S9 e 26.5: empresas do usuario final e Audit Logs.
  | 'audit_batch_size'
  | 'audit_export_limit'
  | 'audit_export_not_found'
  | 'audit_export_range'
  | 'audit_metadata_invalid'
  | 'audit_occurred_at_future'
  | 'audit_occurred_at_too_old'
  | 'audit_schema_mismatch'
  | 'consumer_domain'
  | 'domain_taken'
  | 'external_id_taken'
  | 'idempotency_key_reused'
  | 'invalid_domain'
  | 'organization_not_found'
  | 'retention_months_invalid'
  | 'retention_only_increases'
  | 'sandbox_retention_fixed'
  // a lista de espera do cadastro.
  | 'waitlist_entry_closed'
  | 'waitlist_entry_not_found'
  | 'waitlist_invite_revoke_first'
  | 'window_too_long'
  // A triagem avulsa (POST /screening-checks).
  | 'invalid_cnpj'
  | 'invalid_cpf'
  | 'ip_not_allowed'
  | 'lookup_in_progress'
  | 'module_not_priced'
  | 'onboarding_required'
  | 'screening_birth_date_invalid'
  | 'screening_birth_date_not_supported'
  | 'screening_name_invalid'
  | 'screening_name_too_long'
  // O pagamento por biometria (POST /pix-payments).
  | 'destination_not_ready'
  | 'destination_not_registered'
  | 'destination_required'
  | 'flow_without_pix_payment'
  | 'institution_unknown'
  | 'module_provider_unconfigured'
  | 'pix_unavailable'
  | 'webhook_required'
  // As leituras das contas de destino (GET /pix-destinations/{id}...): conta de outra organizacao, do outro ambiente
  // ou inexistente, sem oraculo.
  | 'pix_destination_not_found'
  // a webhook_url da chamada que nao pode receber entrega.
  | 'webhook_url_invalid'
  // O bloco `pix_payment` da criacao de sessao.
  | 'pix_amount_required'
  | 'pix_ownership_payer_required'
  | 'pix_payment_module_not_in_flow'
  // A titularidade por Pix de um centavo (criar, ler, cancelar e o pagamento simulado do sandbox).
  | 'flow_without_pix_ownership'
  | 'payer_invalid'
  | 'pix_ownership_check_not_found'
  | 'pix_ownership_not_cancelable'
  | 'pix_ownership_not_payable'
  | 'pix_ownership_unavailable'
  | 'sandbox_only'
  | 'simulation_not_available'
  // A validacao de conta de destino (criar e ler).
  | 'bank_account_check_unavailable'
  | 'bank_account_check_not_found'
  | 'account_rejected_by_provider'
  // a porta de API do Open Finance.
  | 'invalid_document'
  | 'invalid_representative_document'
  | 'subject_type_mismatch'
  | 'verified_document_missing'
  | 'document_mismatch'
  | 'open_finance_connection_not_found'
  | 'open_finance_connection_busy';

// exhaustive<T>() (padrao spec.model.ts): valor a mais NAO COMPILA (nao pertence a union),
// valor a menos NAO COMPILA (a union nao e coberta). O typecheck e o teste.
function exhaustive<T extends string>() {
  return <A extends readonly T[]>(values: A & ([T] extends [A[number]] ? A : never)): A => values;
}

export const API_ERROR_CODES = exhaustive<ApiErrorCode>()([
  'external_id_conflict',
  'fga_filter_required',
  'fga_model_invalid',
  'fga_model_not_found',
  'fga_model_required',
  'fga_ref_invalid',
  'fga_resolution_limit',
  'fga_too_many_checks',
  'fga_too_many_tuples',
  'fga_tuple_invalid',
  'insufficient_balance',
  'invalid_client',
  'invalid_email',
  'invalid_grant',
  'invalid_phone',
  'invalid_scope',
  'invalid_target',
  'user_not_found',
  'user_pending',
  'account_event_ip_not_public',
  'account_under_review',
  'act_external_id_not_accepted',
  'act_external_id_required',
  'act_not_accepted',
  'act_required',
  'confirmation_rate_limited',
  'confirmation_requires_human_proof',
  'confirmation_unavailable',
  'expires_in_too_long_for_confirmation',
  'no_factor_enrolled',
  'passkey_bind_needs_authentication',
  'passkey_bind_needs_reproof',
  'passkey_not_enrolled',
  'act_requires_passkey',
  'unknown_act_key',
  'act_hostile_char',
  'act_kind_invalid',
  'act_summary_invalid',
  'act_counterparty_invalid',
  'act_amount_invalid',
  'act_currency_invalid',
  'content_removed_by_notice',
  'invalid_cursor',
  'invalid_json',
  'payload_too_large',
  'account_event_not_supported',
  'account_event_required',
  'age_contest_channel_required',
  'age_document_path_unavailable',
  'already_settled',
  'amount_too_large',
  'amount_above_flow_ceiling',
  'counterparty_country_invalid',
  'esignature_document_required',
  'esignature_not_supported',
  'esignature_document_upload_required',
  'esignature_document_not_found',
  'esignature_document_hash_conflict',
  'esignature_request_not_found',
  'esignature_request_not_signed',
  'esignature_request_not_cancelable',
  'esignature_verification_target_not_found',
  'esignature_document_not_uploaded',
  'document_too_large',
  'esignature_verification_unavailable',
  'attempt_limit_reached',
  'batch_not_supported_for_gate',
  'batch_too_large',
  'flow_id_not_accepted',
  'reference_id_not_accepted',
  'linked_flow_not_live',
  'face_reenroll_pending',
  'face_reenroll_unavailable',
  'user_not_active',
  'access_token_hint_invalid',
  // The source_input block of the session (it was missing from the list; the type already had them).
  'source_input_not_supported',
  'unknown_source_input_key',
  'consultation_authorization_not_supported',
  'consultation_authorization_required',
  'consultation_authorization_scope_mismatch',
  'consultation_authorization_term_invalid',
  'credit_history_authorization_collected_by_widget',
  'credential_type_not_allowed',
  'credit_requester_unverified',
  'credit_purpose_required',
  'lawsuits_purpose_required',
  'credit_monitoring_not_in_flow',
  'credit_relationship_not_supported',
  'credit_relationship_required',
  'credit_request_invalid',
  'credit_request_not_supported',
  'credit_request_required',
  'credit_outcomes_invalid',
  'credit_outcome_program_authorized_institution',
  'credit_analysis_in_progress',
  'credit_analysis_not_decided',
  'credit_analysis_not_found',
  'credit_decision_not_in_flow',
  'credit_document_missing',
  'credit_inquirer_unverified',
  'credit_reanalysis_subject_limit',
  'credit_review_open',
  'credit_desk_authority_insufficient',
  'credit_desk_case_claimed',
  'credit_desk_case_expired',
  'credit_desk_case_not_claimable',
  'credit_desk_case_not_claimed',
  'credit_desk_case_not_found',
  'credit_desk_check_unreadable',
  'credit_desk_legal_term_unknown',
  'credit_desk_limit_above_legal_term',
  'credit_desk_limit_above_request',
  'credit_desk_limit_not_allowed',
  'credit_desk_limit_required',
  'credit_desk_no_authority',
  'credit_desk_reason_mismatch',
  'credit_monitoring_not_found',
  'credit_portfolio_decision_not_found',
  'credit_review_already_resolved',
  'idempotency_key_required',
  'verification_erased',
  'verification_not_approved',
  'verification_not_found',
  'currency_not_supported',
  'foreign_entity_lei_invalid',
  'foreign_entity_not_supported',
  'foreign_entity_required',
  'foreign_entity_too_many_owners',
  'document_blocklisted',
  'email_not_verified',
  'email_not_accepted',
  'enrollment_locked',
  'enrollment_not_found',
  'face_token_locked',
  'face_token_not_found',
  'face_token_requires_face_reauth',
  'environment_mismatch',
  'event_too_old',
  'expected_address_not_supported',
  'expires_in_too_long',
  'external_id_required',
  'flow_not_found',
  'flow_not_live',
  'idempotency_conflict',
  'idempotency_key_reuse',
  'insufficient_credit',
  'invalid_api_key',
  'module_dependency_violation',
  'organization_suspended',
  'origin_tag_not_supported',
  'metadata_not_supported',
  'metadata_too_large',
  'pending_lifecycle_not_enabled',
  'pep_override_not_enabled',
  'phone_not_accepted',
  'pii_shaped_value',
  'pix_device_module_not_in_flow',
  'pix_device_reference_required',
  'pix_device_required',
  'pld_profile_invalid',
  'pld_profile_not_supported',
  'policy_module_not_in_flow',
  'policy_ubo_cap_above_flow',
  'rate_limited',
  'reauth_rate_limited',
  'reference_blocklisted',
  'reference_id_charset',
  'reference_id_required',
  'return_url_not_allowed',
  'sandbox_limit_reached',
  'session_monitoring_not_supported',
  'session_not_supported',
  'settlement_status_invalid',
  'test_key_used_in_production',
  'transaction_conflict',
  'transaction_not_supported',
  'transaction_required',
  'unknown_consultation_authorization_key',
  'unknown_foreign_entity_key',
  'unknown_beneficial_owner_key',
  'unknown_esignature_key',
  'unknown_credit_request_key',
  'unknown_monitoring_key',
  'unknown_policy_key',
  'unknown_settles_reference',
  'validation_error',
  'audit_batch_size',
  'audit_export_limit',
  'audit_export_not_found',
  'audit_export_range',
  'audit_metadata_invalid',
  'audit_occurred_at_future',
  'audit_occurred_at_too_old',
  'audit_schema_mismatch',
  'consumer_domain',
  'domain_taken',
  'external_id_taken',
  'idempotency_key_reused',
  'invalid_domain',
  'organization_not_found',
  'retention_months_invalid',
  'retention_only_increases',
  'sandbox_retention_fixed',
  'waitlist_entry_closed',
  'waitlist_entry_not_found',
  'waitlist_invite_revoke_first',
  'window_too_long',
  // A triagem avulsa (POST /screening-checks).
  'invalid_cnpj',
  'invalid_cpf',
  'ip_not_allowed',
  'lookup_in_progress',
  'module_not_priced',
  'onboarding_required',
  'screening_birth_date_invalid',
  'screening_birth_date_not_supported',
  'screening_name_invalid',
  'screening_name_too_long',
  // O pagamento por biometria (POST /pix-payments).
  'destination_not_ready',
  'destination_not_registered',
  'destination_required',
  'flow_without_pix_payment',
  'institution_unknown',
  'module_provider_unconfigured',
  'pix_unavailable',
  'webhook_required',
  'pix_destination_not_found',
  'webhook_url_invalid',
  // O bloco `pix_payment` da criacao de sessao.
  'pix_amount_required',
  'pix_ownership_payer_required',
  'pix_payment_module_not_in_flow',
  // A titularidade por Pix de um centavo (criar, ler, cancelar e o pagamento simulado do sandbox).
  'flow_without_pix_ownership',
  'payer_invalid',
  'pix_ownership_check_not_found',
  'pix_ownership_not_cancelable',
  'pix_ownership_not_payable',
  'pix_ownership_unavailable',
  'sandbox_only',
  'simulation_not_available',
  // A validacao de conta de destino (criar e ler).
  'bank_account_check_unavailable',
  'bank_account_check_not_found',
  'account_rejected_by_provider',
  // a porta de API do Open Finance.
  'invalid_document',
  'invalid_representative_document',
  'subject_type_mismatch',
  'verified_document_missing',
  'document_mismatch',
  'open_finance_connection_not_found',
  'open_finance_connection_busy',
] as const);

// ── Enums presos as unions de types.ts (tsc) e ao golden (gate) ──────────────
export const ENVIRONMENTS = exhaustive<Environment>()(['sandbox', 'production'] as const);
// A finalidade fechada e a classe da resposta da triagem avulsa.
// O pagamento por biometria (POST /pix-payments).
export const PIX_PAYMENT_STATUSES = exhaustive<PixPaymentStatus>()([
  'awaiting_verification',
  'awaiting_payer',
  'processing',
  'succeeded',
  'failed',
  'expired',
  'refunded',
] as const);
export const PIX_PAYMENT_FAILURE_CODES = exhaustive<PixPaymentFailureCode>()([
  'destination_rejected',
  'pix_unavailable',
  'canceled',
  'bank_rejected',
  'expired',
  'verification_not_approved',
  'destination_revoked',
] as const);
export const PIX_PAYMENT_ATTEMPT_CODES = exhaustive<PixPaymentAttemptCode>()([
  'not_completed_by_payer',
  'bank_unavailable',
  'same_account',
  'unknown',
] as const);
export const PIX_ACCOUNT_TYPES = exhaustive<PixAccountType>()(['checking', 'savings'] as const);
// As contas de destino e o extrato (GET e POST /pix-destinations).
export const PIX_DESTINATION_STATUSES = exhaustive<PixDestinationStatus>()(['active', 'revoked'] as const);
export const PIX_DESTINATION_OWNERSHIPS = exhaustive<PixDestinationOwnership>()(['organization', 'third_party'] as const);
export const PIX_DESTINATION_ENTRY_TYPES = exhaustive<PixDestinationEntryType>()(['credit', 'refund'] as const);

export const SCREENING_PURPOSES = exhaustive<ScreeningPurpose>()([
  'customer_onboarding',
  'customer_review',
  'customer_related_party',
  'employee_partner_or_supplier',
  'transaction_counterparty',
] as const);
export const SCREENING_RESULTS = exhaustive<ScreeningResult>()([
  'match',
  'possible_match',
  'no_match',
  'unavailable',
] as const);
export const SESSION_STATUSES = exhaustive<SessionStatus>()([
  'requires_input',
  'processing',
  'completed',
  'expired',
] as const);
export const VERIFICATION_LINK_STATUSES = exhaustive<VerificationLinkStatus>()([
  'pending',
  'opened',
  'consumed',
  'expired',
  'revoked',
] as const);
export const LINK_CREATED_VIA = exhaustive<LinkCreatedVia>()(['api', 'dashboard'] as const);
export const UNDELIVERED_EVENT_TYPES = exhaustive<UndeliveredEventType>()([
  'completed',
  'blocked',
  'failed',
  'pending',
  'monitoring',
  'test',
  'pix_device_revoked',
  'subject_erased',
  // Eventos da prova de humano (vinculo e revogacao da passkey, ato recusado).
  'passkey_bound',
  'passkey_revoked',
  'act_rejected',
  'pld_alert_created',
  // O aviso por etapa de que o link hospedado foi resgatado.
  'verification_link_claimed',
  // Autenticacao do usuario final.
  'user_created',
  'user_updated',
  'user_deleted',
  'user_locked',
  'user_unlocked',
  'user_face_reenroll_authorized',
  'user_face_reenrolled',
  'auth_suspicious_sign_in',
  'auth_refresh_reuse_detected',
  'auth_compromised_password',
  // O pagamento por biometria.
  'pix_payment_succeeded',
  'pix_payment_failed',
  'pix_payment_expired',
  'pix_payment_refunded',
  // As contas de destino do pagamento por biometria.
  'pix_destination_available',
  'pix_destination_revoked',
  // A assinatura qualificada ICP-Brasil.
  'esignature_qualified_signed',
  'esignature_qualified_failed',
  'esignature_qualified_expired',
  // A titularidade de conta por Pix de um centavo.
  'pix_ownership_matched',
  'pix_ownership_mismatched',
  'pix_ownership_expired',
  'pix_ownership_unresolved',
  'pix_ownership_refunded',
  'pix_ownership_review_required',
  // A validacao de conta de destino.
  'bank_account_check_valid',
  'bank_account_check_invalid',
  'bank_account_check_inconclusive',
  // O fechamento de um caso de fraude.
  'fraud_case_closed',
  'pld_filing_updated',
  // O bloqueio de um IP na sua organizacao e a liberacao dele.
  'ip_blocked',
  'ip_unblocked',
  // O aviso do monitoramento continuo de credito.
  'credit_monitoring',
  // A redecisao da politica de carteira com outra decisao.
  'credit_portfolio',
  // Os fatos do motor de credito fora da verificacao (caso da mesa, revisao, politica, aviso por regra).
  'credit_desk_case_opened',
  'credit_desk_case_assigned',
  'credit_desk_case_claimed',
  'credit_desk_case_decided',
  'credit_desk_case_expired',
  'credit_desk_case_sla_breached',
  'credit_review_requested',
  'credit_review_resolved',
  'credit_policy_activated',
  'credit_policy_rolled_back',
  'credit_policy_experiment_started',
  'credit_policy_experiment_paused',
  'credit_policy_experiment_ended',
  'credit_desk_case_released',
  'credit_policy_experiment_resumed',
  'credit_notification_triggered',
  'open_finance_completed',
  'open_finance_failed',
  'open_finance_declined',
  'open_finance_revoked',
] as const);
export const CAPABILITY_MODULE_STATUSES = exhaustive<CapabilityModuleStatus>()([
  'available',
  'coming_soon',
] as const);
export const CAPABILITY_DECISIONS = exhaustive<CapabilityDecision>()(['decisive', 'informational'] as const);
export const CAPABILITIES_PRICING = exhaustive<CapabilitiesPricing>()(['list', 'contract'] as const);
/** O veredito, o fator e o motivo do step-up do Gate Transacional (`IngestResponse.transaction_gate`). */
export const GATE_VERDICTS = exhaustive<GateVerdict>()(['allow', 'review', 'step_up', 'deny'] as const);
export const STEP_UP_FACTORS = exhaustive<StepUpFactor>()(['passkey', 'face_reauth', 'passkey_e_face_reauth'] as const);
export const STEP_UP_REASONS = exhaustive<StepUpReason>()([
  'no_factor_enrolled',
  'factor_locked',
  'step_up_not_configured',
  'step_up_flow_not_live',
  'insufficient_credit',
  'step_up_rate_limited',
  'step_up_unavailable',
  'step_up_closed',
  'step_up_sandbox',
] as const);
/** As afirmacoes divulgaveis do atestado de humano verificado (`data.attestation.disclosable`). */
export const ATTESTATION_DISCLOSABLE_CLAIMS = exhaustive<AttestationDisclosableClaim>()([
  'sub',
  'liveness',
  'unique_in_service',
  'legal_age',
] as const);
/** Por que o alerta de monitoramento saiu sem cobranca (`data.billing.waived`). */
export const WEBHOOK_BILLING_WAIVED = exhaustive<WebhookBillingWaived>()(['above_volume', 'no_credit', 'rule_anomaly'] as const);
export const RISK_LEVELS = exhaustive<RiskLevel>()(['low', 'medium', 'high'] as const);
export const RECOMMENDATIONS = exhaustive<Recommendation>()(['approve', 'review', 'decline'] as const);
export const VERIFICATION_STATUSES = exhaustive<KnownVerificationStatus>()([
  'pending',
  'approved',
  'denied',
  'blocked',
  'failed',
  'review',
  // Credencia Serpro/SENATRAN 9383/2026: recusa de consentimento na tela do widget.
  'consent_declined',
] as const);
export const WEBHOOK_EVENT_TYPES = exhaustive<KnownWebhookEventType>()([
  'verification.completed',
  'verification.blocked',
  'verification.failed',
  'verification.pending',
  'verification.monitoring',
  'verification.test',
  'verification.pix_device_revoked',
  // LGPD art. 18, paragrafo 6: o dado de titular daquela verificacao foi APAGADO do lado da UNIFOKAL.
  'verification.subject_erased',
  // Eventos cujo agregado nao e a verificacao (passkey do titular, ato recusado).
  'passkey.bound',
  'passkey.revoked',
  'act.rejected',
  'verification.verification_link_claimed',
  // O monitoramento continuo de credito viu uma mudanca no titular (o `data` e a verificacao filha do ciclo).
  'verification.credit_monitoring',
  'verification.credit_portfolio',
] as const);
// Os eventos que viajam no `WebhookEnvelope` (o `data` e uma verificacao). Os tres da prova de humano tem
// envelope proprio (PasskeyWebhookEnvelope, ActRejectedWebhookEnvelope), e o aviso de PLD/FT tambem.
export const SUBJECT_WEBHOOK_EVENT_TYPES = ['passkey.bound', 'passkey.revoked', 'act.rejected'] as const;
export const VERIFICATION_WEBHOOK_EVENT_TYPES = WEBHOOK_EVENT_TYPES.filter(
  (t) => !(SUBJECT_WEBHOOK_EVENT_TYPES as readonly string[]).includes(t),
);
export const PASSKEY_WEBHOOK_EVENT_TYPES = exhaustive<PasskeyWebhookEnvelope['event']>()([
  'passkey.bound',
  'passkey.revoked',
] as const);
export const PIX_PAYMENT_WEBHOOK_EVENT_TYPES = exhaustive<PixPaymentWebhookEnvelope['event']>()([
  'pix_payment.succeeded',
  'pix_payment.failed',
  'pix_payment.expired',
  'pix_payment.refunded',
] as const);
export const PIX_OWNERSHIP_WEBHOOK_EVENT_TYPES = exhaustive<PixOwnershipWebhookEnvelope['event']>()([
  'pix_ownership.matched',
  'pix_ownership.mismatched',
  'pix_ownership.expired',
  'pix_ownership.unresolved',
  'pix_ownership.refunded',
  'pix_ownership.review_required',
] as const);
export const BANK_ACCOUNT_CHECK_WEBHOOK_EVENT_TYPES = exhaustive<BankAccountCheckWebhookEnvelope['event']>()([
  'bank_account_check.valid',
  'bank_account_check.invalid',
  'bank_account_check.inconclusive',
] as const);
export const CREDIT_ENGINE_WEBHOOK_EVENT_TYPES = exhaustive<CreditEngineWebhookEnvelope['event']>()([
  'credit_desk_case.opened',
  'credit_desk_case.assigned',
  'credit_desk_case.claimed',
  'credit_desk_case.released',
  'credit_desk_case.decided',
  'credit_desk_case.expired',
  'credit_desk_case.sla_breached',
  'credit_review.requested',
  'credit_review.resolved',
  'credit_policy.activated',
  'credit_policy.rolled_back',
  'credit_policy.experiment_started',
  'credit_policy.experiment_paused',
  'credit_policy.experiment_resumed',
  'credit_policy.experiment_ended',
  'credit_notification.triggered',
  'open_finance.completed',
  'open_finance.failed',
  'open_finance.declined',
  'open_finance.revoked',
] as const);
export const CREDIT_ENGINE_WEBHOOK_DATA_OBJECTS = exhaustive<CreditEngineWebhookEnvelope['data']['object']>()([
  'credit_desk_case',
  'credit_review',
  'credit_policy_change',
  'credit_policy_experiment',
  'credit_notification',
  'open_finance_connection',
] as const);
export const BANK_ACCOUNT_CHECK_STATUSES = exhaustive<BankAccountCheck['status']>()([
  'created',
  'pending',
  'valid',
  'invalid',
  'inconclusive',
  'failed_to_send',
] as const);
export const ESIGNATURE_QUALIFIED_WEBHOOK_EVENT_TYPES = exhaustive<EsignatureQualifiedWebhookEnvelope['event']>()([
  'esignature.qualified_signed',
  'esignature.qualified_failed',
  'esignature.qualified_expired',
] as const);
// A assinatura qualificada ICP-Brasil (/esignature): os vocabularios fechados do pedido e da conferencia.
export const ESIGNATURE_REQUEST_STATUSES = exhaustive<EsignatureRequestStatus>()([
  'created',
  'awaiting_signer',
  'signed',
  'failed',
  'expired',
  'canceled',
] as const);
/** Os estados de que o pedido nunca sai. */
export const ESIGNATURE_REQUEST_TERMINAL_STATUSES: readonly EsignatureRequestStatus[] = ['signed', 'failed', 'expired', 'canceled'];
export const ESIGNATURE_QUALIFIED_REASONS = exhaustive<EsignatureQualifiedReason>()([
  'no_qualified_certificate',
  'document_hash_mismatch',
  'document_encrypted',
  'document_has_scripts',
  'certificate_holder_mismatch',
  'certificate_not_for_signature',
  'certificate_invalid',
  'user_denied',
  'provider_unavailable',
  'expired',
  'canceled',
] as const);
export const ESIGNATURE_HOLDER_KINDS = exhaustive<EsignatureHolderKind>()(['pf', 'pj'] as const);
export const ESIGNATURE_DOCUMENT_STATES = exhaustive<EsignatureDocumentState>()([
  'approved_strict',
  'approved_lta',
  'rejected',
  'modified_after_signing',
  'indeterminate',
  'absent',
] as const);
export const ESIGNATURE_SIGNATURE_STATES = ['approved', 'rejected', 'indeterminate'] as const;
export const PIX_DESTINATION_WEBHOOK_EVENT_TYPES = exhaustive<PixDestinationWebhookEnvelope['event']>()([
  'pix_destination.available',
  'pix_destination.revoked',
] as const);
// os eventos do Bloqueio de IP suspeito e os vocabularios fechados do objeto `ip_block`.
export const IP_BLOCK_WEBHOOK_EVENT_TYPES = exhaustive<IpBlockWebhookEnvelope['event']>()([
  'network.ip_blocked',
  'network.ip_unblocked',
] as const);
export const IP_BLOCK_ACTIONS = exhaustive<IpBlock['action']>()(['block', 'challenge'] as const);
export const IP_BLOCK_CLASSES = exhaustive<IpBlock['class']>()(['benign', 'recon', 'auth_abuse', 'exploitation', 'anonymizer'] as const);
export const IP_BLOCK_REASONS = exhaustive<IpBlock['reasons'][number]>()([
  'house_ban',
  'org_ban',
  'community_blocklist',
  'drop_list',
  'tor_exit',
  'anonymous_network_label',
  'vendor_proxy',
  'vendor_vpn',
  'vendor_recent_abuse',
  'hosting_network',
  'otp_failures',
  'attempt_limit_refusals',
  'liveness_failures',
  'session_burst',
  'shared_range_challenge',
  'allowlisted',
] as const);
export const PASSKEY_WEBHOOK_STATUSES = exhaustive<PasskeyWebhookStatus>()(['active', 'revoked'] as const);
// O modulo `passive_liveness` (B-L1): os vocabularios fechados do bloco publico.
export const PASSIVE_LIVENESS_STATUSES = exhaustive<PassiveLivenessStatus>()(['approved', 'declined', 'recapture', 'review'] as const);
export const PASSIVE_LIVENESS_BANDS = exhaustive<PassiveLivenessBand>()(['real', 'ambiguous', 'spoof'] as const);
export const PASSIVE_LIVENESS_EVIDENCE_LEVELS = exhaustive<PassiveLivenessEvidenceLevel>()(['sequence', 'single_image'] as const);
export const PASSIVE_LIVENESS_MATCH_STATUSES = exhaustive<PassiveLivenessMatchStatus>()(
  ['match', 'no_match', 'not_requested', 'unavailable'] as const,
);
export const PASSIVE_LIVENESS_MATCH_REFERENCES = ['document'] as const;
export const PASSIVE_LIVENESS_WARNING_CODES = exhaustive<PassiveLivenessWarningCode>()([
  'no_face_detected',
  'multiple_faces',
  'low_face_quality',
  'presentation_attack',
  'liveness_ambiguous',
  'face_mismatch',
  'match_reference_missing',
  'single_image_evidence',
  'face_in_blocklist',
] as const);
// os vocabularios fechados do bloco `data` do `credit_decision`.
export const CREDIT_DECISION_VALUES = exhaustive<CreditDecisionValue>()(['approved', 'review', 'declined'] as const);
// os vocabularios dos blocos `data` dos modulos de documento do titular.
export const DOCUMENT_READ_STATUSES = exhaustive<DocumentReadStatus>()(['delivered', 'declined', 'unreadable', 'unavailable', 'pending', 'not_found'] as const);
export const DOCUMENT_AUTHENTICITY_LEVELS = exhaustive<DocumentAuthenticityLevel>()(['verified', 'coherent', 'inconsistent'] as const);
export const DECLARED_INCOME_STATUSES = exhaustive<DeclaredIncomeStatus>()(['corroborated', 'below_declared', 'not_comparable'] as const);
export const DOCUMENT_FINDING_CODES = exhaustive<DocumentFindingCode>()([
  'amount_signs_does_not_close',
  'arithmetic_does_not_close',
  'balance_does_not_close',
  'certificate_expired',
  'dates_does_not_close',
  'fgts_does_not_close',
  'holder_mismatch',
  'holder_not_printed',
  'injection_suspected_text',
  'issuer_inactive',
  'issuer_linked_to_holder',
  'issuer_not_checked',
  'issuer_signature_valid',
  'loan_within_deductions_does_not_close',
  'payslip_net_not_in_statement',
  'pdf_incremental_update',
  'receipt_does_not_close',
  'remunerations_does_not_close',
  'reused_other_subject',
  'source_check_does_not_match',
  'statement_dates_does_not_close',
  'text_normalization_changed',
  'totals_does_not_close',
  'transaction_ids_does_not_close',
  'validity_does_not_close',
  'year_does_not_close',
] as const);
export const CREDIT_REASON_CODES = exhaustive<CreditReasonCode>()([
  'ineligible_age',
  'minor_requires_emancipation_proof',
  'registration_void',
  'registration_irregular',
  'identity_data_unverified',
  'company_inactive',
  'company_void',
  'bank_debt_overdue_90',
  'bank_debt_written_off',
  'bankruptcy_or_reorganization',
  'negative_record_active',
  'protest_active',
  'bank_debt_overdue_recent',
  'bounced_check',
  'income_unverified',
  'public_debt_active',
  'cadin_record_active',
  'source_unavailable',
  'source_blocked',
  'source_declined',
  'limit_not_computed',
  'income_not_corroborated',
  'income_document_inconsistent',
  'income_document_reused',
  'income_document_missing',
  'employer_inactive',
  'group_public_debt',
  'certificate_positive',
  'client_relationship_overdue',
  'uploaded_report_inconsistent',
  'positive_record_late_payments',
  'residual_income_below_minimum',
  'capacity_insufficient',
  'debt_service_high',
  'bureau_score_below_cutoff',
  'bureau_score_unavailable',
  'bureau_pd_above_cutoff',
  'bureau_sources_disagree',
  'scorecard_below_cutoff',
  'bureau_file_not_found',
  'lawsuit_as_defendant',
  'inquiries_recent_high',
  'stopped_check',
  'bureau_recommendation_negative',
  'open_finance_loans_past_due',
  'open_finance_overdraft',
  'open_finance_commitment_high',
  'open_finance_cash_flow',
  'open_finance_holder_mismatch',
  'open_finance_not_shared',
  'sanctions_listed',
  'politically_exposed_review',
  'bureau_suggested_limit_below_request',
  'matrix_outcome',
  'client_model_below_cutoff',
  'client_model_unavailable',
  'house_score_below_cutoff',
  'house_score_unavailable',
  'term_above_policy',
  'limit_above_policy',
] as const);
export const CREDIT_INCOME_BASIS_SOURCES = exhaustive<CreditIncomeBasisSource>()(['declared', 'presumed', 'documented', 'open_finance'] as const);
export const COMPANY_GROUP_DATA_STATUSES = exhaustive<CompanyGroupDataStatus>()(['delivered', 'unavailable'] as const);
// O monitoramento continuo de credito: o catalogo fechado dos tipos de mudanca.
export const CREDIT_MONITORING_CHANGE_KINDS = exhaustive<CreditMonitoringChangeKind>()([
  'negative_new',
  'negative_cleared',
  'negative_count_increased',
  'negative_count_decreased',
  'negative_sum_increased',
  'negative_sum_decreased',
  'protest_new',
  'protest_cleared',
  'public_debt_new',
  'public_debt_cleared',
  'registry_status_changed',
  'simples_excluded',
  'certificate_expiring',
  'certificate_expired',
  'certificate_positive',
] as const);
// A base do cliente no credito: o status da leitura.
export const CLIENT_CREDIT_SOURCE_STATUSES = exhaustive<ClientCreditSourceStatus>()(['delivered', 'not_customer', 'unavailable', 'withheld'] as const);
// A decisao do token de rosto.
export const FACE_TOKEN_DECISIONS = exhaustive<FaceTokenDecision>()(['new', 'returning', 'inconclusive'] as const);
export const COMPANY_GROUP_TRUNCATIONS = exhaustive<CompanyGroupTruncation>()(['nodes', 'fanout', 'read', 'deadline'] as const);
export const CREDIT_SOURCE_STATUSES = exhaustive<CreditSourceStatus>()(
  ['delivered', 'not_found', 'unavailable', 'blocked', 'declined', 'skipped'] as const,
);
// os vocabularios fechados dos campos aditivos do `credit_decision`.
export const CREDIT_PD_HORIZON_CLASSES = exhaustive<CreditPdHorizonClass>()(['6m', '12m', 'unknown'] as const);
export const CREDIT_PD_FUSION_RULES = exhaustive<CreditPdFusionRule>()(['max', 'min', 'median_upper', 'priority'] as const);
export const CREDIT_PLAN_STOP_REASONS = exhaustive<CreditPlanStopReason>()(['decided', 'cost_cap', 'latency_budget', 'plan_complete'] as const);
export const CREDIT_PLAN_SKIP_CAUSES = exhaustive<CreditPlanSkipCause>()(
  ['not_read', 'decided', 'variant_delivered', 'run_if', 'latency_budget', 'cost_cap_reached'] as const,
);
export const CREDIT_EXPERIMENT_ARMS = exhaustive<CreditExperimentArm>()(['champion', 'challenger', 'challenger_1', 'challenger_2', 'challenger_3', 'challenger_4'] as const);
export const CREDIT_BUREAU_RECOMMENDATION_LEVELS = exhaustive<CreditBureauRecommendationLevel>()(['not_recommended', 'caution', 'recommended'] as const);
// os vocabularios fechados do Score UNIFOKAL (`house_score`).
export const HOUSE_SCORE_BANDS = exhaustive<HouseScoreBand>()(['high_risk', 'moderate_risk', 'low_risk', 'very_low_risk'] as const);
export const HOUSE_SCORE_UNSCORED_REASONS = exhaustive<HouseScoreUnscoredReason>()(['registration_void', 'registry_unavailable', 'no_bureau', 'thin_file'] as const);
export const CREDIT_SOURCE_ORIGINS = exhaustive<CreditSourceOrigin>()([
  'bureau',
  'central_bank',
  'notary',
  'federal_debt',
  'cadin',
  'own_base',
  'account_holder_upload',
  'client_provided',
  'court',
  'state_tax',
  'labor_court',
  'public_registry',
  'account_holder_consent',
] as const);
export const PASSIVE_LIVENESS_WARNING_SEVERITIES = exhaustive<PassiveLivenessWarningSeverity>()(['error', 'warning', 'info'] as const);
export const PASSKEY_BOUND_BY = exhaustive<PasskeyBoundBy>()([
  'registration',
  'presence',
  'existing_key',
  'reject',
] as const);
export const PASSKEY_ASSURANCES = exhaustive<PasskeyAssurance>()(['identity', 'presence'] as const);
export const PASSKEY_REVOKE_REASONS = exhaustive<PasskeyRevokeReason>()([
  'dashboard',
  'erasure',
  'recovery',
] as const);
export const TRANSACTION_TYPES = exhaustive<TransactionEvent['type']>()([
  'deposit',
  'withdraw',
  'bet',
  'bet_profit',
  'bet_loss',
  'transfer',
  'payment',
  'settlement',
  'reversal',
  'refund',
  'chargeback',
  'chargeback_reversal',
] as const);
export const DISPUTE_REASONS = exhaustive<NonNullable<TransactionEvent['dispute_reason']>>()([
  'fraud',
  'not_received',
  'not_as_described',
  'duplicate',
  'subscription_canceled',
  'other',
] as const);
export const TRANSACTION_STATUSES = exhaustive<NonNullable<TransactionEvent['status']>>()([
  'pending',
  'confirmed',
  'failed',
] as const);
export const TRANSACTION_METHODS = exhaustive<NonNullable<TransactionEvent['method']>>()([
  'pix',
  'ted',
  'boleto',
  'card',
  'internal',
] as const);
export const PIX_PURPOSES = exhaustive<NonNullable<TransactionEvent['pix_purpose']>>()([
  'standard',
  'withdrawal',
  'change',
  'smart_transfer',
] as const);
export const TRANSACTION_DIRECTIONS = exhaustive<NonNullable<TransactionEvent['direction']>>()([
  'in',
  'out',
] as const);
export const TRANSACTION_INSTRUMENT_KINDS = exhaustive<TransactionInstrument['kind']>()([
  'card',
  'account',
  'wallet',
  'pix_key',
] as const);
// Bloco `act` da criacao de sessao: a moeda do ato (so BRL).
export const ACT_CURRENCIES = exhaustive<ActCurrency>()(['BRL'] as const);
// Bloco `expected_address` do modulo `address_ocr`: as 27 UFs, lista fechada.
export const BR_UFS = exhaustive<BrUf>()([
  'AC',
  'AL',
  'AP',
  'AM',
  'BA',
  'CE',
  'DF',
  'ES',
  'GO',
  'MA',
  'MT',
  'MS',
  'MG',
  'PA',
  'PB',
  'PR',
  'PE',
  'PI',
  'RJ',
  'RN',
  'RS',
  'RO',
  'RR',
  'SC',
  'SP',
  'SE',
  'TO',
] as const);
export const PIX_DEVICE_PLATFORMS = exhaustive<PixDevicePlatform>()(['ios', 'android', 'web'] as const);
// PLD/FT: os enums do perfil CDD e do aviso de alerta.
export const PLD_ACTIVITY_CODE_KINDS = exhaustive<PldActivityCode['kind']>()(['cnae', 'cbo'] as const);
export const PLD_RISK_CLASSES = exhaustive<NonNullable<PldProfile['risk_class']>>()(['low', 'medium', 'high'] as const);
export const PLD_ALERT_SEVERITIES = exhaustive<PldAlertSeverity>()(['medium', 'high', 'critical'] as const);
export const PLD_ALERT_KINDS = exhaustive<PldAlertKind>()(['analysis', 'objective', 'unsc'] as const);
// Bloco `consultation_authorization` do modulo `authorization_custody`: escopo, lista fechada.
export const CONSULTATION_SCOPES = exhaustive<ConsultationScope>()(['scr', 'credit_history'] as const);
export const CREDIT_PORTFOLIO_DECISIONS = exhaustive<CreditPortfolioDecisionCode>()([
  'review',
  'line_decrease_suggested',
  'watch',
  'line_increase_eligible',
  'remarketing_eligible',
  'maintain',
] as const);
// A mesa de credito (GET /credit-desk/cases e o decide).
export const CREDIT_DESK_CASE_KINDS = exhaustive<CreditDeskCaseKind>()([
  'engine_review',
  'holder_review_request',
  'source_check',
  'monitoring_occurrence',
  'portfolio_review',
] as const);
export const CREDIT_DESK_CASE_STATES = exhaustive<CreditDeskCaseState>()(['open', 'claimed', 'awaiting_second', 'awaiting_holder', 'decided', 'expired'] as const);
export const CREDIT_DESK_DECISIONS = exhaustive<CreditDeskDecision>()(['approved', 'declined', 'limit_changed'] as const);
export const CREDIT_DESK_REASON_CODES = exhaustive<CreditDeskReasonCode>()([
  'income_confirmed',
  'documents_reviewed',
  'new_information',
  'capacity_adjusted',
  'engine_decision_confirmed',
  'income_not_confirmed',
  'risk_not_accepted',
  'risk_accepted_within_policy',
] as const);
export const CREDIT_DESK_ENGINE_DECISIONS = exhaustive<CreditDeskCase['engine_decision']>()(['approved', 'review', 'declined'] as const);
export const CREDIT_DESK_SOURCE_RESULTS = exhaustive<NonNullable<CreditDeskCase['source_result']>>()(['matches', 'does_not_match'] as const);
export const CREDIT_DESK_ATTACHMENT_KINDS = exhaustive<CreditDeskAttachment['kind']>()(['holder_document', 'internal_memo', 'source_printout', 'other'] as const);
export const CREDIT_DESK_ATTACHMENT_TYPES = exhaustive<CreditDeskAttachment['content_type']>()(['application/pdf', 'image/jpeg', 'image/png'] as const);
export const CREDIT_RELATIONSHIPS = exhaustive<CreditRelationship>()(['existing', 'prospective'] as const);
// Bloco `credit_request` do modulo `credit_decision`: os vocabularios fechados.
export const CREDIT_PRODUCTS = exhaustive<CreditProduct>()(['installment_loan', 'revolving', 'bnpl', 'rental', 'payroll_loan', 'refinancing', 'other'] as const);
export const CREDIT_AMORTIZATIONS = exhaustive<CreditAmortization>()(['price', 'sac'] as const);
export const PAYROLL_REGIMES = exhaustive<PayrollRegime>()(['clt', 'inss', 'bpc'] as const);
export const DECLARED_INCOME_BASES = exhaustive<DeclaredIncomeBasis>()(['gross', 'net'] as const);
// Bloco `auth` da autenticacao do usuario final.
export const USER_AUTH_CHALLENGE_METHODS = exhaustive<UserAuthBlock['code_challenge_method']>()(['S256'] as const);
export const USER_AUTH_INTENTS = exhaustive<UserAuthIntent>()(['sign_in', 'sign_up', 'auto', 'change_password', 'manage_account'] as const);
export const USER_AUTH_LOCALES = exhaustive<UserAuthLocale>()(['pt-BR', 'en-US', 'es-ES'] as const);
// Os blocos `decision` (flow com `conta`) e `policy` (flow com `pep_sanctions` ou
// `betting_barred`) da 201. `reasons` NAO tem enum aqui nem no golden: a lista e aberta.
export const ACCOUNT_VERDICTS = exhaustive<AccountDecision['verdict']>()(['allow', 'step_up', 'review', 'deny'] as const);
export const SESSION_POLICY_SOURCES = exhaustive<SessionPolicySource>()(['flow', 'session', 'session_inherited'] as const);
export const BETTING_POLICY_SOURCES = exhaustive<NonNullable<SessionPolicy['allow_betting_ban_source']>>()([
  'flow',
  'session',
  'session_inherited',
  'unresolved',
] as const);

/** Entrada da tabela de enums que o gate confere contra o golden, campo a campo. */
export interface EnumBinding {
  readonly schema: string;
  /** Caminho de propriedades dentro do schema (atravessa $ref e objetos aninhados; "[]" = o item de um array). */
  readonly path: readonly string[];
  readonly values: readonly string[];
  /** true = o golden inclui null no enum (campo anulavel). */
  readonly nullable: boolean;
  /** true = union ABERTA no SDK (`| (string & {})`): valor novo do servidor nao quebra o cliente. */
  readonly open: boolean;
}

export const ENUM_BINDINGS: readonly EnumBinding[] = [
  { schema: 'VerificationSession', path: ['environment'], values: ENVIRONMENTS, nullable: false, open: false },
  { schema: 'VerificationSession', path: ['status'], values: SESSION_STATUSES, nullable: false, open: false },
  { schema: 'VerificationSession', path: ['decision', 'verdict'], values: ACCOUNT_VERDICTS, nullable: false, open: false },
  { schema: 'VerificationSession', path: ['policy', 'allow_pep_source'], values: SESSION_POLICY_SOURCES, nullable: false, open: false },
  { schema: 'VerificationSession', path: ['policy', 'allow_betting_ban_source'], values: BETTING_POLICY_SOURCES, nullable: false, open: false },
  { schema: 'CreateLinkRequest', path: ['environment'], values: ENVIRONMENTS, nullable: false, open: false },
  { schema: 'VerificationLink', path: ['environment'], values: ENVIRONMENTS, nullable: false, open: false },
  { schema: 'VerificationLink', path: ['created_via'], values: LINK_CREATED_VIA, nullable: false, open: false },
  { schema: 'VerificationLink', path: ['status'], values: VERIFICATION_LINK_STATUSES, nullable: false, open: false },
  { schema: 'UndeliveredWebhookEvent', path: ['event_type'], values: UNDELIVERED_EVENT_TYPES, nullable: false, open: false },
  { schema: 'CapabilityModule', path: ['status'], values: CAPABILITY_MODULE_STATUSES, nullable: false, open: false },
  { schema: 'CapabilityModule', path: ['decision'], values: CAPABILITY_DECISIONS, nullable: false, open: false },
  { schema: 'CapabilitiesContext', path: ['environment'], values: ENVIRONMENTS, nullable: true, open: false },
  { schema: 'CapabilitiesContext', path: ['pricing'], values: CAPABILITIES_PRICING, nullable: false, open: false },
  { schema: 'WebhookData', path: ['status'], values: VERIFICATION_STATUSES, nullable: false, open: true },
  { schema: 'WebhookData', path: ['risk_level'], values: RISK_LEVELS, nullable: true, open: false },
  { schema: 'WebhookData', path: ['recommendation'], values: RECOMMENDATIONS, nullable: true, open: false },
  { schema: 'WebhookData', path: ['environment'], values: ENVIRONMENTS, nullable: false, open: false },
  { schema: 'WebhookData', path: ['billing', 'waived'], values: WEBHOOK_BILLING_WAIVED, nullable: false, open: false },
  { schema: 'IngestResponse', path: ['transaction_gate', 'verdict'], values: GATE_VERDICTS, nullable: false, open: false },
  { schema: 'VerificationSession', path: ['decision', 'step_up', 'factor'], values: STEP_UP_FACTORS, nullable: false, open: false },
  { schema: 'VerificationSession', path: ['decision', 'step_up', 'reason'], values: STEP_UP_REASONS, nullable: false, open: false },
  { schema: 'IngestResponse', path: ['transaction_gate', 'step_up', 'factor'], values: STEP_UP_FACTORS, nullable: false, open: false },
  { schema: 'IngestResponse', path: ['transaction_gate', 'step_up', 'reason'], values: STEP_UP_REASONS, nullable: false, open: false },
  { schema: 'WebhookEnvelope', path: ['event'], values: VERIFICATION_WEBHOOK_EVENT_TYPES, nullable: false, open: true },
  { schema: 'PasskeyWebhookEnvelope', path: ['event'], values: PASSKEY_WEBHOOK_EVENT_TYPES, nullable: false, open: false },
  { schema: 'PassiveLivenessData', path: ['status'], values: PASSIVE_LIVENESS_STATUSES, nullable: true, open: false },
  { schema: 'PassiveLivenessData', path: ['liveness', 'band'], values: PASSIVE_LIVENESS_BANDS, nullable: true, open: false },
  { schema: 'PassiveLivenessData', path: ['liveness', 'evidence_level'], values: PASSIVE_LIVENESS_EVIDENCE_LEVELS, nullable: true, open: false },
  { schema: 'PassiveLivenessData', path: ['match', 'status'], values: PASSIVE_LIVENESS_MATCH_STATUSES, nullable: true, open: false },
  { schema: 'PassiveLivenessData', path: ['match', 'reference'], values: PASSIVE_LIVENESS_MATCH_REFERENCES, nullable: true, open: false },
  { schema: 'CreditDecisionData', path: ['decision'], values: CREDIT_DECISION_VALUES, nullable: true, open: false },
  { schema: 'CreditPortfolioDecision', path: ['decision'], values: CREDIT_PORTFOLIO_DECISIONS, nullable: false, open: false },
  { schema: 'CreditPortfolioDecision', path: ['environment'], values: ENVIRONMENTS, nullable: false, open: false },
  { schema: 'CreditDeskCase', path: ['kind'], values: CREDIT_DESK_CASE_KINDS, nullable: false, open: false },
  { schema: 'CreditDeskCase', path: ['state'], values: CREDIT_DESK_CASE_STATES, nullable: false, open: false },
  { schema: 'CreditDeskCase', path: ['environment'], values: ENVIRONMENTS, nullable: false, open: false },
  { schema: 'CreditDeskCase', path: ['engine_decision'], values: CREDIT_DESK_ENGINE_DECISIONS, nullable: false, open: false },
  { schema: 'CreditDeskCase', path: ['source_result'], values: CREDIT_DESK_SOURCE_RESULTS, nullable: true, open: false },
  { schema: 'CreditDeskCase', path: ['decision'], values: CREDIT_DESK_DECISIONS, nullable: true, open: false },
  { schema: 'CreditDeskCase', path: ['reason_code'], values: CREDIT_DESK_REASON_CODES, nullable: true, open: false },
  { schema: 'CreditDeskAttachment', path: ['kind'], values: CREDIT_DESK_ATTACHMENT_KINDS, nullable: false, open: false },
  { schema: 'CreditDeskAttachment', path: ['content_type'], values: CREDIT_DESK_ATTACHMENT_TYPES, nullable: false, open: false },
  { schema: 'CreditAuditPackage', path: ['environment'], values: ENVIRONMENTS, nullable: false, open: false },
  { schema: 'IncomeProofCheckData', path: ['income', 'status'], values: DOCUMENT_READ_STATUSES, nullable: false, open: false },
  { schema: 'IncomeProofCheckData', path: ['income', 'documents', '[]', 'authenticity_level'], values: DOCUMENT_AUTHENTICITY_LEVELS, nullable: true, open: false },
  { schema: 'IncomeProofCheckData', path: ['income', 'documents', '[]', 'declared_income_status'], values: DECLARED_INCOME_STATUSES, nullable: true, open: false },
  { schema: 'IncomeProofCheckData', path: ['income', 'documents', '[]', 'findings', '[]'], values: DOCUMENT_FINDING_CODES, nullable: false, open: false },
  { schema: 'EmploymentProofCheckData', path: ['employment', 'status'], values: DOCUMENT_READ_STATUSES, nullable: false, open: false },
  { schema: 'EmploymentProofCheckData', path: ['employment', 'authenticity_level'], values: DOCUMENT_AUTHENTICITY_LEVELS, nullable: true, open: false },
  { schema: 'RegistratoReportCheckData', path: ['registrato', 'status'], values: DOCUMENT_READ_STATUSES, nullable: false, open: false },
  { schema: 'RegistratoReportCheckData', path: ['registrato', 'documents', '[]', 'authenticity_level'], values: DOCUMENT_AUTHENTICITY_LEVELS, nullable: true, open: false },
  { schema: 'RegistratoReportCheckData', path: ['registrato', 'documents', '[]', 'findings', '[]'], values: DOCUMENT_FINDING_CODES, nullable: false, open: false },
  { schema: 'CadinReportCheckData', path: ['cadin', 'status'], values: DOCUMENT_READ_STATUSES, nullable: false, open: false },
  { schema: 'CadinReportCheckData', path: ['cadin', 'documents', '[]', 'authenticity_level'], values: DOCUMENT_AUTHENTICITY_LEVELS, nullable: true, open: false },
  { schema: 'CadinReportCheckData', path: ['cadin', 'documents', '[]', 'findings', '[]'], values: DOCUMENT_FINDING_CODES, nullable: false, open: false },
  { schema: 'CertificateUploadCheckData', path: ['certificate', 'status'], values: DOCUMENT_READ_STATUSES, nullable: false, open: false },
  { schema: 'CertificateUploadCheckData', path: ['certificate', 'documents', '[]', 'authenticity_level'], values: DOCUMENT_AUTHENTICITY_LEVELS, nullable: true, open: false },
  { schema: 'CertificateUploadCheckData', path: ['certificate', 'documents', '[]', 'findings', '[]'], values: DOCUMENT_FINDING_CODES, nullable: false, open: false },
  { schema: 'EmployerCheckCheckData', path: ['employer', 'status'], values: DOCUMENT_READ_STATUSES, nullable: false, open: false },
  { schema: 'CompanyGroupCheckData', path: ['status'], values: COMPANY_GROUP_DATA_STATUSES, nullable: false, open: false },
  { schema: 'CreditMonitoringCheckData', path: ['credit_monitoring', 'changes', '[]', 'kind'], values: CREDIT_MONITORING_CHANGE_KINDS, nullable: false, open: false },
  { schema: 'ClientCreditSourceCheckData', path: ['client_credit_source', 'status'], values: CLIENT_CREDIT_SOURCE_STATUSES, nullable: false, open: false },
  { schema: 'FaceTokenCheckData', path: ['decision'], values: FACE_TOKEN_DECISIONS, nullable: true, open: false },
  { schema: 'CompanyGroupCheckData', path: ['truncated_by'], values: COMPANY_GROUP_TRUNCATIONS, nullable: true, open: false },
  { schema: 'CreditDecisionData', path: ['reasons', '[]', 'code'], values: CREDIT_REASON_CODES, nullable: true, open: false },
  { schema: 'CreditDecisionData', path: ['capacity', 'income_basis_source'], values: CREDIT_INCOME_BASIS_SOURCES, nullable: true, open: false },
  { schema: 'CreditDecisionData', path: ['sources', '[]', 'status'], values: CREDIT_SOURCE_STATUSES, nullable: true, open: false },
  { schema: 'CreditDecisionData', path: ['sources', '[]', 'origin'], values: CREDIT_SOURCE_ORIGINS, nullable: true, open: false },
  { schema: 'CreditDecisionData', path: ['sources', '[]', 'state'], values: CREDIT_SOURCE_STATUSES, nullable: true, open: false },
  { schema: 'CreditDecisionData', path: ['bureau_pd', 'classes', '[]', 'horizon_class'], values: CREDIT_PD_HORIZON_CLASSES, nullable: true, open: false },
  { schema: 'CreditDecisionData', path: ['bureau_pd', 'classes', '[]', 'rule'], values: CREDIT_PD_FUSION_RULES, nullable: true, open: false },
  { schema: 'CreditDecisionData', path: ['evaluation', 'stop_reason'], values: CREDIT_PLAN_STOP_REASONS, nullable: true, open: false },
  { schema: 'CreditDecisionData', path: ['evaluation', 'skipped', '[]', 'cause'], values: CREDIT_PLAN_SKIP_CAUSES, nullable: true, open: false },
  { schema: 'CreditDecisionData', path: ['experiment', 'arm'], values: CREDIT_EXPERIMENT_ARMS, nullable: true, open: false },
  { schema: 'CreditDecisionData', path: ['bureau_recommendations', '[]', 'level'], values: CREDIT_BUREAU_RECOMMENDATION_LEVELS, nullable: true, open: false },
  { schema: 'CreditDecisionData', path: ['explanation', 'reasons', '[]', 'code'], values: CREDIT_REASON_CODES, nullable: true, open: false },
  { schema: 'CreditDecisionData', path: ['explanation', 'sources', '[]', 'origin'], values: CREDIT_SOURCE_ORIGINS, nullable: true, open: false },
  { schema: 'HouseScore', path: ['band'], values: HOUSE_SCORE_BANDS, nullable: true, open: false },
  { schema: 'HouseScore', path: ['unscored_reason'], values: HOUSE_SCORE_UNSCORED_REASONS, nullable: true, open: false },
  { schema: 'PasskeyWebhookData', path: ['environment'], values: ENVIRONMENTS, nullable: false, open: false },
  { schema: 'PasskeyWebhookData', path: ['status'], values: PASSKEY_WEBHOOK_STATUSES, nullable: false, open: false },
  { schema: 'PasskeyWebhookData', path: ['bound_by'], values: PASSKEY_BOUND_BY, nullable: true, open: false },
  { schema: 'PasskeyWebhookData', path: ['assurance'], values: PASSKEY_ASSURANCES, nullable: true, open: false },
  { schema: 'PasskeyWebhookData', path: ['revoke_reason'], values: PASSKEY_REVOKE_REASONS, nullable: true, open: false },
  { schema: 'CreateSessionRequest', path: ['transaction', 'type'], values: TRANSACTION_TYPES, nullable: false, open: false },
  { schema: 'CreateSessionRequest', path: ['transaction', 'status'], values: TRANSACTION_STATUSES, nullable: false, open: false },
  { schema: 'CreateSessionRequest', path: ['transaction', 'method'], values: TRANSACTION_METHODS, nullable: false, open: false },
  { schema: 'CreateSessionRequest', path: ['transaction', 'pix_purpose'], values: PIX_PURPOSES, nullable: false, open: false },
  { schema: 'CreateSessionRequest', path: ['transaction', 'dispute_reason'], values: DISPUTE_REASONS, nullable: false, open: false },
  { schema: 'CreateSessionRequest', path: ['transaction', 'direction'], values: TRANSACTION_DIRECTIONS, nullable: false, open: false },
  { schema: 'CreateSessionRequest', path: ['transaction', 'instrument', 'kind'], values: TRANSACTION_INSTRUMENT_KINDS, nullable: false, open: false },
  { schema: 'CreateSessionRequest', path: ['expected_address', 'uf'], values: BR_UFS, nullable: false, open: false },
  { schema: 'CreateSessionRequest', path: ['act', 'currency'], values: ACT_CURRENCIES, nullable: false, open: false },
  { schema: 'CreateSessionRequest', path: ['pix_device', 'platform'], values: PIX_DEVICE_PLATFORMS, nullable: false, open: false },
  { schema: 'CreateSessionRequest', path: ['pld_profile', 'activity_code', 'kind'], values: PLD_ACTIVITY_CODE_KINDS, nullable: false, open: false },
  { schema: 'CreateSessionRequest', path: ['pld_profile', 'risk_class'], values: PLD_RISK_CLASSES, nullable: false, open: false },
  { schema: 'PldAlertWebhookData', path: ['severity'], values: PLD_ALERT_SEVERITIES, nullable: false, open: false },
  { schema: 'PldAlertWebhookData', path: ['kind'], values: PLD_ALERT_KINDS, nullable: false, open: false },
  { schema: 'CreateSessionRequest', path: ['consultation_authorization', 'scope'], values: CONSULTATION_SCOPES, nullable: false, open: false },
  { schema: 'CreateSessionRequest', path: ['credit_relationship'], values: CREDIT_RELATIONSHIPS, nullable: false, open: false },
  { schema: 'CreateSessionRequest', path: ['credit_request', 'product'], values: CREDIT_PRODUCTS, nullable: false, open: false },
  { schema: 'CreateSessionRequest', path: ['credit_request', 'amortization'], values: CREDIT_AMORTIZATIONS, nullable: false, open: false },
  { schema: 'CreateSessionRequest', path: ['credit_request', 'payroll_regime'], values: PAYROLL_REGIMES, nullable: false, open: false },
  { schema: 'CreateSessionRequest', path: ['credit_request', 'declared_income_basis'], values: DECLARED_INCOME_BASES, nullable: false, open: false },
  { schema: 'CreateSessionRequest', path: ['auth', 'code_challenge_method'], values: USER_AUTH_CHALLENGE_METHODS, nullable: false, open: false },
  { schema: 'CreateSessionRequest', path: ['auth', 'intent'], values: USER_AUTH_INTENTS, nullable: false, open: false },
  { schema: 'CreateSessionRequest', path: ['auth', 'locale'], values: USER_AUTH_LOCALES, nullable: false, open: false },
  // A triagem avulsa.
  { schema: 'ScreeningCheckRequest', path: ['purpose'], values: SCREENING_PURPOSES, nullable: false, open: false },
  { schema: 'ScreeningCheckResponse', path: ['screening', 'result'], values: SCREENING_RESULTS, nullable: false, open: false },
  { schema: 'ScreeningCheckResponse', path: ['query', 'environment'], values: ENVIRONMENTS, nullable: false, open: false },
  // O pagamento por biometria.
  { schema: 'PixPayment', path: ['status'], values: PIX_PAYMENT_STATUSES, nullable: false, open: false },
  { schema: 'PixPaymentWebhookEnvelope', path: ['event'], values: PIX_PAYMENT_WEBHOOK_EVENT_TYPES, nullable: false, open: false },
  { schema: 'PixPayment', path: ['failure', 'code'], values: PIX_PAYMENT_FAILURE_CODES, nullable: false, open: false },
  { schema: 'PixPayment', path: ['last_attempt', 'code'], values: PIX_PAYMENT_ATTEMPT_CODES, nullable: false, open: false },
  { schema: 'PixPayment', path: ['destination', 'account_type'], values: PIX_ACCOUNT_TYPES, nullable: false, open: false },
  { schema: 'CreatePixPaymentRequest', path: ['destination', 'account_type'], values: PIX_ACCOUNT_TYPES, nullable: false, open: false },
  { schema: 'PixPaymentCreated', path: ['status'], values: PIX_PAYMENT_STATUSES, nullable: false, open: false },
  { schema: 'PixPaymentCreated', path: ['failure', 'code'], values: PIX_PAYMENT_FAILURE_CODES, nullable: false, open: false },
  { schema: 'PixPaymentCreated', path: ['last_attempt', 'code'], values: PIX_PAYMENT_ATTEMPT_CODES, nullable: false, open: false },
  { schema: 'PixPaymentCreated', path: ['destination', 'account_type'], values: PIX_ACCOUNT_TYPES, nullable: false, open: false },
  // As contas de destino e o extrato.
  { schema: 'CreatePixDestinationRequest', path: ['destination', 'account_type'], values: PIX_ACCOUNT_TYPES, nullable: false, open: false },
  { schema: 'PixDestination', path: ['status'], values: PIX_DESTINATION_STATUSES, nullable: false, open: false },
  { schema: 'PixDestination', path: ['ownership'], values: PIX_DESTINATION_OWNERSHIPS, nullable: false, open: false },
  { schema: 'PixDestination', path: ['account_type'], values: PIX_ACCOUNT_TYPES, nullable: false, open: false },
  { schema: 'PixDestinationCreated', path: ['status'], values: PIX_DESTINATION_STATUSES, nullable: false, open: false },
  { schema: 'PixDestinationCreated', path: ['ownership'], values: PIX_DESTINATION_OWNERSHIPS, nullable: false, open: false },
  { schema: 'PixDestinationCreated', path: ['account_type'], values: PIX_ACCOUNT_TYPES, nullable: false, open: false },
  { schema: 'PixDestinationEntry', path: ['type'], values: PIX_DESTINATION_ENTRY_TYPES, nullable: false, open: false },
  { schema: 'PixDestinationWebhookEnvelope', path: ['event'], values: PIX_DESTINATION_WEBHOOK_EVENT_TYPES, nullable: false, open: false },
  // A assinatura qualificada ICP-Brasil.
  { schema: 'EsignatureRequest', path: ['status'], values: ESIGNATURE_REQUEST_STATUSES, nullable: false, open: false },
  { schema: 'EsignatureRequest', path: ['reason'], values: ESIGNATURE_QUALIFIED_REASONS, nullable: true, open: false },
  { schema: 'EsignatureRequest', path: ['format'], values: ['PAdES'], nullable: true, open: false },
  { schema: 'EsignatureRequest', path: ['signer', 'kind'], values: ESIGNATURE_HOLDER_KINDS, nullable: false, open: false },
  { schema: 'EsignatureQualifiedWebhookData', path: ['esignature_qualified', 'status'], values: ESIGNATURE_REQUEST_STATUSES, nullable: false, open: false },
  { schema: 'EsignatureQualifiedWebhookData', path: ['esignature_qualified', 'reason'], values: ESIGNATURE_QUALIFIED_REASONS, nullable: true, open: false },
  { schema: 'EsignatureQualifiedWebhookData', path: ['esignature_qualified', 'signer', 'kind'], values: ESIGNATURE_HOLDER_KINDS, nullable: false, open: false },
  { schema: 'EsignatureQualifiedWebhookEnvelope', path: ['event'], values: ESIGNATURE_QUALIFIED_WEBHOOK_EVENT_TYPES, nullable: false, open: false },
  { schema: 'PixOwnershipWebhookEnvelope', path: ['event'], values: PIX_OWNERSHIP_WEBHOOK_EVENT_TYPES, nullable: false, open: false },
  { schema: 'BankAccountCheckWebhookEnvelope', path: ['event'], values: BANK_ACCOUNT_CHECK_WEBHOOK_EVENT_TYPES, nullable: false, open: false },
  { schema: 'CreditEngineWebhookEnvelope', path: ['event'], values: CREDIT_ENGINE_WEBHOOK_EVENT_TYPES, nullable: false, open: false },
  { schema: 'CreditDeskCaseWebhookData', path: ['object'], values: ['credit_desk_case'], nullable: false, open: false },
  { schema: 'CreditDeskCaseWebhookData', path: ['kind'], values: CREDIT_DESK_CASE_KINDS, nullable: false, open: false },
  { schema: 'CreditDeskCaseWebhookData', path: ['state'], values: CREDIT_DESK_CASE_STATES, nullable: false, open: false },
  { schema: 'CreditDeskCaseWebhookData', path: ['decision'], values: CREDIT_DESK_DECISIONS, nullable: true, open: false },
  { schema: 'CreditDeskCaseWebhookData', path: ['reason_code'], values: CREDIT_DESK_REASON_CODES, nullable: true, open: false },
  { schema: 'CreditDeskCaseWebhookData', path: ['source_result'], values: CREDIT_DESK_SOURCE_RESULTS, nullable: true, open: false },
  { schema: 'CreditReviewWebhookData', path: ['object'], values: ['credit_review'], nullable: false, open: false },
  { schema: 'CreditPolicyChangeWebhookData', path: ['object'], values: ['credit_policy_change'], nullable: false, open: false },
  { schema: 'CreditPolicyExperimentWebhookData', path: ['object'], values: ['credit_policy_experiment'], nullable: false, open: false },
  { schema: 'CreditNotificationWebhookData', path: ['object'], values: ['credit_notification'], nullable: false, open: false },
  { schema: 'CreditNotificationWebhookData', path: ['target_type'], values: ['decision', 'reason'], nullable: false, open: false },
  { schema: 'CreditNotificationWebhookData', path: ['policy_type'], values: ['count', 'percent', 'percent_change'], nullable: false, open: false },
  { schema: 'CreditNotificationWebhookData', path: ['operator'], values: ['eq', 'gt', 'gte', 'lt', 'lte'], nullable: false, open: false },
  { schema: 'BankAccountCheck', path: ['status'], values: BANK_ACCOUNT_CHECK_STATUSES, nullable: false, open: false },
  { schema: 'BankAccountCheck', path: ['purpose'], values: ['pre_payment'], nullable: false, open: false },
  { schema: 'IpBlockWebhookEnvelope', path: ['event'], values: IP_BLOCK_WEBHOOK_EVENT_TYPES, nullable: false, open: false },
  { schema: 'IpBlock', path: ['action'], values: IP_BLOCK_ACTIONS, nullable: false, open: false },
  { schema: 'IpBlock', path: ['class'], values: IP_BLOCK_CLASSES, nullable: false, open: false },
  { schema: 'IpBlock', path: ['reasons', '[]'], values: IP_BLOCK_REASONS, nullable: false, open: false },
  { schema: 'EsignatureQualifiedCheckData', path: ['esignature_qualified', 'status'], values: ESIGNATURE_REQUEST_STATUSES, nullable: false, open: false },
  { schema: 'EsignatureVerification', path: ['document_state'], values: ESIGNATURE_DOCUMENT_STATES, nullable: false, open: false },
  { schema: 'EsignatureVerification', path: ['signatures', '[]', 'state'], values: ESIGNATURE_SIGNATURE_STATES, nullable: false, open: false },
  { schema: 'PixDestinationPaymentList', path: ['data', '[]', 'status'], values: PIX_PAYMENT_STATUSES, nullable: false, open: false },
];

// ── SHAPES: cobertura TOTAL de keyof T, com obrigatoriedade conferida pelo tsc ─
// RequiredKeys/OptionalKeys derivam do marcador `?` da interface; Exact exige igualdade de
// CONJUNTO (chave a mais nao pertence, chave a menos nao cobre). Uma interface com campo novo
// nao compila ate a tabela listar o campo; a tabela com campo fantasma idem.
type RequiredKeys<T> = { [K in keyof T]-?: object extends Pick<T, K> ? never : K }[keyof T];
type OptionalKeys<T> = { [K in keyof T]-?: object extends Pick<T, K> ? K : never }[keyof T];
type Covers<K extends PropertyKey, A extends readonly PropertyKey[]> = [K] extends [A[number]] ? A : never;

// ── QUERY_PARAMS: os parametros de query de cada leitura paginada == golden ──
// queryKeys<T>() cobre keyof T por completo (parametro novo no tipo nao compila ate entrar aqui; nome fantasma idem), e
// o gate confere a lista contra os `parameters` `in: query` da rota no golden, nos dois sentidos. QUERY_ENUM_BINDINGS
// prende o vocabulario fechado de cada filtro ao `enum` do parametro.
function queryKeys<T>() {
  return <A extends readonly (keyof T & string)[]>(keys: A & Covers<keyof T & string, A>): readonly string[] => keys;
}

export const QUERY_PARAMS: Readonly<Partial<Record<keyof typeof API_ROUTES, readonly string[]>>> = {
  listPixDestinations: queryKeys<PixDestinationListParams>()(['status', 'limit', 'cursor']),
  listPixDestinationPayments: queryKeys<PixDestinationPaymentListParams>()(['status', 'created_from', 'created_to', 'limit', 'cursor']),
  listPixDestinationEntries: queryKeys<PixDestinationEntryListParams>()(['type', 'created_from', 'created_to', 'limit', 'cursor']),
  authOrganizationsGet: queryKeys<AuthOrganizationGetParams>()(['limit']),
  authOrganizationsListDomains: queryKeys<AuthOrganizationDomainListParams>()(['cursor', 'limit']),
};

export interface QueryEnumBinding {
  readonly route: keyof typeof API_ROUTES;
  readonly param: string;
  readonly values: readonly string[];
}

export const QUERY_ENUM_BINDINGS: readonly QueryEnumBinding[] = [
  { route: 'listPixDestinations', param: 'status', values: PIX_DESTINATION_STATUSES },
  { route: 'listPixDestinationPayments', param: 'status', values: PIX_PAYMENT_STATUSES },
  { route: 'listPixDestinationEntries', param: 'type', values: PIX_DESTINATION_ENTRY_TYPES },
];

/** O teto de `limit` das leituras paginadas das contas de destino (o golden publica 1 a 100). */
export const PIX_DESTINATIONS_PAGE_MAX = 100;

/** O teto publicado da pagina de `GET /webhook-events` (valores acima viram 20 no servidor). */
export const WEBHOOK_EVENTS_PAGE_MAX = 20;

function shape<T>() {
  return <R extends readonly RequiredKeys<T>[], O extends readonly OptionalKeys<T>[]>(s: {
    required: R & Covers<RequiredKeys<T>, R>;
    optional: O & Covers<OptionalKeys<T>, O>;
  }): { required: readonly string[]; optional: readonly string[] } =>
    s as { required: readonly string[]; optional: readonly string[] };
}

export const SHAPES: Readonly<Record<string, { required: readonly string[]; optional: readonly string[] }>> = {
  ErrorEnvelope: shape<ErrorEnvelope>()({ required: ['error', 'message'], optional: [] }),
  // O login dos seus usuarios e a FGA.
  AuthTokenResponse: shape<AuthTokenResponse>()({ required: ['access_token', 'token_type', 'expires_in', 'refresh_token', 'refresh_expires_in', 'session_id', 'amr', 'acr', 'user', 'verification_id'], optional: [] }),
  AuthRefreshResponse: shape<AuthRefreshResponse>()({ required: ['access_token', 'token_type', 'expires_in', 'refresh_token', 'refresh_expires_in', 'session_id', 'amr', 'acr'], optional: [] }),
  M2mTokenResponse: shape<M2mTokenResponse>()({ required: ['access_token', 'token_type', 'expires_in', 'scope'], optional: [] }),
  AuthTokenUser: shape<AuthTokenUser>()({ required: ['id', 'email', 'email_verified', 'phone', 'phone_verified', 'external_id', 'status', 'mfa', 'public_metadata', 'created_at', 'last_sign_in_at'], optional: [] }),
  AuthRevokeRequest: shape<AuthRevokeRequest>()({ required: [], optional: ['token', 'token_type_hint', 'session_id'] }),
  AuthRevokeResponse: shape<AuthRevokeResponse>()({ required: ['revoked'], optional: [] }),
  AuthIntrospectRequest: shape<AuthIntrospectRequest>()({ required: ['token'], optional: ['token_type_hint'] }),
  AuthIntrospectResponse: shape<AuthIntrospectResponse>()({ required: ['active'], optional: ['token_type', 'sub', 'client_id', 'aud', 'iss', 'exp', 'iat', 'jti', 'sid', 'scope'] }),
  AuthUser: shape<AuthUser>()({ required: ['object', 'id', 'status', 'email', 'email_verified', 'phone', 'phone_verified', 'external_id', 'first_name', 'last_name', 'has_image', 'image_url', 'public_metadata', 'password_set', 'created_at', 'updated_at', 'last_sign_in_at'], optional: [] }),
  AuthUserDetail: shape<AuthUserDetail>()({ required: ['object', 'id', 'status', 'email', 'email_verified', 'phone', 'phone_verified', 'external_id', 'first_name', 'last_name', 'has_image', 'image_url', 'public_metadata', 'password_set', 'created_at', 'updated_at', 'last_sign_in_at', 'private_metadata', 'password_disabled', 'mfa_factors', 'identity_verification_id'], optional: [] }),
  AuthUserList: shape<AuthUserList>()({ required: ['object', 'data', 'has_more', 'next_cursor'], optional: [] }),
  AuthUserUpdateRequest: shape<AuthUserUpdateRequest>()({ required: [], optional: ['external_id', 'public_metadata', 'private_metadata', 'status', 'first_name', 'last_name'] }),
  AuthUserDeleted: shape<AuthUserDeleted>()({ required: ['object', 'id', 'deleted'], optional: [] }),
  AuthUserSessionsRevoked: shape<AuthUserSessionsRevoked>()({ required: ['revoked'], optional: [] }),
  AuthFaceReenrollRequest: shape<AuthFaceReenrollRequest>()({ required: ['reason'], optional: [] }),
  AuthFaceReenrollGrant: shape<AuthFaceReenrollGrant>()({
    required: ['object', 'id', 'user_id', 'status', 'reason', 'requested_via', 'requested_by', 'approved_by', 'created_at', 'authorized_at', 'expires_at', 'consumed_at', 'outcome', 'decided_at'],
    optional: [],
  }),
  AuthWaitlistEntry: shape<AuthWaitlistEntry>()({ required: ['object', 'id', 'email', 'status', 'created_at', 'invited_at', 'revoked_at', 'completed_at'], optional: [] }),
  AuditLogBatchRequest: shape<AuditLogBatchRequest>()({ required: ['events'], optional: [] }),
  AuditLogEvent: shape<AuditLogEvent>()({ required: ['id', 'organization_id', 'action', 'occurred_at', 'actor', 'targets', 'context', 'metadata', 'version', 'created_at'], optional: [] }),
  AuditLogEventList: shape<AuditLogEventList>()({ required: ['data', 'next_cursor'], optional: [] }),
  AuditLogEventRequest: shape<AuditLogEventRequest>()({ required: ['action', 'occurred_at', 'actor', 'targets'], optional: ['organization_id', 'context', 'metadata', 'version'] }),
  AuditLogExport: shape<AuditLogExport>()({ required: ['id', 'object', 'status', 'organization_id', 'range_start', 'range_end', 'row_count', 'last_hash', 'url', 'url_expires_at', 'error', 'created_at'], optional: [] }),
  AuditLogExportRequest: shape<AuditLogExportRequest>()({ required: ['range_start', 'range_end'], optional: ['organization_id', 'actions', 'actor_ids', 'target_ids'] }),
  AuditLogIngestResponse: shape<AuditLogIngestResponse>()({ required: ['data'], optional: [] }),
  AuditLogRetention: shape<AuditLogRetention>()({ required: ['organization_id', 'retention_months', 'included_days'], optional: [] }),
  AuditLogRetentionRequest: shape<AuditLogRetentionRequest>()({ required: ['retention_months'], optional: ['organization_id'] }),
  AuditLogSchema: shape<AuditLogSchema>()({ required: ['action', 'target_types', 'metadata_keys'], optional: [] }),
  AuditLogSchemaRequest: shape<AuditLogSchemaRequest>()({ required: ['target_types'], optional: ['metadata_keys'] }),
  AuthOrganization: shape<AuthOrganization>()({ required: ['id', 'name', 'external_id', 'domains', 'domains_next_cursor', 'domains_has_more', 'connections', 'created_at'], optional: [] }),
  AuthOrganizationCreateRequest: shape<AuthOrganizationCreateRequest>()({ required: ['name'], optional: ['external_id', 'domains'] }),
  AuthOrganizationDomain: shape<AuthOrganizationDomain>()({ required: ['id', 'domain', 'state', 'method', 'verified_at'], optional: [] }),
  AuthOrganizationDomainPage: shape<AuthOrganizationDomainPage>()({ required: ['data', 'next_cursor', 'has_more'], optional: [] }),
  AuthPortalLink: shape<AuthPortalLink>()({ required: ['link', 'expires_at'], optional: [] }),
  AuthPortalLinkRequest: shape<AuthPortalLinkRequest>()({ required: ['intent'], optional: [] }),
  AuthSsoConnection: shape<AuthSsoConnection>()({ required: ['id', 'protocol', 'status', 'name', 'saml_idp_entity_id', 'saml_idp_sso_url', 'saml_certificates', 'oidc_issuer', 'oidc_client_id', 'default_role', 'sp', 'created_at'], optional: [] }),
  AuthWaitlistList: shape<AuthWaitlistList>()({ required: ['object', 'data', 'has_more', 'next_cursor'], optional: [] }),
  FgaCheckRequest: shape<FgaCheckRequest>()({ required: ['object', 'relation', 'user'], optional: ['model_id', 'consistency'] }),
  FgaCheckResponse: shape<FgaCheckResponse>()({ required: ['allowed', 'model_id'], optional: [] }),
  FgaBatchCheckRequest: shape<FgaBatchCheckRequest>()({ required: ['checks'], optional: ['model_id', 'consistency'] }),
  FgaBatchCheckResponse: shape<FgaBatchCheckResponse>()({ required: ['model_id', 'results'], optional: [] }),
  FgaTupleKey: shape<FgaTupleKey>()({ required: ['object', 'relation', 'user'], optional: [] }),
  FgaWriteTuplesRequest: shape<FgaWriteTuplesRequest>()({ required: [], optional: ['writes', 'deletes'] }),
  FgaWriteTuplesResponse: shape<FgaWriteTuplesResponse>()({ required: ['written', 'deleted', 'model_id'], optional: [] }),
  FgaTupleList: shape<FgaTupleList>()({ required: ['tuples', 'next_cursor'], optional: [] }),
  FgaListObjectsRequest: shape<FgaListObjectsRequest>()({ required: ['type', 'relation', 'user'], optional: ['model_id'] }),
  FgaListObjectsResponse: shape<FgaListObjectsResponse>()({ required: ['objects', 'truncated', 'model_id'], optional: [] }),
  FgaModelRequest: shape<FgaModelRequest>()({ required: ['type_definitions'], optional: ['schema_version'] }),
  FgaModelResponse: shape<FgaModelResponse>()({ required: ['model_id'], optional: [] }),
  // A triagem avulsa (POST /screening-checks).
  ScreeningCheckRequest: shape<ScreeningCheckRequest>()({
    required: ['document', 'name', 'purpose'],
    optional: ['birth_date'],
  }),
  ScreeningCheckResponse: shape<ScreeningCheckResponse>()({
    required: ['query', 'screening', 'billing', 'replayed'],
    optional: [],
  }),
  // O desfecho do programa de desfecho do motor de credito.
  RecordCreditOutcomesRequest: shape<RecordCreditOutcomesRequest>()({
    required: ['outcomes'],
    optional: [],
  }),
  CreateCreditAnalysisRequest: shape<CreateCreditAnalysisRequest>()({
    required: ['verification_id', 'credit_relationship', 'credit_request'],
    optional: [],
  }),
  CreditAnalysis: shape<CreditAnalysis>()({
    required: ['id', 'object', 'verification_id', 'status', 'credit_decision', 'previous_analysis_id', 'end_reason', 'missing_authorizations', 'created_at', 'ended_at'],
    optional: [],
  }),
  // A redecisao da politica de carteira (GET /credit-portfolio-decisions e /{id}).
  CreditPortfolioDecision: shape<CreditPortfolioDecision>()({
    required: [
      'id', 'object', 'environment', 'subject_id', 'verification_id', 'analysis_id', 'flow_id', 'subject_type', 'decision', 'reasons',
      'limit_suggested_cents', 'policy_version', 'changed', 'created_at',
    ],
    optional: [],
  }),
  ApiKeySelfRevocation: shape<ApiKeySelfRevocation>()({ required: ['revoked'], optional: [] }),
  CreditPortfolioDecisionList: shape<CreditPortfolioDecisionList>()({ required: ['data', 'next_cursor', 'has_more'], optional: [] }),
  // A mesa de credito pela chave (GET /credit-desk/cases, /{id} e o decide).
  CreditDeskCase: shape<CreditDeskCase>()({
    required: [
      'id', 'kind', 'state', 'analysis_id', 'verification_id', 'environment', 'engine_decision', 'superseded_at', 'review_id',
      'source_result', 'monitoring_event_id', 'portfolio_decision_id', 'due_at', 'overdue', 'priority', 'assigned_to', 'assigned_at',
      'sla_breached_at', 'escalated_to_role', 'product', 'flow_id', 'claimed_by', 'claimed_until', 'decision', 'decided_limit_cents',
      'reason_code', 'reason_text', 'first_decider', 'first_decided_at', 'second_decider', 'decided_at', 'expired_at', 'created_at',
    ],
    optional: [],
  }),
  CreditDeskCaseList: shape<CreditDeskCaseList>()({ required: ['data'], optional: [] }),
  CreditDeskCaseDetail: shape<CreditDeskCaseDetail>()({
    required: ['case', 'terms', 'my_authority_cents', 'analysis', 'reason_catalog', 'summary', 'attachments'],
    optional: [],
  }),
  CreditDeskAttachment: shape<CreditDeskAttachment>()({
    required: ['id', 'kind', 'content_type', 'size_bytes', 'sha256', 'created_by', 'created_at', 'confirmed_at'],
    optional: [],
  }),
  // O pacote de auditoria da analise (GET /credit-analyses/{id}/audit).
  CreditAuditPackage: shape<CreditAuditPackage>()({
    required: [
      'object', 'analysis_id', 'verification_id', 'environment', 'credit_analysis_id', 'generated_at', 'decision', 'policy', 'router',
      'shadow_policy', 'experiment', 'features', 'replay', 'desk_cases', 'outcomes', 'portfolio_decisions', 'agent_runs',
      'webhook_deliveries', 'trail', 'package_sha256',
    ],
    optional: ['spent_cents', 'reviews_truncated'],
  }),
  // a medida do Score UNIFOKAL na carteira (GET /credit-score/performance).
  CreditScorePerformance: shape<CreditScorePerformance>()({
    required: ['object', 'environment', 'day', 'lines', 'has_more', 'next_cursor', 'drift'],
    optional: [],
  }),
  CreditScorePerformanceLine: shape<CreditScorePerformanceLine>()({
    required: [
      'subject_type', 'kind', 'ref', 'flow_id', 'horizon_months', 'band', 'analyses', 'bad', 'recomputed', 'excluded', 'auc', 'auc_low',
      'auc_high', 'gini', 'ks', 'no_discrimination_p_value', 'bad_rate_bps', 'jeffreys_low_bps', 'jeffreys_high_bps', 'rank_order',
      'paired_ref', 'paired_p_value', 'status',
    ],
    optional: [],
  }),
  CreditScorePerformanceDrift: shape<CreditScorePerformanceDrift>()({
    required: ['day', 'psi', 'critical_value', 'status', 'n_reference', 'n_current'],
    optional: [],
  }),
  RecordCreditOutcomesResponse: shape<RecordCreditOutcomesResponse>()({
    required: ['received', 'created', 'updated', 'unchanged', 'items'],
    optional: [],
  }),
  CreditOutcomesInvalidError: shape<CreditOutcomesInvalidError>()({
    required: ['error', 'message', 'errors_total', 'errors'],
    optional: [],
  }),
  // O pagamento por biometria (POST /pix-payments).
  CreatePixPaymentRequest: shape<CreatePixPaymentRequest>()({
    required: ['webhook_url', 'reference_id', 'amount_cents'],
    optional: ['flow_id', 'description', 'destination_id', 'destination', 'payer', 'return_url', 'expires_in_seconds'],
  }),
  PixPaymentCreated: shape<PixPaymentCreated>()({
    required: [
      'id',
      'object',
      'livemode',
      'reference_id',
      'flow_id',
      'verification_session_id',
      'status',
      'amount_cents',
      'currency',
      'description',
      'destination',
      'payer_url',
      'return_url',
      'expires_at',
      'created_at',
      'paid_at',
      'end_to_end_id',
      'failure',
      'last_attempt',
      'webhook_secret',
    ],
    optional: [],
  }),
  PixPayment: shape<PixPayment>()({
    required: [
      'id',
      'object',
      'livemode',
      'reference_id',
      'flow_id',
      'verification_session_id',
      'status',
      'amount_cents',
      'currency',
      'description',
      'destination',
      'payer_url',
      'return_url',
      'expires_at',
      'created_at',
      'paid_at',
      'end_to_end_id',
      'failure',
      'last_attempt',
    ],
    optional: [],
  }),
  PixPaymentWebhookEnvelope: shape<PixPaymentWebhookEnvelope>()({
    required: ['id', 'schema_version', 'event', 'livemode', 'created', 'data'],
    optional: [],
  }),
  // As contas de destino e o extrato (POST e GET /pix-destinations).
  CreatePixDestinationRequest: shape<CreatePixDestinationRequest>()({ required: ['destination', 'webhook_url'], optional: [] }),
  PixDestination: shape<PixDestination>()({
    required: [
      'id', 'object', 'livemode', 'status', 'in_review', 'available_from', 'release_required', 'ownership', 'holder_name',
      'holder_document', 'ispb', 'branch', 'account', 'account_type', 'created_at', 'revoked_at',
    ],
    optional: [],
  }),
  PixDestinationCreated: shape<PixDestinationCreated>()({
    required: [
      'id', 'object', 'livemode', 'status', 'in_review', 'available_from', 'release_required', 'ownership', 'holder_name',
      'holder_document', 'ispb', 'branch', 'account', 'account_type', 'created_at', 'revoked_at', 'webhook_secret',
    ],
    optional: [],
  }),
  PixDestinationSummary: shape<PixDestinationSummary>()({
    required: ['received_count', 'received_cents', 'refunded_count', 'refunded_cents', 'net_cents', 'last_received_at', 'open_count'],
    optional: [],
  }),
  PixDestinationList: shape<PixDestinationList>()({ required: ['data', 'next_cursor', 'has_more'], optional: [] }),
  PixDestinationPaymentList: shape<PixDestinationPaymentList>()({ required: ['data', 'next_cursor', 'has_more'], optional: [] }),
  PixDestinationEntry: shape<PixDestinationEntry>()({
    required: [
      'id', 'object', 'livemode', 'destination_id', 'sequence', 'type', 'amount_cents', 'currency', 'running_total_cents',
      'pix_payment_id', 'reference_id', 'end_to_end_id', 'settled_at', 'created_at',
    ],
    optional: [],
  }),
  PixDestinationEntryList: shape<PixDestinationEntryList>()({ required: ['data', 'next_cursor', 'has_more'], optional: [] }),
  PixDestinationWebhookEnvelope: shape<PixDestinationWebhookEnvelope>()({
    required: ['id', 'schema_version', 'event', 'livemode', 'created', 'data'],
    optional: [],
  }),
  CreateSessionRequest: shape<CreateSessionRequest>()({
    required: [],
    optional: [
      'flow_id',
      'reference_id',
      'email',
      'phone',
      'policy',
      'monitoring',
      'account_event',
      'esignature',
      'foreign_entity',
      'consultation_authorization',
      'credit_history_authorization',
      'auth',
      'face_token',
      'credit_relationship',
      'credit_monitoring',
      'credit_request',
      'expected_address',
      'act',
      'pix_device',
      'pix_payment',
      'session_monitoring',
      'pld_profile',
      'transaction',
      'transactions',
      'return_url',
      'origin_tag',
      'metadata',
      'source_input',
    ],
  }),
  CreateLinkRequest: shape<CreateLinkRequest>()({
    required: ['flow_id', 'reference_id'],
    optional: ['face_token', 'email', 'phone', 'expires_in', 'policy', 'environment', 'purpose', 'act', 'esignature', 'metadata'],
  }),
  ReplayRequest: shape<ReplayRequest>()({
    required: [],
    optional: ['verification_ids', 'resource_ids'],
  }),
  VerificationSession: shape<VerificationSession>()({
    required: [
      'id',
      'flow_id',
      'environment',
      'reference_id',
      'status',
      'expires_at',
      'created_at',
      'modules',
      'livemode',
      'expires_in',
    ],
    // `decision` e `policy` sao ADITIVOS e OPCIONAIS, so em flow com o modulo que os produz.
    optional: ['origin_tag', 'metadata', 'decision', 'policy', 'resumed'],
  }),
  // `transaction_gate` e ADITIVO e OPCIONAL: so aparece em flow com o modulo E em evento
  // avaliavel. Dentro dessas duas condicoes vem sempre, e para o mesmo `external_id` vem igual.
  IngestResponse: shape<IngestResponse>()({
    required: ['id', 'status', 'ingest'],
    optional: ['transaction_gate'],
  }),
  VerificationLink: shape<VerificationLink>()({
    required: [
      'id',
      'environment',
      'flow_id',
      'reference_id',
      'contact_masked',
      'created_via',
      'created_by_member_id',
      'status',
      'expires_at',
      'opened_at',
      'consumed_at',
      'session_id',
      'revoked_at',
      'created_at',
      'purpose',
      'act_kind',
      'act_digest',
      'url',
      'token',
      'expires_in',
      'livemode',
    ],
    optional: [],
  }),
  UndeliveredWebhookEvent: shape<UndeliveredWebhookEvent>()({
    required: [
      'event_type',
      'verification_id',
      'resource_id',
      'reference_id',
      'target_url',
      'status',
      'status_code',
      'attempts',
      'failed_at',
    ],
    optional: [],
  }),
  WebhookEventList: shape<WebhookEventList>()({
    required: ['data', 'page', 'totalPages', 'totalItems'],
    optional: ['next_cursor'],
  }),
  WebhookEventCursorPage: shape<WebhookEventCursorPage>()({
    required: ['data', 'next_cursor', 'has_more'],
    optional: [],
  }),
  ReplayResult: shape<ReplayResult>()({
    required: ['resent', 'http_status'],
    optional: ['verification_id', 'resource_id', 'error'],
  }),
  ReplayResponse: shape<ReplayResponse>()({ required: ['results', 'resent', 'failed'], optional: [] }),
  CapabilityModule: shape<CapabilityModule>()({
    required: ['module', 'group', 'status', 'unit_cents', 'is_addon', 'requires'],
    optional: ['requires_any_of', 'decision'],
  }),
  CapabilitiesContext: shape<CapabilitiesContext>()({
    required: ['authenticated', 'environment', 'livemode', 'pricing'],
    optional: [],
  }),
  Capabilities: shape<Capabilities>()({
    required: ['api_version', 'spec_url', 'docs_url', 'llms_url', 'webhook_schema_version', 'context', 'modules'],
    optional: [],
  }),
  WebhookData: shape<WebhookData>()({
    required: [
      'object',
      'id',
      'verification_id',
      'flow_id',
      'reference_id',
      'status',
      'score',
      'risk_level',
      'recommendation',
      'decision_reason',
      'reason_code',
      'environment',
      'completed_at',
      'usedBalance',
      'remainingBalance',
      'checks',
      'data_purpose',
      'identity_proven',
    ],
    optional: ['reference_role', 'age_risk_tier', 'age_method', 'check_details', 'blocklist_face_match', 'origin_tag', 'metadata', 'act', 'purpose', 'step_up_of', 'attestation', 'passkey_binding', 'billing', 'truncated', 'truncated_fields'],
  }),
  WebhookEnvelope: shape<WebhookEnvelope>()({
    required: ['id', 'schema_version', 'event', 'livemode', 'created', 'data'],
    optional: [],
  }),
  // PLD/FT: o aviso `pld.alert.created` (carga minima e sigilosa).
  PldAlertWebhookData: shape<PldAlertWebhookData>()({
    required: ['object', 'id', 'reference_id', 'severity', 'kind', 'items', 'basis', 'selected_at', 'deadlines', 'dashboard_path'],
    optional: [],
  }),
  PldAlertWebhookEnvelope: shape<PldAlertWebhookEnvelope>()({
    required: ['id', 'schema_version', 'event', 'livemode', 'created', 'data'],
    optional: [],
  }),
  // O bloco publico do `passive_liveness` (B-L1).
  PassiveLivenessData: shape<PassiveLivenessData>()({
    required: ['status', 'liveness', 'face', 'match', 'warnings'],
    optional: [],
  }),
  // o bloco `data` do `credit_decision`.
  CreditDecisionData: shape<CreditDecisionData>()({
    required: [
      'analysis_id',
      'decision',
      'reasons',
      'limit_cents',
      'installment_max_cents',
      'capacity',
      'sources',
      'policy_version',
      'engine_version',
      'explanation',
    ],
    optional: ['decided_by', 'desk_reason', 'bureau_score', 'bureau_scores', 'bureau_pd', 'evaluation', 'experiment', 'bureau_recommendations', 'notice_text', 'house_score'],
  }),
  // o Score UNIFOKAL do `credit_decision`.
  HouseScore: shape<HouseScore>()({
    required: ['value', 'band', 'version', 'method_hash', 'coverage_bps', 'factors', 'helped', 'unscored_reason'],
    optional: [],
  }),
  // o bloco `data` dos modulos de documento do titular.
  IncomeProofCheckData: shape<IncomeProofCheckData>()({ required: ['income'], optional: [] }),
  EmploymentProofCheckData: shape<EmploymentProofCheckData>()({ required: ['employment'], optional: [] }),
  RegistratoReportCheckData: shape<RegistratoReportCheckData>()({ required: ['registrato'], optional: [] }),
  CadinReportCheckData: shape<CadinReportCheckData>()({ required: ['cadin'], optional: [] }),
  CertificateUploadCheckData: shape<CertificateUploadCheckData>()({ required: ['certificate'], optional: [] }),
  EmployerCheckCheckData: shape<EmployerCheckCheckData>()({ required: ['employer'], optional: [] }),
  CreditMonitoringCheckData: shape<CreditMonitoringCheckData>()({ required: ['credit_monitoring'], optional: [] }),
  ClientCreditSourceCheckData: shape<ClientCreditSourceCheckData>()({ required: ['client_credit_source'], optional: [] }),
  FaceTokenCheckData: shape<FaceTokenCheckData>()({ required: ['decision', 'face_token', 'returning'], optional: [] }),
  EsignatureQualifiedCheckData: shape<EsignatureQualifiedCheckData>()({ required: ['esignature_qualified'], optional: [] }),
  OpenFinanceCheckData: shape<OpenFinanceCheckData>()({ required: ['open_finance'], optional: [] }),
  // A assinatura qualificada ICP-Brasil (/esignature).
  EsignatureDocument: shape<EsignatureDocument>()({ required: ['id', 'object', 'upload', 'expires_at'], optional: [] }),
  EsignatureRequest: shape<EsignatureRequest>()({
    required: ['id', 'object', 'status', 'reason', 'document_id', 'created_at', 'expires_at', 'holder_deadline_at'],
    optional: [
      'verification_id', 'session_id', 'reference_id', 'original_document_sha256', 'signed_document_sha256', 'format',
      'scripts_present', 'signer', 'terminal_at',
    ],
  }),
  EsignatureQualifiedWebhookData: shape<EsignatureQualifiedWebhookData>()({ required: ['esignature_qualified'], optional: [] }),
  IpBlock: shape<IpBlock>()({
    required: ['object', 'id', 'ip', 'action', 'class', 'score', 'reasons', 'created_at', 'expires_at', 'released_at', 'session_id'],
    optional: [],
  }),
  IpBlockWebhookEnvelope: shape<IpBlockWebhookEnvelope>()({
    required: ['id', 'schema_version', 'event', 'livemode', 'created', 'data'],
    optional: [],
  }),
  EsignatureQualifiedWebhookEnvelope: shape<EsignatureQualifiedWebhookEnvelope>()({
    required: ['id', 'schema_version', 'event', 'livemode', 'created', 'data'],
    optional: [],
  }),
  PixOwnershipCheck: shape<PixOwnershipCheck>()({
    required: ['id', 'object', 'livemode', 'reference_id', 'status', 'amount_cents', 'refund_window', 'expected', 'pinned', 'payer', 'match', 'needs_review', 'end_to_end_id', 'paid_at', 'refund', 'br_code', 'payer_url', 'return_url', 'locale', 'metadata', 'expires_at', 'attempt', 'created_at', 'terminal_at'],
    optional: [],
  }),
  PixOwnershipWebhookEnvelope: shape<PixOwnershipWebhookEnvelope>()({
    required: ['id', 'schema_version', 'event', 'livemode', 'created', 'data'],
    optional: [],
  }),
  BankAccountCheck: shape<BankAccountCheck>()({
    required: ['id', 'object', 'livemode', 'reference_id', 'status', 'purpose', 'payment_reference', 'holder', 'account', 'pix_key', 'reason', 'end_to_end_id', 'attempts', 'created_at', 'terminal_at'],
    optional: [],
  }),
  CreditEngineWebhookEnvelope: shape<CreditEngineWebhookEnvelope>()({
    required: ['id', 'schema_version', 'event', 'livemode', 'created', 'data'],
    optional: [],
  }),
  // um esquema por objeto de `data` dos fatos do motor.
  CreditDeskCaseWebhookData: shape<CreditDeskCaseWebhookData>()({
    required: [
      'object', 'id', 'kind', 'state', 'priority', 'analysis_id', 'verification_id', 'flow_id', 'product', 'assigned', 'due_at',
      'sla_breached_at', 'escalated_to_role', 'review_id', 'monitoring_event_id', 'portfolio_decision_id', 'source_result',
      'decision', 'reason_code', 'decided_at', 'awaiting_second', 'expired_at', 'created_at',
    ],
    optional: [],
  }),
  CreditReviewWebhookData: shape<CreditReviewWebhookData>()({
    required: ['object', 'id', 'status', 'channel', 'analysis_id', 'verification_id', 'flow_id', 'requested_at', 'due_at', 'outcome', 'resolved_at'],
    optional: [],
  }),
  CreditPolicyChangeWebhookData: shape<CreditPolicyChangeWebhookData>()({
    required: ['object', 'flow_id', 'policy_id', 'replaced_policy_id', 'kind', 'purpose', 'occurred_at'],
    optional: [],
  }),
  CreditPolicyExperimentWebhookData: shape<CreditPolicyExperimentWebhookData>()({
    required: [
      'object', 'id', 'flow_id', 'purpose', 'status', 'status_reason', 'status_arm', 'champion_policy_id', 'share_bps', 'arms',
      'started_at', 'paused_at', 'ended_at',
    ],
    optional: [],
  }),
  CreditNotificationWebhookData: shape<CreditNotificationWebhookData>()({
    required: [
      'object', 'id', 'rule_id', 'flow_id', 'target_type', 'target_value', 'policy_type', 'operator', 'threshold',
      'threshold_bps', 'min_count', 'time_window', 'baseline_days', 'count', 'total', 'percent_bps', 'percent_change_bps',
      'baseline_rate_over_time_window', 'window_start', 'window_end', 'triggered_at',
    ],
    optional: [],
  }),
  OpenFinanceConnectionWebhookData: shape<OpenFinanceConnectionWebhookData>()({
    required: ['object', 'id', 'status', 'failure_reason', 'holder_match', 'mode', 'verification_id', 'flow_id', 'external_reference', 'subject_type', 'completed_at', 'occurred_at'],
    optional: [],
  }),
  // a porta de API do Open Finance.
  OpenFinanceConnection: shape<OpenFinanceConnection>()({
    required: [
      'object', 'id', 'status', 'failure_reason', 'mode', 'subject_type', 'document_mask', 'verification_id', 'external_reference',
      'holder_match', 'indicators', 'coverage', 'price_cents', 'charged', 'revoked', 'livemode', 'expires_at', 'created_at',
      'completed_at', 'raw_purge_at',
    ],
    optional: ['connect_url'],
  }),
  OpenFinanceConnectionList: shape<OpenFinanceConnectionList>()({
    required: ['object', 'data', 'has_more'],
    optional: [],
  }),
  BankAccountCheckWebhookEnvelope: shape<BankAccountCheckWebhookEnvelope>()({
    required: ['id', 'schema_version', 'event', 'livemode', 'created', 'data'],
    optional: [],
  }),
  EsignatureVerification: shape<EsignatureVerification>()({
    required: ['object', 'document_state', 'scripts_present', 'signatures', 'checked_at', 'independent_check_url'],
    optional: ['reason'],
  }),
  SignedDocumentLink: shape<SignedDocumentLink>()({ required: ['url', 'expires_at', 'sha256'], optional: [] }),
  VerifyEsignatureRequest: shape<VerifyEsignatureRequest>()({ required: [], optional: ['esignature_request_id', 'document_id'] }),
  CompanyGroupCheckData: shape<CompanyGroupCheckData>()({
    required: ['status'],
    optional: ['reason', 'roots', 'max_depth', 'depth', 'truncated_by', 'graph_complete', 'companies_count', 'active_count', 'cancelled_count', 'unfit_count', 'opened_12m_count', 'public_debt_companies_count', 'public_debt_principal_cents', 'base_date'],
  }),
  // Prova de humano: os tres eventos com corpo proprio.
  PasskeyWebhookData: shape<PasskeyWebhookData>()({
    required: [
      'object',
      'passkey_id',
      'reference_id',
      'environment',
      'status',
      'bound_by',
      'assurance',
      'backup_eligible',
      'backup_state',
      'device_bound',
      'activated_at',
      'verification_id',
    ],
    optional: ['recovery', 'revoked_at', 'revoke_reason'],
  }),
  PasskeyWebhookEnvelope: shape<PasskeyWebhookEnvelope>()({
    required: ['id', 'schema_version', 'event', 'livemode', 'created', 'data'],
    optional: [],
  }),
  ActRejectedWebhookData: shape<ActRejectedWebhookData>()({
    required: [
      'object',
      'session_id',
      'reference_id',
      'act_kind',
      'act_external_id',
      'act_digest',
      'rejected_at',
      'authenticated',
    ],
    optional: ['purpose'],
  }),
  ActRejectedWebhookEnvelope: shape<ActRejectedWebhookEnvelope>()({
    required: ['id', 'schema_version', 'event', 'livemode', 'created', 'data'],
    optional: [],
  }),
  // Autenticacao do usuario final: os oito fatos de um usuario, com corpo proprio.
  UserAuthWebhookData: shape<UserAuthWebhookData>()({
    required: ['object', 'user_id', 'occurred_at'],
    optional: ['external_id', 'status', 'reason', 'reasons'],
  }),
  UserAuthWebhookEnvelope: shape<UserAuthWebhookEnvelope>()({
    required: ['id', 'schema_version', 'event', 'livemode', 'created', 'data'],
    optional: [],
  }),
  // O bloco `data` do check `pep_sanctions`.
  ScreeningCheckData: shape<ScreeningCheckData>()({
    required: [
      'pep',
      'pep_status',
      'flagged',
      'matched_by',
      'reason',
      'hits',
      'hits_truncated',
      'aggregates',
      'policy',
      'dataset_versions',
    ],
    optional: ['coverage', 'evidence_expired'],
  }),
};

// ── NESTED_SHAPES: os blocos ANINHADOS dos corpos de criacao ─────────────────
// SHAPES so cobre os schemas de TOPO; o miolo de um bloco (`expected_address.cep` obrigatorio,
// `uf` opcional) escapava do gate. Mesma cadeia: shape<T>() prende a entrada a interface pelo tsc,
// e o gate confere required/properties do golden no caminho indicado, nos dois sentidos.
export interface NestedShape {
  readonly schema: string;
  /** Caminho de propriedades ate o bloco; `[]` no segmento = o item de um array. */
  readonly path: readonly string[];
  readonly required: readonly string[];
  readonly optional: readonly string[];
}

function nested<T>(schema: string, path: readonly string[]) {
  return <R extends readonly RequiredKeys<T>[], O extends readonly OptionalKeys<T>[]>(s: {
    required: R & Covers<RequiredKeys<T>, R>;
    optional: O & Covers<OptionalKeys<T>, O>;
  }): NestedShape => ({ schema, path, ...(s as { required: readonly string[]; optional: readonly string[] }) });
}

export const NESTED_SHAPES: readonly NestedShape[] = [
  nested<AccountDecision>('VerificationSession', ['decision'])({
    required: ['verdict', 'risk_level', 'risk_score', 'reasons', 'verification_id', 'step_up'],
    optional: [],
  }),
  nested<AccountDecision['step_up']>('VerificationSession', ['decision', 'step_up'])({
    required: ['available', 'session_id'],
    optional: ['expires_at', 'factor', 'reason'],
  }),
  // A resposta de ingestao, com os contadores e o bloco do Gate Transacional (e o step-up).
  nested<IngestCounters>('IngestResponse', ['ingest'])({
    required: ['batch_id', 'accepted', 'duplicated', 'batch_size', 'first_seen_at'],
    optional: [],
  }),
  nested<IngestGateResult>('IngestResponse', ['transaction_gate'])({ required: ['verdict'], optional: ['step_up'] }),
  nested<StepUpBlock>('IngestResponse', ['transaction_gate', 'step_up'])({
    required: ['available'],
    optional: ['session_id', 'expires_at', 'factor', 'reason'],
  }),
  nested<SessionPolicy>('VerificationSession', ['policy'])({
    required: [],
    optional: ['allow_pep', 'allow_pep_source', 'allow_betting_ban', 'allow_betting_ban_source'],
  }),
  nested<SessionPolicyOverride>('CreateSessionRequest', ['policy'])({
    required: [],
    optional: ['allow_pep', 'allow_betting_ban', 'ubo_max_paid_nodes'],
  }),
  nested<MonitoringOption>('CreateSessionRequest', ['monitoring'])({ required: ['enabled'], optional: [] }),
  nested<TransactionEvent>('CreateSessionRequest', ['transaction'])({
    required: ['type', 'amount_cents'],
    optional: ['currency', 'external_id', 'occurred_at', 'status', 'settles', 'relates_to', 'dispute_reason', 'method', 'pix_purpose', 'counterparty_ref', 'counterparty_is_subject', 'device', 'cash', 'counterparty_country', 'direction', 'instrument'],
  }),
  nested<TransactionDevice>('CreateSessionRequest', ['transaction', 'device'])({
    required: [],
    optional: ['ip', 'fingerprint'],
  }),
  nested<TransactionInstrument>('CreateSessionRequest', ['transaction', 'instrument'])({
    required: ['kind', 'ref'],
    optional: [],
  }),
  nested<TransactionEvent>('CreateSessionRequest', ['transactions', '[]'])({
    required: ['type', 'amount_cents'],
    optional: ['currency', 'external_id', 'occurred_at', 'status', 'settles', 'relates_to', 'dispute_reason', 'method', 'pix_purpose', 'counterparty_ref', 'counterparty_is_subject', 'device', 'cash', 'counterparty_country', 'direction', 'instrument'],
  }),
  nested<TransactionDevice>('CreateSessionRequest', ['transactions', '[]', 'device'])({
    required: [],
    optional: ['ip', 'fingerprint'],
  }),
  nested<TransactionInstrument>('CreateSessionRequest', ['transactions', '[]', 'instrument'])({
    required: ['kind', 'ref'],
    optional: [],
  }),
  nested<AccountEvent>('CreateSessionRequest', ['account_event'])({
    required: ['type', 'external_id', 'device'],
    optional: ['action', 'occurred_at', 'document_hash', 'disposable_email', 'campaign_ref', 'claim_ref', 'campaign_ends_at', 'counterparty_ref'],
  }),
  nested<AccountEventDevice>('CreateSessionRequest', ['account_event', 'device'])({
    required: ['ip'],
    optional: ['fingerprint', 'user_agent'],
  }),
  nested<EsignatureBlock>('CreateSessionRequest', ['esignature'])({ required: ['document_sha256'], optional: ['document_id'] }),
  nested<CreditRequest>('CreateSessionRequest', ['credit_request'])({
    required: ['product', 'amount_cents', 'term_months'],
    optional: [
      'monthly_rate_bps',
      'amortization',
      'replaced_installments_cents',
      'payroll_regime',
      'declared_income_cents',
      'declared_income_basis',
      'declared_revenue_cents',
    ],
  }),
  nested<EsignatureBlock>('CreateLinkRequest', ['esignature'])({ required: ['document_sha256'], optional: ['document_id'] }),
  nested<ForeignEntityBlock>('CreateSessionRequest', ['foreign_entity'])({
    required: [],
    optional: ['lei', 'name', 'country', 'beneficial_owners'],
  }),
  nested<ForeignEntityOwner>('CreateSessionRequest', ['foreign_entity', 'beneficial_owners', '[]'])({
    required: ['name'],
    optional: [],
  }),
  nested<ConsultationAuthorizationBlock>('CreateSessionRequest', ['consultation_authorization'])({
    required: ['text_sha256', 'text_version', 'scope'],
    optional: ['access_valid_until', 'access_until_relationship_end'],
  }),
  nested<NonNullable<CreateSessionRequest['credit_history_authorization']>>('CreateSessionRequest', ['credit_history_authorization'])({
    required: ['text_sha256', 'text_version'],
    optional: ['access_valid_until', 'access_until_relationship_end'],
  }),
  // The source_input block of the session and its sub-blocks (they were missing from the mirror).
  nested<SourceInput>('CreateSessionRequest', ['source_input'])({ required: [], optional: ['crm', 'cro', 'crbm', 'pix_key', 'employer_cnpj', 'pix_payer'] }),
  nested<NonNullable<SourceInput['crm']>>('CreateSessionRequest', ['source_input', 'crm'])({ required: ['uf', 'number'], optional: [] }),
  nested<NonNullable<SourceInput['cro']>>('CreateSessionRequest', ['source_input', 'cro'])({ required: ['uf', 'number', 'category'], optional: [] }),
  nested<NonNullable<SourceInput['crbm']>>('CreateSessionRequest', ['source_input', 'crbm'])({ required: ['region', 'number'], optional: [] }),
  nested<NonNullable<SourceInput['pix_key']>>('CreateSessionRequest', ['source_input', 'pix_key'])({ required: ['type', 'key'], optional: [] }),
  nested<NonNullable<SourceInput['pix_payer']>>('CreateSessionRequest', ['source_input', 'pix_payer'])({ required: ['type', 'number'], optional: [] }),
  nested<UserAuthBlock>('CreateSessionRequest', ['auth'])({
    required: ['code_challenge', 'code_challenge_method'],
    optional: ['intent', 'access_token_hint', 'state', 'locale', 'return_url'],
  }),
  nested<ExpectedAddress>('CreateSessionRequest', ['expected_address'])({ required: ['cep'], optional: ['uf'] }),
  nested<ActBlock>('CreateSessionRequest', ['act'])({
    required: ['kind', 'external_id'],
    optional: ['summary', 'amount_cents', 'currency', 'counterparty'],
  }),
  nested<LinkActBlock>('CreateLinkRequest', ['act'])({
    required: ['kind'],
    optional: ['summary', 'amount_cents', 'currency', 'counterparty', 'external_id'],
  }),
  nested<PixDeviceBlock>('CreateSessionRequest', ['pix_device'])({
    required: ['fingerprint'],
    optional: ['label', 'platform'],
  }),
  nested<SessionPixPaymentBlock>('CreateSessionRequest', ['pix_payment'])({
    required: [],
    optional: ['amount_cents', 'description', 'payer', 'expires_in_seconds'],
  }),
  nested<PixPaymentPayer>('CreateSessionRequest', ['pix_payment', 'payer'])({
    required: ['document', 'name'],
    optional: [],
  }),
  nested<SessionMonitoringBlock>('CreateSessionRequest', ['session_monitoring'])({
    required: ['window_hours'],
    optional: ['require_geolocation'],
  }),
  // PLD/FT: o perfil CDD do titular e o codigo de atividade dentro dele.
  nested<PldProfile>('CreateSessionRequest', ['pld_profile'])({
    required: [],
    optional: [
      'monthly_capacity_cents',
      'net_worth_cents',
      'declared_at',
      'activity_code',
      'legal_nature_code',
      'residence_country',
      'pep_declared',
      'public_servant',
      'minor',
      'parliamentary_amendment_account',
      'relationship_started_at',
      'risk_class',
    ],
  }),
  nested<PldActivityCode>('CreateSessionRequest', ['pld_profile', 'activity_code'])({
    required: ['kind', 'code'],
    optional: [],
  }),
  nested<SessionPolicyOverride>('CreateLinkRequest', ['policy'])({
    required: [],
    optional: ['allow_pep', 'allow_betting_ban', 'ubo_max_paid_nodes'],
  }),
  // A conta de destino de POST /v1/pix-destinations: o Joi fechado do backend recusa com 400 um corpo
  // que diverge, entao o bloco inline e conferido campo a campo contra o golden.
  nested<PixPaymentDestinationInput>('CreatePixDestinationRequest', ['destination'])({
    required: ['holder_name', 'holder_document', 'ispb', 'branch', 'account', 'account_type'],
    optional: [],
  }),
];
