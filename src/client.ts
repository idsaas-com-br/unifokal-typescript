// Casca do SDK: a classe Unifokal. Fina de proposito: monta o descritor no nucleo puro
// (core/http), executa com globalThis.fetch (injetavel p/ teste), aplica o plano de retry
// (core/retry) e converte falha na familia de erros (core/errors). Superficie da chave secreta:
// as rotas de API_ROUTES; a verificacao chega pelo SEU webhook (src/webhooks.ts), nao por GET.
import { createHash, randomUUID } from 'node:crypto';
import { API_ROUTES, DEFAULT_BASE_URL, PIX_DESTINATIONS_PAGE_MAX, QUERY_PARAMS, WEBHOOK_EVENTS_PAGE_MAX } from './core/contract';
import { apiErrorFor, EsignatureUploadError, SignedDocumentDownloadError, SignedDocumentIntegrityError, UnifokalConnectionError } from './core/errors';
import { buildRequest, interpretResponse, type ClientConfig, type ParsedFailure, type RequestSpec } from './core/http';
import { parseRetryAfter, retryDelayMs, shouldRetry } from './core/retry';
import { JwksCache, verifyAccessTokenWith, type VerifiedAccessToken, type VerifyAccessTokenOptions } from './accessToken';
import { ownValue } from './ownProperty';
import type {
  Capabilities,
  CreateLinkRequest,
  CreateSessionRequest,
  IngestResponse,
  ReplayResponse,
  VerificationLink,
  VerificationSession,
  WebhookEventList,
  WebhookEventCursorPage,
  UndeliveredWebhookEvent,
  ScreeningCheckRequest,
  ScreeningCheckResponse,
  CreatePixPaymentRequest,
  PixPayment,
  PixPaymentCreated,
  CreatePixDestinationRequest,
  PixDestination,
  PixDestinationCreated,
  PixDestinationWithSummary,
  PixDestinationList,
  PixDestinationListParams,
  PixDestinationPaymentList,
  PixDestinationPaymentListParams,
  PixDestinationEntry,
  PixDestinationEntryList,
  PixDestinationEntryListParams,
  EsignatureDocument,
  EsignatureRequest,
  EsignatureVerification,
  SignedDocumentLink,
  VerifyEsignatureParams,
  RecordCreditOutcomesRequest,
  RecordCreditOutcomesResponse,
  CreateCreditAnalysisRequest,
  CreditAnalysis,
  CreditScorePerformance,
  CreditScorePerformanceParams,
  CreditPortfolioDecision,
  CreditPortfolioDecisionList,
  CreditPortfolioDecisionListParams,
  ApiKeySelfRevocation,
  RevokeSelfRequest,
  CreditAuditPackage,
  CreditAuditPackageParams,
  CreditDeskCase,
  CreditDeskCaseDetail,
  CreditDeskCaseList,
  CreditDeskCaseListParams,
  DecideCreditDeskCaseOptions,
  DecideCreditDeskCaseRequest,
  AuthRefreshResponse,
  AuthRevokeResponse,
  AuthIntrospectResponse,
  AuthTokenResponse,
  AuthUserDeleted,
  AuthUserDetail,
  AuthUserList,
  AuthUserListParams,
  AuthUserSessionsRevoked,
  AuthFaceReenrollRequest,
  AuthFaceReenrollGrant,
  AuthWaitlistEntry,
  AuthWaitlistList,
  AuthOrganization,
  AuthOrganizationDomainListParams,
  AuthOrganizationDomainPage,
  AuthOrganizationGetParams,
  AuthOrganizationCreateRequest,
  AuthPortalIntent,
  AuthPortalLink,
  AuditLogEventRequest,
  AuditLogIngestResponse,
  AuditLogEventList,
  AuditLogListParams,
  AuditLogExport,
  AuditLogExportRequest,
  AuditLogSchema,
  AuditLogSchemaRequest,
  AuditLogRetention,
  AuditLogRetentionRequest,
  AuthWaitlistListParams,
  AuthUserUpdateRequest,
  FgaBatchCheckRequest,
  FgaBatchCheckResponse,
  FgaCheckRequest,
  FgaCheckResponse,
  FgaListObjectsRequest,
  FgaListObjectsResponse,
  FgaModelRequest,
  FgaModelResponse,
  FgaReadTuplesParams,
  FgaTupleList,
  FgaWriteTuplesRequest,
  FgaWriteTuplesResponse,
  M2mTokenResponse,
  CreatePixOwnershipCheckRequest,
  PixOwnershipCheck,
  PixOwnershipCheckCreated,
  SimulatePixOwnershipPaymentRequest,
  BankAccountCheck,
  BankAccountCheckCreated,
  CreateOpenFinanceConnectionRequest,
  OpenFinanceConnection,
  OpenFinanceConnectionList,
  OpenFinanceConnectionListParams,
  CreateBankAccountCheckRequest,
} from './core/types';

export interface UnifokalOptions {
  /** unifokal_live_... or unifokal_test_...; default env UNIFOKAL_API_KEY. So /capabilities funciona sem chave. */
  readonly apiKey?: string;
  /** Default https://api.unifokal.com/v1 (servers[0] do openapi.json). */
  readonly baseUrl?: string;
  readonly timeoutMs?: number;
  readonly maxRetries?: number;
  /** Transporte injetavel p/ teste; default globalThis.fetch. */
  readonly fetch?: typeof globalThis.fetch;
  /** Relogio de espera injetavel p/ teste; default setTimeout real. */
  readonly sleep?: (ms: number) => Promise<void>;
  /** Fonte de aleatoriedade do jitter, injetavel p/ teste. */
  readonly random?: () => number;
  /** Relogio em ms (prazo da renovacao, cache do JWKS e do token M2M), injetavel p/ teste; default Date.now. */
  readonly now?: () => number;
  /**
   * W3C Trace Context: called on EVERY request, returns the `traceparent` of the caller's active span (for example
   * `propagation.inject` of OpenTelemetry) or undefined. The API never takes it as the parent of its own trace: it
   * opens a new root and LINKS to it. A value outside the W3C format is not sent.
   */
  readonly traceparent?: () => string | undefined;
}

/** W3C Trace Context, version 00: `00-<32 hex trace id>-<16 hex parent id>-<2 hex flags>`, ids never all zero. */
export function validTraceparent(value: string | undefined): value is string {
  if (value === undefined) return false;
  const m = /^00-([0-9a-f]{32})-([0-9a-f]{16})-[0-9a-f]{2}$/.exec(value);
  return m !== null && !/^0+$/.test(m[1]) && !/^0+$/.test(m[2]);
}

/**
 * Politica de uma chamada que nao segue o plano padrao: prazo TOTAL (todas as tentativas somadas) e quais falhas
 * repetem. Usada pela renovacao do refresh: 4 s e UMA repeticao so em erro de rede ou 5xx.
 */
interface CallPolicy {
  readonly deadlineMs: number;
  readonly maxRetries: number;
  /** status undefined = erro de rede ou prazo sem resposta. */
  readonly retryable: (status: number | undefined) => boolean;
}

/** prazo de 4 s da renovacao, dentro da janela de 5 s do servidor. */
export const REFRESH_DEADLINE_MS = 4_000;
/** O JWKS e publico e pequeno: uma busca que pendura nao pode segurar a verificacao por 30 s. */
export const JWKS_FETCH_TIMEOUT_MS = 5_000;
/** O token M2M sai do cache 60 s antes do `exp`. */
export const M2M_EXPIRY_MARGIN_MS = 60_000;

const DEFAULT_TIMEOUT_MS = 30_000;
const DEFAULT_MAX_RETRIES = 2;
/** O prazo de `esignature.verify`, acima do orcamento do servidor para a conferencia (35 s do docsig mais a leitura). */
export const ESIGNATURE_VERIFY_TIMEOUT_MS = 60_000;

/** @internal A resposta do armazenamento, com o corpo ja lido dentro do laco de repeticao de `storageCall`. */
export interface StorageResponse {
  status: number;
  headers: Headers;
  bytes: Uint8Array;
}

const defaultSleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

export class Unifokal {
  private readonly cfg: ClientConfig;
  private readonly fetchImpl: typeof globalThis.fetch;
  private readonly sleep: (ms: number) => Promise<void>;
  private readonly random: () => number;
  private readonly traceparent: (() => string | undefined) | undefined;
  /** @internal */
  readonly now: () => number;
  /** @internal */
  readonly jwks: JwksCache;

  readonly sessions: SessionsResource;
  readonly links: LinksResource;
  readonly webhookEvents: WebhookEventsResource;
  readonly capabilities: CapabilitiesResource;
  readonly screening: ScreeningResource;
  /** O pagamento por biometria (Pix confirmado no aparelho de quem paga). */
  readonly pixPayments: PixPaymentsResource;
  /** A titularidade de conta por Pix de um centavo: o check, a leitura, o cancelamento e o pagamento do sandbox. */
  readonly pixOwnershipChecks: PixOwnershipChecksResource;
  /** A validacao de conta de destino antes de um pagamento (Pix de um centavo para a conta do beneficiario). */
  readonly bankAccountChecks: BankAccountChecksResource;
  /** Open Finance: o pedido de conexao do banco ao titular, a lista, a leitura com os indicadores e a revogacao. */
  readonly openFinance: OpenFinanceResource;
  /** As contas de destino do pagamento por biometria: o cadastro pela API e o extrato de cada conta. */
  readonly pixDestinations: PixDestinationsResource;
  /** A assinatura qualificada ICP-Brasil: o PDF, o pedido, o PDF assinado e a conferencia. */
  readonly esignature: EsignatureResource;
  readonly creditOutcomes: CreditOutcomesResource;
  /** the synchronous credit API and the reanalysis. */
  readonly creditAnalyses: CreditAnalysesResource;
  readonly creditScore: CreditScoreResource;
  /** As redecisoes da politica de carteira no monitoramento de credito (leitura). */
  readonly creditPortfolioDecisions: CreditPortfolioDecisionsResource;
  /** A mesa de credito pela chave: a fila, o caso e a decisao humana dentro da alcada da chave. */
  readonly creditDesk: CreditDeskResource;
  /** A chave secreta deste cliente: ela pode revogar a si mesma. */
  readonly apiKeys: ApiKeysResource;
  /** O login dos seus usuarios: troca do codigo, renovacao, revogacao, M2M e a gestao de usuarios. */
  readonly auth: AuthResource;
  /** A autorizacao fina (FGA). */
  readonly fga: FgaResource;
  readonly auditLogs: AuditLogsResource;
  /** O token do cliente M2M com cache ate 60 s antes do `exp`. */
  readonly m2m: M2mResource;

