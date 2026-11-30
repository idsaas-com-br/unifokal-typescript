// Nucleo HTTP PURO: monta o descritor da requisicao e interpreta
// a resposta. ZERO fetch aqui; a casca (client.ts) injeta o transporte e os testes um fake.
import type { CreditOutcomeItemError } from './types';
import { MissingApiKeyError } from './errors';

export interface ClientConfig {
  /** null = sem chave (so /capabilities funciona). */
  readonly apiKey: string | null;
  readonly baseUrl: string;
  readonly timeoutMs: number;
  readonly maxRetries: number;
}

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface RequestSpec {
  readonly method: HttpMethod;
  readonly path: string;
  readonly query?: Readonly<Record<string, string | number | undefined>>;
  readonly body?: unknown;
  /** Vira o header Idempotency-Key. So as rotas de PAINEL que movem dinheiro na hora o usam. */
  readonly idempotencyKey?: string;
  /**
   * true = a rota e idempotente pelo PROPRIO CORPO, sem header nenhum. E o caso da criacao de
   * sessao desde 2026-09-03: o `reference_id` (obrigatorio) e a chave do lado do servidor, entao
   * repetir a chamada e seguro por construcao e o retry automatico do SDK pode agir.
   */
  readonly idempotentByBody?: boolean;
  /** true = a rota funciona sem chave (/capabilities e o client_credentials do M2M). */
  readonly authOptional?: boolean;
  /**
   * O header Authorization desta chamada no lugar do Bearer da chave: o `client_secret_basic` do cliente M2M
   * (RFC 6749 2.3.1), que nunca leva a chave secreta junto.
   */
  readonly authorization?: string;
  /** extra request headers of one call (the `Prefer: wait=N` of RFC 7240). */
  readonly headers?: Readonly<Record<string, string>>;
  /** the timeout of this call when it is longer than the client's (a synchronous wait of N seconds). */
  readonly timeoutMs?: number;
}

export interface RequestDescriptor {
  readonly url: string;
  readonly method: HttpMethod;
  readonly headers: Record<string, string>;
  readonly body?: string;
  /** true = e seguro repetir (GET, POST selado por header, ou POST idempotente pelo corpo). */
  readonly idempotent: boolean;
}

export function buildRequest(cfg: ClientConfig, spec: RequestSpec): RequestDescriptor {
  if (cfg.apiKey === null && spec.authOptional !== true) throw new MissingApiKeyError();

  const base: Record<string, string> = { Accept: 'application/json' };
  if (spec.authorization !== undefined) base.Authorization = spec.authorization;
  else if (cfg.apiKey !== null) base.Authorization = `Bearer ${cfg.apiKey}`;
  if (spec.idempotencyKey !== undefined) base['Idempotency-Key'] = spec.idempotencyKey;
  // Spread defines own properties: a caller header named `__proto__` never reaches the prototype setter.
  const headers: Record<string, string> = { ...base, ...(spec.headers ?? {}) };

  let url = cfg.baseUrl + spec.path;
  if (spec.query !== undefined) {
    const qs = new URLSearchParams();
    for (const [key, value] of Object.entries(spec.query)) {
      if (value !== undefined) qs.set(key, String(value));
    }
    const encoded = qs.toString();
    if (encoded !== '') url += `?${encoded}`;
  }

  let body: string | undefined;
  if (spec.body !== undefined) {
    body = JSON.stringify(spec.body);
    headers['Content-Type'] = 'application/json';
  }

  return {
    url,
    method: spec.method,
    headers,
    body,
    idempotent:
      spec.method === 'GET' ||
      spec.idempotencyKey !== undefined ||
      spec.idempotentByBody === true,
  };
}

export interface ParsedOk {
  readonly ok: true;
  readonly status: number;
  readonly data: unknown;
}

export interface ParsedFailure {
  readonly ok: false;
  readonly status: number;
  /** Codigo ESTAVEL do envelope {error, message}; fallback http_<status> p/ corpo nao-JSON. */
  readonly code: string;
  readonly message: string;
  /** the errors per item of a refused POST /credit-outcomes (422 credit_outcomes_invalid). */
  readonly itemErrors?: { total: number; errors: CreditOutcomeItemError[] };
}

export type ParsedResponse = ParsedOk | ParsedFailure;

export function interpretResponse(status: number, text: string): ParsedResponse {
  const trimmed = text.trim();
  let data: unknown;
  if (trimmed !== '') {
    try {
      data = JSON.parse(trimmed);
    } catch {
      data = undefined;
    }
  }
  if (status >= 200 && status < 300) return { ok: true, status, data };

  if (data !== null && typeof data === 'object') {
    const envelope = data as { error?: unknown; message?: unknown; errors?: unknown; errors_total?: unknown };
    if (typeof envelope.error === 'string') {
      const items = Array.isArray(envelope.errors) ? (envelope.errors as CreditOutcomeItemError[]) : undefined;
      return {
        ok: false,
        status,
        code: envelope.error,
        message: typeof envelope.message === 'string' ? envelope.message : '',
        ...(items
          ? { itemErrors: { total: typeof envelope.errors_total === 'number' ? envelope.errors_total : items.length, errors: items } }
          : {}),
      };
    }
  }
  return { ok: false, status, code: `http_${status}`, message: trimmed.slice(0, 500) };
}
