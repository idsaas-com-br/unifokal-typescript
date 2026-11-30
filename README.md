# unifokal (SDK TypeScript)

SDK fino oficial da UNIFOKAL para Node.js (>= 20). Cobre a superficie da chave secreta (as rotas de `API_ROUTES`),
mais o verificador de assinatura de webhook. As chamadas de entrada:

| Chamada | Rota |
| --- | --- |
| `client.sessions.create(params, opts?)` | `POST /verification-sessions` |
| `client.links.create(params)` | `POST /verification-links` |
| `client.webhookEvents.list({ page?, limit? })` | `GET /webhook-events` |
| `client.webhookEvents.replay({ verification_ids })` | `POST /webhook-events/replay` |
| `client.capabilities.get()` | `GET /capabilities` (funciona sem chave) |
| `client.screening.check(params, { idempotencyKey? })` | `POST /screening-checks` |
| `client.pixDestinations.create({ destination, webhook_url })` | `POST /pix-destinations` |
| `client.pixDestinations.list(params?)` | `GET /pix-destinations` |
| `client.pixDestinations.get(id)` | `GET /pix-destinations/{id}` |
| `client.pixDestinations.listPayments(id, params?)` | `GET /pix-destinations/{id}/payments` |
| `client.pixDestinations.listEntries(id, params?)` | `GET /pix-destinations/{id}/entries` |

As demais rotas da chave secreta (analise de credito, score, assinatura, auditoria e as outras) estao em `API_ROUTES`, com metodo, caminho e regra de idempotencia de cada uma.

Nao existe rota da chave secreta de "listar flows" nem "GET da verificacao": o flow e criado no painel e
entra como `flow_id`; o RESULTADO da verificacao chega no SEU webhook (verifique com
`verifyWebhookSignature`/`parseWebhookEvent`). `webhookEvents.list`/`replay` cuidam das
entregas que falharam.

## Instalacao

```sh
npm install unifokal
```

Documentação da API: https://docs.unifokal.com

Cada versao sai de um workflow do GitHub Actions com publicacao confiavel (OIDC), sem token de
longa vida, e o npm anexa o atestado de proveniencia que liga o pacote ao commit e ao workflow de
origem. Para conferir no seu projeto: `npm audit signatures`.

## Quickstart

O bloco abaixo roda de verdade (o smoke e2e extrai e executa contra a API real):

```ts
import { Unifokal } from 'unifokal';

const client = new Unifokal({
  apiKey: process.env.UNIFOKAL_API_KEY,       // unifokal_live_... ou unifokal_test_... (tambem e o default do construtor)
  baseUrl: process.env.UNIFOKAL_BASE_URL,     // omita em producao (default api.unifokal.com/v1)
});

const session = await client.sessions.create({
  flow_id: process.env.UNIFOKAL_FLOW_ID as string,
  reference_id: 'pedido-42',                  // volta em claro: nunca coloque dado pessoal
});
console.log(session.id);                      // vs_... : monte o widget com ele
console.log(session.status);                  // requires_input

const events = await client.webhookEvents.list({ page: 1 });
console.log(events.totalItems);
```

Flow com Comprovante de Endereco (`address_ocr`): mande o CEP e a UF que voce ja tem em cadastro
e o `data` do check responde `address_match`. Flow sem o modulo recusa o bloco com 422
`expected_address_not_supported`.

```ts
await client.sessions.create({ flow_id: 'flow_...', reference_id: 'pedido-43', expected_address: { cep: '01310-930', uf: 'SP' } });
```

Origem da jornada (opcional): `origin_tag` e um rotulo seu para a campanha, o canal ou a tela de
onde a pessoa veio, de 1 a 64 caracteres entre letras, digitos, ponto, sublinhado, dois-pontos e
hifen. Volta exato no 201 e no `data.origin_tag` do webhook, e a sessao renovada pelo widget herda o
valor. Nunca coloque dado pessoal aqui.

