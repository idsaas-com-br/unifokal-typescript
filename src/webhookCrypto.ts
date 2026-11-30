// Carga de webhook CIFRADA (envelope `unifokal-encrypted@1`): abrir com a SUA chave privada.
// PURO, node:crypto, zero dependencia de runtime. Espelha o selo REAL do backend:
// HPKE (RFC 9180), modo base, suite DHKEM(X25519, HKDF-SHA256) + HKDF-SHA256 + AES-256-GCM.
//
// A ORDEM que importa, e que `parseEncryptedWebhookEvent` fixa:
//   1. verificar a assinatura X-IDSAAS-Signature sobre os bytes CRUS recebidos (o HMAC cobre o
//      envelope cifrado, que e o corpo que trafega);
//   2. so entao parsear o envelope e decifrar.
// Lixo forjado morre no passo 1 sem gastar uma operacao de chave privada.
//
// O `info` do HPKE NAO viaja no envelope: ele e DERIVADO pelos dois lados pela formula publicada
//   info = "unifokal-webhook/v1|" + kid + "|" + event_id
// com `kid` e `event_id` lidos do PROPRIO envelope. E isso que amarra o ciphertext ao par
// (chave, evento): um ciphertext levantado de uma entrega e colado noutro envelope nao abre.
// Depois de abrir, o SDK asserta `envelope.event_id === corpo.id`: divergencia e erro, nunca corpo
// entregue ao chamador.
//
// A chave privada e SUA e nunca sai da sua maquina: este modulo a recebe como KeyObject, PEM
// PKCS#8, DER PKCS#8 (48 bytes) ou os 32 bytes crus, e nao a grava em lugar nenhum.
import {
  createDecipheriv,
  createHmac,
  createPrivateKey,
  createPublicKey,
  diffieHellman,
  type KeyObject,
} from 'node:crypto';
import { WebhookDecryptionError, WebhookSignatureError } from './core/errors';
import type { WebhookEnvelope } from './core/types';
import { verifyWebhookSignature, SIGNATURE_HEADER, type VerifyOptions } from './webhooks';

/** Versao do envelope. Contrato publico: o campo `v` do corpo entregue. */
export const PAYLOAD_ENCRYPTION_VERSION = 'unifokal-encrypted@1';
/** Identificador da suite. Contrato publico: o campo `alg` do corpo entregue. */
export const PAYLOAD_ENCRYPTION_ALG = 'HPKE-X25519-HKDF-SHA256-AES256GCM';
/** Rotulo fixo da formula do `info`. Contrato publico. */
export const PAYLOAD_ENCRYPTION_INFO_LABEL = 'unifokal-webhook/v1';

/** O corpo entregue quando o endpoint tem a cifra ligada. */
export interface EncryptedWebhookEnvelope {
  readonly v: typeof PAYLOAD_ENCRYPTION_VERSION;
  readonly alg: typeof PAYLOAD_ENCRYPTION_ALG;
  /** Id da chave publica registrada (whk_...). Entra no `info`. */
  readonly kid: string;
  /** Id do evento. Entra no `info` e tem de bater com o `id` do corpo decifrado. */
  readonly event_id: string;
  /** base64 de enc(32 bytes) || ciphertext || tag(16 bytes). */
  readonly ciphertext: string;
}

/**
 * A sua chave privada X25519: KeyObject do node, PEM PKCS#8 (`-----BEGIN PRIVATE KEY-----`), ou os
 * bytes (32 crus, ou os 48 do DER PKCS#8). Como string sem cabecalho PEM, e base64 desses bytes.
 */
export type WebhookPrivateKey = KeyObject | string | Uint8Array;

// ── constantes do RFC 9180 ──────────────────────────────────────────────────────────────────────
const KEM_ID = 0x0020; // DHKEM(X25519, HKDF-SHA256)
const KDF_ID = 0x0001; // HKDF-SHA256
const AEAD_ID = 0x0002; // AES-256-GCM
const MODE_BASE = 0x00;
const NENC = 32;
const NTAG = 16;
const NK = 32;
const NN = 12;
const SPKI_X25519_PREFIX = Buffer.from('302a300506032b656e032100', 'hex');
const PKCS8_X25519_PREFIX = Buffer.from('302e020100300506032b656e04220420', 'hex');

function i2osp2(n: number): Buffer {
  const b = Buffer.alloc(2);
  b.writeUInt16BE(n);
  return b;
}

const KEM_SUITE_ID = Buffer.concat([Buffer.from('KEM'), i2osp2(KEM_ID)]);
const HPKE_SUITE_ID = Buffer.concat([Buffer.from('HPKE'), i2osp2(KEM_ID), i2osp2(KDF_ID), i2osp2(AEAD_ID)]);

function extract(salt: Buffer, ikm: Buffer): Buffer {
  return createHmac('sha256', salt).update(ikm).digest();
}

