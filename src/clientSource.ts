// Conferencia da CHAMADA que a UNIFOKAL faz ao endpoint da base do cliente (PURO, node:crypto).
//
// Quando o cliente publica um endpoint para a verificacao consultar a base dele, cada chamada chega
// assinada com um segredo PROPRIO (`unifokal_src_`, diferente do segredo de assinatura do webhook), num cabecalho PROPRIO
// (`X-IDSAAS-Source-Signature`) e com um rotulo de dominio no material assinado:
//
//   HMAC-SHA256(unifokal_src_, "client_source.v1.<t>.<corpo cru>")
//
// Por isso um segredo de webhook nunca valida esta chamada, e uma assinatura de webhook nunca vale
// aqui, mesmo com o mesmo segredo. O formato do cabecalho e o do webhook (`t=<segundos>,v1=<hex>`),
// com duas `v1` na janela de rotacao. Vetores: sdk/fixtures/client-source-signatures.json, gerados do
// assinador real do backend.
import { createHmac, timingSafeEqual } from 'node:crypto';
import { ClientSourceSignatureError } from './core/errors';
import { DEFAULT_TOLERANCE_SEC, type VerifyOptions } from './webhooks';

export const CLIENT_SOURCE_SIGNATURE_HEADER = 'X-IDSAAS-Source-Signature';
export const CLIENT_SOURCE_SIGNATURE_DOMAIN = 'client_source.v1';
/**
 * O dominio PROPRIO do contrato de credito (`client_source.credit`, versao 1): a assinatura de um nunca vale no outro,
 * nem com o mesmo segredo e o mesmo corpo. Use `verifyClientCreditSourceSignature` no endpoint de credito.
 */
export const CLIENT_CREDIT_SOURCE_SIGNATURE_DOMAIN = 'client_source.credit.v1';
/** Teto de assinaturas num cabecalho: acima disso o cabecalho e hostil e e recusado inteiro. */
const MAX_HEADER_SIGNATURES = 3;

/** O pedido que chega ao endpoint do cliente (contrato 1 ou 2). */
export interface ClientSourceRequest {
  readonly type: 'client_source.check';
  /** 1 ou 2. A versao 2 aceita `bc_protege` na resposta; a resposta da versao 1 continua valida. */
  readonly contract_version: number;
  readonly verification_id: string;
  readonly reference_id: string;
  /** So vem quando o cliente optou por receber o documento no cadastro do endpoint. */
  readonly document?: string;
  /** true no teste ao vivo do painel: nao e titular real. */
  readonly test: boolean;
}

/** A resposta que o endpoint devolve: estas duas chaves e, desde o contrato 2, `bc_protege` opcional. Nada mais. */
export interface ClientSourceReply {
  readonly known: boolean | null;
  readonly risk_hint: 'none' | 'review';
  /**
   * Contrato 2: o que a SUA instituicao leu no BC Protege+ do Banco Central, no seu proprio sistema. `blocked` leva a
   * verificacao que sairia aprovada a revisao (motivo `bc_protege_block`). A UNIFOKAL nunca consulta o BC Protege+.
   */
  readonly bc_protege?: 'blocked' | 'clear' | 'unknown';
}

function parseHeader(header: string): { t: string; v1s: string[] } | null {
  let t: string | undefined;
  let ts = 0;
  const v1s: string[] = [];
  for (const kv of header.split(',')) {
    const i = kv.indexOf('=');
    if (i < 0) continue;
    const key = kv.slice(0, i).trim();
    const value = kv.slice(i + 1).trim();
    if (key === 't') {
      ts += 1;
      t = value;
    } else if (key === 'v1') v1s.push(value);
  }
  // `t` repetido e ambiguo (um parser le o primeiro, outro o ultimo): recusa o cabecalho inteiro.
  if (ts !== 1 || t === undefined || !/^[0-9]{1,20}$/.test(t)) return null;
  if (v1s.length === 0 || v1s.length > MAX_HEADER_SIGNATURES) return null;
  return { t, v1s };
}

/**
 * true sse ALGUM `v1` do cabecalho casa com o HMAC de dominio do corpo cru E o `t` esta dentro da
 * janela. Comparacao em tempo constante. Nunca lanca excecao com cabecalho hostil.
 */
export function verifyClientSourceSignature(
  payload: string | Uint8Array,
  header: string,
  secret: string,
  opts: VerifyOptions = {},
): boolean {
  return verifyInDomain(CLIENT_SOURCE_SIGNATURE_DOMAIN, payload, header, secret, opts);
}

/** O verificador do endpoint de CREDITO (dominio `client_source.credit.v1`); mesma janela e mesmas recusas. */
export function verifyClientCreditSourceSignature(
  payload: string | Uint8Array,
  header: string,
  secret: string,
  opts: VerifyOptions = {},
): boolean {
  return verifyInDomain(CLIENT_CREDIT_SOURCE_SIGNATURE_DOMAIN, payload, header, secret, opts);
}

/** Confere E parseia o pedido de CREDITO. Assinatura invalida => ClientSourceSignatureError. */
export function parseClientCreditSourceRequest(
  payload: string | Uint8Array,
  header: string,
  secret: string,
  opts: VerifyOptions = {},
): Record<string, unknown> {
  if (!verifyClientCreditSourceSignature(payload, header, secret, opts)) {
    throw new ClientSourceSignatureError(
      `client credit source signature verification failed (header ${CLIENT_SOURCE_SIGNATURE_HEADER}, domain ${CLIENT_CREDIT_SOURCE_SIGNATURE_DOMAIN}); check the unifokal_src_ secret of the CREDIT endpoint, the clock window and the RAW body bytes`,
    );
  }
  const text = typeof payload === 'string' ? payload : Buffer.from(payload).toString('utf8');
  try {
    return JSON.parse(text) as Record<string, unknown>;
  } catch {
    throw new ClientSourceSignatureError('client credit source request passed signature check but is not valid JSON');
  }
}

function verifyInDomain(
  domain: string,
  payload: string | Uint8Array,
  header: string,
  secret: string,
  opts: VerifyOptions,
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
  const expected = createHmac('sha256', secret)
    .update(`${domain}.${parsed.t}.`)
    .update(bodyBytes)
    .digest();
  return parsed.v1s.some((v1) => {
    if (v1.length !== expected.length * 2 || !/^[0-9a-f]+$/i.test(v1)) return false;
    return timingSafeEqual(Buffer.from(v1, 'hex'), expected);
  });
}

/**
 * Confere E parseia o pedido. Assinatura invalida => ClientSourceSignatureError: nunca devolve
 * pedido nao verificado.
 */
export function parseClientSourceRequest(
  payload: string | Uint8Array,
  header: string,
  secret: string,
  opts: VerifyOptions = {},
): ClientSourceRequest {
  if (!verifyClientSourceSignature(payload, header, secret, opts)) {
    throw new ClientSourceSignatureError(
      `client source signature verification failed (header ${CLIENT_SOURCE_SIGNATURE_HEADER}); check the unifokal_src_ secret (not the webhook signing secret), the clock window and that the RAW body bytes were passed through untouched`,
    );
  }
  const text = typeof payload === 'string' ? payload : Buffer.from(payload).toString('utf8');
  try {
    return JSON.parse(text) as ClientSourceRequest;
  } catch {
    throw new ClientSourceSignatureError('client source request passed signature check but is not valid JSON');
  }
}