```ts
await client.sessions.create({ flow_id: 'flow_...', reference_id: 'pedido-44', origin_tag: 'google-ads:black-friday' });
```

## Webhook: o resultado chega no seu servidor

Verifique o corpo CRU, byte a byte, como recebido. NUNCA faca `JSON.parse` e re-serialize
antes de verificar (`express.json()` sozinho destroi os bytes; use `express.raw`):

```ts
import express from 'express';
import { parseWebhookEvent, SIGNATURE_HEADER, WebhookSignatureError } from 'unifokal';

const app = express();
app.post('/idsaas/webhook', express.raw({ type: 'application/json' }), (req, res) => {
  try {
    const event = parseWebhookEvent(req.body, req.header(SIGNATURE_HEADER) ?? '', process.env.WHSEC as string);
    // deduplique pelo event.id; ignore campo/valor que nao conhecer (adicao compativel)
    console.log(event.event, event.data.verification_id, event.data.status);
    res.sendStatus(200);
  } catch (err) {
    if (err instanceof WebhookSignatureError) return res.sendStatus(400);
    throw err;
  }
});
```

No endpoint do flow que tem o modulo `pld_monitor` chega tambem o aviso `pld.alert.created`:
o monitoramento de PLD/FT selecionou uma operacao ou situacao. A carga e minima e SIGILOSA
(Lei 9.613/1998, art. 11, II): nao de ciencia ao titular, e o caso completo fica no painel.

```ts
import { isPldAlertEvent, parseWebhookEvent, type AnyWebhookEnvelope } from 'unifokal';

const event = parseWebhookEvent<AnyWebhookEnvelope>(req.body, req.header(SIGNATURE_HEADER) ?? '', process.env.WHSEC as string);
if (isPldAlertEvent(event)) {
  // abra o caso no seu sistema de conformidade: event.data.reference_id, severity, deadlines
} else {
  // resultado de verificacao, como acima
}
```

No alerta de monitoramento (`session_monitor` ou `transaction_monitor`) entregue sem cobranca, o `data`
traz `billing.waived` com o porque: `rule_anomaly` (a regra disparou muito acima da base da propria conta
no dia; o alerta sai entregue e sem cobranca, e as outras regras seguem cobradas), `no_credit` (alerta de
severidade alta do transacional sem saldo) ou `above_volume` (so em alerta antigo: nao ha mais teto diario
de alertas por conta). Alerta cobrado normalmente nao traz o bloco.

```ts
if (event.data.billing?.waived) {
  // entregue sem cobranca: 'rule_anomaly' | 'no_credit' | 'above_volume'
}
```

Detalhes do esquema (iguais ao backend, provados por fixtures geradas do assinador real):

- Header `X-IDSAAS-Signature: t=<ts>,v1=<hex>[,v1=<hex>]`, HMAC-SHA256 de `"<ts>.<corpo>"`.
- Rotacao de segredo emite VARIOS `v1` no mesmo header; o SDK itera todos.
- Janela de relogio: 300s (`DEFAULT_TOLERANCE_SEC`); `toleranceSec: null` desliga.
- Comparacao em tempo constante (`crypto.timingSafeEqual`), assinatura a assinatura.

## Base de clientes: responder a consulta da UNIFOKAL

Com o modulo `client_source` no flow, a UNIFOKAL chama o endereco que voce cadastrou no painel
(Base de clientes) depois da prova de identidade. O pedido vem assinado com o segredo `unifokal_src_`
(nunca o segredo de assinatura do webhook) no cabecalho `X-IDSAAS-Source-Signature`. Confira o corpo CRU e responda
com exatamente `known` e `risk_hint`:

