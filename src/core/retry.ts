// Plano de retry PURO (zero timer, zero fetch: quem espera e a casca). A regra e FIXADA pelo
// contrato, nao configuravel alem de maxRetries:
//   GET                          -> re-tenta erro de rede, 429 e 5xx.
//   POST idempotente             -> re-tenta erro de rede, 429 e 502/503/504. A criacao de sessao e
//                                   idempotente PELO CORPO: o `reference_id` (obrigatorio) e a chave,
//                                   do lado do servidor, e repetir o mesmo corpo devolve a mesma
//                                   sessao (`http.ts`, `idempotentByBody`).
//   POST nao idempotente         -> re-tenta SO 429 (rejeitado antes do efeito); NUNCA apos erro
//                                   de rede pos-envio (o efeito pode ter acontecido).
//   409 e 422 nunca re-tentam.
//   429 de TETO (codigo em QUOTA_ERROR_CODES) nunca re-tenta: o teto por referencia so volta no prazo
//                                   dele, e repetir gasta tentativa sem chance de passar.
//   Retry-After acima de RETRY_AFTER_CAP_SEC nunca re-tenta: o erro volta ao chamador com o
//                                   `retryAfterSec`, e quem decide esperar horas e ele, nao o SDK.

/**
 * Codigos de 429 que significam TETO atingido, nao vazao momentanea. Lista fechada do contrato do
 * SDK: repetir nao adianta, entao o erro sobe na primeira resposta.
 */
export const QUOTA_ERROR_CODES: readonly string[] = [
  'attempt_limit_reached',
];

export interface RetryContext {
  readonly method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  /** true = a chamada e segura de repetir (GET, ou POST idempotente). */
  readonly idempotent: boolean;
  /** Tentativa que acabou de falhar (0 = primeira chamada). */
  readonly attempt: number;
  readonly maxRetries: number;
  /** Status HTTP da falha; undefined = erro de rede/timeout sem resposta. */
  readonly status?: number;
  /** Codigo estavel do envelope de erro, quando houve resposta. */
  readonly code?: string;
  /** Retry-After em segundos, quando o servidor mandou. */
  readonly retryAfterSec?: number;
}

export const BACKOFF_BASE_MS = 250;
export const RETRY_AFTER_CAP_SEC = 30;
/** Jitter somado ao Retry-After: ate 20% dele, uniforme. */
export const RETRY_AFTER_JITTER_RATIO = 0.2;

export function shouldRetry(ctx: RetryContext): boolean {
  if (ctx.attempt >= ctx.maxRetries) return false;
  if (ctx.status === undefined) return ctx.idempotent;
  if (ctx.retryAfterSec !== undefined && ctx.retryAfterSec > RETRY_AFTER_CAP_SEC) return false;
  if (ctx.status === 429) return ctx.code === undefined || !QUOTA_ERROR_CODES.includes(ctx.code);
  if (ctx.method === 'GET') return ctx.status >= 500 && ctx.status <= 599;
  if (ctx.idempotent) return ctx.status === 502 || ctx.status === 503 || ctx.status === 504;
  return false;
}

/**
 * Espera antes da proxima tentativa (random injetavel p/ teste).
 *
 * Com Retry-After: o valor mais um jitter uniforme de ate 20% dele, limitado ao teto de 30s. Nunca
 * espera MENOS que o Retry-After (RFC 9110, secao 10.2.3: e quanto o cliente deve esperar), e o
 * jitter faz N clientes que receberam o mesmo valor voltarem espalhados, nao no mesmo segundo.
 * Retry-After acima do teto nao chega aqui pela casca: `shouldRetry` ja devolveu o erro.
 *
 * Sem Retry-After: backoff exponencial 250ms * 2^attempt com FULL jitter.
 */
export function retryDelayMs(attempt: number, retryAfterSec: number | undefined, random: () => number = Math.random): number {
  if (retryAfterSec !== undefined && Number.isFinite(retryAfterSec) && retryAfterSec >= 0) {
    const baseMs = retryAfterSec * 1000;
    const jitterMs = Math.floor(random() * RETRY_AFTER_JITTER_RATIO * baseMs);
    // Com base <= teto o resultado nunca fica abaixo da base. Base acima do teto so chega aqui por
    // chamada direta, e ai o teto vence: o SDK nunca dorme mais de 30s.
    return Math.min(baseMs + jitterMs, RETRY_AFTER_CAP_SEC * 1000);
  }
  return Math.floor(random() * BACKOFF_BASE_MS * 2 ** attempt);
}

/** Le o header Retry-After (formato em segundos; data HTTP fica de fora de proposito). */
export function parseRetryAfter(headerValue: string | null | undefined): number | undefined {
  if (headerValue === null || headerValue === undefined) return undefined;
  const trimmed = headerValue.trim();
  if (!/^\d+$/.test(trimmed)) return undefined;
  return Number(trimmed);
}