  constructor(options: UnifokalOptions = {}) {
    const envKey = typeof process !== 'undefined' ? process.env.UNIFOKAL_API_KEY : undefined;
    const apiKey = options.apiKey ?? envKey;
    this.cfg = {
      apiKey: apiKey === undefined || apiKey === '' ? null : apiKey,
      baseUrl: (options.baseUrl ?? DEFAULT_BASE_URL).replace(/\/+$/, ''),
      timeoutMs: options.timeoutMs ?? DEFAULT_TIMEOUT_MS,
      maxRetries: options.maxRetries ?? DEFAULT_MAX_RETRIES,
    };
    this.fetchImpl = options.fetch ?? globalThis.fetch;
    this.sleep = options.sleep ?? defaultSleep;
    this.random = options.random ?? Math.random;
    this.traceparent = options.traceparent;
    this.now = options.now ?? Date.now;
    this.jwks = new JwksCache((url) => this.fetchPublicJson(url), this.now);
    this.sessions = new SessionsResource(this);
    this.links = new LinksResource(this);
    this.webhookEvents = new WebhookEventsResource(this);
    this.capabilities = new CapabilitiesResource(this);
    this.screening = new ScreeningResource(this);
    this.pixPayments = new PixPaymentsResource(this);
    this.pixOwnershipChecks = new PixOwnershipChecksResource(this);
    this.bankAccountChecks = new BankAccountChecksResource(this);
    this.openFinance = new OpenFinanceResource(this);
    this.pixDestinations = new PixDestinationsResource(this);
    this.esignature = new EsignatureResource(this);
    this.creditOutcomes = new CreditOutcomesResource(this);
    this.creditAnalyses = new CreditAnalysesResource(this);
    this.creditScore = new CreditScoreResource(this);
    this.creditPortfolioDecisions = new CreditPortfolioDecisionsResource(this);
    this.creditDesk = new CreditDeskResource(this);
    this.apiKeys = new ApiKeysResource(this);
    this.auth = new AuthResource(this);
    this.fga = new FgaResource(this);
    this.auditLogs = new AuditLogsResource(this);
    this.m2m = new M2mResource(this);
  }

  /**
   * @internal GET publico (o JWKS do emissor): sem a chave secreta, que nunca vai para uma URL derivada de
   * configuracao, sem repeticao (o cache e a regra de nova busca por minuto ja seguram a carga).
   */
  async fetchPublicJson(url: string): Promise<unknown> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), Math.min(this.cfg.timeoutMs, JWKS_FETCH_TIMEOUT_MS));
    try {
      const response = await this.fetchImpl(url, { method: 'GET', headers: { Accept: 'application/json' }, signal: controller.signal });
      const text = await response.text();
      if (response.status < 200 || response.status > 299) throw new UnifokalConnectionError(`GET ${url} answered ${response.status}`, undefined);
      return JSON.parse(text) as unknown;
    } finally {
      clearTimeout(timer);
    }
  }

  /**
   * @internal Uma chamada FORA da API (o armazenamento: o upload pela politica de POST e o download do endereco
   * temporario). NUNCA leva a chave secreta: o endereco e de outro host e ja carrega a propria autorizacao. Repete erro
   * de rede (inclusive a falha no meio da LEITURA do corpo, que e lida aqui dentro, sob o mesmo prazo) e 5xx (as duas
   * operacoes sao seguras de repetir: o upload grava a MESMA chave, o download e leitura) com o mesmo backoff da API, e
   * devolve a resposta final ja lida. Redirecionamento NAO e seguido nem repetido (o armazenamento nao redireciona
   * uma politica de POST nem um endereco assinado): o 3xx volta como resposta final, para o chamador recusar com
   * `http_3xx`. No navegador o 3xx sem CORS chega opaco, com status 0, e volta como `http_0`.
   */
  async storageCall(url: string, init: { method: 'GET' | 'POST'; body?: FormData }): Promise<StorageResponse> {
    let attempt = 0;
    for (;;) {
      let response: StorageResponse | undefined;
      let retryAfter: string | null = null;
      let cause: unknown;
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), this.cfg.timeoutMs);
      try {
        const raw = await this.fetchImpl(url, { method: init.method, body: init.body, signal: controller.signal, redirect: 'manual' });
        retryAfter = raw.headers.get('Retry-After');
        const bytes = new Uint8Array(await raw.arrayBuffer());
        response = { status: raw.type === 'opaqueredirect' ? 0 : raw.status, headers: raw.headers, bytes };
      } catch (err) {
        cause = err;
      } finally {
        clearTimeout(timer);
      }
      const status = response?.status;
      const retryable = status === undefined || (status >= 500 && status <= 599);
      if (retryable && attempt < this.cfg.maxRetries) {
        await this.sleep(retryDelayMs(attempt, parseRetryAfter(retryAfter), this.random));
        attempt += 1;
        continue;
      }
      if (response) return response;
      throw new UnifokalConnectionError(`${init.method} to the storage failed without a complete HTTP response (network error or ${this.cfg.timeoutMs}ms timeout)`, cause);
    }
  }

  /** @internal */
  async request(spec: RequestSpec, policy?: CallPolicy): Promise<unknown> {
    const descriptor = buildRequest(this.cfg, spec);
    const deadlineAt = policy === undefined ? undefined : this.now() + policy.deadlineMs;
    let attempt = 0;
    for (;;) {
      // a synchronous wait (`Prefer: wait`) may take longer than the client's timeout, never shorter.
      const baseTimeoutMs = Math.max(this.cfg.timeoutMs, spec.timeoutMs ?? 0);
      const timeoutMs = deadlineAt === undefined ? baseTimeoutMs : Math.max(0, deadlineAt - this.now());
      let status: number | undefined;
      let retryAfterSec: number | undefined;
      let failure: { code: string; message: string; itemErrors?: ParsedFailure['itemErrors'] } | undefined;
      let cause: unknown;
      let requestId: string | undefined;
      let traceId: string | undefined;
      // the caller's trace, asked per attempt; the API links to it and never makes it the parent.
      const callerTrace = this.traceparent?.();
      const headers = validTraceparent(callerTrace) ? { ...descriptor.headers, traceparent: callerTrace } : descriptor.headers;

      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), timeoutMs);
        let response: Response;
        try {
          response = await this.fetchImpl(descriptor.url, {
            method: descriptor.method,
            headers,
            body: descriptor.body,
            signal: controller.signal,
          });
        } finally {
          clearTimeout(timer);
        }
        const text = await response.text();
        const parsed = interpretResponse(response.status, text);
        if (parsed.ok) return parsed.data;
        status = parsed.status;
        retryAfterSec = parseRetryAfter(response.headers.get('Retry-After'));
        requestId = response.headers.get('x-request-id') ?? undefined;
        traceId = response.headers.get('x-trace-id') ?? undefined;
        failure ={ code: parsed.code, message: parsed.message, itemErrors: parsed.itemErrors };
      } catch (err) {
        cause = err;
      }

      const retry =
        policy !== undefined
          ? attempt < policy.maxRetries && policy.retryable(status) && deadlineAt !== undefined && deadlineAt - this.now() > 0
          : shouldRetry({
              method: descriptor.method,
              idempotent: descriptor.idempotent,
              attempt,
              maxRetries: this.cfg.maxRetries,
              status,
              code: failure?.code,
              retryAfterSec,
          });
      if (retry) {
        // A politica propria repete na hora: o prazo total e curto e a janela do servidor e de 5 s.
        if (policy === undefined) await this.sleep(retryDelayMs(attempt, retryAfterSec, this.random));
        attempt += 1;
        continue;
      }
      if (failure !== undefined && status !== undefined) {
        const apiError = apiErrorFor(status, failure.code, failure.message, retryAfterSec, requestId, failure.itemErrors);
        if (traceId !== undefined && /^[0-9a-f]{32}$/.test(traceId)) apiError.traceId = traceId;
        throw apiError;
      }
      throw new UnifokalConnectionError(
        `request to ${descriptor.method} ${spec.path} failed without an HTTP response (network error or ${policy?.deadlineMs ?? this.cfg.timeoutMs}ms timeout)`,
        cause,
      );
    }
  }
}

class SessionsResource {
  constructor(private readonly client: Unifokal) {}

  /** POST /verification-sessions. A resposta NUNCA traz decisao: o resultado chega no webhook. */
  create(
    params: CreateSessionRequest & { transaction?: undefined; transactions?: undefined },
  ): Promise<VerificationSession>;
  /**
   * POST /verification-sessions. NAO existe chave de idempotencia a passar: o `reference_id` do
   * corpo (obrigatorio) E a chave, do lado do servidor. Por isso a chamada e marcada como
   * idempotente: repetir e seguro por construcao, e nunca cria uma segunda sessao.
   */
  create(params: CreateSessionRequest): Promise<VerificationSession | IngestResponse> {
    return this.client.request({
      method: API_ROUTES.createSession.method,
      path: API_ROUTES.createSession.path,
      body: params,
      idempotentByBody: true,
    }) as Promise<VerificationSession | IngestResponse>;
  }
}