```ts
import express from 'express';
import { parseClientSourceRequest, CLIENT_SOURCE_SIGNATURE_HEADER } from 'unifokal';

app.post('/unifokal/consulta', express.raw({ type: 'application/json' }), (req, res) => {
  let ask;
  try {
    ask = parseClientSourceRequest(req.body, req.header(CLIENT_SOURCE_SIGNATURE_HEADER) ?? '', process.env.SRCSEC as string);
  } catch {
    return res.sendStatus(400);
  }
  const known = minhaBase.has(ask.reference_id); // true, false ou null
  res.json({ known, risk_hint: 'none' }); // 'review' pede revisao humana
});
```

## Carga cifrada: quando o endpoint tem a cifra ligada

Com a cifra da carga LIGADA no endpoint (painel, aba Webhooks, chave publica X25519 que voce
registra), o corpo entregue e o envelope `unifokal-encrypted@1` e so a SUA chave privada abre.
A assinatura continua cobrindo os bytes recebidos (o envelope), e o SDK faz as duas coisas na
ordem certa: verifica primeiro, decifra depois, e recusa o corpo se o `event_id` do envelope
nao bater com o `id` decifrado.

```ts
import { parseEncryptedWebhookEvent, SIGNATURE_HEADER, WebhookDecryptionError, WebhookSignatureError } from 'unifokal';

app.post('/idsaas/webhook', express.raw({ type: 'application/json' }), (req, res) => {
  try {
    // WEBHOOK_PRIVATE_KEY: PEM PKCS#8 da SUA chave X25519 (ou os 32 bytes crus em base64)
    const event = parseEncryptedWebhookEvent(req.body, req.header(SIGNATURE_HEADER) ?? '', process.env.WHSEC as string, process.env.WEBHOOK_PRIVATE_KEY as string);
    res.sendStatus(200);
  } catch (err) {
    if (err instanceof WebhookSignatureError || err instanceof WebhookDecryptionError) return res.sendStatus(400);
    throw err;
  }
});
```

Gere o par com `openssl genpkey -algorithm X25519 -out webhook.key` e registre a metade PUBLICA
(`openssl pkey -in webhook.key -pubout -outform DER | base64 -w0`). Guarde a chave privada
aposentada enquanto houver retentativa em curso ou entrega antiga que voce queira reenviar pelo
painel: o retry reenvia os mesmos bytes, cifrados para a chave da epoca. Zero dependencia nova:
tudo em `node:crypto`. O vetor de teste foi gerado por implementacao
INDEPENDENTE (PyCA) e e o oraculo dos testes.

## Custodia da autorizacao de consulta: conferir a prova sem rede

A prova exportada no painel (`unifokal/custody-authorization@2`) confere OFFLINE, contra a lista
PINADA de chaves (`CUSTODY_PUBLIC_KEYS`), nunca contra a chave que viaja no arquivo. O pacote nao
leva o CPF nem o sal do compromisso: para conferir o titular, passe o CPF e o `subject.salt` da
ABERTURA DO TITULAR, que o painel entrega a quem informa o CPF.

```ts
import { verifyConsultationAuthorizationProof } from 'unifokal';

const r = verifyConsultationAuthorizationProof(pacote, { cpf: '529.982.247-25', subjectSalt: abertura.subject.salt });
if (!r.valid) console.error(r.errors); // codigos estaveis: event_2_signature_invalid, state_head_mismatch...
// r.subject_matches, r.retained_until, r.last_consulted_on, r.revoked
```

Confere: assinatura Ed25519 de cada evento por chave pinada do mesmo ambiente e ja em vigor, hash e
encadeamento, sequencia, registro primeiro, depois da revogacao so consulta com data ate o dia dela,
estado apontando para a cabeca sem prometer guarda menor, e o titular contra o compromisso ASSINADO
no registro. O evento gravado antes de 2026-10-18 segue no tipo de antes (`@1`) e confere ao lado dos `@2` da mesma cadeia. O mesmo conjunto de vetores de teste prova que o SDK Python e a
referencia do servidor dizem a mesma coisa.

## Aprovacao por passkey: conferir a evidencia sem rede

