// Familia de erros do SDK. A subclasse e escolhida pelo STATUS; `code` fica tipado pela uniao
// ApiErrorCode mas aceita string desconhecida (codigo novo no servidor nunca vira crash aqui).
// Nenhuma mensagem usa travessao.
import type { CreditOutcomeItemError } from './types';
import type { ApiErrorCode } from './contract';

export class UnifokalError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'UnifokalError';
  }
}

/** Chave ausente: nem opts.apiKey nem env UNIFOKAL_API_KEY (so /capabilities dispensa). */
export class MissingApiKeyError extends UnifokalError {
  constructor() {
    super('missing API key: pass apiKey or set the UNIFOKAL_API_KEY environment variable (unifokal_live_... or unifokal_test_...)');
    this.name = 'MissingApiKeyError';
  }
}

export class UnifokalApiError extends UnifokalError {
  readonly status: number;
  /** Codigo ESTAVEL do envelope {error, message}. Ramifique por ele, nunca pela message. */
  readonly code: ApiErrorCode | (string & {});
  readonly requestId?: string;
  /** The trace of the failed call on our side (`x-trace-id`): send it to support with the requestId. */
  traceId?: string;
  /**
   * on a refused POST /credit-outcomes (422 `credit_outcomes_invalid`), the errors per item (`position` is the
   * index in the body) and how many there are in total. Absent on every other error.
   */
  itemErrors?: CreditOutcomeItemError[];
  itemErrorsTotal?: number;

  constructor(status: number, code: string, message: string, requestId?: string) {
    super(`[${status} ${code}] ${message}`);
    this.name = 'UnifokalApiError';
    this.status = status;
    this.code = code;
    if (requestId !== undefined) this.requestId = requestId;
  }
}

export class ValidationError extends UnifokalApiError {
  constructor(status: number, code: string, message: string, requestId?: string) {
    super(status, code, message, requestId);
    this.name = 'ValidationError';
  }
}

export class AuthenticationError extends UnifokalApiError {
  constructor(status: number, code: string, message: string, requestId?: string) {
    super(status, code, message, requestId);
    this.name = 'AuthenticationError';
  }
}

export class InsufficientCreditError extends UnifokalApiError {
  constructor(status: number, code: string, message: string, requestId?: string) {
    super(status, code, message, requestId);
    this.name = 'InsufficientCreditError';
  }
}

export class PermissionError extends UnifokalApiError {
  constructor(status: number, code: string, message: string, requestId?: string) {
    super(status, code, message, requestId);
    this.name = 'PermissionError';
  }
}

export class NotFoundError extends UnifokalApiError {
  constructor(status: number, code: string, message: string, requestId?: string) {
    super(status, code, message, requestId);
    this.name = 'NotFoundError';
  }
}

export class ConflictError extends UnifokalApiError {
  constructor(status: number, code: string, message: string, requestId?: string) {
    super(status, code, message, requestId);
    this.name = 'ConflictError';
  }
}

export class UnprocessableError extends UnifokalApiError {
  constructor(status: number, code: string, message: string, requestId?: string) {
    super(status, code, message, requestId);
    this.name = 'UnprocessableError';
  }
}

export class RateLimitedError extends UnifokalApiError {
  /** Segundos sugeridos pelo header Retry-After, quando presente. */
  readonly retryAfterSec?: number;

  constructor(status: number, code: string, message: string, retryAfterSec?: number, requestId?: string) {
    super(status, code, message, requestId);
    this.name = 'RateLimitedError';
    if (retryAfterSec !== undefined) this.retryAfterSec = retryAfterSec;
  }
}

/**
 * 503 com codigo NOMEADO: o servico esta fora agora e volta (ex.: `esignature_verification_unavailable`, a conferencia
 * da assinatura qualificada). Traz o Retry-After quando o servidor manda. Nas chamadas seguras de repetir o SDK ja
 * repetiu sozinho antes de lancar este erro.
 */
export class ServiceUnavailableError extends UnifokalApiError {
  /** Segundos sugeridos pelo header Retry-After, quando presente. */
  readonly retryAfterSec?: number;

  constructor(status: number, code: string, message: string, retryAfterSec?: number, requestId?: string) {
    super(status, code, message, requestId);
    this.name = 'ServiceUnavailableError';
    if (retryAfterSec !== undefined) this.retryAfterSec = retryAfterSec;
  }
}

/**
 * O upload do PDF da assinatura qualificada (`esignature.uploadDocument`) nao chegou ao armazenamento (o download do
 * PDF assinado tem a classe propria, `SignedDocumentDownloadError`). Nao e um erro da
 * API: o upload vai direto ao armazenamento pela politica de POST, e quem recusa e ele. `code` e o motivo:
 * `document_empty`, `document_not_pdf` e `document_too_large` sao conferidos ANTES da rede (nada sai);
 * `storage_<Codigo>` e o codigo do armazenamento (ex. `storage_EntityTooLarge`; `storage_AccessDenied` e, no caso comum,
 * a politica vencida depois de `expires_at`: crie outro documento); `http_<status>` quando ele nao devolve codigo.
 */