function expand(prk: Buffer, info: Buffer, length: number): Buffer {
  const blocks: Buffer[] = [];
  let t = Buffer.alloc(0);
  let total = 0;
  for (let i = 1; total < length; i += 1) {
    t = createHmac('sha256', prk).update(Buffer.concat([t, info, Buffer.from([i])])).digest();
    blocks.push(t);
    total += t.length;
  }
  return Buffer.concat(blocks).subarray(0, length);
}

function labeledExtract(suiteId: Buffer, salt: Buffer, label: string, ikm: Buffer): Buffer {
  return extract(salt, Buffer.concat([Buffer.from('HPKE-v1'), suiteId, Buffer.from(label), ikm]));
}

function labeledExpand(suiteId: Buffer, prk: Buffer, label: string, info: Buffer, length: number): Buffer {
  return expand(prk, Buffer.concat([i2osp2(length), Buffer.from('HPKE-v1'), suiteId, Buffer.from(label), info]), length);
}

/** A formula publicada do `info`, a mesma que o backend usa para selar. */
export function encryptionInfo(kid: string, eventId: string): Buffer {
  return Buffer.from(`${PAYLOAD_ENCRYPTION_INFO_LABEL}|${kid}|${eventId}`, 'utf8');
}

/** true se o corpo e o envelope cifrado da UNIFOKAL (nao verifica assinatura nem abre nada). */
export function isEncryptedWebhookBody(body: string | Uint8Array): boolean {
  const text = typeof body === 'string' ? body : Buffer.from(body).toString('utf8');
  if (!text.startsWith('{')) return false;
  try {
    const parsed = JSON.parse(text) as Partial<EncryptedWebhookEnvelope>;
    return parsed.v === PAYLOAD_ENCRYPTION_VERSION && typeof parsed.ciphertext === 'string';
  } catch {
    return false;
  }
}

/** Parseia e VALIDA a forma do envelope. Forma errada e erro, nunca um parcial. */
export function parseEncryptedEnvelope(body: string | Uint8Array): EncryptedWebhookEnvelope {
  const text = typeof body === 'string' ? body : Buffer.from(body).toString('utf8');
  let parsed: Partial<Record<keyof EncryptedWebhookEnvelope, unknown>>;
  try {
    parsed = JSON.parse(text) as Partial<Record<keyof EncryptedWebhookEnvelope, unknown>>;
  } catch {
    throw new WebhookDecryptionError('webhook body is not valid JSON, so it cannot be an encrypted envelope');
  }
  if (parsed === null || typeof parsed !== 'object' || parsed.v !== PAYLOAD_ENCRYPTION_VERSION) {
    throw new WebhookDecryptionError(
      `webhook body is not a ${PAYLOAD_ENCRYPTION_VERSION} envelope; for endpoints with encryption off use parseWebhookEvent`,
    );
  }
  if (parsed.alg !== PAYLOAD_ENCRYPTION_ALG) {
    throw new WebhookDecryptionError(`unsupported encryption suite in envelope: ${String(parsed.alg)}`);
  }
  if (typeof parsed.kid !== 'string' || parsed.kid === '' || typeof parsed.event_id !== 'string' || parsed.event_id === '') {
    throw new WebhookDecryptionError('encrypted envelope is missing kid or event_id');
  }
  if (typeof parsed.ciphertext !== 'string' || !/^[A-Za-z0-9+/]+={0,2}$/.test(parsed.ciphertext)) {
    throw new WebhookDecryptionError('encrypted envelope has a malformed ciphertext');
  }
  return {
    v: PAYLOAD_ENCRYPTION_VERSION,
    alg: PAYLOAD_ENCRYPTION_ALG,
    kid: parsed.kid,
    event_id: parsed.event_id,
    ciphertext: parsed.ciphertext,
  };
}

function privateKeyObject(key: WebhookPrivateKey): KeyObject {
  try {
    if (typeof key === 'object' && !(key instanceof Uint8Array)) return key;
    if (typeof key === 'string' && key.includes('-----BEGIN')) {
      return createPrivateKey({ key, format: 'pem' });
    }
    const bytes = typeof key === 'string' ? Buffer.from(key, 'base64') : Buffer.from(key);
    if (bytes.length === NENC) {
      return createPrivateKey({ key: Buffer.concat([PKCS8_X25519_PREFIX, bytes]), format: 'der', type: 'pkcs8' });
    }
    if (bytes.length === PKCS8_X25519_PREFIX.length + NENC) {
      return createPrivateKey({ key: bytes, format: 'der', type: 'pkcs8' });
    }
    throw new Error(`expected 32 raw bytes or a 48-byte PKCS#8 DER, got ${bytes.length} bytes`);
  } catch (err) {
    throw new WebhookDecryptionError(
      `private key is not a usable X25519 key (KeyObject, PKCS#8 PEM/DER or 32 raw bytes): ${err instanceof Error ? err.message : String(err)}`,
    );
  }
}