O modulo `passkey` entrega no webhook, em `check_details[].data.evidence`, a evidencia
`unifokal/passkey-assertion@1`. Ela confere OFFLINE, so com `node:crypto`:

```ts
import { verifyPasskeyEvidence } from 'unifokal';

const r = verifyPasskeyEvidence(evidencia, {
  // origem e RP ID da pagina hospedada da passkey (aqui, os do stack local)
  expectedOrigin: 'http://localhost:3200',
  expectedRpId: 'localhost',
});
if (!r.valid) console.error(r.reason); // act_digest_mismatch, challenge_mismatch, signature_invalid...
// r.passkey_id, r.act, r.act_digest, r.backup_eligible, r.backup_state, r.sign_count
```

Confere, nesta ordem: o formato; a recusa de evidencia de sandbox (`simulated: true`, aceita so com
`allowSimulated: true`); o digest do ato recalculado pela serializacao `act-v1`; o desafio
(SHA-256 de `unifokal/passkey-act/v1`, do nonce e do digest) dentro do `clientDataJSON`, com tipo
`webauthn.get`, a origem e sem `crossOrigin`; o hash do RP ID e os bits de presenca (UP) e de
verificacao do usuario (UV) no `authenticatorData`; e a assinatura da chave publica (ES256, EdDSA ou
RS256). O primeiro passo que falha vira o `reason`.

O que a evidencia prova: a credencial vinculada aquela conta assinou um desafio derivado do ato exibido
na pagina hospedada da UNIFOKAL, com verificacao do usuario no autenticador. O que ela nao prova: que
foi aquela pessoa (passkey sincronizada pode ser usada por quem tem acesso a conta de sincronizacao;
para chave presa a um aparelho, use a opcao "So credencial de um aparelho" do flow). O vetor real e a
tabela de casos de teste provam que este SDK e o Python dizem a mesma coisa.

## Atestado de pessoa verificada: conferir sem rede

Quando o flow tem o modulo `human_attestation` e a verificacao sai aprovada AUTOMATICAMENTE, em producao, o
webhook traz `data.attestation` com `format: "dc+sd-jwt"` e o token em `sd_jwt`: um SD-JWT VC (RFC 9901)
assinado em ES256 pela UNIFOKAL (`iss` `https://unifokal.com`, `vct`
`https://unifokal.com/vct/verified-person/v1`). As claims divulgaveis sao `sub` (um identificador por
par), `liveness`, `unique_in_service` e `legal_age`. Quem recebe o atestado confere OFFLINE, so com
`node:crypto`, contra a lista PINADA `ATTESTATION_PUBLIC_KEYS` (a ancora de confianca; a chave nunca vem
do token):

```ts
import { verifyHumanAttestation, presentHumanAttestation } from 'unifokal';

const r = verifyHumanAttestation(evento.data.attestation.sd_jwt);
if (!r.ok) console.error(r.reason); // kid_not_production, signature_invalid, expired, disclosure_invalid...
else console.log(r.attestation.disclosed, r.attestation.claims.liveness);

// Apresentacao seletiva: repassar a outro servico so parte das claims (o token segue sem KB-JWT).
const soMaioridade = presentHumanAttestation(evento.data.attestation.sd_jwt, ['legal_age']);
```

Confere, nesta ordem (o primeiro passo que falha vira o `reason`): a forma e a ausencia de KB-JWT; o
cabecalho (`alg` ES256, `typ` `dc+sd-jwt`, `kid` de producao `prd-`); a chave pinada e a assinatura; `iss`,
`vct`, `_sd_alg` e o corpo fechado com quatro digests; a vigencia da chave (`not_before`); a validade (no
maximo 24 horas entre `iat` e `exp`, `validity_too_long` acima disso, com 5 minutos de folga no `iat`); e
cada divulgacao contra o `_sd` (RFC 9901, secao 7.1). Cada atestado vale ate 24 horas: um novo sai pelo
replay do webhook ou pelo painel por ate 180 dias desde a verificacao (`reissue_until`). A lista pinada de
hoje e vazia: ate a chave de producao entrar, o atestado de producao defere sem cobrar
(`attestation_signer_not_configured`), e a rotacao anunciada chega pela opcao `pinned`.

