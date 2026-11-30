// Verificacao de assinatura de webhook (PURO, node:crypto). Espelha o assinador REAL do
// backend (webhookSigning.ts): HMAC-SHA256 de "<t>.<body>" byte a byte, header
// X-IDSAAS-Signature: t=<ts>,v1=<hex>[,v1=<hex>].
//
// Duas armadilhas conhecidas que este arquivo NAO repete:
// rotacao emite VARIOS v1 no mesmo header. Parse via mapa colapsa v1 duplicado e
//         recusa entrega legitima na janela de rotacao. Aqui TODOS os v1 sao iterados.
//   Byte a byte: verifique o corpo CRU como recebido (express.raw / await request.body()),
//         nunca JSON.parse seguido de re-serializacao.
import { createHmac, timingSafeEqual } from 'node:crypto';
import { WebhookSignatureError } from './core/errors';
import type {
  AnyWebhookEnvelope,
  PldAlertWebhookEnvelope,
  PasskeyWebhookEnvelope,
  ActRejectedWebhookEnvelope,
  PixPaymentWebhookEnvelope,
  PixDestinationWebhookEnvelope,
  EsignatureQualifiedWebhookEnvelope,
  IpBlockWebhookEnvelope,
  WebhookEnvelope,
} from './core/types';

export const SIGNATURE_HEADER = 'X-IDSAAS-Signature';

/** Janela de tolerancia de relogio publicada pelo backend (REPLAY_WINDOW_SEC). */
export const DEFAULT_TOLERANCE_SEC = 300;

export interface VerifyOptions {
  /** Segundos de skew aceitos entre t e o relogio local; null DESLIGA a checagem de janela. */
  readonly toleranceSec?: number | null;
  /** Relogio injetavel (unix seconds) p/ teste; default Date.now()/1000. */
  readonly nowSec?: number;
}

interface ParsedHeader {
  readonly t: string;
  readonly v1s: readonly string[];
}

function parseHeader(header: string): ParsedHeader | null {
  let t: string | undefined;
  const v1s: string[] = [];
  for (const kv of header.split(',')) {
    const i = kv.indexOf('=');
    if (i < 0) continue;
    const key = kv.slice(0, i).trim();
    const value = kv.slice(i + 1).trim();
    if (key === 't') t = value;
    else if (key === 'v1') v1s.push(value);
  }
  if (t === undefined || !/^\d+$/.test(t) || v1s.length === 0) return null;
  return { t, v1s };
}

/**
 * true sse ALGUM v1 do header casa com o HMAC do corpo (byte a byte) E o timestamp esta dentro
 * da janela. Comparacao em tempo constante (timingSafeEqual) assinatura a assinatura.
 */
export function verifyWebhookSignature(
  payload: string | Uint8Array,
  header: string,
  secret: string,
  opts: VerifyOptions = {},
): boolean {
  if (secret === '') return false;
  const parsed = parseHeader(header);
  if (parsed === null) return false;

  const toleranceSec = opts.toleranceSec === undefined ? DEFAULT_TOLERANCE_SEC : opts.toleranceSec;
  if (toleranceSec !== null) {
    const nowSec = opts.nowSec ?? Math.floor(Date.now() / 1000);
    if (Math.abs(nowSec - Number(parsed.t)) > toleranceSec) return false;
  }

  const bodyBytes = typeof payload === 'string' ? Buffer.from(payload, 'utf8') : Buffer.from(payload);
  const expected = createHmac('sha256', secret).update(`${parsed.t}.`).update(bodyBytes).digest();
  return parsed.v1s.some((v1) => {
    // Comprimento EXATO em chars antes do decode: Buffer.from(hex) IGNORA o ultimo nibble de
    // string impar, entao "assinatura valida + 1 char de lixo" decodificaria para os mesmos
    // 32 bytes e passaria. O Python (compara hexdigest string) ja recusa; aqui idem.
    if (v1.length !== expected.length * 2 || !/^[0-9a-f]+$/i.test(v1)) return false;
    return timingSafeEqual(Buffer.from(v1, 'hex'), expected);
  });
}