class LinksResource {
  constructor(private readonly client: Unifokal) {}

  /** POST /verification-links. Sem Idempotency-Key no contrato: retry so em 429. */
  create(params: CreateLinkRequest): Promise<VerificationLink> {
    return this.client.request({
      method: API_ROUTES.createLink.method,
      path: API_ROUTES.createLink.path,
      body: params,
    }) as Promise<VerificationLink>;
  }
}

class ScreeningResource {
  constructor(private readonly client: Unifokal) {}

  /**
   * POST /screening-checks: a triagem avulsa de PEP e sancoes de UM documento (CPF com o nome, ou CNPJ com a razao
   * social), sem sessao de verificacao, com a chave secreta do ambiente. A resposta volta UMA vez e nao e gravada. A `Idempotency-Key` e obrigatoria na API: sem
   * `idempotencyKey`, o SDK gera uma por chamada, entao o retry automatico devolve o mesmo `query.id` (`replayed: true`) sem
   * cobrar de novo. Para repetir a MESMA triagem depois de uma queda do seu processo, passe a sua chave.
   */
  check(params: ScreeningCheckRequest, options: { idempotencyKey?: string } = {}): Promise<ScreeningCheckResponse> {
    return this.client.request({
      method: API_ROUTES.screeningCheck.method,
      path: API_ROUTES.screeningCheck.path,
      body: params,
      idempotencyKey: options.idempotencyKey ?? randomUUID(),
    }) as Promise<ScreeningCheckResponse>;
  }
}

class PixPaymentsResource {
  constructor(private readonly client: Unifokal) {}

  /**
   * POST /pix-payments: cria o pagamento por biometria e devolve o objeto `pix_payment` com o `payer_url`, o link que
   * voce entrega a quem paga, com a chave secreta do ambiente. Sem chave de idempotencia a
   * passar: o `reference_id` do corpo E a chave, sem prazo, entao repetir e seguro (o mesmo corpo devolve o estado
   * atual e o mesmo link) e o retry automatico pode agir. A `webhook_url` e obrigatoria em toda criacao: o desfecho
   * chega pelos webhooks `pix_payment.*` nela, nunca no webhook do flow; a volta do navegador de quem paga nunca prova
   * pagamento. Se o `destination` desta chamada cadastrou a conta, ou a conta ainda nao tinha endereco, os eventos
   * `pix_destination.available` e `pix_destination.revoked` dela tambem chegam aqui: separe com `isPixDestinationEvent`.
   */
  create(params: CreatePixPaymentRequest): Promise<PixPaymentCreated> {
    return this.client.request({
      method: API_ROUTES.createPixPayment.method,
      path: API_ROUTES.createPixPayment.path,
      body: params,
      idempotentByBody: true,
    }) as Promise<PixPaymentCreated>;
  }
}

/**
 * A query de uma leitura paginada, montada da tabela QUERY_PARAMS (a mesma que o gate prende ao golden e ao tipo dos
 * filtros): filtro novo no golden entra no envio sem lista a mao para esquecer.
 */
function queryFromTable(
  route: keyof typeof QUERY_PARAMS,
  params: object,
): Readonly<Record<string, string | number | undefined>> {
  const keys = QUERY_PARAMS[route];
  if (!keys) throw new TypeError(`no QUERY_PARAMS entry for ${String(route)}`);
  const values = params as Readonly<Record<string, string | number | undefined>>;
  return Object.fromEntries(keys.map((k) => [k, ownValue(values, k)]));
}

/**
 * O caminho de uma conta de destino. O id vai codificado (nunca vira segmento de caminho), e o vazio, `.` e `..` sao
 * recusados antes da rede: a URL normalizada sairia da rota da conta.
 */
/** O caminho de um check de titularidade: o id codificado; vazio, "." e ".." recusados antes da rede. */
function pixOwnershipPath(template: string, id: string): string {
  if (typeof id !== 'string' || id === '' || id === '.' || id === '..') {
    throw new TypeError('pix ownership check id must be the pxo_ id of the check');
  }
  return template.replace('{id}', encodeURIComponent(id));
}

class PixOwnershipChecksResource {
  constructor(private readonly client: Unifokal) {}

  /**
   * POST /pix-ownership-checks: cria o check e devolve o objeto `pix_ownership_check` com o `br_code` e o `payer_url`.
   * O `reference_id` do corpo E a chave, sem prazo: repetir o mesmo corpo devolve o estado atual. O desfecho chega
   * pelos webhooks `pix_ownership.*`; `needs_review: true` quer dizer que uma pessoa precisa confirmar, mesmo com
   * `matched`.
   */
  create(params: CreatePixOwnershipCheckRequest): Promise<PixOwnershipCheckCreated> {
    return this.client.request({
      method: API_ROUTES.createPixOwnershipCheck.method,
      path: API_ROUTES.createPixOwnershipCheck.path,
      body: params,
      idempotentByBody: true,
    }) as Promise<PixOwnershipCheckCreated>;
  }

  /** GET /pix-ownership-checks/{id}: o objeto atual (o `payer_url` so enquanto aguarda o pagamento). */
  get(id: string): Promise<PixOwnershipCheck> {
    return this.client.request({
      method: API_ROUTES.getPixOwnershipCheck.method,
      path: pixOwnershipPath(API_ROUTES.getPixOwnershipCheck.path, id),
    }) as Promise<PixOwnershipCheck>;
  }

  /** POST /pix-ownership-checks/{id}/cancel: so enquanto aguarda o Pix; repetir devolve 200. */
  cancel(id: string): Promise<PixOwnershipCheck> {
    return this.client.request({
      method: API_ROUTES.cancelPixOwnershipCheck.method,
      path: pixOwnershipPath(API_ROUTES.cancelPixOwnershipCheck.path, id),
      body: {},
      idempotentByBody: true,
    }) as Promise<PixOwnershipCheck>;
  }

  /** POST /sandbox/pix-ownership-checks/{id}/simulate-payment: paga o check no sandbox (403 `sandbox_only` em producao). */
  simulatePayment(id: string, params: SimulatePixOwnershipPaymentRequest): Promise<PixOwnershipCheck> {
    return this.client.request({
      method: API_ROUTES.simulatePixOwnershipPayment.method,
      path: pixOwnershipPath(API_ROUTES.simulatePixOwnershipPayment.path, id),
      body: params,
    }) as Promise<PixOwnershipCheck>;
  }
}

function openFinancePath(template: string, id: string): string {
  if (typeof id !== 'string' || id === '' || id === '.' || id === '..') {
    throw new TypeError('open finance connection id must be the ofc_ id of the connection');
  }
  return template.replace('{id}', encodeURIComponent(id));
}

class OpenFinanceResource {
  constructor(private readonly client: Unifokal) {}

  /**
   * POST /open-finance/connections: cria a conexao esperando o titular e devolve `connect_url`, a pagina onde ele escolhe
   * o banco e autoriza no proprio banco (vale 24 horas). Com `verification_id` a verificacao tem de estar aprovada. O
   * resultado chega pelos fatos `open_finance.*` e por `get`. Cobrado so quando a leitura acontece.
   */
  createConnection(params: CreateOpenFinanceConnectionRequest): Promise<OpenFinanceConnection> {
    return this.client.request({
      method: API_ROUTES.createOpenFinanceConnection.method,
      path: API_ROUTES.createOpenFinanceConnection.path,
      body: params,
    }) as Promise<OpenFinanceConnection>;
  }

  /** GET /open-finance/connections: uma pagina, da mais nova para a mais antiga (`starting_after` = o ultimo id). */
  listConnections(params: OpenFinanceConnectionListParams = {}): Promise<OpenFinanceConnectionList> {
    return this.client.request({
      method: API_ROUTES.listOpenFinanceConnections.method,
      path: API_ROUTES.listOpenFinanceConnections.path,
      query: { ...params },
    }) as Promise<OpenFinanceConnectionList>;
  }

  /** GET /open-finance/connections/{id}: o estado, a titularidade e os indicadores calculados. */
  getConnection(id: string): Promise<OpenFinanceConnection> {
    return this.client.request({
      method: API_ROUTES.getOpenFinanceConnection.method,
      path: openFinancePath(API_ROUTES.getOpenFinanceConnection.path, id),
    }) as Promise<OpenFinanceConnection>;
  }

  /** DELETE /open-finance/connections/{id}: cancela antes do titular conectar, ou encerra o monitoramento mensal. */
  revokeConnection(id: string): Promise<OpenFinanceConnection> {
    return this.client.request({
      method: API_ROUTES.revokeOpenFinanceConnection.method,
      path: openFinancePath(API_ROUTES.revokeOpenFinanceConnection.path, id),
    }) as Promise<OpenFinanceConnection>;
  }
}

class BankAccountChecksResource {
  constructor(private readonly client: Unifokal) {}

  /**
   * POST /bank-account-checks: antes de um pagamento seu ao mesmo beneficiario, envia um Pix de um centavo para a conta
   * (ou a chave Pix) e devolve o objeto `bank_account_check` (valid, invalid com o motivo do SPI, ou pending). O
   * `reference_id` do corpo E a chave: repetir o mesmo corpo devolve o estado atual. O fim chega pelos webhooks
   * `bank_account_check.*`.
   */
  create(params: CreateBankAccountCheckRequest): Promise<BankAccountCheckCreated> {
    return this.client.request({
      method: API_ROUTES.createBankAccountCheck.method,
      path: API_ROUTES.createBankAccountCheck.path,
      body: params,
      idempotentByBody: true,
    }) as Promise<BankAccountCheckCreated>;
  }