Chave que nao e de producao e recusada por padrao (`kid_not_production`). Para teste local, confie nela
EXPLICITAMENTE: `verifyHumanAttestation(sdJwt, { trustedTestKeys: [{ key_id, public_key, not_before }] })`.
O sandbox nao emite atestado, entao nao ha chave de sandbox para pinar.

O que o atestado promete e o que nao promete: a UNIFOKAL, como emissora, consegue ligar um atestado a
verificacao que o originou (RFC 9901, secao 10.1). Dois servicos que recebem atestados nao conseguem
ligar as contas entre si PELO atestado: o `sub` e diferente por par, os sais sao novos a cada emissao e o
`_sd` tem sempre quatro digests. Os vetores oficiais da RFC 9901 e
os vetores proprios (gerados pela referencia do servidor)
provam que este SDK, o Python e o servidor dizem a mesma coisa.

Harness de mutacao do verificador: `npm run mutation:attestation`. Ele aplica ao fonte cada operador
(tirar a checagem de `iss`, aceitar outro `alg`, ignorar o `typ`, aceitar `kid` que nao e `prd-`, pular a
assinatura, inverter a comparacao do `exp`, aceitar divulgacao que nenhum digest referencia) e exige que
pelo menos um vetor reprove cada mutante; sai com erro se algum sobreviver.

## Retry e idempotencia (regra fixada pelo contrato)

- `GET`: re-tenta erro de rede, 429 e 5xx.
- `sessions.create`: a chave de idempotencia e o `reference_id` do corpo, que e obrigatorio (com o
  bloco `act`, e o `act.external_id`); nao ha chave a passar. Repetir a chamada com a mesma chave
  devolve a MESMA sessao enquanto ela viver, com `Idempotent-Replay: true`. Por isso o SDK re-tenta
  erro de rede, 429 e 502/503/504.
- `links.create` e `replay` nao tem `Idempotency-Key` no contrato: re-tentam SO 429 (rejeitado
  antes do efeito) e NUNCA apos erro de rede pos-envio.
- `Retry-After` respeitado com jitter: a espera e o valor mais ate 20% dele, sorteado, nunca menos
  que o valor e nunca mais que 30s. Assim N clientes que receberam o mesmo `Retry-After` voltam
  espalhados, e nao no mesmo segundo. Sem `Retry-After`, backoff exponencial com jitter.
- `Retry-After` acima de 30s NAO e repetido: o `RateLimitedError` volta na hora com
  `retryAfterSec`, e quem decide esperar e voce.
- 429 de TETO nunca e repetido, porque o teto so volta no prazo dele: `attempt_limit_reached` (por
  referencia). O 429 de vazao comum (`rate_limited`) segue repetindo. Desde a 0.5.0 nao existe
  orcamento diario nem teto diario de volume por conta: o limite da conta e o saldo (402 `insufficient_credit` na criacao de sessao, `insufficient_balance` no login
  dos seus usuarios).
- `esignature.verify` nao muda nada: re-tenta erro de rede e 502/503/504, e o 503 nomeado
  `esignature_verification_unavailable` respeita o `Retry-After`. `esignature.createDocument` e
  `esignature.cancelRequest` re-tentam SO 429.
- 409 e 422 nunca re-tentam. `maxRetries` default 2.

## Chave vazada: a chave se revoga

Encontrou uma chave em publico e nao tem o painel? A propria chave se revoga, na hora e para sempre, e os owners e
admins da conta recebem um e-mail. Chave desconhecida ou ja revogada recebe a mesma resposta.

```ts
const client = new Unifokal({ apiKey: process.env.LEAKED_KEY });
await client.apiKeys.revokeSelf({ confirm: 'revoke_this_key' }); // { revoked: true }
```