/**
 * Standard Webhooks v1.0.0 (https://github.com/standard-webhooks/standard-webhooks/blob/main/spec/standard-webhooks.md).
 * Toda entrega tambem leva `webhook-id`, `webhook-timestamp` e `webhook-signature` (`v1,<base64>`, separados por
 * espaco) sobre `id.timestamp.corpo`, com a MESMA chave do `X-IDSAAS-Signature`. Para usar a biblioteca oficial
 * `standardwebhooks`, configure-a com `standardWebhooksSecret(seuSegredo)`.
 */
export const STANDARD_WEBHOOK_ID_HEADER = 'webhook-id';
export const STANDARD_WEBHOOK_TIMESTAMP_HEADER = 'webhook-timestamp';
export const STANDARD_WEBHOOK_SIGNATURE_HEADER = 'webhook-signature';

/** O segredo do endpoint na forma do Standard Webhooks: `whsec_` + base64 dos bytes UTF-8 do segredo. */
export function standardWebhooksSecret(secret: string): string {
  return `whsec_${Buffer.from(secret, 'utf8').toString('base64')}`;
}

/** Os tres cabecalhos do Standard Webhooks como chegaram (nomes em minusculas, como o Node entrega). */
export interface StandardWebhookHeaders {
  readonly 'webhook-id'?: string;
  readonly 'webhook-timestamp'?: string;
  readonly 'webhook-signature'?: string;
}

/**
 * true sse ALGUMA entrada `v1,` do `webhook-signature` casa com o HMAC de `id.timestamp.corpo` (byte a byte) E o
 * timestamp esta dentro da janela. `secret` e o segredo do endpoint como o painel entregou.
 */
export function verifyStandardWebhook(
  payload: string | Uint8Array,
  headers: StandardWebhookHeaders,
  secret: string,
  opts: VerifyOptions = {},
): boolean {
  const id = headers['webhook-id'] ?? '';
  const ts = headers['webhook-timestamp'] ?? '';
  const sigHeader = headers['webhook-signature'] ?? '';
  if (secret === '' || id === '' || id.includes('.') || !/^\d+$/.test(ts)) return false;
  const entries = sigHeader.split(' ').filter((e) => e.length > 0);
  if (entries.length === 0 || entries.length > 3) return false;
  const toleranceSec = opts.toleranceSec === undefined ? DEFAULT_TOLERANCE_SEC : opts.toleranceSec;
  if (toleranceSec !== null) {
    const nowSec = opts.nowSec ?? Math.floor(Date.now() / 1000);
    if (Math.abs(nowSec - Number(ts)) > toleranceSec) return false;
  }
  const bodyBytes = typeof payload === 'string' ? Buffer.from(payload, 'utf8') : Buffer.from(payload);
  const expected = createHmac('sha256', secret).update(`${id}.${ts}.`).update(bodyBytes).digest();
  return entries.some((entry) => {
    const comma = entry.indexOf(',');
    if (comma < 0 || entry.slice(0, comma) !== 'v1') return false;
    const sig = entry.slice(comma + 1);
    if (!/^[A-Za-z0-9+/]+={0,2}$/.test(sig)) return false;
    const got = Buffer.from(sig, 'base64');
    return got.length === expected.length && timingSafeEqual(got, expected);
  });
}

/**
 * Verifica E parseia o envelope. Assinatura invalida => WebhookSignatureError: NUNCA retorna
 * envelope nao verificado.
 *
 * O tipo padrao e o envelope de VERIFICACAO. No endpoint do flow com o modulo `pld_monitor` chega
 * tambem o aviso `pld.alert.created`: parseie como `AnyWebhookEnvelope` e separe com
 * `isPldAlertEvent`. Os eventos da prova de humano (`passkey.bound`, `passkey.revoked`, `act.rejected`)
 * tem corpo proprio: separe com `isPasskeyEvent` e `isActRejectedEvent`. Os do pagamento por biometria
 * (`pix_payment.*`) tambem: separe com `isPixPaymentEvent`; e os da conta de destino (`pix_destination.available`
 * e `pix_destination.revoked`), com `isPixDestinationEvent`. Os quatro da assinatura qualificada
 * (`esignature.qualified_*`), com `isEsignatureQualifiedEvent`. Os do Bloqueio de IP suspeito (`network.ip_blocked` e
 * `network.ip_unblocked`), com `isIpBlockEvent`: leia `data.action` antes de agir (`challenge` e faixa compartilhada).
 */