  /** GET /bank-account-checks/{id}: o objeto atual. */
  get(id: string): Promise<BankAccountCheck> {
    if (typeof id !== 'string' || id === '' || id === '.' || id === '..') {
      throw new TypeError('bank account check id must be the bac_ id of the check');
    }
    return this.client.request({
      method: API_ROUTES.getBankAccountCheck.method,
      path: API_ROUTES.getBankAccountCheck.path.replace('{id}', encodeURIComponent(id)),
    }) as Promise<BankAccountCheck>;
  }
}

function destinationPath(template: string, id: string): string {
  if (typeof id !== 'string' || id === '' || id === '.' || id === '..') {
    throw new TypeError('pix destination id must be the pxr_ id of the account');
  }
  return template.replace('{id}', encodeURIComponent(id));
}

/**
 * Percorre as paginas de uma leitura por cursor: pede a proxima com o `next_cursor` da anterior e os MESMOS filtros, ate
 * `has_more` false. Sem `limit`, pede paginas de 100 (o teto publicado), o menor numero de chamadas. Uma resposta com
 * `has_more` true e sem cursor encerra (nunca repete a mesma pagina para sempre).
 */
async function* iteratePages<T, P extends { limit?: number; cursor?: string }>(
  params: P,
  fetchPage: (page: P) => Promise<{ data: T[]; next_cursor: string | null; has_more: boolean }>,
): AsyncGenerator<T, void, undefined> {
  let cursor = params.cursor;
  for (;;) {
    const page = await fetchPage({ ...params, limit: params.limit ?? PIX_DESTINATIONS_PAGE_MAX, cursor });
    for (const item of page.data) yield item;
    if (!page.has_more || page.next_cursor === null || page.next_cursor === cursor) return;
    cursor = page.next_cursor;
  }
}

class PixDestinationsResource {
  constructor(private readonly client: Unifokal) {}

  /**
   * POST /pix-destinations: poe a conta de destino na lista da organizacao sem criar pagamento (para quem usa so a sessao
   * e o widget, ou quer a conta pronta antes do primeiro pagamento), com a chave secreta do ambiente. Idempotente pela identidade da conta: a mesma conta ativa responde 200 com ela, entao repetir
   * e seguro e o retry automatico pode agir. O `webhook_secret` so volta no 201 que criou o endereco; se essa resposta se
   * perdeu, troque o segredo do endereco no painel (Webhooks). Em producao, conta nova de outro titular recebe 24 h
   * depois; com a organizacao aceitando so contas da lista, ela nasce com `release_required` true e espera a liberacao de
   * um administrador. No sandbox toda conta valida recebe na hora. Os
   * eventos `pix_destination.available` e `pix_destination.revoked` chegam na `webhook_url`.
   */
  create(params: CreatePixDestinationRequest): Promise<PixDestinationCreated> {
    return this.client.request({
      method: API_ROUTES.createPixDestination.method,
      path: API_ROUTES.createPixDestination.path,
      body: params,
      idempotentByBody: true,
    }) as Promise<PixDestinationCreated>;
  }

  /**
   * GET /pix-destinations: as contas da lista, da mais nova para a mais antiga, sem o resumo, com a mesma chave
   * secreta do ambiente que cria os pagamentos. Pagine passando `next_cursor` em `cursor`.
   */
  list(params: PixDestinationListParams = {}): Promise<PixDestinationList> {
    return this.client.request({
      method: API_ROUTES.listPixDestinations.method,
      path: API_ROUTES.listPixDestinations.path,
      query: queryFromTable('listPixDestinations', params),
    }) as Promise<PixDestinationList>;
  }

  /** Todas as contas, pagina a pagina (`for await`), com os mesmos filtros de `list`. */
  iterate(params: PixDestinationListParams = {}): AsyncGenerator<PixDestination, void, undefined> {
    return iteratePages(params, (page) => this.list(page));
  }

  /**
   * GET /pix-destinations/{id}: a conta com o `summary` (recebidos, devolvidos, o total corrido, que NAO e o saldo do
   * banco, e os pagamentos abertos). Conta de outra organizacao ou do outro ambiente e 404 `pix_destination_not_found`.
   */
  get(id: string): Promise<PixDestinationWithSummary> {
    return this.client.request({
      method: API_ROUTES.getPixDestination.method,
      path: destinationPath(API_ROUTES.getPixDestination.path, id),
    }) as Promise<PixDestinationWithSummary>;
  }

  /**
   * GET /pix-destinations/{id}/payments: todo pagamento cujo destino e a conta, do mais novo para o mais antigo, no
   * objeto `pix_payment` (com `payer_url` null). `paid_at` e quando a instituicao iniciadora registrou a tentativa
   * concluida (pode ser alguns minutos depois do Pix).
   */
  listPayments(id: string, params: PixDestinationPaymentListParams = {}): Promise<PixDestinationPaymentList> {
    return this.client.request({
      method: API_ROUTES.listPixDestinationPayments.method,
      path: destinationPath(API_ROUTES.listPixDestinationPayments.path, id),
      query: queryFromTable('listPixDestinationPayments', params),
    }) as Promise<PixDestinationPaymentList>;
  }

  /** Todos os pagamentos da conta, pagina a pagina (`for await`), com os mesmos filtros de `listPayments`. */
  iteratePayments(id: string, params: PixDestinationPaymentListParams = {}): AsyncGenerator<PixPayment, void, undefined> {
    destinationPath(API_ROUTES.listPixDestinationPayments.path, id);
    return iteratePages(params, (page) => this.listPayments(id, page));
  }

  /**
   * GET /pix-destinations/{id}/entries: os lancamentos da conta (um credito por Pix que caiu, uma devolucao quando a
   * instituicao iniciadora a informa), pela `sequence` decrescente, com o total corrido. Concilie com o banco pelo
   * `end_to_end_id`.
   */
  listEntries(id: string, params: PixDestinationEntryListParams = {}): Promise<PixDestinationEntryList> {
    return this.client.request({
      method: API_ROUTES.listPixDestinationEntries.method,
      path: destinationPath(API_ROUTES.listPixDestinationEntries.path, id),
      query: queryFromTable('listPixDestinationEntries', params),
    }) as Promise<PixDestinationEntryList>;
  }

  /** Todos os lancamentos da conta, pagina a pagina (`for await`), com os mesmos filtros de `listEntries`. */
  iterateEntries(id: string, params: PixDestinationEntryListParams = {}): AsyncGenerator<PixDestinationEntry, void, undefined> {
    destinationPath(API_ROUTES.listPixDestinationEntries.path, id);
    return iteratePages(params, (page) => this.listEntries(id, page));
  }
}

/** O caminho de um pedido de assinatura qualificada; mesma recusa de id vazio, `.` e `..` das contas de destino. */
function esignatureRequestPath(template: string, id: string): string {
  if (typeof id !== 'string' || id === '' || id === '.' || id === '..') {
    throw new TypeError('esignature request id must be the esq_ id of the request');
  }
  return template.replace('{id}', encodeURIComponent(id));
}

/** Os cinco primeiros bytes de todo PDF (ISO 32000-1 7.5.2, o cabecalho `%PDF-`). */
const PDF_HEADER = [0x25, 0x50, 0x44, 0x46, 0x2d];

function sha256Hex(bytes: Uint8Array): string {
  return createHash('sha256').update(bytes).digest('hex');
}

/** O `<Code>` do XML de erro do armazenamento (S3: Error/Code), ou undefined. */
function storageErrorCode(xml: string): string | undefined {
  const m = /<Code>([A-Za-z0-9]{1,64})<\/Code>/.exec(xml);
  return m?.[1];
}

/** O resultado de `uploadDocument`: os dois campos do bloco `esignature` da sessao, prontos para passar. */
export interface UploadedEsignatureDocument {
  /** esd_ do documento. */
  document_id: string;
  /** SHA-256 em hex dos bytes enviados. */
  document_sha256: string;
}

class EsignatureResource {
  constructor(private readonly client: Unifokal) {}

  /**
   * POST /esignature/documents: o primeiro passo do nivel qualificado. Devolve o id (`esd_`) e a politica de upload do
   * PDF (ate `upload.max_bytes`, so PDF), com a chave secreta do ambiente. A `Idempotency-Key` e obrigatoria e identifica
   * o documento: sem `idempotencyKey`, o SDK gera uma por chamada, entao o retry automatico devolve o MESMO documento (com
   * uma politica de upload nova) e nunca cria um segundo. Para repetir a MESMA chamada depois de uma queda do seu
   * processo, passe a sua chave. Depois que o PDF dessa chave foi recebido, a mesma chave e 409 `idempotency_conflict`.
   */
  createDocument(options: { idempotencyKey?: string } = {}): Promise<EsignatureDocument> {
    return this.client.request({
      method: API_ROUTES.createEsignatureDocument.method,
      path: API_ROUTES.createEsignatureDocument.path,
      idempotencyKey: options.idempotencyKey ?? randomUUID(),
    }) as Promise<EsignatureDocument>;
  }