## Erros

`UnifokalApiError` (subclasse escolhida pelo status: `ValidationError` 400,
`AuthenticationError` 401, `InsufficientCreditError` 402, `PermissionError` 403,
`NotFoundError` 404, `ConflictError` 409, `UnprocessableError` 422, `RateLimitedError` 429 com
`retryAfterSec`, `ServiceUnavailableError` 503 com `retryAfterSec`), `UnifokalConnectionError`
(rede/timeout) e `WebhookSignatureError`. Fora da API: `EsignatureUploadError` (o armazenamento
recusou o upload do PDF), `SignedDocumentDownloadError` (recusou o download do PDF assinado) e `SignedDocumentIntegrityError` (o PDF baixado nao tem o
SHA-256 anunciado).
Ramifique SEMPRE por `err.code` (estavel, todos os codigos de `API_ERROR_CODES` tipados em `ApiErrorCode`); a `message` e
texto livre. Codigo novo do servidor chega como string sem quebrar o cliente.

## Veja tambem

- Colecao importavel da API, no formato Postman Collection v2.1 (o Postman, o Insomnia e o Bruno
  importam), gerada da especificacao a cada publicacao. Ela nao carrega chave: a chave secreta entra pela
  variavel `UNIFOKAL_SECRET_KEY` do ambiente do seu cliente HTTP, nunca no arquivo.
  https://unifokal.com/docs/unifokal.postman_collection.json
- Pacotes de contexto para assistente de IA: um arquivo Markdown por familia de produto, com o
  contrato, os exemplos e os webhooks daquele produto, e o tamanho de cada um medido.
  https://docs.unifokal.com/pacotes-para-ia


## Login dos seus usuarios: token de acesso, PKCE, renovacao e M2M (0.4.0)

| Chamada | O que faz |
| --- | --- |
| `pkce.create()` | Verificador de 32 bytes do CSPRNG e desafio S256 (RFC 7636). Mande `codeChallenge` no bloco `auth` da sessao e guarde `codeVerifier` |
| `client.auth.exchangeCode({ code, codeVerifier })` | Troca o codigo do widget. Uso unico, nunca repetido pelo SDK |
| `client.auth.refresh(refreshToken)` | Renova. Prazo total de 4 s e UMA repeticao so em erro de rede ou 5xx (o servidor devolve o mesmo token por 5 s); nunca repete 4xx |
| `client.auth.revoke({ token })` / `({ sessionId })` | Revoga a sessao (RFC 7009) |
| `client.auth.verifyAccessToken(token, { issuer, audience })` | Confere o token de acesso no SEU servidor, sem chamar a API |
| `client.m2m.getToken({ clientId, clientSecret, audience?, scope? })` | Token do cliente M2M, guardado ate 60 s antes de vencer; chamadas simultaneas dividem uma emissao |
| `client.auth.users.*`, `client.fga.*` | Gestao de usuarios e autorizacao fina |

```ts
import { Unifokal, AccessTokenVerificationError } from 'unifokal';

const client = new Unifokal();
try {
  const { claims } = await client.auth.verifyAccessToken(token, {
    issuer: 'https://api.unifokal.com/v1/auth/t/<org_public_id>/production',
    audience: 'https://api.suaempresa.com',
  });
  console.log(claims.sub);
} catch (err) {
  if (err instanceof AccessTokenVerificationError) console.log(err.reason); // alg, typ, iss, aud, exp, kid, signature...
}
```

O verificador aceita so RS256 com `typ` `at+jwt` (RFC 9068; RFC 8725 3.1 e 3.11): `none`, HS256 com a chave publica e
qualquer outro algoritmo sao recusados antes de buscar chave. `iss` e comparado exato, `aud` contra a sua lista, `exp`
com folga de 60 s. A chave vem SO do JWKS do emissor que voce configurou (`{issuer}/.well-known/jwks.json`, nunca de URL
do token), com cache de 600 s; um `kid` desconhecido busca o JWKS de novo no maximo uma vez por minuto. O JWKS e buscado
sem a chave secreta.