export function parseWebhookEvent<T extends AnyWebhookEnvelope = WebhookEnvelope>(
  payload: string | Uint8Array,
  header: string,
  secret: string,
  opts: VerifyOptions = {},
): T {
  if (!verifyWebhookSignature(payload, header, secret, opts)) {
    throw new WebhookSignatureError(
      `webhook signature verification failed (header ${SIGNATURE_HEADER}); check the webhook signing secret, the clock window and that the RAW body bytes were passed through untouched`,
    );
  }
  const text = typeof payload === 'string' ? payload : Buffer.from(payload).toString('utf8');
  try {
    return JSON.parse(text) as T;
  } catch {
    throw new WebhookSignatureError('webhook payload passed signature check but is not valid JSON');
  }
}

/**
 * true sse o envelope e o aviso de alerta de PLD/FT (`pld.alert.created`). Carga minima e SIGILOSA
 * (Lei 9.613/1998, art. 11, II): nao de ciencia ao titular; o caso completo fica no painel.
 */
export function isPldAlertEvent(envelope: { event: string }): envelope is PldAlertWebhookEnvelope {
  return envelope.event === 'pld.alert.created';
}

/** true sse o envelope e da passkey do titular (`passkey.bound` ou `passkey.revoked`). */
export function isPasskeyEvent(envelope: { event: string }): envelope is PasskeyWebhookEnvelope {
  return envelope.event === 'passkey.bound' || envelope.event === 'passkey.revoked';
}

/**
 * true sse o envelope e do pagamento por biometria (`pix_payment.succeeded`, `.failed`, `.expired` ou `.refunded`).
 * Libere o pedido so pelo `pix_payment.succeeded`: a volta do navegador de quem paga nunca prova pagamento.
 */
export function isPixPaymentEvent(envelope: { event: string }): envelope is PixPaymentWebhookEnvelope {
  return envelope.event.startsWith('pix_payment.');
}

/**
 * true sse o envelope e de uma conta de destino do pagamento por biometria: `pix_destination.available` (a conta passou
 * a receber, uma vez por conta) ou `pix_destination.revoked`. Casa os dois nomes exatos, nunca o prefixo.
 */
export function isPixDestinationEvent(envelope: { event: string }): envelope is PixDestinationWebhookEnvelope {
  return envelope.event === 'pix_destination.available' || envelope.event === 'pix_destination.revoked';
}

/**
 * true sse o envelope e um fato do pedido de assinatura qualificada ICP-Brasil: `esignature.qualified_signed`,
 * `.qualified_failed` ou `.qualified_expired`. Casa os tres nomes exatos, nunca o prefixo. O
 * corpo nunca traz endereco: baixe o PDF com `esignature.downloadSignedDocument(data.esignature_qualified.id)`.
 */
export function isEsignatureQualifiedEvent(envelope: { event: string }): envelope is EsignatureQualifiedWebhookEnvelope {
  return (
    envelope.event === 'esignature.qualified_signed' ||
    envelope.event === 'esignature.qualified_failed' ||
    envelope.event === 'esignature.qualified_expired'
  );
}

/**
 * true sse o envelope e do Bloqueio de IP suspeito: `network.ip_blocked` ou `network.ip_unblocked`. Casa os dois nomes
 * exatos. Leia `data.action`: `block` e rede recusada ate `expires_at`; `challenge` e faixa compartilhada (NAT de
 * operadora, iCloud Private Relay), so desafio, e NAO deve ser bloqueada do seu lado.
 */
export function isIpBlockEvent(envelope: { event: string }): envelope is IpBlockWebhookEnvelope {
  return envelope.event === 'network.ip_blocked' || envelope.event === 'network.ip_unblocked';
}

/** true sse o envelope e a recusa do ato pelo titular (`act.rejected`), sinal NAO autenticado. */
export function isActRejectedEvent(envelope: { event: string }): envelope is ActRejectedWebhookEnvelope {
  return envelope.event === 'act.rejected';
}