  /**
   * Sobe o PDF pela politica do documento, direto ao armazenamento (os bytes nunca passam pela API, e a chave secreta
   * nunca vai junto), e devolve `{document_id, document_sha256}` para o bloco `esignature` da sessao ou do link. Recusa
   * ANTES da rede o arquivo vazio, o que nao comeca com `%PDF-` e o acima de `upload.max_bytes`. Recusa do
   * armazenamento vira `EsignatureUploadError` com o codigo dele.
   */
  async uploadDocument(document: EsignatureDocument, pdf: Uint8Array): Promise<UploadedEsignatureDocument> {
    if (!(pdf instanceof Uint8Array) || pdf.byteLength === 0) throw new EsignatureUploadError('document_empty', 'the PDF has no bytes');
    if (!PDF_HEADER.every((b, i) => pdf[i] === b)) throw new EsignatureUploadError('document_not_pdf', 'the file does not start with %PDF-');
    if (pdf.byteLength > document.upload.max_bytes) {
      throw new EsignatureUploadError('document_too_large', `the PDF has ${pdf.byteLength} bytes, above the ceiling of ${document.upload.max_bytes}`);
    }
    const form = new FormData();
    for (const [name, value] of Object.entries(document.upload.fields)) form.append(name, value);
    // O arquivo vai POR ULTIMO: o armazenamento ignora todo campo depois de `file` (S3 POST Object, "file" must be the
    // last field), e a politica exige o Content-Type exato.
    // Copia para um ArrayBuffer proprio: o Blob nao aceita a vista de um SharedArrayBuffer, e a copia isola os bytes
    // enviados de quem altera o buffer do chamador durante o envio (o hash devolvido e o dos bytes que sairam).
    const bytes = new Uint8Array(pdf.byteLength);
    bytes.set(pdf);
    form.append('file', new Blob([bytes], { type: 'application/pdf' }), `${document.id}.pdf`);
    const response = await this.client.storageCall(document.upload.url, { method: 'POST', body: form });
    if (response.status < 200 || response.status > 299) {
      const code = storageErrorCode(new TextDecoder().decode(response.bytes));
      throw new EsignatureUploadError(code ? `storage_${code}` : `http_${response.status}`, `the storage refused the upload (${response.status})`, response.status);
    }
    return { document_id: document.id, document_sha256: sha256Hex(bytes) };
  }

  /**
   * GET /esignature/requests/{id}: o estado do pedido (o mesmo objeto do webhook, sem o aceite). Nunca traz endereco do
   * PDF. Pedido de outra organizacao ou ambiente e 404 `esignature_request_not_found`.
   */
  getRequest(id: string): Promise<EsignatureRequest> {
    return this.client.request({
      method: API_ROUTES.getEsignatureRequest.method,
      path: esignatureRequestPath(API_ROUTES.getEsignatureRequest.path, id),
    }) as Promise<EsignatureRequest>;
  }

  /**
   * GET /esignature/requests/{id}/signed-document: a UNICA origem do endereco do PDF assinado, novo a cada chamada e com
   * validade de minutos (nao guarde). So para pedido `signed` (409 `esignature_request_not_signed`). Prefira
   * `downloadSignedDocument`, que baixa e confere o SHA-256.
   */
  getSignedDocument(id: string): Promise<SignedDocumentLink> {
    return this.client.request({
      method: API_ROUTES.getSignedDocument.method,
      path: esignatureRequestPath(API_ROUTES.getSignedDocument.path, id),
    }) as Promise<SignedDocumentLink>;
  }

  /**
   * Baixa o PDF assinado do pedido e confere os bytes contra o `sha256` que a API anunciou (o mesmo
   * `signed_document_sha256` do webhook). Bytes diferentes viram `SignedDocumentIntegrityError`, nunca um arquivo.
   * Recusa do armazenamento vira `SignedDocumentDownloadError` (`storage_AccessDenied`: o endereco temporario venceu
   * entre a leitura e o download, chame de novo; `storage_NoSuchKey`: o PDF ja saiu pela retencao), e a rede que nao
   * responde, depois das repeticoes, `UnifokalConnectionError`.
   */
  async downloadSignedDocument(id: string): Promise<{ pdf: Uint8Array; sha256: string }> {
    const link = await this.getSignedDocument(id);
    const response = await this.client.storageCall(link.url, { method: 'GET' });
    if (response.status < 200 || response.status > 299) {
      const code = storageErrorCode(new TextDecoder().decode(response.bytes));
      throw new SignedDocumentDownloadError(code ? `storage_${code}` : `http_${response.status}`, `the storage refused the download (${response.status})`, response.status);
    }
    const pdf = response.bytes;
    const actual = sha256Hex(pdf);
    if (actual !== link.sha256) throw new SignedDocumentIntegrityError(link.sha256, actual);
    return { pdf, sha256: actual };
  }

  /**
   * POST /esignature/requests/{id}/cancel: so em `created` ou `awaiting_signer` (409 `esignature_request_not_cancelable`
   * depois). Nada e cobrado e nenhum webhook de falha sai.
   */
  cancelRequest(id: string): Promise<EsignatureRequest> {
    return this.client.request({
      method: API_ROUTES.cancelEsignatureRequest.method,
      path: esignatureRequestPath(API_ROUTES.cancelEsignatureRequest.path, id),
    }) as Promise<EsignatureRequest>;
  }

  /**
   * POST /esignature/verifications: confere as assinaturas ICP-Brasil de UM alvo, o pedido assinado (`esq_`) ou um PDF
   * enviado (`esd_`): cadeia, revogacao, carimbo do tempo, politica, e se o PDF tem scripts (`scripts_present`). A
   * conferencia independente e a do ITI (`independent_check_url`). A conferencia nao
   * muda nada, entao repetir e seguro: o 503 `esignature_verification_unavailable` e repetido respeitando o Retry-After
   * e, esgotado, sobe como `ServiceUnavailableError`.
   */
  verify(params: VerifyEsignatureParams): Promise<EsignatureVerification> {
    const request = typeof params.esignature_request_id === 'string';
    const document = typeof params.document_id === 'string';
    if (request === document) throw new TypeError('pass exactly one of esignature_request_id and document_id');
    return this.client.request({
      method: API_ROUTES.verifyEsignature.method,
      path: API_ROUTES.verifyEsignature.path,
      body: request ? { esignature_request_id: params.esignature_request_id } : { document_id: params.document_id },
      idempotentByBody: true,
      // O orcamento do servidor para a mesma conferencia passa de 30 s (35 s do docsig depois da leitura do PDF): o
      // prazo do cliente fica acima dele, para a conferencia lenta e saudavel chegar ao fim em vez de ser abortada e
      // reenviada (cada reenvio seria outra conferencia do mesmo PDF no servidor).
      timeoutMs: ESIGNATURE_VERIFY_TIMEOUT_MS,
    }) as Promise<EsignatureVerification>;
  }
}

class CreditOutcomesResource {
  constructor(private readonly client: Unifokal) {}

  /**
   * POST /credit-outcomes: informa o desfecho de pagamento por mes das analises feitas com o programa de desfecho ligado
   * no flow (ate 1000 itens), com a chave secreta do ambiente.
   * Tudo ou nada: um item com erro recusa o envio (422 `credit_outcomes_invalid`). Idempotente pelo par analysis_id e
   * period, entao repetir e seguro e o retry automatico pode agir.
   */
  record(params: RecordCreditOutcomesRequest): Promise<RecordCreditOutcomesResponse> {
    return this.client.request({
      method: API_ROUTES.recordCreditOutcomes.method,
      path: API_ROUTES.recordCreditOutcomes.path,
      body: params,
      idempotentByBody: true,
    }) as Promise<RecordCreditOutcomesResponse>;
  }
}

/** the longest synchronous wait the API honors (RFC 7240 `Prefer: wait=N`, N capped by the server at 25 s). */
export const CREDIT_ANALYSIS_MAX_WAIT_SECONDS = 25;

class CreditAnalysesResource {
  constructor(private readonly client: Unifokal) {}

  /**
   * POST /credit-analyses: uma analise NOVA de um titular ja verificado, com outro pedido e sem nova captura, com a
   * chave secreta do ambiente. Com `waitSeconds` (ate 25) a
   * resposta espera a decisao (`Prefer: wait`): pronta no prazo, volta com `status` decided; senao volta `running` e a
   * decisao chega pelo webhook (ou por `get`). A `Idempotency-Key` e obrigatoria: sem `idempotencyKey`, o SDK gera uma
   * por chamada, entao o retry automatico nunca abre uma segunda analise nem uma segunda cobranca. Para repetir a MESMA
   * chamada depois de uma queda do seu processo, passe a sua chave.
   */
  create(
    params: CreateCreditAnalysisRequest,
    options: { idempotencyKey?: string; waitSeconds?: number } = {},
  ): Promise<CreditAnalysis> {
    const wait =
      options.waitSeconds === undefined ? undefined : Math.max(0, Math.min(CREDIT_ANALYSIS_MAX_WAIT_SECONDS, Math.floor(options.waitSeconds)));
    return this.client.request({
      method: API_ROUTES.createCreditAnalysis.method,
      path: API_ROUTES.createCreditAnalysis.path,
      body: params,
      idempotencyKey: options.idempotencyKey ?? randomUUID(),
      ...(wait !== undefined && wait > 0 ? { headers: { Prefer: `wait=${wait}` }, timeoutMs: (wait + 10) * 1000 } : {}),
    }) as Promise<CreditAnalysis>;
  }

  /** GET /credit-analyses/{id}: o estado e, decidida, a decisao. */
  get(id: string): Promise<CreditAnalysis> {
    return this.client.request({
      method: API_ROUTES.getCreditAnalysis.method,
      path: API_ROUTES.getCreditAnalysis.path.replace('{id}', encodeURIComponent(id)),
    }) as Promise<CreditAnalysis>;
  }