## Contas de destino e extrato do pagamento por biometria (0.6.0)

A conta que recebe o Pix entra na lista da sua organizacao pela API: por `pixDestinations.create` (sem criar pagamento,
para quem usa so a sessao e o widget) ou pelo `destination` de `pixPayments.create`. O extrato de cada conta sai pelas
quatro leituras, com a mesma chave secreta do ambiente (uma chave faz tudo, sem chave por operacao).

| Chamada | O que faz |
| --- | --- |
| `client.pixDestinations.create({ destination, webhook_url })` | Cadastra a conta. A mesma conta ativa devolve ela mesma (200), entao repetir e seguro. O `webhook_secret` so vem no 201 que criou o endereco |
| `client.pixDestinations.list({ status?, limit?, cursor? })` | As contas, da mais nova para a mais antiga |
| `client.pixDestinations.get(id)` | A conta com o `summary`: recebidos, devolvidos, total corrido (`net_cents`, nao e o saldo do banco) e pagamentos abertos |
| `client.pixDestinations.listPayments(id, { status?, created_from?, created_to?, limit?, cursor? })` | Os pagamentos da conta, no objeto `pix_payment` com `payer_url` null |
| `client.pixDestinations.listEntries(id, { type?, created_from?, created_to?, limit?, cursor? })` | Os lancamentos (`credit` e `refund`), pela `sequence` decrescente, com o total corrido |
| `iterate`, `iteratePayments`, `iterateEntries` | As mesmas leituras, pagina a pagina, num `for await` (100 por pagina sem `limit`) |

Conta de outra organizacao ou do outro ambiente e 404 `pix_destination_not_found`. Em producao, a conta nova de
outro titular recebe 24 h depois do cadastro; se a organizacao aceita so contas da lista, ela nasce com
`release_required` true e `available_from` null, e so recebe depois que um administrador libera no painel. No sandbox
toda conta valida recebe na hora e `release_required` e sempre false.

`paid_at` e o `settled_at` de um `credit` dizem quando a instituicao iniciadora registrou a tentativa concluida (pode ser
alguns minutos depois do Pix); o `settled_at` de um `refund` diz quando ela registrou a devolucao. Para conciliar com o extrato do banco, use o `end_to_end_id`.

```ts
import { Unifokal, isPixDestinationEvent, parseWebhookEvent, type AnyWebhookEnvelope } from 'unifokal';

const statement = new Unifokal({ apiKey: process.env.UNIFOKAL_STATEMENT_KEY });
for await (const entry of statement.pixDestinations.iterateEntries('pxr_01J...', { created_from: '2026-11-01' })) {
  console.log(entry.sequence, entry.type, entry.amount_cents, entry.running_total_cents, entry.end_to_end_id);
}

// No endpoint da webhook_url do cadastro: pix_destination.available (a conta passou a receber) e .revoked.
const event = parseWebhookEvent<AnyWebhookEnvelope>(rawBody, signatureHeader, webhookSecret);
if (isPixDestinationEvent(event)) console.log(event.event, event.data.id, event.data.in_review);
```

## Assinatura qualificada ICP-Brasil (0.7.0)

No flow com `esignature_level` `qualified` ou `qualified_or_advanced`, o titular assina o SEU PDF com o certificado
ICP-Brasil dele (e-CPF, ou e-CNPJ de assinatura com o CPF do responsavel) depois da verificacao aprovada. O PDF sai
assinado em PAdES, conferivel no validador do ITI. O titular assina na pagina do prestador de assinatura contratado
pela UNIFOKAL, e a UNIFOKAL confere o PDF devolvido (cadeia ICP-Brasil, o original intacto e o vinculo do certificado
com a verificacao) antes de entregar. Nesse nivel o PDF passa pela UNIFOKAL, porque a assinatura e gravada dentro dele.