export class EsignatureUploadError extends UnifokalError {
  readonly code: string;
  /** Status HTTP do armazenamento; undefined quando a recusa foi local. */
  readonly status?: number;

  constructor(code: string, message: string, status?: number) {
    super(`[${code}] ${message}`);
    this.name = 'EsignatureUploadError';
    this.code = code;
    if (status !== undefined) this.status = status;
  }
}

/**
 * O download do PDF assinado (`esignature.downloadSignedDocument`) foi recusado pelo armazenamento. Nao e um erro da
 * API: o PDF sai do endereco temporario de `getSignedDocument`, e quem recusa e o armazenamento. `code` e
 * `storage_<Codigo>` quando ele devolve codigo, ou `http_<status>`. Os dois casos comuns: `storage_AccessDenied`, o
 * endereco venceu entre a leitura e o download (chame `downloadSignedDocument` de novo, que pede um endereco novo); e
 * `storage_NoSuchKey`, o PDF ja saiu do armazenamento pela retencao (nao ha o que baixar de novo).
 */
export class SignedDocumentDownloadError extends UnifokalError {
  readonly code: string;
  /** Status HTTP do armazenamento. */
  readonly status: number;

  constructor(code: string, message: string, status: number) {
    super(`[${code}] ${message}`);
    this.name = 'SignedDocumentDownloadError';
    this.code = code;
    this.status = status;
  }
}

/**
 * Os bytes baixados do endereco de `getSignedDocument` nao tem o SHA-256 que a API anunciou (`sha256`, o mesmo
 * `signed_document_sha256` do webhook). Nunca devolvemos o arquivo nesse caso: descarte e baixe de novo.
 */
export class SignedDocumentIntegrityError extends UnifokalError {
  readonly expectedSha256: string;
  readonly actualSha256: string;

  constructor(expectedSha256: string, actualSha256: string) {
    super(`signed document SHA-256 mismatch: expected ${expectedSha256}, got ${actualSha256}`);
    this.name = 'SignedDocumentIntegrityError';
    this.expectedSha256 = expectedSha256;
    this.actualSha256 = actualSha256;
  }
}

/** Falha de rede/timeout ANTES de uma resposta HTTP; carrega a causa original. */
export class UnifokalConnectionError extends UnifokalError {
  readonly cause?: unknown;

  constructor(message: string, cause?: unknown) {
    super(message);
    this.name = 'UnifokalConnectionError';
    this.cause = cause;
  }
}

export class WebhookSignatureError extends UnifokalError {
  constructor(message: string) {
    super(message);
    this.name = 'WebhookSignatureError';
  }
}

/**
 * A chamada que a UNIFOKAL faz ao endpoint da base do cliente nao passou na conferencia de
 * assinatura (cabecalho `X-IDSAAS-Source-Signature`, segredo `unifokal_src_`). Nunca devolvemos corpo nao
 * verificado: quem recebe este erro responde 401 e nao consulta a base.
 */
export class ClientSourceSignatureError extends UnifokalError {
  constructor(message: string) {
    super(message);
    this.name = 'ClientSourceSignatureError';
  }
}

/**
 * O envelope cifrado (`unifokal-encrypted@1`) nao abriu: forma errada, chave privada errada,
 * ciphertext adulterado ou o `event_id` do envelope nao bate com o `id` do corpo decifrado.
 * Distinto de WebhookSignatureError de proposito: assinatura invalida e "nao veio da UNIFOKAL";
 * isto e "veio, mas a SUA chave nao abre", e a acao e outra (conferir o kid contra a chave que
 * voce registrou, e a chave aposentada que ainda guarda para entregas antigas).
 */
export class WebhookDecryptionError extends UnifokalError {
  constructor(message: string) {
    super(message);
    this.name = 'WebhookDecryptionError';
  }
}

/** Mapeia status+code do envelope de erro para a subclasse certa (status decide). */
export function apiErrorFor(
  status: number,
  code: string,
  message: string,
  retryAfterSec?: number,
  requestId?: string,
  itemErrors?: { total: number; errors: CreditOutcomeItemError[] },
): UnifokalApiError {
  const err = build(status, code, message, retryAfterSec, requestId);
  if (itemErrors) {
    err.itemErrors = itemErrors.errors;
    err.itemErrorsTotal = itemErrors.total;
  }
  return err;
}

function build(status: number, code: string, message: string, retryAfterSec?: number, requestId?: string): UnifokalApiError {
  switch (status) {
    case 400:
      return new ValidationError(status, code, message, requestId);
    case 401:
      return new AuthenticationError(status, code, message, requestId);
    case 402:
      return new InsufficientCreditError(status, code, message, requestId);
    case 403:
      return new PermissionError(status, code, message, requestId);
    case 404:
      return new NotFoundError(status, code, message, requestId);
    case 409:
      return new ConflictError(status, code, message, requestId);
    case 422:
      return new UnprocessableError(status, code, message, requestId);
    case 429:
      return new RateLimitedError(status, code, message, retryAfterSec, requestId);
    case 503:
      return new ServiceUnavailableError(status, code, message, retryAfterSec, requestId);
    default:
      return new UnifokalApiError(status, code, message, requestId);
  }
}