  /**
   * GET /credit-analyses/{id}/audit: o pacote de auditoria da analise (a politica pelo documento, o roteador, a sombra, o
   * braco, o vetor, a reproducao, os casos da mesa, os desfechos, a carteira, as entregas de webhook e a trilha). Cada
   * leitura fica na trilha juridica com o SHA-256 do pacote. A trilha vem em paginas de 500 e as entregas em paginas de
   * 100: passe o `next_cursor` de cada uma em `trail_after` e `deliveries_after`. Analise ainda sem decisao: 409
   * `credit_analysis_not_decided`.
   */
  audit(id: string, params: CreditAuditPackageParams = {}): Promise<CreditAuditPackage> {
    return this.client.request({
      method: API_ROUTES.getCreditAnalysisAudit.method,
      path: API_ROUTES.getCreditAnalysisAudit.path.replace('{id}', encodeURIComponent(id)),
      query: { ...params },
    }) as Promise<CreditAuditPackage>;
  }
}

class CreditScoreResource {
  constructor(private readonly client: Unifokal) {}

  /**
   * GET /credit-score/performance: a medida do Score UNIFOKAL na sua carteira, do dia medido mais recente (AUC
   * com intervalo, Gini, KS, mau por faixa, a comparacao pareada com cada biro e com o seu modelo) e, por tipo de
   * titular, o ultimo PSI do score em `drift`. Pagine passando `next_cursor` em `cursor`, com os mesmos filtros.
   */
  performance(params: CreditScorePerformanceParams = {}): Promise<CreditScorePerformance> {
    return this.client.request({
      method: API_ROUTES.getCreditScorePerformance.method,
      path: API_ROUTES.getCreditScorePerformance.path,
      query: { ...params },
    }) as Promise<CreditScorePerformance>;
  }
}

class CreditDeskResource {
  constructor(private readonly client: Unifokal) {}

  /**
   * GET /credit-desk/cases: a fila da mesa do ambiente da chave (`scope` open, o padrao) ou os casos fechados
   * (`scope` closed), filtrada por ate quatro tipos, pela prioridade e pelo vencido.
   */
  listCases(params: CreditDeskCaseListParams = {}): Promise<CreditDeskCaseList> {
    return this.client.request({
      method: API_ROUTES.listCreditDeskCases.method,
      path: API_ROUTES.listCreditDeskCases.path,
      query: {
        scope: params.scope,
        limit: params.limit,
        kind: params.kind === undefined || params.kind.length === 0 ? undefined : params.kind.join(','),
        max_priority: params.max_priority,
        overdue: params.overdue === undefined ? undefined : String(params.overdue),
      },
    }) as Promise<CreditDeskCaseList>;
  }

  /** GET /credit-desk/cases/{id}: o caso (`cdk_`), os termos do pedido, a alcada desta chave, a analise e os anexos. */
  getCase(id: string): Promise<CreditDeskCaseDetail> {
    return this.client.request({
      method: API_ROUTES.getCreditDeskCase.method,
      path: API_ROUTES.getCreditDeskCase.path.replace('{id}', encodeURIComponent(id)),
    }) as Promise<CreditDeskCaseDetail>;
  }

  /**
   * POST /credit-desk/cases/{id}/decide: a chave pega o caso e decide numa transacao, so ate a alcada DELA (sem alcada,
   * 403 `credit_desk_no_authority`). Acima da alcada o caso espera um membro no painel (os quatro olhos nunca fecham pela chave). Sem
   * `idempotencyKey`, o SDK gera uma por chamada, entao o retry automatico devolve a mesma resposta em vez de decidir
   * duas vezes; para repetir depois de uma queda do seu processo, passe a sua chave.
   */
  decideCase(id: string, params: DecideCreditDeskCaseRequest, options: DecideCreditDeskCaseOptions = {}): Promise<CreditDeskCase> {
    return this.client.request({
      method: API_ROUTES.decideCreditDeskCase.method,
      path: API_ROUTES.decideCreditDeskCase.path.replace('{id}', encodeURIComponent(id)),
      body: params,
      idempotencyKey: options.idempotencyKey ?? randomUUID(),
    }) as Promise<CreditDeskCase>;
  }
}

class ApiKeysResource {
  constructor(private readonly client: Unifokal) {}

  /**
   * POST /api-keys/self/revoke: revoga, na hora e para sempre, a chave secreta deste cliente. Para quem encontrou uma
   * chave vazada e nao tem o painel. Os owners e admins da conta recebem um e-mail. A confirmacao e obrigatoria. Repetir
   * e seguro: chave desconhecida ou ja revogada recebe a mesma resposta.
   */
  revokeSelf(params: RevokeSelfRequest): Promise<ApiKeySelfRevocation> {
    return this.client.request({
      method: API_ROUTES.selfRevokeApiKey.method,
      path: API_ROUTES.selfRevokeApiKey.path,
      body: params,
    }) as Promise<ApiKeySelfRevocation>;
  }
}

class CreditPortfolioDecisionsResource {
  constructor(private readonly client: Unifokal) {}

  /**
   * GET /credit-portfolio-decisions: as redecisoes da politica de carteira do ambiente da chave, da mais nova para a
   * mais antiga, filtradas pela inscricao (`subject_id`), pelo flow ou pela decisao. Pagine passando `next_cursor` em
   * `cursor`, com os mesmos filtros. E recomendacao para voce decidir: nada e concedido nem ofertado ao titular.
   */
  list(params: CreditPortfolioDecisionListParams = {}): Promise<CreditPortfolioDecisionList> {
    return this.client.request({
      method: API_ROUTES.listCreditPortfolioDecisions.method,
      path: API_ROUTES.listCreditPortfolioDecisions.path,
      query: { ...params },
    }) as Promise<CreditPortfolioDecisionList>;
  }

  /** GET /credit-portfolio-decisions/{id}: uma redecisao pelo id (`cpd_`). */
  get(id: string): Promise<CreditPortfolioDecision> {
    return this.client.request({
      method: API_ROUTES.getCreditPortfolioDecision.method,
      path: API_ROUTES.getCreditPortfolioDecision.path.replace('{id}', encodeURIComponent(id)),
    }) as Promise<CreditPortfolioDecision>;
  }
}

class WebhookEventsResource {
  constructor(private readonly client: Unifokal) {}

  /**
   * GET /webhook-events: entregas que terminaram SEM 2xx do seu servidor. Com `pagination: 'cursor'` (a primeira
   * pagina) ou `cursor` (o `next_cursor` anterior), a pagina por cursor, sem contagem: o modo recomendado. Sem os
   * dois, a pagina numerada de sempre, OBSOLETA: continua igual em /v1, responde com `Deprecation` (RFC 9745) e sai na
   * versao 2 da API. Para varrer tudo, use `iterate()`.
   */
  list(params: { pagination: 'cursor'; limit?: number; resource_id?: string }): Promise<WebhookEventCursorPage>;
  list(params: { cursor: string; limit?: number; resource_id?: string }): Promise<WebhookEventCursorPage>;
  /** @deprecated O modo pagina sai na versao 2 da API: use `{ pagination: 'cursor' }` ou `iterate()`. */
  list(params?: { page?: number; limit?: number; resource_id?: string }): Promise<WebhookEventList>;
  list(
    params: { page?: number; limit?: number; resource_id?: string; cursor?: string; pagination?: 'cursor' } = {},
  ): Promise<WebhookEventList | WebhookEventCursorPage> {
    return this.client.request({
      method: API_ROUTES.listWebhookEvents.method,
      path: API_ROUTES.listWebhookEvents.path,
      // `resource_id` filtra pelos eventos de UM recurso; sem ele a listagem responde como sempre.
      // `cursor` e o `next_cursor` da resposta anterior: a pagina segue sem contagem e sem repetir evento.
      // `pagination: 'cursor'` abre o modo cursor ja na primeira pagina.
      query: {
        page: params.page,
        limit: params.limit,
        resource_id: params.resource_id,
        cursor: params.cursor,
        pagination: params.pagination,
      },
    }) as Promise<WebhookEventList | WebhookEventCursorPage>;
  }

  /**
   * Percorre TODOS os eventos nao entregues pelo modo cursor (o modo pagina ficou obsoleto), de 20 em 20 (o
   * teto publicado da pagina), sem repetir evento quando chegam falhas novas no meio da varredura.
   */
  iterate(params: { resource_id?: string; limit?: number } = {}): AsyncGenerator<UndeliveredWebhookEvent, void, undefined> {
    const limit = Math.min(params.limit ?? WEBHOOK_EVENTS_PAGE_MAX, WEBHOOK_EVENTS_PAGE_MAX);
    return iteratePages<UndeliveredWebhookEvent, { limit?: number; cursor?: string; resource_id?: string }>(
      { limit, resource_id: params.resource_id },
      (page) =>
        page.cursor === undefined
          ? this.list({ pagination: 'cursor', limit: page.limit, resource_id: page.resource_id })
          : this.list({ cursor: page.cursor, limit: page.limit, resource_id: page.resource_id }),
    );
  }

  /**
   * POST /webhook-events/replay: ate 20 ids por chamada, somando os dois eixos.
   *
   * `resource_ids` alcanca os eventos que NAO pertencem a uma verificacao (por exemplo a revogacao
   * de um dispositivo), que o replay por verificacao nunca alcancou.
   */
  replay(params: { verification_ids?: string[]; resource_ids?: string[] }): Promise<ReplayResponse> {
    return this.client.request({
      method: API_ROUTES.replayWebhookEvents.method,
      path: API_ROUTES.replayWebhookEvents.path,
      body: params,
    }) as Promise<ReplayResponse>;
  }
}

class CapabilitiesResource {
  constructor(private readonly client: Unifokal) {}

  /** GET /capabilities: unica rota que funciona sem apiKey (catalogo/preco de vitrine). */
  get(): Promise<Capabilities> {
    return this.client.request({
      method: API_ROUTES.capabilities.method,
      path: API_ROUTES.capabilities.path,
      authOptional: true,
    }) as Promise<Capabilities>;
  }
}