/** OpenBase do RFC 9180 (modo base, aad vazio) sobre `enc || ct || tag`. */
function openBase(privateKey: KeyObject, info: Buffer, blob: Buffer): Buffer {
  if (blob.length < NENC + NTAG) throw new WebhookDecryptionError('ciphertext is too short to be an HPKE message');
  const enc = blob.subarray(0, NENC);
  const tag = blob.subarray(blob.length - NTAG);
  const ct = blob.subarray(NENC, blob.length - NTAG);
  const publicKey = createPublicKey(privateKey);
  const pkRm = Buffer.from(publicKey.export({ type: 'spki', format: 'der' })).subarray(SPKI_X25519_PREFIX.length);
  const dh = Buffer.from(
    diffieHellman({
      privateKey,
      publicKey: createPublicKey({ key: Buffer.concat([SPKI_X25519_PREFIX, enc]), format: 'der', type: 'spki' }),
    }),
  );
  const kemContext = Buffer.concat([enc, pkRm]);
  const eaePrk = labeledExtract(KEM_SUITE_ID, Buffer.alloc(0), 'eae_prk', dh);
  const shared = labeledExpand(KEM_SUITE_ID, eaePrk, 'shared_secret', kemContext, 32);
  const pskIdHash = labeledExtract(HPKE_SUITE_ID, Buffer.alloc(0), 'psk_id_hash', Buffer.alloc(0));
  const infoHash = labeledExtract(HPKE_SUITE_ID, Buffer.alloc(0), 'info_hash', info);
  const context = Buffer.concat([Buffer.from([MODE_BASE]), pskIdHash, infoHash]);
  const secret = labeledExtract(HPKE_SUITE_ID, shared, 'secret', Buffer.alloc(0));
  const key = labeledExpand(HPKE_SUITE_ID, secret, 'key', context, NK);
  const nonce = labeledExpand(HPKE_SUITE_ID, secret, 'base_nonce', context, NN);
  const decipher = createDecipheriv('aes-256-gcm', key, nonce, { authTagLength: NTAG });
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(ct), decipher.final()]);
}

/**
 * Abre o envelope e devolve o corpo em CLARO (texto JSON), exatamente como o backend o montou.
 * Nao verifica a assinatura: use `parseEncryptedWebhookEvent`, que faz as duas coisas na ordem certa.
 * Qualquer falha (envelope malformado, chave errada, ciphertext adulterado, kid/event_id trocados)
 * e WebhookDecryptionError.
 */
export function decryptWebhookPayload(body: string | Uint8Array, privateKey: WebhookPrivateKey): string {
  const envelope = parseEncryptedEnvelope(body);
  const key = privateKeyObject(privateKey);
  const blob = Buffer.from(envelope.ciphertext, 'base64');
  try {
    return openBase(key, encryptionInfo(envelope.kid, envelope.event_id), blob).toString('utf8');
  } catch (err) {
    if (err instanceof WebhookDecryptionError) throw err;
    throw new WebhookDecryptionError(
      `webhook payload could not be decrypted (wrong private key for kid ${envelope.kid}, tampered ciphertext, or kid/event_id swapped)`,
    );
  }
}

/**
 * Verifica a assinatura sobre os bytes CRUS, abre o envelope com a sua chave privada, parseia o corpo
 * e asserta `envelope.event_id === corpo.id`. Assinatura invalida => WebhookSignatureError (nada e
 * decifrado); envelope, chave ou amarre errados => WebhookDecryptionError. NUNCA devolve um corpo que
 * nao passou pelas duas provas.
 */
export function parseEncryptedWebhookEvent(
  payload: string | Uint8Array,
  header: string,
  secret: string,
  privateKey: WebhookPrivateKey,
  opts: VerifyOptions = {},
): WebhookEnvelope {
  if (!verifyWebhookSignature(payload, header, secret, opts)) {
    throw new WebhookSignatureError(
      `webhook signature verification failed (header ${SIGNATURE_HEADER}); check the webhook signing secret, the clock window and that the RAW body bytes were passed through untouched`,
    );
  }
  const envelope = parseEncryptedEnvelope(payload);
  const clear = decryptWebhookPayload(payload, privateKey);
  let event: WebhookEnvelope;
  try {
    event = JSON.parse(clear) as WebhookEnvelope;
  } catch {
    throw new WebhookDecryptionError('decrypted webhook payload is not valid JSON');
  }
  if (event === null || typeof event !== 'object' || event.id !== envelope.event_id) {
    throw new WebhookDecryptionError(
      `decrypted payload id does not match the envelope event_id (${envelope.event_id}); the envelope was tampered with`,
    );
  }
  return event;
}