| Chamada | O que faz |
| --- | --- |
| `client.esignature.createDocument()` | O id (`esd_`) e a politica de upload do PDF (ate `upload.max_bytes`, so PDF) |
| `client.esignature.uploadDocument(document, pdf)` | Sobe o PDF e devolve `{document_id, document_sha256}` para o bloco `esignature` da sessao |
| `client.esignature.getRequest(id)` | O estado do pedido (`esq_`), o motivo fechado e, assinado, os hashes e o vinculo do certificado |
| `client.esignature.getSignedDocument(id)` | O endereco temporario do PDF assinado, novo a cada chamada (nao guarde) |
| `client.esignature.downloadSignedDocument(id)` | Baixa o PDF assinado e confere os bytes contra o SHA-256 anunciado |
| `client.esignature.cancelRequest(id)` | Cancela em `created` ou `awaiting_signer`; nada e cobrado |
| `client.esignature.verify({ esignature_request_id } \| { document_id })` | Confere as assinaturas ICP-Brasil do PDF e diz se ele tem scripts (`scripts_present`) |

A chave secreta do ambiente faz todas estas chamadas, a mesma da sessao e do link. Na sessao e no link, o
`document_id` e obrigatorio no nivel qualificado (422 `esignature_document_upload_required`) e recusado no avancado
(422 `esignature_document_upload_not_supported`); documento de outra organizacao ou ambiente e 422
`esignature_document_not_found`, e o mesmo documento com outro hash e 422 `esignature_document_hash_conflict`.

Recusa do armazenamento no upload e `EsignatureUploadError`; no download do PDF assinado e `SignedDocumentDownloadError`,
com `code` (`storage_<Codigo>` ou `http_<status>`) e `status`: `storage_AccessDenied` e o endereco temporario que venceu
entre a leitura e o download (chame `downloadSignedDocument` de novo, que pede um endereco novo), e `storage_NoSuchKey` e o PDF
que ja saiu do armazenamento pela retencao. Bytes com outro SHA-256 sao `SignedDocumentIntegrityError`, e a rede que nao
responde depois das repeticoes e `UnifokalConnectionError`. A conferencia (`verify`) espera ate 60 s, acima do prazo padrao, porque
o servidor tem ate 35 s para ela.

O desfecho chega no webhook do flow por quatro eventos, separados com `isEsignatureQualifiedEvent`:
`esignature.qualified_signed`, `.qualified_failed`, `.qualified_expired` e `.qualified_skipped` (este so no nivel
`qualified_or_advanced`, quando o titular declara que nao tem certificado: a assinatura avancada vale e nada e cobrado).
O corpo NUNCA traz endereco: o PDF sai so pela leitura com a chave. O check `esignature_qualified` do
`verification.completed` traz o pedido na hora da decisao (`{id, status}`), tipado em `EsignatureQualifiedCheckData`.

```ts
import { readFile, writeFile } from 'node:fs/promises';
import { Unifokal, isEsignatureQualifiedEvent, parseWebhookEvent, type AnyWebhookEnvelope } from 'unifokal';

const unifokal = new Unifokal({ apiKey: process.env.UNIFOKAL_ESIGNATURE_KEY });
const document = await unifokal.esignature.createDocument();
const esignature = await unifokal.esignature.uploadDocument(document, await readFile('contrato.pdf'));
const session = await unifokal.sessions.create({ flow_id: 'flow_...', reference_id: 'pedido-123', esignature });

// No endpoint do webhook do flow:
const event = parseWebhookEvent<AnyWebhookEnvelope>(rawBody, signatureHeader, webhookSecret);
if (isEsignatureQualifiedEvent(event) && event.event === 'esignature.qualified_signed') {
  const { pdf } = await unifokal.esignature.downloadSignedDocument(event.data.esignature_qualified.id);
  await writeFile('contrato-assinado.pdf', pdf);
}
```