/** O caminho com o id do usuario final, codificado (nunca concatenado cru). */
function userPath(template: string, id: string): string {
  return template.replace('{id}', encodeURIComponent(id));
}

/** RFC 6749 2.3.1: o id e o segredo do cliente M2M em Basic (os nossos so tem caracteres nao reservados). */
function basicAuthorization(clientId: string, clientSecret: string): string {
  const raw = `${encodeURIComponent(clientId)}:${encodeURIComponent(clientSecret)}`;
  const encoded = typeof Buffer !== 'undefined' ? Buffer.from(raw, 'utf8').toString('base64') : btoa(raw);
  return `Basic ${encoded}`;
}


class AuthOrganizationsResource {
  constructor(private readonly client: Unifokal) {}

  /** POST /auth/organizations: a empresa do seu cliente, com os dominios que voce confirma (com a chave secreta do ambiente). */
  create(params: AuthOrganizationCreateRequest): Promise<AuthOrganization> {
    return this.client.request({ method: API_ROUTES.authOrganizationsCreate.method, path: API_ROUTES.authOrganizationsCreate.path, body: params }) as Promise<AuthOrganization>;
  }

  /** GET /auth/organizations/{id}: a empresa, a primeira pagina dos dominios e as conexoes de SSO. */
  get(id: string, params: AuthOrganizationGetParams = {}): Promise<AuthOrganization> {
    return this.client.request({
      method: API_ROUTES.authOrganizationsGet.method,
      path: userPath(API_ROUTES.authOrganizationsGet.path, id),
      query: queryFromTable('authOrganizationsGet', params),
    }) as Promise<AuthOrganization>;
  }

  /** GET /auth/organizations/{id}/domains: a proxima pagina dos dominios (comece pelo `domains_next_cursor` da empresa). */
  listDomains(id: string, params: AuthOrganizationDomainListParams = {}): Promise<AuthOrganizationDomainPage> {
    return this.client.request({
      method: API_ROUTES.authOrganizationsListDomains.method,
      path: userPath(API_ROUTES.authOrganizationsListDomains.path, id),
      query: queryFromTable('authOrganizationsListDomains', params),
    }) as Promise<AuthOrganizationDomainPage>;
  }

  /** POST /auth/organizations/{id}/portal-links: o link de 5 minutos do portal de admin. Redirecione na hora. */
  portalLink(id: string, intent: AuthPortalIntent): Promise<AuthPortalLink> {
    return this.client.request({
      method: API_ROUTES.authOrganizationsPortalLink.method,
      path: userPath(API_ROUTES.authOrganizationsPortalLink.path, id),
      body: { intent },
    }) as Promise<AuthPortalLink>;
  }
}

class AuditLogsResource {
  constructor(private readonly client: Unifokal) {}

  /** POST /audit-logs/events: um evento ou um lote de ate 100. Com `idempotencyKey`, repetir devolve os mesmos ids. */
  create(events: AuditLogEventRequest | AuditLogEventRequest[], options: { idempotencyKey?: string } = {}): Promise<AuditLogIngestResponse> {
    return this.client.request({
      method: API_ROUTES.auditLogsIngest.method,
      path: API_ROUTES.auditLogsIngest.path,
      body: Array.isArray(events) ? { events } : events,
      idempotencyKey: options.idempotencyKey,
    }) as Promise<AuditLogIngestResponse>;
  }

  /** GET /audit-logs/events: do mais novo ao mais antigo, por cursor. */
  list(params: AuditLogListParams = {}): Promise<AuditLogEventList> {
    const query: Record<string, string | number | undefined> = {
      organization_id: params.organization_id,
      actions: params.actions?.join(','),
      actor_ids: params.actor_ids?.join(','),
      target_ids: params.target_ids?.join(','),
      from: params.from,
      to: params.to,
      limit: params.limit,
      after: params.after,
    };
    return this.client.request({ method: API_ROUTES.auditLogsList.method, path: API_ROUTES.auditLogsList.path, query }) as Promise<AuditLogEventList>;
  }

  /** POST /audit-logs/exports: o CSV de um intervalo de ate 3 meses, encadeado por hash. */
  createExport(params: AuditLogExportRequest): Promise<AuditLogExport> {
    return this.client.request({ method: API_ROUTES.auditLogsExportCreate.method, path: API_ROUTES.auditLogsExportCreate.path, body: params }) as Promise<AuditLogExport>;
  }

  /** GET /audit-logs/exports/{id}: o estado e, pronta, o link de 10 minutos. */
  getExport(id: string): Promise<AuditLogExport> {
    return this.client.request({ method: API_ROUTES.auditLogsExportGet.method, path: userPath(API_ROUTES.auditLogsExportGet.path, id) }) as Promise<AuditLogExport>;
  }

  /** PUT /audit-logs/schemas/{action}: os tipos de alvo e as chaves de metadata aceitas da acao. */
  putSchema(action: string, params: AuditLogSchemaRequest): Promise<AuditLogSchema> {
    return this.client.request({
      method: API_ROUTES.auditLogsSchemaPut.method,
      path: API_ROUTES.auditLogsSchemaPut.path.replace('{action}', encodeURIComponent(action)),
      body: params,
    }) as Promise<AuditLogSchema>;
  }

  /** PUT /audit-logs/retention: 30 dias incluidos; de 1 a 11 meses ou de 1 a 10 anos, so aumenta. */
  setRetention(params: AuditLogRetentionRequest): Promise<AuditLogRetention> {
    return this.client.request({ method: API_ROUTES.auditLogsRetentionSet.method, path: API_ROUTES.auditLogsRetentionSet.path, body: params }) as Promise<AuditLogRetention>;
  }
}

class AuthResource {
  readonly users: AuthUsersResource;
  readonly waitlist: AuthWaitlistResource;
  readonly organizations: AuthOrganizationsResource;

  constructor(private readonly client: Unifokal) {
    this.users = new AuthUsersResource(client);
    this.waitlist = new AuthWaitlistResource(client);
    this.organizations = new AuthOrganizationsResource(client);
  }

  /**
   * POST /auth/token (authorization_code): troca o codigo que o widget entregou, com o `codeVerifier` do PKCE que ficou
   * no SEU backend. Codigo de uso unico: nunca repetido pelo SDK.
   */
  exchangeCode(params: { code: string; codeVerifier: string }): Promise<AuthTokenResponse> {
    return this.client.request({
      method: API_ROUTES.authToken.method,
      path: API_ROUTES.authToken.path,
      body: { grant_type: 'authorization_code', code: params.code, code_verifier: params.codeVerifier },
    }) as Promise<AuthTokenResponse>;
  }

  /**
   * POST /auth/token (refresh_token). Guarde sempre o refresh devolvido: reapresentar um antigo derruba a sessao.
   * Prazo TOTAL de 4 s e UMA repeticao, imediata, so em erro de rede ou 5xx: o servidor devolve o MESMO token da
   * geracao atual por 5 s, entao a repeticao cai dentro dela. Nunca repete 4xx (429 incluso): um
   * `invalid_grant` repetido seria um reuso.
   */
  refresh(refreshToken: string): Promise<AuthRefreshResponse> {
    return this.client.request(
      {
        method: API_ROUTES.authToken.method,
        path: API_ROUTES.authToken.path,
        body: { grant_type: 'refresh_token', refresh_token: refreshToken },
        idempotentByBody: true,
      },
      {
        deadlineMs: REFRESH_DEADLINE_MS,
        maxRetries: 1,
        retryable: (status) => status === undefined || (status >= 500 && status <= 599),
      },
    ) as Promise<AuthRefreshResponse>;
  }

  /**
   * Confere um token de acesso no SEU servidor de recurso, sem chamar a API a cada requisicao: RS256 so, `typ`
   * `at+jwt`, `iss` exato, `aud` na lista, `exp` com folga de 60 s e a chave buscada so no JWKS do emissor esperado
   * (cache de 600 s; `kid` desconhecido busca de novo no maximo uma vez por minuto). Falha lanca
   * `AccessTokenVerificationError` com o `reason`.
   */
  verifyAccessToken(token: string, options: VerifyAccessTokenOptions): Promise<VerifiedAccessToken> {
    return verifyAccessTokenWith(this.client.jwks, token, options, this.client.now());
  }

  /** POST /auth/revoke (RFC 7009): a sessao do refresh ou pelo id. Sempre 200, por isso seguro de repetir. */
  revoke(params: { token: string } | { sessionId: string }): Promise<AuthRevokeResponse> {
    const body = 'token' in params ? { token: params.token, token_type_hint: 'refresh_token' } : { session_id: params.sessionId };
    return this.client.request({
      method: API_ROUTES.authRevoke.method,
      path: API_ROUTES.authRevoke.path,
      body,
      idempotentByBody: true,
    }) as Promise<AuthRevokeResponse>;
  }

  /**
   * POST /auth/introspect (RFC 7662): se o token de acesso ainda vale AGORA. Use quando precisar do corte imediato depois
   * do logout, da troca de senha, do bloqueio ou da exclusao, em vez de confiar no JWT ate o `exp`. Token inativo volta
   * so `{ active: false }`.
   */
  introspect(token: string): Promise<AuthIntrospectResponse> {
    return this.client.request({
      method: API_ROUTES.authIntrospect.method,
      path: API_ROUTES.authIntrospect.path,
      body: { token, token_type_hint: 'access_token' },
      idempotentByBody: true,
    }) as Promise<AuthIntrospectResponse>;
  }

  /**
   * POST /auth/token (client_credentials): o token do cliente M2M, com o id e o segredo dele em Basic, SEM a chave
   * secreta. Sem refresh: guarde o token ate perto do `exp`.
   */
  clientCredentials(params: { clientId: string; clientSecret: string; audience?: string; scope?: string }): Promise<M2mTokenResponse> {
    return this.client.request({
      method: API_ROUTES.authToken.method,
      path: API_ROUTES.authToken.path,
      body: { grant_type: 'client_credentials', audience: params.audience, scope: params.scope },
      authorization: basicAuthorization(params.clientId, params.clientSecret),
      authOptional: true,
    }) as Promise<M2mTokenResponse>;
  }
}

class AuthUsersResource {
  constructor(private readonly client: Unifokal) {}

  /** GET /auth/users: por cursor (`next_cursor`), com filtro por e-mail, telefone, external_id e estado. */
  list(params: AuthUserListParams = {}): Promise<AuthUserList> {
    return this.client.request({
      method: API_ROUTES.authUsersList.method,
      path: API_ROUTES.authUsersList.path,
      query: { ...params },
    }) as Promise<AuthUserList>;
  }

  /** GET /auth/users/{id}: o telefone inteiro, o metadado privado e os fatores. */
  get(id: string): Promise<AuthUserDetail> {
    return this.client.request({
      method: API_ROUTES.authUsersGet.method,
      path: userPath(API_ROUTES.authUsersGet.path, id),
    }) as Promise<AuthUserDetail>;
  }

  /** PATCH /auth/users/{id}: external_id, metadados e estado (disabled e locked derrubam as sessoes). */
  update(id: string, params: AuthUserUpdateRequest): Promise<AuthUserDetail> {
    return this.client.request({
      method: API_ROUTES.authUsersUpdate.method,
      path: userPath(API_ROUTES.authUsersUpdate.path, id),
      body: params,
      idempotentByBody: true,
    }) as Promise<AuthUserDetail>;
  }

  /** DELETE /auth/users/{id}: apaga e derruba as sessoes; o webhook user.deleted avisa. */
  delete(id: string): Promise<AuthUserDeleted> {
    return this.client.request({
      method: API_ROUTES.authUsersDelete.method,
      path: userPath(API_ROUTES.authUsersDelete.path, id),
    }) as Promise<AuthUserDeleted>;
  }

  /** POST /auth/users/{id}/unlock. */
  unlock(id: string): Promise<AuthUserDetail> {
    return this.client.request({
      method: API_ROUTES.authUsersUnlock.method,
      path: userPath(API_ROUTES.authUsersUnlock.path, id),
      idempotentByBody: true,
    }) as Promise<AuthUserDetail>;
  }

  /** POST /auth/users/{id}/sessions/revoke: todas as sessoes do usuario. */
  revokeSessions(id: string): Promise<AuthUserSessionsRevoked> {
    return this.client.request({
      method: API_ROUTES.authUsersRevokeSessions.method,
      path: userPath(API_ROUTES.authUsersRevokeSessions.path, id),
      idempotentByBody: true,
    }) as Promise<AuthUserSessionsRevoked>;
  }

  /**
   * POST /auth/users/{id}/face-reenroll: libera o recadastro do rosto do usuario, com motivo. Vale para o proximo
   * login dele e vence em 24 h; no login ele faz a prova completa. Uma liberacao viva por usuario (409
   * face_reenroll_pending).
   */
  authorizeFaceReenroll(id: string, input: AuthFaceReenrollRequest): Promise<AuthFaceReenrollGrant> {
    return this.client.request({
      method: API_ROUTES.authUsersFaceReenroll.method,
      path: userPath(API_ROUTES.authUsersFaceReenroll.path, id),
      body: input,
      idempotentByBody: false,
    }) as Promise<AuthFaceReenrollGrant>;
  }
}

/** A lista de espera do cadastro: aprovar envia o convite por e-mail; convidar de novo pede revogar antes. */
class AuthWaitlistResource {
  constructor(private readonly client: Unifokal) {}

  /** GET /auth/waitlist: da mais nova para a mais antiga, por cursor, filtro por status. */
  list(params: AuthWaitlistListParams = {}): Promise<AuthWaitlistList> {
    return this.client.request({ method: API_ROUTES.authWaitlistList.method, path: API_ROUTES.authWaitlistList.path, query: { ...params } }) as Promise<AuthWaitlistList>;
  }

  /** POST /auth/waitlist/{id}/invite. */
  invite(id: string): Promise<AuthWaitlistEntry> {
    return this.client.request({ method: API_ROUTES.authWaitlistInvite.method, path: userPath(API_ROUTES.authWaitlistInvite.path, id), idempotentByBody: true }) as Promise<AuthWaitlistEntry>;
  }

  /** POST /auth/waitlist/{id}/revoke. */
  revoke(id: string): Promise<AuthWaitlistEntry> {
    return this.client.request({ method: API_ROUTES.authWaitlistRevoke.method, path: userPath(API_ROUTES.authWaitlistRevoke.path, id), idempotentByBody: true }) as Promise<AuthWaitlistEntry>;
  }
}

class FgaResource {
  constructor(private readonly client: Unifokal) {}

  /** POST /fga/check. Teto de resolucao vira o erro fga_resolution_limit, nunca `allowed: false`. */
  check(params: FgaCheckRequest): Promise<FgaCheckResponse> {
    return this.client.request({ method: API_ROUTES.fgaCheck.method, path: API_ROUTES.fgaCheck.path, body: params, idempotentByBody: true }) as Promise<FgaCheckResponse>;
  }

  /** POST /fga/batch-check: cada item e cobrado como uma checagem. */
  batchCheck(params: FgaBatchCheckRequest): Promise<FgaBatchCheckResponse> {
    return this.client.request({
      method: API_ROUTES.fgaBatchCheck.method,
      path: API_ROUTES.fgaBatchCheck.path,
      body: params,
      idempotentByBody: true,
    }) as Promise<FgaBatchCheckResponse>;
  }

  /** GET /fga/tuples: por objeto ou por usuario, por cursor. */
  readTuples(params: FgaReadTuplesParams): Promise<FgaTupleList> {
    return this.client.request({ method: API_ROUTES.fgaReadTuples.method, path: API_ROUTES.fgaReadTuples.path, query: { ...params } }) as Promise<FgaTupleList>;
  }

  /** POST /fga/list-objects: `truncated` diz se um teto cortou a lista. */
  listObjects(params: FgaListObjectsRequest): Promise<FgaListObjectsResponse> {
    return this.client.request({
      method: API_ROUTES.fgaListObjects.method,
      path: API_ROUTES.fgaListObjects.path,
      body: params,
      idempotentByBody: true,
    }) as Promise<FgaListObjectsResponse>;
  }

  /** POST /fga/tuples: escritas e remocoes numa transacao; uma tupla invalida recusa a chamada inteira. */
  writeTuples(params: FgaWriteTuplesRequest): Promise<FgaWriteTuplesResponse> {
    return this.client.request({ method: API_ROUTES.fgaWriteTuples.method, path: API_ROUTES.fgaWriteTuples.path, body: params }) as Promise<FgaWriteTuplesResponse>;
  }

  /** PUT /fga/model: uma versao nova e imutavel do modelo, que passa a ser a atual. */
  writeModel(params: FgaModelRequest): Promise<FgaModelResponse> {
    return this.client.request({ method: API_ROUTES.fgaWriteModel.method, path: API_ROUTES.fgaWriteModel.path, body: params }) as Promise<FgaModelResponse>;
  }
}

interface M2mCacheEntry {
  token: M2mTokenResponse;
  expiresAtMs: number;
}

class M2mResource {
  private readonly cache = new Map<string, M2mCacheEntry>();
  private readonly inflight = new Map<string, Promise<M2mTokenResponse>>();

  constructor(private readonly client: Unifokal) {}

  /**
   * O token do cliente M2M (client_credentials), guardado ate 60 s antes do `exp` por cliente,
   * audiencia e escopo. Chamadas simultaneas sem token valido dividem UMA emissao: o balde de 60 emissoes por minuto
   * do cliente nunca e gasto por cache mal feito. Erro nunca entra no cache.
   */
  async getToken(params: { clientId: string; clientSecret: string; audience?: string; scope?: string }): Promise<M2mTokenResponse> {
    // O segredo entra so como hash: um segredo errado nunca recebe o token guardado do certo.
    const secretHash = createHash('sha256').update(params.clientSecret, 'utf8').digest('base64url');
    const key = JSON.stringify([params.clientId, params.audience ?? null, params.scope ?? null, secretHash]);
    const now = this.client.now();
    const hit = this.cache.get(key);
    if (hit !== undefined && now < hit.expiresAtMs - M2M_EXPIRY_MARGIN_MS) {
      return { ...hit.token, expires_in: Math.floor((hit.expiresAtMs - now) / 1000) };
    }
    const pending = this.inflight.get(key);
    if (pending !== undefined) return pending;
    const issue = (async () => {
      try {
        const issuedAt = this.client.now();
        const token = await this.client.auth.clientCredentials(params);
        if (typeof token.expires_in === 'number' && token.expires_in * 1000 > M2M_EXPIRY_MARGIN_MS) {
          this.cache.set(key, { token, expiresAtMs: issuedAt + token.expires_in * 1000 });
        } else {
          this.cache.delete(key);
        }
        return token;
      } finally {
        this.inflight.delete(key);
      }
    })();
    this.inflight.set(key, issue);
    return issue;
  }

  /** Esquece o token guardado (todos, ou o de um cliente), por exemplo depois de girar o segredo. */
  clear(clientId?: string): void {
    if (clientId === undefined) {
      this.cache.clear();
      return;
    }
    for (const key of [...this.cache.keys()]) {
      if ((JSON.parse(key) as unknown[])[0] === clientId) this.cache.delete(key);
    }
  }
}
