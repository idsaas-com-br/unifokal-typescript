// Tipos PUBLICOS do SDK: subset A MAO do openapi.json da API (os 21 schemas da
// superficie da chave secreta). Nada aqui e gerado: a fidelidade e presa por DOIS gates encadeados,
// openapi.json <=> (tests/contract.gate.test.ts) <=> SHAPES (core/contract.ts) <=> (tsc) <=> estas
// interfaces. Campo novo na API muda o openapi.json e deixa o gate vermelho; campo
// inventado aqui idem.
//
// Forward-compat declarada no golden vira regra de tipo: `modules` e `checks` sao abertos
// (valor novo surge sem subir a versao) e `event`/`status` de webhook aceitam string
// desconhecida via `| (string & {})` (o autocomplete mantem os conhecidos; codigo novo do
// servidor NUNCA vira crash no cliente).

// ── Ids (prefixo + ULID) ─────────────────────────────────────────────────────
/** Id da sessao de verificacao (vs_ + ULID). Unico valor que vai ao browser. */
export type VerificationSessionId = string;
/** Id de flow (flow_ + ULID). Criado no painel, nunca pela API da chave secreta. */
export type FlowId = string;
/** Id da verificacao (ver_ + ULID), o identificador que o webhook carrega. */
export type VerificationId = string;
/** Id do LOTE de ingestao (ing_ + ULID). NAO e credencial. */
export type IngestBatchId = string;
/** Id do link hospedado (vl_ + ULID). O segredo e o token vlt_, nao este id. */
export type VerificationLinkId = string;

// ── Enums fechados do golden ─────────────────────────────────────────────────
export type Environment = 'sandbox' | 'production';
export type SessionStatus = 'requires_input' | 'processing' | 'completed' | 'expired';
export type VerificationLinkStatus = 'pending' | 'opened' | 'consumed' | 'expired' | 'revoked';
export type LinkCreatedVia = 'api' | 'dashboard';
export type UndeliveredEventType =
  | 'completed'
  | 'blocked'
  | 'failed'
  | 'pending'
  | 'monitoring'
  | 'test'
  | 'pix_device_revoked'
  | 'subject_erased'
  // PLD/FT: o aviso `pld.alert.created` que nao chegou ao seu servidor (a chave e o `resource_id`).
  | 'pld_alert_created'
  | 'passkey_bound'
  | 'passkey_revoked'
  | 'act_rejected'
  // O aviso por etapa de que o link hospedado foi aberto (resgatado) pela pessoa.
  | 'verification_link_claimed'
  // Autenticacao do usuario final: os fatos de um usuario da sua autenticacao.
  | 'user_created'
  | 'user_updated'
  | 'user_deleted'
  | 'user_locked'
  | 'user_unlocked'
  | 'user_face_reenroll_authorized'
  | 'user_face_reenrolled'
  | 'auth_suspicious_sign_in'
  | 'auth_refresh_reuse_detected'
  | 'auth_compromised_password'
  // O pagamento por biometria (a chave e o `resource_id` <pxp_id>:<evento>).
  | 'pix_payment_succeeded'
  | 'pix_payment_failed'
  | 'pix_payment_expired'
  | 'pix_payment_refunded'
  // As contas de destino do pagamento por biometria (a chave e o `resource_id` <pxr_id>:<evento>).
  | 'pix_destination_available'
  | 'pix_destination_revoked'
  // A assinatura qualificada ICP-Brasil (a chave e o `resource_id` <esq_id>:<evento>).
  | 'esignature_qualified_signed'
  | 'esignature_qualified_failed'
  | 'esignature_qualified_expired'
  // A titularidade de conta por Pix de um centavo (a chave e o `resource_id` <pxo_id>:<evento>, com :<tentativa> no expired).
  | 'pix_ownership_matched'
  | 'pix_ownership_mismatched'
  | 'pix_ownership_expired'
  | 'pix_ownership_unresolved'
  | 'pix_ownership_refunded'
  | 'pix_ownership_review_required'
  // A validacao de conta de destino (a chave e o `resource_id` <bac_id>:<evento>).
  | 'bank_account_check_valid'
  | 'bank_account_check_invalid'
  | 'bank_account_check_inconclusive'
  // O fechamento de um caso de fraude (a chave e o `resource_id` <fcs_id>:fraud_case_closed:<sequencia>).
  | 'fraud_case_closed'
  // O estado da comunicacao ao Coaf transmitida pela UNIFOKAL (a chave e o `resource_id` <pldf_id>:r<rodada>:<estado>).
  | 'pld_filing_updated'
  // O bloqueio de um IP na sua organizacao por abuso repetido no seu flow, e a liberacao dele (a chave e o
  // `resource_id` <ipb_id>:<evento>; `network.ip_blocked` e `network.ip_unblocked`).
  | 'ip_blocked'
  | 'ip_unblocked'
  // O aviso do monitoramento continuo de credito (`verification.credit_monitoring`).
  | 'credit_monitoring'
  // A redecisao da politica de carteira mudou (`verification.credit_portfolio`).
  | 'credit_portfolio'
  // Os fatos do motor de credito fora da verificacao (a chave e o `resource_id`, o id do evento): o caso da mesa, a
  // revisao do titular, a politica do flow e o aviso por regra (`credit_desk_case.opened`, ...).
  | 'credit_desk_case_opened'
  | 'credit_desk_case_assigned'
  | 'credit_desk_case_claimed'
  | 'credit_desk_case_decided'
  | 'credit_desk_case_expired'
  | 'credit_desk_case_sla_breached'
  | 'credit_review_requested'
  | 'credit_review_resolved'
  | 'credit_policy_activated'
  | 'credit_policy_rolled_back'
  | 'credit_policy_experiment_started'
  | 'credit_policy_experiment_paused'
  | 'credit_policy_experiment_ended'
  | 'credit_desk_case_released'
  | 'credit_policy_experiment_resumed'
  | 'credit_notification_triggered'
  // os fatos de uma conexao de Open Finance.
  | 'open_finance_completed'
  | 'open_finance_failed'
  | 'open_finance_declined'
  | 'open_finance_revoked';
export type CapabilityModuleStatus = 'available' | 'coming_soon';
export type CapabilityDecision = 'decisive' | 'informational';
export type CapabilitiesPricing = 'list' | 'contract';
export type RiskLevel = 'low' | 'medium' | 'high';
export type Recommendation = 'approve' | 'review' | 'decline';

// ── Enums ABERTOS (o contrato promete "ignore o que nao conhecer") ───────────
// 'consent_declined' (Credencia Serpro/SENATRAN 9383/2026): recusa de consentimento na tela de
// introducao do widget. NUNCA reprovacao/fraude, desfecho NEUTRO e TERMINAL, billable=false.
export type KnownVerificationStatus =
  | 'pending'
  | 'approved'
  | 'denied'
  | 'blocked'
  | 'failed'
  | 'review'
  | 'consent_declined';
export type VerificationStatus = KnownVerificationStatus | (string & {});
export type KnownWebhookEventType =
  | 'verification.completed'
  | 'verification.blocked'
  | 'verification.failed'
  | 'verification.pending'
  | 'verification.monitoring'
  | 'verification.test'
  | 'verification.pix_device_revoked'
  | 'verification.subject_erased'
  | 'passkey.bound'
  | 'passkey.revoked'
  | 'act.rejected'
  // O link hospedado foi aberto (resgatado) pela pessoa. O nome publico e este, com o prefixo.
  | 'verification.verification_link_claimed'
  // O monitoramento continuo de credito viu uma mudanca no titular (o `data` e a verificacao filha do ciclo).
  | 'verification.credit_monitoring'
  // A politica de carteira redecidiu o titular com outra decisao (o `data` e a verificacao filha do ciclo).
  | 'verification.credit_portfolio';
export type WebhookEventType = KnownWebhookEventType | (string & {});

// ── Envelope de erro ─────────────────────────────────────────────────────────
/** Todo erro da API tem exatamente esta forma. `error` e codigo estavel; `message` nao e contrato. */
export interface ErrorEnvelope {
  error: string;
  message: string;
}

// ── Requests ─────────────────────────────────────────────────────────────────
export interface MonitoringOption {
  enabled: boolean;
}

export interface SessionPolicyOverride {
  allow_pep?: boolean;
  allow_betting_ban?: boolean;
  /** 1..10; so APERTA o teto do flow. */
  ubo_max_paid_nodes?: number;
}

export interface TransactionDevice {
  ip?: string;
  fingerprint?: string;
}

/**
 * Instrumento de pagamento do titular como CHAVE OPACA: o token que o seu PSP ja devolve, ou um HMAC
 * seu. Nunca envie o numero do cartao: valor com forma de numero de cartao, CPF, CNPJ, e-mail,
 * telefone ou chave Pix e recusado com 422 `pii_shaped_value`, sem eco. Nao existe campo de codigo de
 * seguranca.
 */
export interface TransactionInstrument {
  kind: 'card' | 'account' | 'wallet' | 'pix_key';
  ref: string;
}

/** Finalidade do Pix no evento de transacao. */
export type PixPurpose = 'standard' | 'withdrawal' | 'change' | 'smart_transfer';

/** Motivo da disputa, obrigatorio no `chargeback`. So `fraud` vira rotulo e conta para a disputa em serie. */
export type DisputeReason = 'fraud' | 'not_received' | 'not_as_described' | 'duplicate' | 'subscription_canceled' | 'other';

export interface TransactionEvent {
  type:
    | 'deposit'
    | 'withdraw'
    | 'bet'
    | 'bet_profit'
    | 'bet_loss'
    | 'transfer'
    | 'payment'
    | 'settlement'
    | 'reversal'
    | 'refund'
    | 'chargeback'
    | 'chargeback_reversal';
  amount_cents: number;
  currency?: string;
  /** Idempotencia duravel da ingestao: retry nao duplica nem cobra de novo. */
  external_id?: string;
  occurred_at?: string;
  status?: 'pending' | 'confirmed' | 'failed';
  settles?: string;
  /**
   * O `external_id` da transacao ORIGINAL, obrigatorio em `refund`, `chargeback` e `chargeback_reversal` (e proibido
   * nos outros tipos). Precisa ser do MESMO `reference_id` da chamada. Nao liquida a original.
   */
  relates_to?: string;
  /** O motivo da disputa, obrigatorio no `chargeback` e proibido nos outros tipos. */
  dispute_reason?: DisputeReason;
  method?: 'pix' | 'ted' | 'boleto' | 'card' | 'internal';
  /**
   * Finalidade do Pix, so com `method: 'pix'` (com outro metodo ou sem metodo e 400 `validation_error`).
   * Com `withdrawal` (Pix Saque), `change` (Pix Troco) ou `smart_transfer` (Transferencia Inteligente) a
   * ordem nao se retem, e o Gate Transacional nunca devolve `review`: a duvida de intencao sai `step_up`.
   */
  pix_purpose?: PixPurpose;
  counterparty_ref?: string;
  /**
   * A contraparte e OUTRO titular do seu proprio cadastro: `counterparty_ref` e entao o `reference_id` dele. Exige
   * `counterparty_ref` (sem ele e 400 `validation_error`). Padrao `false`.
   */
  counterparty_is_subject?: boolean;
  device?: TransactionDevice;
  /**
   * PLD/FT: a operacao foi em ESPECIE (dinheiro vivo). Padrao `false`. So vale quando voce o preenche
   * de verdade: as regras de especie da norma so avaliam quem declara na politica que informa o campo.
   */
  cash?: boolean;
  /**
   * PLD/FT: pais da contraparte, ISO 3166-1 alfa-2 (`KY`, `PA`). Lista FECHADA: codigo fora dela e
   * 422 `counterparty_country_invalid`, com o indice do evento na frase e nunca o valor.
   */
  counterparty_country?: string;
  /** Do ponto de vista do titular: `in` entrou, `out` saiu. Ausente = nao informado. */
  direction?: 'in' | 'out';
  instrument?: TransactionInstrument;
}

/** PLD/FT: o codigo de atividade do titular (CNAE para empresa, CBO para pessoa). */
export interface PldActivityCode {
  kind: 'cnae' | 'cbo';
  code: string;
}

/**
 * PLD/FT: o perfil de conhecimento do cliente (CDD) que alimenta as regras de capacidade financeira
 * e de cadastro. Todos os campos sao opcionais; nenhum e documento, nome ou contato. Campo fora do
 * formato e 422 `pld_profile_invalid`, com o CAMPO na frase e nunca o valor. O bloco num flow sem
 * `pld_risk` (sessao) ou sem `pld_monitor` (ingestao) e 422 `pld_profile_not_supported`.
 */
export interface PldProfile {
  /** Capacidade financeira mensal declarada, em centavos. */
  monthly_capacity_cents?: number;
  /**
   * Patrimonio declarado, em centavos. Opcional; sem ele, a comparacao com a capacidade financeira usa
   * so a renda ou o faturamento declarados.
   */
  net_worth_cents?: number;
  /** Data (AAAA-MM-DD) em que o seu cliente fez a declaracao; sem ela, vale a do recebimento. Nunca no futuro. */
  declared_at?: string;
  activity_code?: PldActivityCode;
  /** Natureza juridica (tabela da Receita Federal), para empresa. */
  legal_nature_code?: string;
  /** Pais de residencia, ISO 3166-1 alfa-2. */
  residence_country?: string;
  pep_declared?: boolean;
  public_servant?: boolean;
  minor?: boolean;
  parliamentary_amendment_account?: boolean;
  /** Inicio do relacionamento (AAAA-MM-DD), nunca no futuro. */
  relationship_started_at?: string;
  /** A classe de risco que VOCE atribuiu na sua avaliacao interna, quando ja tem uma. */
  risk_class?: 'low' | 'medium' | 'high';
}

export type AccountEventType =
  | 'login'
  | 'login_failed'
  | 'signup'
  | 'password_change'
  | 'recovery'
  | 'email_change'
  | 'sensitive_action'
  /** Resgate de bonus, indicacao ou cupom (sensivel; confere a singularidade do rosto do titular). */
  | 'reward_claim'
  /** Saque ou retirada de saldo (sensivel; confere a singularidade do rosto do titular). */
  | 'withdrawal'
  /**
   * Aumento de limite de transferencia (sensivel). O Gate Transacional le este evento nas 24 h seguintes: a feature
   * `recent_limit_increase` fica disponivel para a sua regra de transacao.
   */
  | 'limit_increase'
  /**
   * Destino de confianca cadastrado (sensivel), com `counterparty_ref` opcional. A saida para ESSE destino nas 24 h
   * seguintes acende a feature `payee_added_recently` da sua regra de transacao.
   */
  | 'trusted_payee_added';

export interface AccountEventDevice {
  /**
   * OBRIGATORIO, e tem de ser o IP PUBLICO do usuario final. Endereco privado, de loopback ou de
   * link-local e recusado com 422 `account_event_ip_not_public`: sem IP nao ha `impossible_travel`,
   * `new_country` nem `hosting_asn`, e aceitar `127.0.0.1` seria um botao para desligar os tres.
   */
  ip: string;
  /**
   * Opcional. Enquanto o pacote juridico dos sinais de aparelho nao fechar, a resposta declara
   * `device_signals_disabled` em `reasons` quando o campo vem: o contrato diz o que esta ligado, e
   * qualquer mudanca e anunciada no changelog, nunca silenciosa.
   */
  fingerprint?: string;
  user_agent?: string;
}

export interface AccountEvent {
  type: AccountEventType;
  /**
   * Identificador UNICO do evento no seu sistema (1 a 255 caracteres opacos). E a chave de idempotencia do
   * evento: o mesmo `external_id` em 600 segundos devolve a mesma resposta, e outro evento do mesmo
   * titular e sempre avaliado. Com step-up, repetir o `external_id` depois devolve o mesmo pedido de prova.
   */
  external_id: string;
  device: AccountEventDevice;
  /** Rotulo livre, so faz sentido com `type: 'sensitive_action'`. Teto de 64. */
  action?: string;
  /** Clampado ao relogio do servidor: carimbo no futuro e ignorado. */
  occurred_at?: string;
  /** RECUSADO com 400: o campo nao tinha efeito e deixou de ser aceito. Nao envie documento nem hash dele. */
  document_hash?: never;
  /**
   * VOCE declara se o e-mail da conta e de dominio descartavel. O endereco em si nunca e enviado.
   * Ausente NAO e "e-mail limpo": o sinal volta em `reasons` como `disposable_email_unknown`.
   */
  disposable_email?: boolean;
  /**
   * So no `reward_claim`, e la OBRIGATORIO: a referencia opaca da campanha do beneficio (um resgate por pessoa
   * por campanha). Fora do `reward_claim`, 400 pelo nome. Nunca um dado pessoal (422 `pii_shaped_value`).
   */
  campaign_ref?: string;
  /**
   * So no `reward_claim`, e la OBRIGATORIO: a referencia opaca do RESGATE. O mesmo `claim_ref` devolve o
   * veredito ja dado, mesmo depois dos 600 segundos do `external_id`.
   */
  claim_ref?: string;
  /** So no `reward_claim`, opcional: o fim da campanha (ISO 8601). Encurta a guarda do resgate. */
  campaign_ends_at?: string;
  /**
   * So no `trusted_payee_added`, opcional: a referencia opaca do destino cadastrado, na mesma forma do
   * `counterparty_ref` da transacao. Fora do `trusted_payee_added`, 400 pelo nome. Nunca um dado pessoal nem chave
   * Pix (422 `pii_shaped_value`).
   */
  counterparty_ref?: string;
}

/** Escopo da autorizacao de consulta sob custodia (lista fechada; hoje, so o SCR). */
export type ConsultationScope = 'scr' | 'credit_history';

/** Lei 12.414, art. 15: a relacao do consulente com o titular. */
export type CreditRelationship = 'existing' | 'prospective';

/** `manage_account`: a conta do usuario no widget (UserButton e UserProfile), com o `access_token_hint` como na troca. */
export type UserAuthIntent = 'sign_in' | 'sign_up' | 'auto' | 'change_password' | 'manage_account';
export type UserAuthLocale = 'pt-BR' | 'en-US' | 'es-ES';

/**
 * Bloco da autenticacao do usuario final (login, cadastro e MFA no widget), so em flow com ela: em flow sem ela e
 * 422 user_auth_not_enabled, e o flow com ela exige o bloco (422 auth_required).
 */
export interface UserAuthBlock {
  /** Desafio PKCE S256 do SEU backend (RFC 7636): 43 caracteres base64url do SHA-256 do code_verifier. */
  code_challenge: string;
  code_challenge_method: 'S256';
  intent?: UserAuthIntent;
  /**
   * Obrigatorio com `intent: 'change_password'` (a troca da senha de quem ja esta logado) e recusado fora dela: o token de
   * acesso de uma sessao VIVA do usuario neste ambiente. Qualquer falha nele e 422 access_token_hint_invalid.
   */
  access_token_hint?: string;
  /** Valor opaco seu (ate 512 caracteres), devolvido no fim. */
  state?: string;
  locale?: UserAuthLocale;
  /**
   * Destino https do LINK HOSPEDADO (volta com ?code=...&state=...): EXATAMENTE um dos enderecos de retorno cadastrados
   * na autenticacao do ambiente, senao 400 return_url_not_allowed.
   */
  return_url?: string;
}

export interface ConsultationAuthorizationBlock {
  /**
   * SHA-256 em hex do TEXTO de autorizacao que o titular leu e aceitou. O texto em si NUNCA e enviado:
   * voce o guarda; a UNIFOKAL amarra o hash a verificacao aprovada e ao consentimento da sessao.
   */
  text_sha256: string;
  /** Versao desse texto no seu sistema (1 a 64 caracteres imprimiveis). */
  text_version: string;
  scope: ConsultationScope;
  /**
   * So no escopo `credit_history`, e obrigatorio nele: o ultimo dia (AAAA-MM-DD) da autorizacao do historico, a mesma
   * data escrita no texto que o titular le. Ate tres meses (pessoa) ou doze (empresa) contados da criacao.
   */
  access_valid_until?: string;
  /**
   * So no escopo `credit_history`, no lugar do `access_valid_until` (um dos dois): o prazo indeterminado, enquanto durar
   * o relacionamento (Decreto 9.936, art. 8, par. 2). So `true`, e so para conta cujo CNPJ esta na lista oficial de
   * instituicoes autorizadas pelo Banco Central; fora dela, 422 `consultation_authorization_term_invalid`. O fim do
   * relacionamento voce marca revogando a autorizacao.
   */
  access_until_relationship_end?: true;
}

/**
 * Beneficiario final pessoa natural declarado por voce no `foreign_entity` (so o nome, 1 a 200
 * caracteres). Triado nas listas de sancoes e de pessoas expostas politicamente; o nome fica cifrado.
 */
export interface ForeignEntityOwner {
  name: string;
}

/**
 * Bloco do modulo `kyb_foreign` (empresa de fora do Brasil, sem CNPJ). Mande `lei` (o
 * identificador de entidade legal, ISO 17442, 20 caracteres) OU o par `name` e `country` (a lista
 * fechada de paises do painel), nunca os dois. `beneficial_owners` e opcional, ate 20 nomes.
 * OBRIGATORIO quando o flow contem o modulo (422 `foreign_entity_required`) e RECUSADO quando nao
 * contem (422 `foreign_entity_not_supported`); LEI com digito de controle errado e 422
 * `foreign_entity_lei_invalid`; chave desconhecida e 400 `unknown_foreign_entity_key` (no item do
 * beneficiario, `unknown_beneficial_owner_key`).
 */
export interface ForeignEntityBlock {
  lei?: string;
  name?: string;
  /** ISO 3166-1 alfa-2, lista fechada do contrato (fora dela e 400). */
  country?: string;
  beneficial_owners?: ForeignEntityOwner[];
}

export interface EsignatureBlock {
  /**
   * SHA-256 em hex do documento que o titular vai assinar. No nivel avancado o documento em si NUNCA e enviado: voce
   * guarda os bytes, a UNIFOKAL amarra o hash a verificacao aprovada e devolve o dossie assinado (Ed25519) no webhook.
   * No nivel qualificado e o SHA-256 do PDF que voce subiu (`esignature.createDocument`). Chave desconhecida dentro do
   * bloco vira 400, nunca e ignorada em silencio.
   */
  document_sha256: string;
  /**
   * O id (`esd_`) do PDF enviado por POST /esignature/documents. OBRIGATORIO quando o flow tem `esignature_qualified`
   * (422 `esignature_document_upload_required`); id que nao e um documento desta organizacao e
   * ambiente e 422 `esignature_document_not_found`, e o mesmo documento declarado com outro hash e 422
   * `esignature_document_hash_conflict`.
   */
  document_id?: string;
}

/** As 27 siglas de UF aceitas no `expected_address` (lista fechada do contrato). */
export type BrUf =
  | 'AC'
  | 'AL'
  | 'AP'
  | 'AM'
  | 'BA'
  | 'CE'
  | 'DF'
  | 'ES'
  | 'GO'
  | 'MA'
  | 'MT'
  | 'MS'
  | 'MG'
  | 'PA'
  | 'PB'
  | 'PR'
  | 'PE'
  | 'PI'
  | 'RJ'
  | 'RN'
  | 'RS'
  | 'RO'
  | 'RR'
  | 'SC'
  | 'SP'
  | 'SE'
  | 'TO';

/** o produto pedido no bloco `credit_request`, lista fechada. */
export type CreditProduct = 'installment_loan' | 'revolving' | 'bnpl' | 'rental' | 'payroll_loan' | 'refinancing' | 'other';
export type CreditAmortization = 'price' | 'sac';
export type PayrollRegime = 'clt' | 'inss' | 'bpc';
export type DeclaredIncomeBasis = 'gross' | 'net';

/**
 * Bloco do modulo `credit_decision` (analise de credito): o que o titular esta pedindo. Nenhum campo identifica o
 * titular (ele e o da sessao). OBRIGATORIO quando o flow contem `credit_decision` (422 `credit_request_required`) e
 * RECUSADO quando nao contem (422 `credit_request_not_supported`); combinacao incoerente e 422
 * `credit_request_invalid`; chave desconhecida e 400 `unknown_credit_request_key`. Guardado cifrado; o `/renew` herda.
 */
export interface CreditRequest {
  product: CreditProduct;
  /** Valor pedido em centavos, de 1 a 100000000000. */
  amount_cents: number;
  /** Prazo em meses, de 1 a 480. */
  term_months: number;
  /** Taxa mensal em pontos-base (0 a 100000). Sem ela o limite sugerido nao sai. */
  monthly_rate_bps?: number;
  /** `price` (padrao) ou `sac`. */
  amortization?: CreditAmortization;
  /** Soma das parcelas que a operacao substitui: obrigatorio com `refinancing`, recusado sem ele (0 a 10^13). */
  replaced_installments_cents?: number;
  /** Regime do consignado: obrigatorio com `payroll_loan`, recusado sem ele. */
  payroll_regime?: PayrollRegime;
  /** Renda mensal declarada pelo titular, pessoa fisica (0 a 10^13). */
  declared_income_cents?: number;
  /** `gross` ou `net`, so junto da renda declarada. */
  declared_income_basis?: DeclaredIncomeBasis;
  /** Faturamento mensal declarado, pessoa juridica (0 a 10^13). */
  declared_revenue_cents?: number;
}

export interface ExpectedAddress {
  /** CEP que voce tem em cadastro: 8 digitos, com ou sem hifen (`01310930` ou `01310-930`). */
  cep: string;
  /** UF do mesmo cadastro. Quando enviada, entra no cruzamento junto do CEP. */
  uf?: BrUf;
}

/**
 * O bloco `source_input` dos cinco modulos de entrada (conselho CRM, CRO ou CRBM, chave Pix, CNPJ do
 * empregador). Cada chave so com o modulo dela no flow (422 `source_input_not_supported`); o que voce nao mandar, o
 * widget pede ao titular, e o seu valor sempre vence o dele.
 */
export interface SourceInput {
  /** Registro no CRM (`crm_registry`). */
  crm?: { uf: BrUf; number: string };
  /** Registro no CRO (`cro_registry`): `category` e a sigla da inscricao, como `cd`. */
  cro?: { uf: BrUf; number: string; category: string };
  /** Registro no CRBM (`crbm_registry`): `region` com dois digitos. */
  crbm?: { region: string; number: string };
  /** Chave Pix (`pix_key_fraud`): hoje so o tipo `cpf`, o unico que a fonte documenta. */
  pix_key?: { type: 'cpf'; key: string };
  /** CNPJ do empregador (`employment_link`). */
  employer_cnpj?: string;
  /**
   * Pagador esperado do Pix de titularidade (`pix_ownership`): a cobranca nasce travada nesse documento; se um
   * pagamento de outro CPF ou CNPJ passar, o resultado nunca casa e vai para revisao. Vem so do seu servidor; o widget
   * nunca o pede.
   */
  pix_payer?: { type: 'cpf' | 'cnpj'; number: string };
}

export type ActCurrency = 'BRL';

/**
 * Bloco `act` da criacao de sessao: o ATO que o titular aprova com a passkey na pagina hospedada. O
 * digest da serializacao `act-v1` dele entra no desafio da passkey e volta na evidencia do webhook
 * (confira com `verifyPasskeyEvidence`). Chave desconhecida dentro do bloco e recusada. Espacos nas
 * pontas dos textos sao removidos antes da validacao.
 */
export interface ActBlock {
  /** Tipo do ato, de 1 a 40 caracteres (ex.: `pix_transfer`). */
  kind: string;
  /** Resumo exibido ao titular, de 1 a 140 caracteres. */
  summary?: string;
  /** Valor em centavos, inteiro maior ou igual a zero. Vai junto de `currency`. */
  amount_cents?: number;
  currency?: ActCurrency;
  /** Contraparte exibida ao titular, de 1 a 80 caracteres. */
  counterparty?: string;
  /** Seu identificador do ato, de 1 a 255 caracteres. */
  external_id: string;
}

export type PixDevicePlatform = 'ios' | 'android' | 'web';

export interface PixDeviceBlock {
  /** Identificador do aparelho gerado pelo SEU app ou servidor, de 8 a 512 caracteres. */
  fingerprint: string;
  /** Apelido do aparelho, de 1 a 64 caracteres. */
  label?: string;
  platform?: PixDevicePlatform;
}

export interface SessionMonitoringBlock {
  /** Janela de monitoramento em horas (inteiro, minimo 1). Acima do teto: 422 `window_too_long`. */
  window_hours: number;
  /** RECUSADO com 400: o campo ainda nao e entregue, e mandar `true` nunca liga nada em silencio. */
  require_geolocation?: never;
}

export interface CreateSessionRequest {
  /**
   * Id do flow que define os modulos da verificacao (prefixo flow_). Obrigatorio, menos na sessao de login (bloco
   * `auth`), que nunca o leva: o flow dela e o ligado ao login no painel (422 flow_id_not_accepted).
   */
  flow_id?: string;
  /**
   * OBRIGATORIO, e ele E A CHAVE DE IDEMPOTENCIA da criacao: mesma org, mesmo ambiente, mesmo
   * reference_id devolve a MESMA sessao enquanto ela viver, em vez de criar (e cobrar) outra.
   * Volta EM CLARO no 201 e no webhook: nunca coloque dado pessoal aqui.
   *
   * 🔑 A CAIXA NAO SEPARA TITULAR: `User_42`, `user_42` e `USER_42` sao a MESMA pessoa para o
   * historico transacional e para a lista de bloqueio. Se um caminho do seu backend deriva o id de
   * um e-mail e outro de um formulario, os dois continuam apontando para o mesmo titular.
   *
   * 🔒 MAS A CHAVE DE IDEMPOTENCIA ACIMA E COMPARADA BYTE A BYTE, e o escopo importa: `User_42` e
   * `user_42` sao DUAS sessoes, com dois debitos, mesmo sendo o mesmo titular nos dois eixos acima.
   * Mande sempre a MESMA grafia nesta rota.
   *
   * Obrigatorio, menos na sessao de login (bloco `auth`), que nunca o leva: a referencia dela e o id do usuario
   * (usr_), gerado pela UNIFOKAL (422 reference_id_not_accepted).
   */
  reference_id?: string;
  /** RECUSADO com 422 email_not_accepted: o titular digita o e-mail no widget. */
  email?: never;
  /** RECUSADO com 422 phone_not_accepted: o titular digita o telefone no widget. */
  phone?: never;
  policy?: SessionPolicyOverride;
  /** Liga o monitoramento continuo desta verificacao (webhook verification.monitoring). */
  monitoring?: MonitoringOption;
  /** Evento de transacao (ingestao). Exclusivo com `transactions`. */
  /**
   * Evento de conta avaliado no ato. OBRIGATORIO quando o flow
   * contem o modulo `account_gate` (422 `account_event_required`) e PROIBIDO quando nao contem (422
   * `account_event_not_supported`): bloco aceito-e-ignorado faria voce acreditar que instrumentou o
   * login sem ter instrumentado.
   */
  account_event?: AccountEvent;
  /**
   * Bloco `esignature` do modulo `esignature_qualified` (assinatura qualificada ICP-Brasil). OBRIGATORIO quando o flow contem
   * o modulo (422 `esignature_document_required`) e RECUSADO quando nao contem (422
   * `esignature_not_supported`), pela mesma razao do `account_event`: bloco aceito-e-ignorado faria
   * voce acreditar que amarrou um documento sem ter amarrado. Chave desconhecida dentro do bloco e 400
   * `unknown_esignature_key`.
   */
  esignature?: EsignatureBlock;
  /** Bloco do modulo `kyb_foreign` (empresa estrangeira sem CNPJ). Veja `ForeignEntityBlock`. */
  foreign_entity?: ForeignEntityBlock;
  /**
   * Bloco do modulo `authorization_custody` (custodia da autorizacao de consulta ao SCR). OBRIGATORIO
   * quando o flow contem o modulo (422 `consultation_authorization_required`) e RECUSADO quando nao
   * contem (422 `consultation_authorization_not_supported`); chave desconhecida dentro do bloco e 400
   * `unknown_consultation_authorization_key`.
   */
  consultation_authorization?: ConsultationAuthorizationBlock;
  /**
   * A segunda autorizacao, a do historico do cadastro positivo (Decreto 9.936/2019, art. 8), quando a mesma sessao
   * consulta o SCR (autorizacao em `consultation_authorization`, escopo `scr`) e o historico. Mesma forma do bloco
   * principal, sem `scope`; um prazo so (`access_valid_until` ou `access_until_relationship_end`). Fora desse caso, 422
   * `consultation_authorization_scope_mismatch`.
   */
  credit_history_authorization?: Omit<ConsultationAuthorizationBlock, 'scope'>;
  /** Autenticacao do usuario final. Veja UserAuthBlock. */
  auth?: UserAuthBlock;
  /**
   * A relacao da sua empresa com o titular, como a Lei 12.414 (art. 15) exige para consultar dado de
   * credito: `existing` ou `prospective`. OBRIGATORIO quando o flow contem modulo de credito (422
   * `credit_relationship_required`) e RECUSADO quando nao contem (422
   * `credit_relationship_not_supported`). A sua conta e o consulente e precisa de CNPJ cadastrado e
   * verificado (422 `credit_requester_unverified`). Os modulos de credito estao em "Em breve".
   */
  credit_relationship?: CreditRelationship;
  /**
   * Opcional, so `false`: desliga, para este titular, o monitoramento continuo de credito que o flow liga
   * (`credit_monitoring` do flow, com o `credit_decision`). `true` e recusado (400
   * `validation_error`, o campo e `const: false` no contrato): ligar por sessao pularia o aviso ao titular que o widget mostra para o
   * flow. Num flow sem o monitoramento e 422 `credit_monitoring_not_in_flow`. Herdado no `/renew`. Os modulos de
   * credito estao em "Em breve".
   */
  credit_monitoring?: false;
  /**
   * Opcional, bloco do modulo `address_ocr` (comprovante de endereco): o CEP e a UF que voce ja tem
   * em cadastro. Com ele, o `data` do check responde `address_match` (`match` ou `mismatch`); sem
   * ele, `address_match` sai `unknown`, que nunca significa que bateu. So CEP e UF, nunca rua nem
   * numero. RECUSADO com 422 `expected_address_not_supported` quando o flow nao contem
   * `address_ocr`; CEP fora do formato ou UF fora da lista e 400.
   */
  expected_address?: ExpectedAddress;
  /** O pedido de credito do titular (ver `CreditRequest`), so em flow com `credit_decision`. */
  credit_request?: CreditRequest;
  /** Os dados de entrada dos modulos de conselho, chave Pix e empregador (ver `SourceInput`). */
  source_input?: SourceInput;
  /** O ato que o titular aprova com a passkey (ver `ActBlock`). */
  act?: ActBlock;
  /**
   * Bloco do modulo `pix_device` (cadastro de dispositivos Pix). OBRIGATORIO quando o flow contem o
   * modulo (422 `pix_device_required`), RECUSADO quando nao contem (422
   * `pix_device_module_not_in_flow`), e o flow com o modulo exige `reference_id` (422
   * `pix_device_reference_required`).
   */
  pix_device?: PixDeviceBlock;
  /**
   * Bloco do modulo `pix_payment` (pagamento por biometria no widget): valor, descricao e quem paga, todos opcionais.
   * RECUSADO com 422 `pix_payment_module_not_in_flow` sem o modulo no flow; sem valor aqui nem padrao no flow, 422
   * `pix_amount_required`. O destino e sempre a conta padrao do flow: sem ela, 422 `destination_required`; revogada,
   * `destination_not_registered`; de terceiro ainda na carencia, `destination_not_ready` (os codigos da porta da API).
   */
  pix_payment?: SessionPixPaymentBlock;
  /**
   * Bloco do modulo `session_monitor` (monitoramento continuo de sessao). RECUSADO com 422
   * `session_monitoring_not_supported` quando o flow nao contem o modulo. Nao confundir com
   * `monitoring`, que e do monitoramento cadastral.
   */
  session_monitoring?: SessionMonitoringBlock;
  /**
   * PLD/FT: o perfil CDD do titular (opcional), aceito na criacao de sessao e na ingestao de
   * transacao. Veja `PldProfile`.
   */
  pld_profile?: PldProfile;
  transaction?: TransactionEvent;
  /** Lote de eventos de transacao (ingestao). Exclusivo com `transaction`. */
  transactions?: TransactionEvent[];
  /**
   * Para onde o WIDGET manda o titular quando a verificacao termina (o caso do APLICATIVO
   * NATIVO). Aceita `https:` ou o esquema PROPRIO do seu aplicativo (`meubanco://kyc/pronto`);
   * `http:` e os esquemas que o navegador interpreta sozinho (`javascript:`, `data:`, `blob:`,
   * `file:`, `intent:` e afins) sao recusados com 400. Teto de 2048 chars.
   *
   * A volta NAO carrega desfecho, score nem nada da verificacao, nem em query nem em fragmento:
   * um redirecionamento no browser do titular e forjavel por quem controla o aparelho. Quem
   * conta o que aconteceu e o WEBHOOK, e o seu aplicativo pergunta ao proprio backend.
   * Ausente = ninguem e redirecionado.
   */
  return_url?: string;
  /**
   * Rotulo SEU para a origem da jornada (a campanha, o canal, a tela de onde a pessoa veio). De 1
   * a 64 caracteres entre letras, digitos, ponto, sublinhado, dois-pontos e hifen, comecando por
   * letra ou digito (`LIMITS.ORIGIN_TAG_PATTERN`): e-mail e URL nao cabem, de proposito. Nunca
   * coloque dado pessoal aqui. Volta EXATO, sem mudar a caixa, no 201 e no `data.origin_tag` do
   * webhook; a sessao renovada pelo widget herda o valor. Junto do bloco de transacao e recusado
   * com 422 origin_tag_not_supported. Ausente = nenhuma resposta muda.
   */
  origin_tag?: string;
  /**
   * O `face_token` (`fct_` + 26 caracteres) que voce guardou de um resultado do `unique_face` ou do Token de rosto.
   * Num flow com `face_reauth`, a selfie nova e comparada com os rostos aprovados que carregam o token (no
   * `data.token_match` do modulo), em vez da matricula do `reference_id`. Fora de flow com `face_reauth`: 422
   * face_token_requires_face_reauth; em producao, token sem rosto aprovado: 422 face_token_not_found.
   */
  face_token?: string;
  /**
   * Ate 20 pares de texto SEUS (o numero do pedido, a filial, o canal) que voltam EXATOS no webhook da
   * verificacao (`data.metadata`). Chave de 1 a 40 caracteres (`LIMITS.METADATA_KEY_PATTERN`), valor de 1 a 500.
   * Nunca decide nada. Nunca coloque dado pessoal: valor com forma de CPF, CNPJ, e-mail, telefone ou chave Pix e
   * recusado com 422 pii_shaped_value.
   */
  metadata?: Record<string, string>;
}

export interface CreateLinkRequest {
  flow_id: string;
  /**
   * OBRIGATORIO (1 a 255 caracteres), como na sessao. Seu identificador do titular ou da tentativa;
   * volta EM CLARO na resposta e no webhook: nunca coloque dado pessoal aqui.
   */
  reference_id: string;
  /**
   * So em flow com `face_reauth` (senao 422 face_token_requires_face_reauth). O `face_token` (`fct_` + 26 caracteres)
   * que voce guardou de um resultado do `unique_face` ou do Token de rosto: a selfie nova e comparada com os rostos
   * aprovados que carregam o token, no lugar da matricula do `reference_id`. Em producao a emissao ja recusa token sem
   * rosto aprovado (422 face_token_not_found), travado (422 face_token_locked) ou acima do teto (429 reauth_rate_limited).
   */
  face_token?: string;
  /** RECUSADO com 422 email_not_accepted. */
  email?: never;
  /** RECUSADO com 422 phone_not_accepted. */
  phone?: never;
  /** Validade do LINK em segundos (minimo 60; acima do teto da casa e 422 expires_in_too_long). */
  expires_in?: number;
  policy?: SessionPolicyOverride;
  /** So para a superficie de painel. Com a chave secreta o ambiente E a chave: divergir e 422 environment_mismatch. */
  environment?: Environment;
  /**
   * `verification` (padrao, o link de sempre) ou `confirmation`: o pedido pontual de CONFIRMACAO FORA
   * DE BANDA. A confirmacao exige `act`, um flow com `passkey` ou `face_reauth` e a conta com o fator
   * (422 no_factor_enrolled); vale ate 600 s (acima e 422 expires_in_too_long_for_confirmation); um
   * pedido aberto por pessoa (o novo substitui o anterior) e cinco por hora (429
   * confirmation_rate_limited, com Retry-After). O link e transporte, nao fator.
   */
  purpose?: LinkPurpose;
  /** O ato que a pessoa confirma: so com `purpose: 'confirmation'` (no link comum e 422 act_not_accepted). */
  act?: LinkActBlock;
  /**
   * Bloco `esignature` do modulo `esignature_qualified`, o mesmo da criacao de sessao (`EsignatureBlock`). Hoje o link
   * hospedado e RECUSADO para flow com assinatura ou custodia da autorizacao: o campo existe no
   * contrato publicado, e SDK que nao conhece campo publicado e drift.
   */
  esignature?: EsignatureBlock;
  /**
   * Ate 20 pares de texto SEUS (o numero do pedido, a filial, o canal) que voltam EXATOS no webhook da
   * verificacao (`data.metadata`). Chave de 1 a 40 caracteres (`LIMITS.METADATA_KEY_PATTERN`), valor de 1 a 500.
   * Nunca decide nada. Nunca coloque dado pessoal: valor com forma de CPF, CNPJ, e-mail, telefone ou chave Pix e
   * recusado com 422 pii_shaped_value. A sessao que o link abre herda o mesmo metadata.
   */
  metadata?: Record<string, string>;
}

/** O proposito do link hospedado. */
export type LinkPurpose = 'verification' | 'confirmation';

/**
 * O ato do link de confirmacao: `kind` e `summary` obrigatorios; `external_id` obrigatorio pela API
 * (pelo painel quem identifica o ato e o proprio link). O digest act-v1 volta em `act_digest` e em
 * `data.act.digest` do `verification.completed`.
 */
export interface LinkActBlock {
  kind: string;
  summary?: string;
  amount_cents?: number;
  currency?: ActCurrency;
  counterparty?: string;
  external_id?: string;
}

/** O ato da sessao de prova no webhook (tipo, digest act-v1 e o seu `external_id`). */
export interface WebhookAct {
  kind: string;
  digest: string;
  external_id: string;
}

/**
 * A origem do step-up no webhook da sessao de PROVA que um gate abriu: o gate, a verificacao do gate (a do
 * pagamento ou do evento de conta) e o tipo do evento. E por ele que voce liga o desfecho da prova ao
 * pagamento que esperava. A verificacao do gate nao muda por causa da prova.
 */
/**
 * O desfecho do vinculo da passkey, so na verificacao de um flow que vincula passkey (`passkey_bind`).
 * `bound: true` traz a chave vinculada por esta verificacao (o mesmo id do evento `passkey.bound`);
 * `bound: false` traz o motivo. Trate um `reason` desconhecido como nao vinculado.
 */
export type WebhookPasskeyBindingReason = 'verification_not_approved' | 'not_registered' | 'not_eligible';
export type WebhookPasskeyBinding =
  | { bound: true; passkey_id: string }
  | { bound: false; reason: WebhookPasskeyBindingReason | (string & {}) };

export interface WebhookStepUpOf {
  source: 'transaction_gate' | 'account_gate';
  verification_id: string | null;
  event_type: string;
}

export interface ReplayRequest {
  /** Ate 20 ids de verificacao, unicos, ate 64 chars cada. O teto vale para a SOMA dos dois campos. */
  verification_ids?: string[];
  /**
   * Para os eventos que NAO pertencem a uma verificacao (por exemplo a revogacao de um
   * dispositivo): o `resource_id` que veio no proprio evento. Ate 128 chars cada.
   */
  resource_ids?: string[];
}

// ── Responses ────────────────────────────────────────────────────────────────
/**
 * Veredito do evento de conta, na mesma chamada. Presente so quando o flow tem o modulo `account_gate`.
 * O resultado da verificacao continua chegando no webhook.
 */
export interface AccountDecision {
  /**
   * `review`: segure e analise antes de liberar. Sai so no `reward_claim` ligado a outro resgate da mesma
   * campanha, com a revisao ligada no painel. Precedencia: deny, review, step_up, allow.
   */
  verdict: 'allow' | 'step_up' | 'review' | 'deny';
  /** Faixa do risco do evento, em ordem crescente: low, medium, high. */
  risk_level: 'low' | 'medium' | 'high';
  /**
   * Risco do evento, de 0 a 100, arredondado em faixas de 20.
   * @deprecated Use `risk_level`. Sai na versao 2 da API.
   */
  risk_score: number;
  /**
   * Codigos dos motivos do veredito. A lista e ABERTA: valor novo pode surgir sem subir a versao,
   * entao trate o que nao conhecer como informativo, nunca como erro.
   */
  reasons: string[];
  /** Verificacao que guarda o dossie do evento. Sempre presente: todo evento e avaliado. */
  verification_id: VerificationId;
  step_up: AccountStepUp;
}

/**
 * O step-up com prova de humano do gate de conta. Sem step-up configurado no flow, `available` e `false` e
 * `session_id` e `null`, sempre. Configurado e com veredito `step_up`, `available: true` traz em `session_id`
 * a sessao de PROVA (monte o widget com ela), valida por 600 segundos, e `factor`; com `available: false`,
 * `reason` diz por que, e voce aplica o seu proprio desafio. O resultado chega no webhook da sessao de prova,
 * com `data.step_up_of`.
 */
export interface AccountStepUp {
  available: boolean;
  session_id: VerificationSessionId | null;
  expires_at?: string;
  factor?: StepUpFactor;
  reason?: StepUpReason;
}

/** De onde veio cada valor da politica: o padrao do flow, o `policy` desta criacao, ou a sessao renovada. */
export type SessionPolicySource = 'flow' | 'session' | 'session_inherited';

/**
 * Politica efetiva de compliance com que a sessao nasceu. Presente so quando o flow tem `pep_sanctions`
 * ou `betting_barred`; cada par aparece so para o modulo que o flow tem.
 */
export interface SessionPolicy {
  allow_pep?: boolean;
  allow_pep_source?: SessionPolicySource;
  allow_betting_ban?: boolean;
  /** `unresolved`: a politica nao pode ser lida, e a verificacao fica pendente em vez de aprovar. */
  allow_betting_ban_source?: SessionPolicySource | 'unresolved';
}

/**
 * Resposta 201 da criacao. O resultado da verificacao chega no seu webhook; os blocos opcionais
 * `decision` e `policy` aparecem so quando o flow tem o modulo que os produz.
 */
export interface VerificationSession {
  id: VerificationSessionId;
  flow_id: FlowId;
  environment: Environment;
  reference_id: string | null;
  status: SessionStatus;
  expires_at: string;
  created_at: string;
  /** Modulos do flow. Valor novo pode surgir sem subir a versao: ignore o que nao conhecer. */
  modules: string[];
  livemode: boolean;
  /** Segundos ate a sessao expirar. Crie com a pessoa presente; nunca em lote. */
  expires_in: number;
  /** A origem da jornada que voce mandou, EXATA. Ausente quando voce nao mandou. */
  origin_tag?: string;
  /** O metadata que voce mandou, EXATO. Ausente quando voce nao mandou. */
  metadata?: Record<string, string>;
  /** Presente so em flow com o modulo `account_gate`. */
  decision?: AccountDecision;
  /** Presente so em flow com `pep_sanctions` ou `betting_barred`. */
  policy?: SessionPolicy;
  /**
   * Presente so em flow com `pix_payment`. `false`: sessao nova (201). `true`: retomada da cadeia do mesmo pedido
   * (200): a ultima sessao, com o status real dela e o prazo em `expires_at` e `expires_in`. Com a sessao ainda
   * aberta, responde o replay selado do `reference_id` (o 201 original, `resumed: false`).
   */
  resumed?: boolean;
}

export interface IngestCounters {
  batch_id: IngestBatchId;
  accepted: number;
  duplicated: number;
  batch_size: number;
  first_seen_at: string;
}

/**
 * Veredito do Gate Transacional: a CATEGORIA, e so ela. O porque viaja no webhook assinado. Precedencia
 * `deny` > `review` > `step_up` > `allow`. `review` e "segure e analise" (duvida de INTENCAO: voce retem a
 * operacao para analise); `step_up` e "peca prova" (duvida de AUTENTICACAO). Quem retem e decide e voce.
 */
export type GateVerdict = 'allow' | 'review' | 'step_up' | 'deny';

/** O fator da prova no step-up: a passkey, a reautenticacao facial ou os dois. */
export type StepUpFactor = 'passkey' | 'face_reauth' | 'passkey_e_face_reauth';

/**
 * Por que o step-up nao abriu. So para o SEU servidor, nunca para o titular. A lista e a mesma dos outros
 * gates.
 */
export type StepUpReason =
  | 'no_factor_enrolled'
  | 'factor_locked'
  | 'step_up_not_configured'
  | 'step_up_flow_not_live'
  | 'insufficient_credit'
  | 'step_up_rate_limited'
  | 'step_up_unavailable'
  | 'step_up_closed'
  | 'step_up_sandbox';

/**
 * O step-up com prova de humano do Gate Transacional (o do gate de conta e o `AccountStepUp`). Presente so quando o flow tem step-up configurado e o
 * veredito e `step_up`. Com `available: true`, `session_id` e a sessao de PROVA (monte o widget com ela),
 * valida por 600 segundos, e `factor` diz o fator escolhido pela conta. Com `available: false`, `reason`
 * diz por que, e voce aplica o seu proprio desafio. O resultado da prova chega no webhook da sessao de prova
 * (com `data.step_up_of`). Repetir o mesmo `external_id` devolve o mesmo step-up enquanto o pedido estiver
 * aberto, e `step_up_closed` depois.
 */
export interface StepUpBlock {
  available: boolean;
  session_id?: VerificationSessionId;
  expires_at?: string;
  factor?: StepUpFactor;
  reason?: StepUpReason;
}

/** O bloco `transaction_gate` da resposta de ingestao. */
export interface IngestGateResult {
  verdict: GateVerdict;
  step_up?: StepUpBlock;
}

/** Resposta 201 quando o corpo traz transaction/transactions (ingestao). */
export interface IngestResponse {
  id: IngestBatchId;
  status: 'consumed';
  ingest: IngestCounters;
  /**
   * Veredito do Gate Transacional, presente quando o flow contem o modulo `transaction_gate` E o evento e
   * AVALIAVEL (movimento iniciado pelo titular que nao falhou). Dentro dessas duas condicoes ele
   * vem SEMPRE, e para a mesma pergunta vem SEMPRE IGUAL:
   *
   *  · seu RETRY do mesmo `external_id` recebe de volta o veredito da primeira vez, sem reavaliar e
   *    SEM uma segunda cobranca. O `external_id` e unico por ORGANIZACAO e AMBIENTE, e o veredito
   *    dele tambem: o mesmo `external_id` mandado por outro flow devolve o veredito ja dado;
   *  · no SANDBOX o gate decide tambem, de forma deterministica, pelos dois ultimos digitos de
   *    `amount_cents` (`...13` = deny, `...09` = review, `...07` = step_up, o resto = allow; com
   *    `pix_purpose` `withdrawal`, `change` ou `smart_transfer` o `...09` sai step_up), sem gravar nada e
   *    sem consultar perfil ou lista de bloqueio: no sandbox o veredito sai SO do valor;
   *  · `step_up` e `review` sao caminhos normais, nao raros: trate os QUATRO ramos;
   *  · o `allow` chega SO aqui (e no replay manual de webhook por `verification_id`): ele nao gera
   *    `verification.completed`. `review`, `step_up` e `deny` geram o webhook.
   *
   * Ausente em flow sem o modulo, em evento que nao e pergunta (`settlement`, `reversal`,
   * `bet_profit`, `bet_loss`, `status: failed`, backfill fora da janela) e no lote, que naquele flow
   * nem e aceito (422 `batch_not_supported_for_gate`).
   */
  transaction_gate?: IngestGateResult;
}

/** Resposta 201 do link hospedado. `token` (vlt_) vem em claro UMA unica vez. */
export interface VerificationLink {
  id: VerificationLinkId;
  environment: Environment;
  flow_id: FlowId;
  reference_id: string | null;
  contact_masked: string | null;
  created_via: LinkCreatedVia;
  created_by_member_id: string | null;
  status: VerificationLinkStatus;
  expires_at: string;
  opened_at: string | null;
  consumed_at: string | null;
  session_id: string | null;
  revoked_at: string | null;
  created_at: string;
  /** `verification` (o link de sempre) ou `confirmation` (o pedido fora de banda). */
  purpose: LinkPurpose;
  /** Tipo do ato da confirmacao; `null` no link comum. */
  act_kind: string | null;
  /** Digest act-v1 do ato (sha256 hex), o mesmo do webhook; `null` no link comum. */
  act_digest: string | null;
  url: string;
  token: string;
  expires_in: number;
  livemode: boolean;
}

/** Um webhook cujo ciclo de entrega terminou SEM confirmacao 2xx do seu servidor. */
export interface UndeliveredWebhookEvent {
  event_type: UndeliveredEventType;
  /** `null` nos eventos que nao pertencem a uma verificacao; neles o `resource_id` e a chave. */
  verification_id: VerificationId | null;
  resource_id: string | null;
  reference_id: string | null;
  /**
   * Host do destino desta entrega. O endereco completo do seu webhook nao volta em resposta de
   * leitura: ele aparece so para quem administra os endpoints, no painel.
   */
  target_url: string;
  status: 'error';
  status_code: number | null;
  attempts: number;
  failed_at: string | null;
}

/** A resposta sem `cursor` (a de sempre), com `next_cursor` quando ha mais. */
export interface WebhookEventList {
  data: UndeliveredWebhookEvent[];
  page: number;
  totalPages: number;
  totalItems: number;
  /** Passe em `cursor` para seguir por cursor; `null` quando nao ha mais. Opaco: o conteudo nao e contrato. */
  next_cursor?: string | null;
}

/** A resposta com `cursor`: a pagina segue de onde a anterior parou, sem contagem. */
export interface WebhookEventCursorPage {
  data: UndeliveredWebhookEvent[];
  /** Passe em `cursor` para a pagina seguinte; `null` na ultima. Opaco: o conteudo nao e contrato. */
  next_cursor: string | null;
  has_more: boolean;
}

export interface ReplayResult {
  /** Um dos dois, nunca os dois: o item volta pelo EIXO em que foi pedido. */
  verification_id?: string;
  resource_id?: string;
  resent: boolean;
  http_status: number | null;
  /** Presente so quando este item falhou (ex.: nothing_to_replay). */
  error?: string;
}

export interface ReplayResponse {
  results: ReplayResult[];
  resent: number;
  failed: number;
}

export interface CapabilityModule {
  module: string;
  group: string;
  status: CapabilityModuleStatus;
  /** Centavos de BRL: preco-base sem credencial, preco efetivo do contrato com a chave secreta. */
  unit_cents: number;
  is_addon: boolean;
  requires: string[];
  /**
   * Grupos de alternativas: de CADA grupo, pelo menos um modulo no mesmo flow, alem de todo o
   * `requires`. Ausente quando o modulo nao tem alternativa.
   */
  requires_any_of?: string[][];
  decision?: CapabilityDecision;
}

export interface CapabilitiesContext {
  authenticated: boolean;
  environment: Environment | null;
  livemode: boolean | null;
  pricing: CapabilitiesPricing;
}

export interface Capabilities {
  api_version: 'v1';
  spec_url: string;
  docs_url: string;
  llms_url: string;
  webhook_schema_version: number;
  context: CapabilitiesContext;
  modules: CapabilityModule[];
}

// ── Webhook (o "GET da verificacao" deste produto) ───────────────────────────
export interface WebhookCheckDetail {
  module: string;
  passed: boolean | null;
  outcome: string;
  score: number | null;
  /**
   * Motivo quando o modulo nao resolveu. Lista aberta. `account_usage_limit`
   * (`ACCOUNT_USAGE_LIMIT_REASON`): as chamadas pagas da conta estao suspensas pela UNIFOKAL, sem
   * cobranca. `gov_unavailable`: a fonte nao respondeu. `source_queued` (`SOURCE_QUEUED_REASON`): a
   * consulta esta na fila da fonte e o resultado chega por um novo webhook, sem reprocessar.
   * `source_queue_expired` (`SOURCE_QUEUE_EXPIRED_REASON`): a fonte nao respondeu no prazo, reprocesse
   * pelo painel.
   */
  reason: string | null;
  /** additionalProperties: true no golden. */
  [extra: string]: unknown;
}

// ── Motivo da decisao (bloco `reason_code`) ──────────────────────────────────
// 2026-09-11: o bloco passou a separar a EVIDENCIA do EFEITO dela no desfecho. Os campos antigos
// (code, module, secondary, subject_code, catalog_version, subject_message) continuam iguais; o que
// entrou foi `reasons` e `aspects`. No golden o bloco segue `type: [object, null]` sem `properties`,
// de proposito: ele cresce por adicao, e um schema fechado obrigaria toda adicao compativel a virar
// mudanca de contrato do SDK. Os tipos abaixo sao CONVENIENCIA para anotar a LEITURA com um cast,
// nao uma promessa de que o objeto nao ganha chave nova, e por isso `WebhookData.reason_code`
// continua `Record<string, unknown>`: a nota no proprio campo explica o que quebraria se nao fosse.

/** O que a razao causou no desfecho. `info` = ficou registrada e nao moveu a decisao. */
export type ReasonOutcomeEffect = 'blocked' | 'review' | 'info';

/** Grupo da razao, para agrupar a tela de revisao. */
export type ReasonAspect =
  | 'document'
  | 'biometrics'
  | 'data_validation'
  | 'fraud_signals'
  | 'channel';

/** Uma evidencia, com o efeito dela separado do codigo dela. */
export interface WebhookReason {
  /** A evidencia. Mesmo vocabulario de `decision_reason`. Aberto: codigo novo pode surgir. */
  code: string;
  outcome_effect: ReasonOutcomeEffect;
  /** Modulo de origem, ou null quando a razao nao e de um modulo. */
  module: string | null;
  /** Grupo, ou null quando a razao nao pertence a grupo de evidencia. */
  aspect: ReasonAspect | null;
  /** true na razao que puxou a decisao. Exatamente uma por verificacao. */
  primary: boolean;
  /** Rotulo curto em portugues, para a sua tela de revisao. */
  display_pt: string;
  /** O que fazer a seguir, em portugues. Para VOCE, nao para o titular. */
  action_pt: string;
  [extra: string]: unknown;
}

/**
 * Motivo da decisao.
 *
 * ATENCAO ao publico de cada campo: `subject_message` e o texto que o TITULAR leu e pode ser
 * repassado a ele; `display_pt` e `action_pt` sao para VOCE e nao devem ser mostrados ao titular
 * (eles nomeiam qual verificacao segurou o caso, e o titular recebe uma mensagem generica de
 * proposito).
 */
export interface WebhookReasonCode {
  /** Categoria do catalogo fechado. Aberto: categoria nova pode surgir. */
  code: string;
  module: string | null;
  secondary: Array<{ module: string; code: string }>;
  subject_code: string;
  catalog_version: string;
  /** Texto que o titular leu, ou null quando a decisao foi carimbada com outra versao do catalogo. */
  subject_message: string | null;
  /** Desde 2026-09-11. A primeira entrada e a razao que puxou a decisao. */
  reasons?: WebhookReason[];
  /** Desde 2026-09-11. Indice dos codigos pelos cinco grupos, sempre com as cinco chaves. */
  aspects?: Record<ReasonAspect, string[]>;
  [extra: string]: unknown;
}

/** Conteudo da verificacao decidida. Campo novo surge sem subir schema_version: ignore o desconhecido. */
export interface WebhookData {
  object: 'verification';
  id: VerificationId;
  verification_id: VerificationId;
  flow_id: FlowId;
  reference_id: string | null;
  /**
   * So no alerta do `transaction_monitor`: o que o `reference_id` identifica. `subject` e o titular,
   * `counterparty` a conta de destino e `device` o aparelho. Ausente em toda outra verificacao.
   */
  reference_role?: 'subject' | 'counterparty' | 'device';
  status: VerificationStatus;
  score: number | null;
  risk_level: RiskLevel | null;
  recommendation: Recommendation | null;
  decision_reason: string | null;
  /**
   * O tipo segue `Record<string, unknown>`, e NAO `WebhookReasonCode`, de proposito. Trocar por uma
   * interface com campos obrigatorios continua compilando para quem LE (a assinatura de indice
   * resolve), mas quebra quem CONSTROI o objeto: um mock parcial num teste do integrador
   * (`{ reason_code: { code: 'doc_unreadable' } }`) passaria a ser TS2739. Campo novo nosso nao pode
   * virar erro de compilacao no codigo de quem ja integrou. Para anotar a leitura, faca o cast:
   * `const rc = data.reason_code as WebhookReasonCode | null`.
   */
  reason_code: Record<string, unknown> | null;
  environment: Environment;
  completed_at: string | null;
  /** Centavos debitados por ESTA verificacao. */
  usedBalance: number;
  /** Saldo apos o debito, estavel entre reentregas. */
  remainingBalance: number;
  /** Resumo semantico por area (sem PII). Presente tambem no modo minimal. */
  checks: Record<string, string>;
  /**
   * A finalidade do dado declarada no flow: `identity` (verificacao de identidade) ou `age_assurance`
   * (afericao de idade: o documento vira so o resultado de idade; as imagens seguem o prazo normal da midia, 180 dias).
   * Sempre presente, tambem no modo minimal.
   */
  data_purpose: WebhookDataPurpose;
  /**
   * `true` quando a verificacao leu um documento de pessoa junto de `face` e `liveness` (prova de identidade);
   * `false` quando conferiu o documento sem esse par. Sempre presente, tambem no modo minimal.
   */
  identity_proven: boolean;
  /** So na afericao de idade: o grau de risco do servico declarado no flow (no `high` so o documento vale). */
  age_risk_tier?: AgeRiskTier;
  /** So na afericao de idade: o metodo que decidiu a idade, para o seu registro de auditoria. null se nao decidiu. */
  age_method?: AgeMethod | null;
  /** Omitido quando o endpoint esta em modo minimal. */
  check_details?: WebhookCheckDetail[];
  blocklist_face_match?: Record<string, unknown> | null;
  /**
   * A origem da jornada que voce mandou na criacao da sessao, EXATA. Ausente quando voce nao
   * mandou, e na recusa de consentimento (`consent_declined`).
   */
  origin_tag?: string;
  /** O metadata que voce mandou na sessao ou no link, EXATO. Ausente quando voce nao mandou. Nunca decide nada. */
  metadata?: Record<string, string>;
  /** O ato da sessao de prova (confirmacao fora de banda, ato direto ou step-up). Ausente sem ato. */
  act?: WebhookAct;
  /** `confirmation` quando a verificacao nasceu de um link de confirmacao fora de banda. */
  purpose?: 'confirmation';
  /**
   * So em alerta de monitoramento (`session_monitor` ou `transaction_monitor`) entregue SEM cobranca. `waived`
   * diz o porque: `rule_anomaly` (a regra disparou muito acima da base da propria conta no dia; o alerta sai entregue
   * e sem cobranca enquanto a regra fica assim, e as outras regras seguem cobradas), `no_credit` (alerta de severidade
   * alta do transacional sem saldo) ou `above_volume` (so em alerta antigo: nao ha mais teto diario de alertas por
   * conta). No monitoramento transacional, alerta de severidade alta nunca e retido por falta de saldo; no de sessao,
   * alerta sem saldo de qualquer severidade fica retido, sem cobranca, e nao chega no webhook. Ausente em toda verificacao
   * cobrada normalmente.
   */
  billing?: WebhookBilling;
  /** Presente so na verificacao da sessao de prova que um gate abriu (step-up com prova de humano). */
  step_up_of?: WebhookStepUpOf;
  /** Presente so na verificacao de um flow com o modulo `human_attestation`, tambem no modo minimal. */
  attestation?: WebhookAttestation;
  /** Presente so na verificacao de um flow com `passkey_bind`, tambem no modo minimal. */
  passkey_binding?: WebhookPasskeyBinding;
  /** Corpo podado acima do teto (a decisao nunca e podada). */
  truncated?: boolean;
  truncated_fields?: string[];
}

/** A finalidade do dado do flow, no `data` do webhook. */
export type WebhookDataPurpose = 'identity' | 'age_assurance';
/** O grau de risco do servico na afericao de idade. */
export type AgeRiskTier = 'high' | 'moderate';
/** O metodo que decidiu a idade na afericao de idade. */
export type AgeMethod = 'facial_estimation' | 'document' | 'manual_review';

/** As afirmacoes que a pessoa pode revelar uma a uma no atestado de humano verificado. */
export type AttestationDisclosableClaim = 'sub' | 'liveness' | 'unique_in_service' | 'legal_age';

/**
 * O bloco `attestation` do `data` do webhook (atestado de humano verificado). `issued` vem sempre.
 * Emitido (`issued: true`): `sd_jwt` e o atestado SD-JWT VC compacto (`format: 'dc+sd-jwt'`), com `vct`,
 * `kid`, `issued_at` e `expires_at` do token (no maximo 24 horas), `reissue_until` (ate quando um token novo
 * sai pelo replay do webhook ou pelo painel, 180 dias desde a verificacao) e `disclosable`; sem chave de
 * assinatura na entrega, ou com a janela encerrada, `sd_jwt` vem `null` com `reason`. Nao emitido
 * (`issued: false`): so `reason`.
 * Confira o token com `verifyHumanAttestation`. `reason` e texto ABERTO: trate o desconhecido como "nao
 * emitido".
 */
export interface WebhookAttestation {
  issued: boolean;
  reason?: string | null;
  id?: string;
  format?: 'dc+sd-jwt';
  sd_jwt?: string | null;
  vct?: string;
  kid?: string;
  issued_at?: string;
  expires_at?: string;
  reissue_until?: string;
  disclosable?: AttestationDisclosableClaim[];
}

/** Por que um alerta de monitoramento foi entregue sem cobranca. Lista FECHADA. */
export type WebhookBillingWaived = 'above_volume' | 'no_credit' | 'rule_anomaly';

/** O bloco `billing` do `data` do webhook. */
export interface WebhookBilling {
  waived: WebhookBillingWaived;
}

/** Envelope entregue ao seu endpoint. Deduplique pelo `id`. */
export interface WebhookEnvelope {
  id: string;
  schema_version: number;
  event: WebhookEventType;
  livemode: boolean;
  created: string;
  data: WebhookData;
}

/**
 * PLD/FT: o aviso de que o monitoramento SELECIONOU uma operacao ou situacao (Circular BCB
 * 3.978/2020, art. 39). Carga MINIMA e SIGILOSA (Lei 9.613/1998, art. 11, II): nenhuma evidencia,
 * valor ou operacao. Nao de ciencia ao titular. O caso completo fica no painel.
 */
export interface PldAlertWebhookData {
  object: 'pld_alert';
  /** Id do alerta (plda_ + ULID). */
  id: string;
  /** O identificador do titular no SEU sistema. */
  reference_id: string;
  severity: PldAlertSeverity;
  /** analysis: pede analise no prazo; objective: comunicacao objetiva da norma; unsc: providencia imediata. */
  kind: PldAlertKind;
  /** Itens da norma que a selecao atende. */
  items: string[];
  /** Fundamento legal por extenso. */
  basis: string;
  selected_at: string;
  deadlines: Array<{ id: string; due_at: string }>;
  /** Caminho do alerta no painel da UNIFOKAL. */
  dashboard_path: string;
}
export type PldAlertSeverity = 'medium' | 'high' | 'critical';
export type PldAlertKind = 'analysis' | 'objective' | 'unsc';

/** Envelope do aviso `pld.alert.created`. Mesma assinatura e headers dos eventos de verificacao. */
export interface PldAlertWebhookEnvelope {
  id: string;
  schema_version: number;
  event: 'pld.alert.created';
  livemode: boolean;
  created: string;
  data: PldAlertWebhookData;
}

/**
 * Prova de humano: a passkey do titular virou ATIVA (`passkey.bound`) ou foi REVOGADA (`passkey.revoked`).
 * O `passkey.bound` e o aviso de vinculo de autenticador que o titular deve receber por canal
 * independente (NIST SP 800-63B-4, 4.1.2.1): repasse a ele. Campo novo pode surgir sem subir
 * `schema_version`: nao rejeite chave desconhecida.
 */
export interface PasskeyWebhookData {
  object: 'passkey';
  /** Id da passkey (spk_ + ULID). */
  passkey_id: string;
  /** O identificador do titular no SEU sistema. */
  reference_id: string;
  environment: 'sandbox' | 'production';
  status: PasskeyWebhookStatus;
  /** Como a chave foi vinculada. */
  bound_by: PasskeyBoundBy | null;
  /** A garantia que a chave carrega: a identidade provada no vinculo, ou so a presenca. */
  assurance: PasskeyAssurance | null;
  backup_eligible: boolean;
  backup_state: boolean;
  /** A chave vive so no aparelho (o contrario de `backup_eligible`). */
  device_bound: boolean;
  activated_at: string | null;
  /** A verificacao que vinculou a chave. */
  verification_id: string | null;
  /** So no `passkey.bound`: o vinculo veio de uma recuperacao por nova prova. */
  recovery?: boolean;
  /** So no `passkey.revoked`. */
  revoked_at?: string | null;
  /** So no `passkey.revoked`. */
  revoke_reason?: PasskeyRevokeReason | null;
}
export type PasskeyWebhookStatus = 'active' | 'revoked';
export type PasskeyBoundBy = 'registration' | 'presence' | 'existing_key' | 'reject';
export type PasskeyAssurance = 'identity' | 'presence';
export type PasskeyRevokeReason = 'dashboard' | 'erasure' | 'recovery';

export type PassiveLivenessStatus = 'approved' | 'declined' | 'recapture' | 'review';
export type PassiveLivenessBand = 'real' | 'ambiguous' | 'spoof';
export type PassiveLivenessEvidenceLevel = 'sequence' | 'single_image';
export type PassiveLivenessMatchStatus = 'match' | 'no_match' | 'not_requested' | 'unavailable';
export type PassiveLivenessWarningCode =
  | 'no_face_detected'
  | 'multiple_faces'
  | 'low_face_quality'
  | 'presentation_attack'
  | 'liveness_ambiguous'
  | 'face_mismatch'
  | 'match_reference_missing'
  | 'single_image_evidence'
  | 'face_in_blocklist';
export type PassiveLivenessWarningSeverity = 'error' | 'warning' | 'info';

/**
 * Prova de vida passiva por uma selfie (modulo `passive_liveness`). Score e similaridade so chegam ao seu servidor
 * (webhook e GET com sk_), nunca ao widget. Sem idade e sem genero.
 */
export interface PassiveLivenessData {
  /** `null`: o laudo de que o status dependia saiu com a redacao de 180 dias (schema_version 4). */
  status: PassiveLivenessStatus | null;
  liveness: {
    /** 0 a 100. */
    score: number | null;
    band: PassiveLivenessBand | null;
    calibration_version: string | null;
    /** `sequence`: a sequencia de quadros chegou e a selfie foi confirmada no mesmo laudo. */
    evidence_level: PassiveLivenessEvidenceLevel | null;
  };
  face: {
    count: number | null;
    /** 0 a 100. */
    quality: number | null;
    /** [x, y, largura, altura]. */
    bbox: number[] | null;
  };
  match: {
    status: PassiveLivenessMatchStatus | null;
    /** 0 a 100. */
    similarity: number | null;
    reference: 'document' | null;
  };
  warnings: { code: PassiveLivenessWarningCode; severity: PassiveLivenessWarningSeverity }[];
}

// o bloco `data` do check `credit_decision` (schema CreditDecisionData do golden).
/** A decisao de credito da politica. */
export type CreditDecisionValue = 'approved' | 'review' | 'declined';
/** Catalogo fechado de motivos da decisao de credito (espelho do REASON_CATALOG do motor). */
export type CreditReasonCode =
  | 'ineligible_age'
  | 'minor_requires_emancipation_proof'
  | 'registration_void'
  | 'registration_irregular'
  | 'identity_data_unverified'
  | 'company_inactive'
  | 'company_void'
  | 'bank_debt_overdue_90'
  | 'bank_debt_written_off'
  | 'bankruptcy_or_reorganization'
  | 'negative_record_active'
  | 'protest_active'
  | 'bank_debt_overdue_recent'
  | 'bounced_check'
  | 'income_unverified'
  | 'public_debt_active'
  | 'cadin_record_active'
  | 'source_unavailable'
  | 'source_blocked'
  | 'source_declined'
  | 'limit_not_computed'
  | 'income_not_corroborated'
  | 'income_document_inconsistent'
  | 'income_document_reused'
  | 'income_document_missing'
  | 'employer_inactive'
  | 'group_public_debt'
  | 'certificate_positive'
  | 'client_relationship_overdue'
  | 'uploaded_report_inconsistent'
  | 'positive_record_late_payments'
  | 'residual_income_below_minimum'
  | 'capacity_insufficient'
  | 'debt_service_high'
  | 'bureau_score_below_cutoff'
  | 'bureau_score_unavailable'
  | 'bureau_pd_above_cutoff'
  | 'bureau_sources_disagree'
  | 'scorecard_below_cutoff'
  | 'bureau_file_not_found'
  | 'lawsuit_as_defendant'
  | 'inquiries_recent_high'
  | 'stopped_check'
  | 'bureau_recommendation_negative'
  | 'open_finance_loans_past_due'
  | 'open_finance_overdraft'
  | 'open_finance_commitment_high'
  | 'open_finance_cash_flow'
  | 'open_finance_holder_mismatch'
  | 'open_finance_not_shared'
  | 'sanctions_listed'
  | 'politically_exposed_review'
  | 'bureau_suggested_limit_below_request'
  | 'matrix_outcome'
  | 'client_model_below_cutoff'
  | 'client_model_unavailable'
  | 'house_score_below_cutoff'
  | 'house_score_unavailable'
  | 'term_above_policy'
  | 'limit_above_policy';
// open_finance (item 176): a renda regular das contas que o titular conectou pelo Open Finance, com a titularidade conferida.
export type CreditIncomeBasisSource = 'declared' | 'presumed' | 'documented' | 'open_finance';
// skipped: o plano de fontes da politica nao consultou a fonte (decisao ja determinada, teto de custo ou de tempo).
export type CreditSourceStatus = 'delivered' | 'not_found' | 'unavailable' | 'blocked' | 'declined' | 'skipped';
export type CreditSourceOrigin =
  | 'bureau'
  | 'central_bank'
  | 'notary'
  | 'federal_debt'
  | 'cadin'
  | 'own_base'
  | 'account_holder_upload'
  // O servidor do proprio cliente.
  | 'client_provided'
  // o tribunal do processo, a fazenda estadual e a Justica do Trabalho das certidoes, e o orgao da lista publica.
  | 'court'
  | 'state_tax'
  | 'labor_court'
  | 'public_registry'
  // as contas que o proprio titular conectou pelo Open Finance, com o consentimento dele.
  | 'account_holder_consent';

export interface CreditDecisionReason {
  code: CreditReasonCode | null;
  /** O motivo em portugues claro, para o titular. Sem limiar, sem peso. */
  text: string | null;
}

export interface CreditDecisionCapacity {
  income_basis_source: CreditIncomeBasisSource | null;
  /** Comprometimento da renda com a nova parcela, em pontos-base. */
  dsr_after_bps: number | null;
  /** Renda livre depois da nova parcela, em centavos. */
  residual_income_cents: number | null;
}

export interface CreditDecisionSource {
  module: string | null;
  /** A situacao desta familia de informacao. */
  status: CreditSourceStatus | null;
  origin: CreditSourceOrigin | null;
  base_date: string | null;
  /**
   * a situacao da FONTE (igual em toda entrada do mesmo `module`); `skipped` = o plano de fontes da sua politica
   * nao a consultou. null em decisao gravada antes do campo.
   */
  state?: CreditSourceStatus | null;
  /**
   * true quando a fonte foi de fato consultada nesta analise (respondeu ou foi perguntada e nao respondeu); false
   * quando a resposta e de uma analise anterior, e uma consulta reaproveitada dentro do prazo da familia, ou o pedido
   * nunca saiu. null em decisao gravada antes do campo.
   */
  consulted?: boolean | null;
  /**
   * o que esta analise gastou com a fonte pelo preco da sua tabela, a mesma conta de `evaluation.spent_cents`:
   * o preco do modulo quando a fonte respondeu nesta analise (inclusive sem dado legivel, ou reaproveitada dentro do prazo
   * da familia), o preco por documento vezes os documentos cobrados num documento do titular; 0 quando nao respondeu, e
   * de uma analise anterior ou nada foi cobrado; null quando o preco nao se resolveu. Some por `module`, nunca por
   * entrada. A cobranca efetiva e a do extrato (o sandbox nao cobra).
   */
  price_cents?: number | null;
}

/** toda nota ou probabilidade de inadimplencia que um biro entregou a analise; o numero e do biro. */
export interface CreditBureauScoreReading {
  source_module: string | null;
  score: number | null;
  pd_bps: number | null;
  pd_low_bps: number | null;
  pd_high_bps: number | null;
  horizon_months: number | null;
  band: string | null;
  model: string | null;
  origin_name: string | null;
  base_date: string | null;
}

/** O horizonte que o biro declara para a probabilidade de inadimplencia. */
export type CreditPdHorizonClass = '6m' | '12m' | 'unknown';
/** Como a sua politica escolheu entre os biros de uma classe de horizonte. */
export type CreditPdFusionRule = 'max' | 'min' | 'median_upper' | 'priority';

/** a probabilidade de uma classe, nomeando o UM biro cujo numero ela e. */
export interface CreditBureauPdLine {
  horizon_class: CreditPdHorizonClass | null;
  bps: number | null;
  rule: CreditPdFusionRule | null;
  source_module: string | null;
  origin_name: string | null;
  base_date: string | null;
  sources_count: number | null;
  dispersion_bps: number | null;
}

/** a probabilidade que a politica leu (`read`) e a escolhida em cada horizonte (`classes`). */
export interface CreditBureauPd {
  read: CreditBureauPdLine | null;
  classes: CreditBureauPdLine[];
}

/** Por que a avaliacao do plano de fontes parou. */
export type CreditPlanStopReason = 'decided' | 'cost_cap' | 'latency_budget' | 'plan_complete';
/** Por que o plano de fontes nao consultou uma fonte. */
export type CreditPlanSkipCause = 'not_read' | 'decided' | 'variant_delivered' | 'run_if' | 'latency_budget' | 'cost_cap_reached';

/** como rodou o plano de fontes da sua politica. */
export interface CreditEvaluation {
  stages_run: number | null;
  stop_reason: CreditPlanStopReason | null;
  spent_cents: number | null;
  cost_cap_cents: number | null;
  latency_budget_ms: number | null;
  skipped: { module: string | null; cause: CreditPlanSkipCause | null }[];
}

/** champion = a política vigente; challenger_1 a challenger_4 = as desafiantes (até cinco versões); challenger = a desafiante única de um teste anterior. */
export type CreditExperimentArm = 'champion' | 'challenger' | 'challenger_1' | 'challenger_2' | 'challenger_3' | 'challenger_4';

/** o braco do experimento A/B da sua politica que decidiu a analise. */
export interface CreditExperiment {
  id: string | null;
  arm: CreditExperimentArm | null;
}

export type CreditBureauRecommendationLevel = 'not_recommended' | 'caution' | 'recommended';

/** a recomendacao de um biro; explicacao e revisao, nunca aprova, recusa ou sobe limite. */
export interface CreditBureauRecommendation {
  source_module: string | null;
  level: CreditBureauRecommendationLevel | null;
  origin_name: string | null;
  base_date: string | null;
}

/** Uma categoria de informacao que pesou num resultado da tabela de pontos da politica, com como contestar o dado. */
export interface CreditExplanationElement {
  text: string | null;
  contest: string[];
}

export interface CreditExplanationReason {
  code: CreditReasonCode | null;
  text: string | null;
  /** Como contestar o dado por tras do motivo, um texto por origem. */
  contest: string[];
  /** true quando o motivo recusou ou cortou o limite; null em decisao gravada antes do campo. */
  adverse?: boolean | null;
  /**
   * Num motivo da tabela de pontos: ate tres categorias que mais pesaram, nunca os pontos nem o corte. Em
   * `sanctions_listed`: cada cadastro publico de sancoes que traz o nome do titular, com o orgao que o mantem.
   */
  elements?: CreditExplanationElement[];
}

export interface CreditExplanationSource {
  origin: CreditSourceOrigin | null;
  origin_name: string | null;
  base_date: string | null;
  contest: string | null;
}

/** A explicacao para o titular: por categoria de criterio, nunca a regra literal. */
export interface CreditExplanation {
  /** Ate quatro motivos principais (recusa, depois revisao, depois corte do limite); a lista completa fica em `reasons`. */
  reasons: CreditExplanationReason[];
  sources: CreditExplanationSource[];
  /**
   * Quando um banco de dados de credito respondeu a consulta: o direito de consultar de graca, no gestor, as informacoes e
   * a nota (Lei 12.414, art. 5, II). null quando nenhum respondeu ou em decisao gravada antes do campo.
   */
  free_access?: string | null;
  /** Como o titular pede a revisao da decisao. */
  review: string | null;
  /** A origem da decisao contada ao titular: a politica (engine) ou uma pessoa da sua equipe (desk). */
  decided_by?: 'engine' | 'desk';
  /** O motivo da mesa em texto claro; null quando a politica decidiu. */
  desk_reason?: string | null;
  /** as categorias de informacao das fontes que responderam e que a sua politica leu (Lei 12.414, art. 5, IV). */
  elements_considered?: string[];
  /** o consulente, a sua organizacao (Lei 12.414, art. 2, V). */
  inquirer?: string | null;
  /** o agente financiador (CDC, art. 54-D, III); igual ao consulente por padrao. */
  creditor?: string | null;
  /** como e em quanto tempo o titular recebe a revisao (Decreto 9.936/2019, art. 19). */
  review_terms?: CreditReviewTerms | null;
}

/** o canal de atendimento ao titular que a sua organizacao cadastrou. */
export interface CreditHolderContact {
  text: string | null;
  url: string | null;
  email: string | null;
  phone: string | null;
}

/** os termos da revisao pedida pelo titular ao consulente. */
export interface CreditReviewTerms {
  text: string | null;
  channel: CreditHolderContact | null;
  deadline_business_days: number | null;
}

/** O score do biro que entrou na analise: numero do biro, rotulado como dele, nunca da UNIFOKAL. */
export interface CreditBureauScore {
  source_module: string | null;
  score: number | null;
  scale_min: number | null;
  scale_max: number | null;
  pd_bps: number | null;
  band: string | null;
  origin_name: string | null;
  base_date: string | null;
}

/** a faixa ordinal do Score UNIFOKAL (0 a 300, 301 a 500, 501 a 700, 701 a 1000); nunca um percentual de atraso. */
export type HouseScoreBand = 'high_risk' | 'moderate_risk' | 'low_risk' | 'very_low_risk';
/** o primeiro criterio minimo para pontuar que falhou. */
export type HouseScoreUnscoredReason = 'registration_void' | 'registry_unavailable' | 'no_bureau' | 'thin_file';

/** uma caracteristica que tirou pontos do Score UNIFOKAL. */
export interface HouseScoreFactor {
  /** O codigo da caracteristica na tabela publicada. */
  code: string | null;
  /** A caracteristica e o atributo lido, em portugues. */
  text: string | null;
  points_lost: number | null;
  /** true quando a fonte nao entregou o fato e valeram os pontos de falta. */
  missing: boolean | null;
}

/** uma caracteristica no melhor atributo, das de maior peso. */
export interface HouseScoreHelped {
  code: string | null;
  text: string | null;
}

/**
 * o Score UNIFOKAL, de 0 a 1000, calculado por tabela de pontos publicada e versionada. Ordena o risco; nao e
 * probabilidade de inadimplencia. Sem pontuacao, `value` e null e `unscored_reason` diz por que.
 */
export interface HouseScore {
  value: number | null;
  band: HouseScoreBand | null;
  /** O cartao do metodo (`house-pf-v1`, `house-pj-v1`). */
  version: string;
  /** `hscard_` + sha256 do cartao. */
  method_hash: string;
  /** Soma dos pesos das caracteristicas observadas sobre 1000, em pontos-base; null sem pontuacao. */
  coverage_bps: number | null;
  /** Ate quatro caracteristicas que mais tiraram pontos. */
  factors: HouseScoreFactor[];
  /** Ate duas caracteristicas no melhor atributo. */
  helped: HouseScoreHelped[];
  unscored_reason: HouseScoreUnscoredReason | null;
}

/**
 * Bloco `data` do check `credit_decision` (analise de credito), so com o check `approved` e as fontes terminais. A
 * decisao de credito e `decision`, nunca o `outcome` do check. Dois numeros de risco, cada um rotulado como de quem o calculou: o do biro
 * (`bureau_score`, `bureau_scores`), rotulado como dele, e o Score UNIFOKAL (`house_score`), por metodo publicado, que
 * le entre os seus fatos a probabilidade de atraso publicada pelo gestor. Sem limiar nem peso das regras da sua
 * politica, nem fornecedor.
 */
export interface CreditDecisionData {
  /** cda_... */
  analysis_id: string | null;
  decision: CreditDecisionValue | null;
  reasons: CreditDecisionReason[];
  limit_cents: number | null;
  installment_max_cents: number | null;
  capacity: CreditDecisionCapacity | null;
  sources: CreditDecisionSource[];
  policy_version: string | null;
  engine_version: string | null;
  explanation: CreditExplanation | null;
  /** a comunicacao ao titular pronta para entregar, em portugues; null em decisao gravada antes do campo. */
  notice_text?: string | null;
  /** Quem decidiu: a politica (engine) ou uma pessoa da sua equipe na mesa de credito (desk, nova revisao do check). */
  decided_by?: 'engine' | 'desk';
  /** O motivo da mesa, do catalogo fechado; null quando a politica decidiu. */
  desk_reason?: { code: string | null; text: string | null } | null;
  /** o score do biro que entrou na analise; null quando nenhuma fonte do flow trouxe score. */
  bureau_score?: CreditBureauScore | null;
  /** toda nota ou probabilidade que um biro entregou; vazio quando nenhum entregou. */
  bureau_scores?: CreditBureauScoreReading[];
  /** de quem e cada probabilidade que a decisao leu; null quando nenhum biro entregou probabilidade. */
  bureau_pd?: CreditBureauPd | null;
  /** como rodou o plano de fontes; null quando a politica nao tem plano ou a analise foi fechada pela varredura de reserva. */
  evaluation?: CreditEvaluation | null;
  /** o braco do experimento A/B que decidiu; null fora de experimento. */
  experiment?: CreditExperiment | null;
  /** as recomendacoes dos biros; vazio quando nenhum recomendou. */
  bureau_recommendations?: CreditBureauRecommendation[];
  /** o Score UNIFOKAL com o cartao da politica que decidiu; null em decisao gravada antes do campo. */
  house_score?: HouseScore | null;
}

// o bloco `data` dos modulos de documento do titular (schemas
// IncomeProofCheckData, EmploymentProofCheckData e EmployerCheckCheckData do golden). Campo novo pode surgir: ignore.
/** A situacao da leitura do documento do titular. */
export type DocumentReadStatus = 'delivered' | 'declined' | 'unreadable' | 'unavailable' | 'pending' | 'not_found';
/** verified = conferido na fonte oficial pela sua equipe, ou holerite assinado (ICP-Brasil) por emissor independente do titular; coherent = fecha, sem conferencia; inconsistent = revisao. */
export type DocumentAuthenticityLevel = 'verified' | 'coherent' | 'inconsistent';
/** A renda declarada contra a documentada, na mesma base. */
export type DeclaredIncomeStatus = 'corroborated' | 'below_declared' | 'not_comparable';
export type DocumentHolderMatch = 'match' | 'mismatch' | 'not_printed';
export type IssuerSignature = 'issuer_signed' | 'not_issuer_signed' | 'not_checked' | 'absent';
export type PayslipNetSeen = 'seen' | 'not_seen' | 'not_comparable';
/** Os tipos de documento de renda que o flow aceita. */
export type IncomeDocumentType = 'payslip' | 'benefit_statement' | 'tax_return' | 'bank_statement';
/** Catalogo fechado de achados do documento (cada um com o que prova e o que nao prova, na doc publica). */
export type DocumentFindingCode =
  | 'amount_signs_does_not_close'
  | 'arithmetic_does_not_close'
  | 'balance_does_not_close'
  | 'certificate_expired'
  | 'dates_does_not_close'
  | 'fgts_does_not_close'
  | 'holder_mismatch'
  | 'holder_not_printed'
  | 'injection_suspected_text'
  | 'issuer_inactive'
  | 'issuer_linked_to_holder'
  | 'issuer_not_checked'
  | 'issuer_signature_valid'
  | 'loan_within_deductions_does_not_close'
  | 'payslip_net_not_in_statement'
  | 'pdf_incremental_update'
  | 'receipt_does_not_close'
  | 'remunerations_does_not_close'
  | 'reused_other_subject'
  | 'source_check_does_not_match'
  | 'statement_dates_does_not_close'
  | 'text_normalization_changed'
  | 'totals_does_not_close'
  | 'transaction_ids_does_not_close'
  | 'validity_does_not_close'
  | 'year_does_not_close';

/** Um documento de renda enviado. O ilegivel traz so kind, status e unreadable_reason. */
export interface IncomeProofDocument {
  kind: IncomeDocumentType | null;
  status: 'read' | 'unreadable';
  unreadable_reason?: string | null;
  authenticity_level?: DocumentAuthenticityLevel | null;
  findings?: DocumentFindingCode[];
  competence?: string | null;
  tax_year?: number | null;
  gross_cents?: number | null;
  net_cents?: number | null;
  payroll_loan_cents?: number | null;
  monthly_income_cents?: number | null;
  income_basis?: 'net' | 'gross' | null;
  declared_income_status?: DeclaredIncomeStatus | null;
  holder_match?: DocumentHolderMatch | null;
  issuer_cnpj?: string | null;
  source_check_available?: boolean;
  issuer_signature?: IssuerSignature;
  /** So no extrato bancario: o periodo impresso. */
  period?: { start: string | null; end: string | null } | null;
  /** So no extrato bancario: se o liquido do holerite do mesmo pedido aparece como credito. */
  payslip_net_seen?: PayslipNetSeen | null;
}

/** Bloco data do check `income_proof`. Nunca transacao, saldo, contraparte, nome ou CPF impresso. */
export interface IncomeProofCheckData {
  income: {
    status: DocumentReadStatus;
    /** Com required all: os tipos aceitos que o titular nao enviou. */
    missing_types: IncomeDocumentType[];
    documents: IncomeProofDocument[];
  };
}

/** Bloco data do check `employment_proof` (CNIS ou CTPS Digital do titular). */
export interface EmploymentProofCheckData {
  employment: {
    status: DocumentReadStatus;
    record_kind: 'cnis' | 'ctps' | null;
    authenticity_level: DocumentAuthenticityLevel | null;
    findings: DocumentFindingCode[];
    holder_match: DocumentHolderMatch | null;
    current_link_since: string | null;
    links_12m: number | null;
    gap_months_12m: number | null;
    remuneration_last_cents: number | null;
    remuneration_median_6m_cents: number | null;
    remuneration_is_contribution_salary: boolean | null;
    payslip_matches_record: boolean | null;
    source_check_available: boolean;
  };
}

/** Um relatorio do Registrato enviado pelo titular. O ilegivel traz so kind, status e unreadable_reason. */
export interface RegistratoReportDocument {
  kind: 'registrato_scr' | 'registrato_ccf' | null;
  status: 'read' | 'unreadable';
  unreadable_reason?: string | null;
  authenticity_level?: DocumentAuthenticityLevel | null;
  findings?: DocumentFindingCode[];
  holder_match?: DocumentHolderMatch | null;
  issued_on?: string | null;
  base_date?: string | null;
  /** Ultimo dia em que o Banco Central confere o relatorio (6 meses da emissao). */
  checkable_until?: string | null;
  source_check_available?: boolean;
}

/** Bloco data do check `registrato_report` (relatorios do Registrato do titular; nunca uma instituicao). */
export interface RegistratoReportCheckData {
  registrato: {
    status: DocumentReadStatus;
    documents: RegistratoReportDocument[];
    bank_debt: {
      base_date: string | null;
      institutions: number | null;
      to_mature_cents: number | null;
      overdue_cents: number | null;
      written_off_cents: number | null;
      credit_limit_cents: number | null;
    } | null;
    bounced_checks: { occurrences: number | null; last_occurrence_on: string | null } | null;
  };
}

/** O relatorio do Cadin federal enviado pelo titular (item 131). O ilegivel traz so kind, status e unreadable_reason. */
export interface CadinReportDocument {
  kind: 'cadin_report' | null;
  status: 'read' | 'unreadable';
  unreadable_reason?: string | null;
  authenticity_level?: DocumentAuthenticityLevel | null;
  findings?: DocumentFindingCode[];
  holder_match?: DocumentHolderMatch | null;
  issued_on?: string | null;
  source_check_available?: boolean;
}

/** Bloco data do check `credit_cadin` (o Cadin federal que o titular emitiu na PGFN; nunca o numero de inscricao). */
export interface CadinReportCheckData {
  cadin: {
    status: DocumentReadStatus;
    documents: CadinReportDocument[];
    federal: {
      situation: 'regular' | 'irregular' | null;
      records: number | null;
      creditors: string[];
      authenticity_level: DocumentAuthenticityLevel | null;
    } | null;
  };
}

/** Uma certidao enviada pela empresa. A ilegivel traz so kind, status e unreadable_reason. */
export interface CertificateUploadDocument {
  kind: 'federal_tax_certificate' | 'fgts_certificate' | 'labor_debt_certificate' | null;
  status: 'read' | 'unreadable';
  unreadable_reason?: string | null;
  /** A situacao impressa; positiva com efeito de negativa vale como negativa; o CRF so existe regular. */
  certificate_status?: 'negative' | 'positive' | 'positive_with_negative_effect' | 'regular' | null;
  authenticity_level?: DocumentAuthenticityLevel | null;
  findings?: DocumentFindingCode[];
  holder_match?: DocumentHolderMatch | null;
  issued_on?: string | null;
  /** Vencida, a certidao fica no nivel inconsistent. */
  valid_until?: string | null;
  source_check_available?: boolean;
}

/** Bloco data do check `certificate_upload` (certidoes da empresa; nunca o numero em si). */
export interface CertificateUploadCheckData {
  certificate: {
    status: DocumentReadStatus;
    documents: CertificateUploadDocument[];
  };
}

/** Bloco data do check `employer_check` (o empregador pela base aberta do CNPJ). */
export interface EmployerCheckCheckData {
  employer: {
    status: DocumentReadStatus;
    cnpj: string | null;
    registry_status: string | null;
    age_months: number | null;
    size: string | null;
    /** Divida ativa da Uniao como devedor principal (base aberta da PGFN); null = nao lido. */
    public_debt_principal_cents?: number | null;
    labor_debt_certificate?: 'clear' | 'positive_with_negative_effect' | 'positive' | null;
    fgts_regular?: boolean | null;
  };
}

/** A situacao do grupo economico (`unavailable` = nao lido, nunca "sem grupo"). */
export type CompanyGroupDataStatus = 'delivered' | 'unavailable';
/** O teto que cortou o grafo do grupo. */
export type CompanyGroupTruncation = 'nodes' | 'fanout' | 'read' | 'deadline';

/** Bloco data do check `company_group` (grupo economico pelos socios em comum; so raizes de CNPJ e numeros). */
export interface CompanyGroupCheckData {
  status: CompanyGroupDataStatus;
  reason?: string | null;
  roots?: string[];
  max_depth?: number | null;
  depth?: number | null;
  truncated_by?: CompanyGroupTruncation | null;
  graph_complete?: boolean;
  companies_count?: number | null;
  active_count?: number | null;
  cancelled_count?: number | null;
  unfit_count?: number | null;
  opened_12m_count?: number | null;
  public_debt_companies_count?: number | null;
  public_debt_principal_cents?: number | null;
  base_date?: string | null;
}

/** Os tipos de mudanca do monitoramento continuo de credito (catalogo fechado). */
export type CreditMonitoringChangeKind =
  | 'negative_new'
  | 'negative_cleared'
  | 'negative_count_increased'
  | 'negative_count_decreased'
  | 'negative_sum_increased'
  | 'negative_sum_decreased'
  | 'protest_new'
  | 'protest_cleared'
  | 'public_debt_new'
  | 'public_debt_cleared'
  | 'registry_status_changed'
  | 'simples_excluded'
  | 'certificate_expiring'
  | 'certificate_expired'
  | 'certificate_positive';

/** Um lado da mudanca: contagem, soma, situacao e validade (nunca o credor). */
export interface CreditMonitoringChangeSide {
  count?: number | null;
  amount_cents?: number | null;
  status?: string | null;
  valid_until?: string | null;
}

/** Uma mudanca de borda vista pelo ciclo. `shape_unverified` = so contagem e total (nunca `negative_new`). */
export interface CreditMonitoringChange {
  kind: CreditMonitoringChangeKind;
  module: string;
  at: string;
  coverage?: 'verified' | 'shape_unverified' | null;
  certificate?: 'federal_tax' | 'fgts' | 'labor_debt' | null;
  before: CreditMonitoringChangeSide;
  after: CreditMonitoringChangeSide;
}

/** Bloco data do check `credit_monitoring` (a verificacao filha do ciclo, evento `verification.credit_monitoring`). */
export interface CreditMonitoringCheckData {
  credit_monitoring: {
    analysis_id: string | null;
    origin_verification_id: string | null;
    rail: 'reconcile' | 'own_base' | null;
    changes: CreditMonitoringChange[];
    sources: Array<{ module: string; status: 'delivered' | 'not_found' | 'unavailable' }>;
  };
}

/** Status da leitura da base do cliente como fonte do credito. */
export type ClientCreditSourceStatus = 'delivered' | 'not_customer' | 'unavailable' | 'withheld';

/** Bloco data do check `client_credit_source` (a base do cliente no credito): so o status, nunca os valores. */
export interface ClientCreditSourceCheckData {
  client_credit_source: { status: ClientCreditSourceStatus };
}

/** A decisao do token de rosto. */
export type FaceTokenDecision = 'new' | 'returning' | 'inconclusive';

/**
 * Bloco data do check `face_token` (token de rosto, so prova de vida e selfie). O token e o `returning` so saem com a
 * verificacao aprovada; null nunca se guarda nem se compara.
 */
export interface FaceTokenCheckData {
  decision: FaceTokenDecision | null;
  /** `fct_` + 26 caracteres, so com a verificacao aprovada. */
  face_token: string | null;
  returning: boolean | null;
}

/**
 * Bloco data do check `esignature_qualified` (assinatura qualificada ICP-Brasil): o pedido de assinatura da sessao NA
 * HORA da decisao, ou null quando a sessao nao tem pedido (ele nasce so com a verificacao aprovada). Nunca o
 * certificado, o CPF nem o prestador. O desfecho chega pelos eventos `esignature.qualified_*` (separe com
 * `isEsignatureQualifiedEvent`) e o estado de agora sai de `esignature.getRequest(id)`.
 */
export interface EsignatureQualifiedCheckData {
  esignature_qualified: { id: string; status: EsignatureRequestStatus } | null;
}

/**
 * Bloco data do check `open_finance`: sempre null. O passo do titular acontece DEPOIS da decisao aprovada; a conexao, o
 * indicador e o desfecho saem por `GET /v1/open-finance/connections/{id}` e pelos eventos `open_finance.*`.
 */
export interface OpenFinanceCheckData {
  open_finance: null;
}

/** O schema do bloco `data` de cada modulo com formato publicado (o resto e aberto). */
export interface CheckDataByModule {
  pep_sanctions: ScreeningCheckData;
  passive_liveness: PassiveLivenessData;
  credit_decision: CreditDecisionData;
  income_proof: IncomeProofCheckData;
  employment_proof: EmploymentProofCheckData;
  registrato_report: RegistratoReportCheckData;
  certificate_upload: CertificateUploadCheckData;
  credit_cadin: CadinReportCheckData;
  employer_check: EmployerCheckCheckData;
  company_group: CompanyGroupCheckData;
  credit_monitoring: CreditMonitoringCheckData;
  client_credit_source: ClientCreditSourceCheckData;
  face_token: FaceTokenCheckData;
  esignature_qualified: EsignatureQualifiedCheckData;
  open_finance: OpenFinanceCheckData;
}

/** Envelope do `passkey.bound` e do `passkey.revoked`. Mesma assinatura e headers dos eventos de verificacao. */
export interface PasskeyWebhookEnvelope {
  id: string;
  schema_version: number;
  event: 'passkey.bound' | 'passkey.revoked';
  livemode: boolean;
  created: string;
  data: PasskeyWebhookData;
}

/**
 * Prova de humano: o titular disse "Nao reconheco este pedido" na pagina do ato. A recusa NAO e
 * autenticada: pare o ato, sem tratar como prova de fraude.
 */
export interface ActRejectedWebhookData {
  object: 'act';
  /** A sessao de prova (vs_ + ULID). */
  session_id: string;
  reference_id: string | null;
  /** O kind do ato (`presence_confirmation` quando a sessao nao trouxe ato). */
  act_kind: string;
  act_external_id: string | null;
  /** O digest act-v1 da criacao, o mesmo do `verification.completed` (`data.act.digest`). */
  act_digest: string | null;
  /** So na recusa de um link de confirmacao fora de banda. */
  purpose?: 'confirmation';
  rejected_at: string;
  authenticated: false;
}

/** Envelope do `act.rejected`. Mesma assinatura e headers dos eventos de verificacao. */
export interface ActRejectedWebhookEnvelope {
  id: string;
  schema_version: number;
  event: 'act.rejected';
  livemode: boolean;
  created: string;
  data: ActRejectedWebhookData;
}

/**
 * Autenticacao do usuario final: um fato de um usuario da sua autenticacao. Corpo minimo: nunca e-mail, telefone,
 * IP ou metadado privado. Campo novo pode surgir sem subir `schema_version`: nao rejeite chave desconhecida.
 */
export interface UserAuthWebhookData {
  object: 'user';
  /** O usuario final (usr_ + ULID). */
  user_id: string;
  /** O identificador no SEU sistema, lido da conta no envio. Fora do `user.deleted`. */
  external_id?: string | null;
  /** Fora do `user.deleted`. */
  status?: 'pending' | 'active' | 'locked' | 'disabled' | null;
  /** So no `user.deleted`: a sua chamada DELETE, ou o apagamento do titular pela referencia. */
  reason?: 'api' | 'subject_erasure' | 'self_service';
  /** So no `auth.suspicious_sign_in`: as categorias do login fora do habitual. */
  reasons?: Array<'new_device' | 'impossible_travel' | 'risky_network' | 'failed_burst'>;
  occurred_at: string | null;
}

export type UserAuthWebhookEvent =
  | 'user.created'
  | 'user.updated'
  | 'user.deleted'
  | 'user.locked'
  | 'user.unlocked'
  | 'user.face_reenroll_authorized'
  | 'user.face_reenrolled'
  | 'auth.suspicious_sign_in'
  | 'auth.refresh_reuse_detected'
  | 'auth.compromised_password';

/** Envelope dos eventos do usuario final. Mesma assinatura e headers dos eventos de verificacao. */
export interface UserAuthWebhookEnvelope {
  id: string;
  schema_version: number;
  event: UserAuthWebhookEvent;
  livemode: boolean;
  created: string;
  data: UserAuthWebhookData;
}

/**
 * Os quatro eventos do pagamento por biometria: na webhook_url da criacao pela API ou, no pagamento da sessao do widget, no webhook do flow da sessao.
 * `pix_payment.refunded` chega so quando a instituicao iniciadora informa a devolucao do pedido; a devolucao feita no banco nao gera este evento.
 */
export type PixPaymentWebhookEvent =
  | 'pix_payment.succeeded'
  | 'pix_payment.failed'
  | 'pix_payment.expired'
  | 'pix_payment.refunded';

/**
 * Envelope dos eventos `pix_payment.*`. O `data` e o objeto `pix_payment` com `payer_url` null e o `status` do FATO que
 * o evento anuncia. Libere o pedido so pelo `pix_payment.succeeded` verificado: a volta do navegador nao prova pagamento.
 */
export interface PixPaymentWebhookEnvelope {
  id: string;
  schema_version: number;
  event: PixPaymentWebhookEvent;
  livemode: boolean;
  created: string;
  data: PixPayment;
}

/** Qualquer envelope que chega ao seu endpoint; separe pelo `event`. */
export type AnyWebhookEnvelope =
  | WebhookEnvelope
  | PldAlertWebhookEnvelope
  | PasskeyWebhookEnvelope
  | ActRejectedWebhookEnvelope
  | UserAuthWebhookEnvelope
  | PixPaymentWebhookEnvelope
  | PixDestinationWebhookEnvelope
  | EsignatureQualifiedWebhookEnvelope
  | IpBlockWebhookEnvelope
  | PixOwnershipWebhookEnvelope;

// ── Bloco `data` do check `pep_sanctions` (PEP e listas restritivas) ───────────
// Chega dentro de `check_details[]` (item com `module: 'pep_sanctions'`). O `check_details` continua
// `WebhookCheckDetail` aberto; estes tipos servem para anotar a LEITURA com um cast. Campo novo pode
// surgir sem subir `schema_version`: nao rejeite chave desconhecida.

/** Resumo de PEP derivado dos hits. As janelas contam do FIM DO EXERCICIO da funcao. */
export interface ScreeningPepStatus {
  /** Ha hit de PEP com a funcao em exercicio. */
  current: boolean;
  /** Deixou a funcao ha no maximo 1, 3 ou 5 anos. */
  last_1y: boolean;
  last_3y: boolean;
  last_5y: boolean;
  /** Descricao da funcao como a fonte oficial publica, so de hit por documento e forte. */
  roles: string[];
}

export interface ScreeningHit {
  /** Id ESTAVEL da lista (cgu_pep, cgu_ceis, ofac_sdn...). Programe contra este campo. */
  source: string;
  /** Rotulo legivel da lista. Pode mudar de texto. */
  list: string;
  matched_by: 'document' | 'name';
  strong: boolean;
  similarity: number;
  precision: number;
  listed_at: string | null;
  /** Fim do vinculo como a fonte publica; na lista de PEP, o fim do periodo de pessoa exposta. */
  left_at: string | null;
  current: boolean;
  entry_ref: string;
  /** So em hit de PEP: o fim do exercicio da funcao (null = em exercicio). */
  exercise_end?: string | null;
  /** So em hit de PEP: deixou a funcao e segue exposta pela carencia de 5 anos. */
  pep_in_grace_period?: boolean;
  /** So em hit por documento e forte. */
  details?: Record<string, unknown>;
}

export interface ScreeningWindows {
  d30: number;
  d90: number;
  d180: number;
  d365: number;
  d1825: number;
  total: number;
}

export interface ScreeningAggregates {
  total: number;
  pep: number;
  sanctions: number;
  strong: number;
  /** Por rotulo de lista; null = lista nao consultada nesta verificacao. */
  by_list: Record<string, number | null>;
  /** @deprecated Soma de PEP e sancao; prefira `sanction_windows` e `pep_windows`. */
  windows: ScreeningWindows;
  sanction_windows?: ScreeningWindows;
  pep_windows?: ScreeningWindows;
  pep_in_grace_period?: number;
  is_pep?: boolean;
  has_sanctions_br?: boolean;
  has_sanctions_intl?: boolean;
  worst_severity?: 'no_hit' | 'weak' | 'strong';
}

export interface ScreeningCheckData {
  /** null quando a evidencia saiu (prazo de 180 dias ou apagamento), com evidence_expired: true. Nunca leia null como false. */
  pep: boolean | null;
  /** null em verificacao decidida antes de o bloco existir. */
  pep_status: ScreeningPepStatus | null;
  flagged: boolean;
  matched_by: 'document' | 'name' | 'none';
  /**
   * Campo aberto: trate valor desconhecido. Em `pending`, diz por que a lista nao respondeu:
   * `dataset_stale`, `no_coverage`, `critical_source_disabled`, `subject_document_missing`,
   * `name_too_long` ou `identity_not_proven` (a verificacao nao comprovou que a pessoa presente e
   * a dona do documento; a lista nao foi consultada e o modulo nao foi cobrado). Com `pending`,
   * `pep` e `flagged` nao afirmam nada: leia o `reason`.
   */
  reason: string | null;
  hits: ScreeningHit[];
  hits_truncated: boolean;
  aggregates: ScreeningAggregates | null;
  policy: Record<string, unknown> | null;
  dataset_versions: Record<string, unknown> | null;
  /**
   * Aviso de cobertura pela causa: `partial` quando uma lista do catalogo estava desligada e nao foi
   * consultada. Convive com `approved`, nao baixa a nota e nao e evidencia contra o titular. null quando a
   * triagem nao chegou a consultar as listas (`pending`) e em verificacao decidida antes do campo existir.
   */
  coverage?: ScreeningCoverage | null;
  /** true quando a evidencia do check saiu: os campos que vinham dela saem null (a lista sai vazia). */
  evidence_expired?: boolean;
}

/** O aviso de cobertura do `pep_sanctions`: a faixa e as listas nao consultadas (id estavel). */
export interface ScreeningCoverage {
  band: 'complete' | 'partial';
  unavailable_sources: string[];
}

// ── Triagem avulsa de PEP e sancoes por documento (POST /screening-checks) ──
/** A finalidade de vocabulario FECHADO: a sua relacao com a pessoa (fica na trilha da consulta). */
export type ScreeningPurpose =
  | 'customer_onboarding'
  | 'customer_review'
  | 'customer_related_party'
  | 'employee_partner_or_supplier'
  | 'transaction_counterparty';

export interface ScreeningCheckRequest {
  /** CPF (11 digitos) ou CNPJ (14 caracteres), com ou sem pontuacao. Nunca e gravado. */
  document: string;
  /** Obrigatorio: o nome como esta no documento, ou a razao social. Nunca nome solto. */
  name: string;
  /** Opcional e so para CPF (AAAA-MM-DD): desempata homonimos nas listas internacionais. */
  birth_date?: string | null;
  purpose: ScreeningPurpose;
}

/** match | possible_match | no_match | unavailable (lista vencida ou fora: nao cobrada). */
export type ScreeningResult = 'match' | 'possible_match' | 'no_match' | 'unavailable';

export interface ScreeningCheckResponse {
  /** A linha da trilha (sem documento e sem o detalhe). */
  query: {
    id?: string;
    module?: 'pep_sanctions';
    environment?: Environment;
    document_kind?: 'cpf' | 'cnpj';
    purpose?: string;
    channel?: 'api';
    status?: 'delivered' | 'failed';
    screening_result?: 'match' | 'possible_match' | 'no_match' | null;
    price_cents?: number | null;
    billed?: boolean;
    created_at?: string;
  };
  /** A resposta, UMA vez: nao e gravada e nao volta por GET. */
  screening: {
    result: ScreeningResult;
    pep: boolean;
    pep_status?: Record<string, unknown> | null;
    hits: Array<Record<string, unknown>>;
    hits_truncated: boolean;
    aggregates: Record<string, unknown> | null;
    dataset_versions: Record<string, unknown> | null;
    /** O aviso de cobertura; null quando `result` e `unavailable` (nenhuma lista foi consultada). */
    coverage?: ScreeningCoverage | null;
  };
  billing: Record<string, unknown>;
  /** true quando e a repeticao da mesma Idempotency-Key (reavaliada, sem novo debito). */
  replayed: boolean;
}

// ── Pagamento por biometria ──

/**
 * awaiting_verification | awaiting_payer | processing | succeeded | failed | expired | refunded. `awaiting_verification`
 * so no pagamento nascido de uma sessao: ele espera a verificacao ser APROVADA e so entao vira `awaiting_payer`.
 * `refunded`: so quando a instituicao iniciadora informa a devolucao do pedido; a devolucao feita no banco nao muda o estado.
 */
export type PixPaymentStatus =
  | 'awaiting_verification'
  | 'awaiting_payer'
  | 'processing'
  | 'succeeded'
  | 'failed'
  | 'expired'
  | 'refunded';
/**
 * O motivo de `failed` e `expired`. `verification_not_approved`: a verificacao da sessao foi negada ou bloqueada.
 * `destination_revoked`: a conta de destino foi revogada (ou bloqueada na janela) antes do pagamento.
 */
export type PixPaymentFailureCode =
  | 'destination_rejected'
  | 'pix_unavailable'
  | 'canceled'
  | 'bank_rejected'
  | 'expired'
  | 'verification_not_approved'
  | 'destination_revoked';
/** A categoria da ultima tentativa que nao concluiu (o motivo exato so quem paga ve). */
export type PixPaymentAttemptCode = 'not_completed_by_payer' | 'bank_unavailable' | 'same_account' | 'unknown';
export type PixAccountType = 'checking' | 'savings';

/** Quem paga: CPF (11 digitos, DV conferido) e nome. Nunca volta em resposta nem em webhook. */
export interface PixPaymentPayer {
  document: string;
  name: string;
}

/** O bloco `pix_payment` da criacao de sessao (o pagamento nasce com a sessao, no passo do widget). */
export interface SessionPixPaymentBlock {
  /** Centavos de real; sem ele vale o valor padrao do flow. */
  amount_cents?: number;
  /** Ate 140 caracteres, mostrada a quem paga. */
  description?: string;
  payer?: PixPaymentPayer;
  /**
   * Prazo para pagar DEPOIS da aprovacao da verificacao, em segundos (1800 a 86400, padrao 86400). Antes da aprovacao o
   * pagamento espera em `awaiting_verification` por ate 7 dias.
   */
  expires_in_seconds?: number;
}

/** A conta de destino por extenso (no lugar do `destination_id`). */
export interface PixPaymentDestinationInput {
  holder_name: string;
  /** CPF (11) ou CNPJ (14) em digitos, digito verificador conferido. */
  holder_document: string;
  /** ISPB da instituicao, 8 digitos. */
  ispb: string;
  branch: string;
  /** Numero da conta com o digito, so digitos. */
  account: string;
  account_type: PixAccountType;
}

/**
 * POST /pix-payments. O `reference_id` e a chave de idempotencia do PEDIDO, permanente: o mesmo corpo devolve o
 * estado atual e o mesmo `payer_url`; outro corpo e 422 `idempotency_key_reuse`.
 */
export interface CreatePixPaymentRequest {
  /**
   * Opcional: so traz os padroes do flow (o destino padrao). Desde 2026-11-12 nunca da o webhook,
   * que e sempre a `webhook_url` da chamada.
   */
  flow_id?: string;
  /**
   * OBRIGATORIA em toda criacao, com ou sem `flow_id` (sem ela, 400 `webhook_required`, desde 2026-11-12): https do
   * seu servidor que recebe os eventos `pix_payment.*` DESTE pagamento. Endereco novo nasce aqui e o segredo de
   * assinatura volta em `webhook_secret` so no 201; sem https ou interno e 422 `webhook_url_invalid`. Se o `destination`
   * desta chamada cadastrou a conta, ou a conta ainda nao tinha endereco, os eventos `pix_destination.available` e
   * `pix_destination.revoked` dela tambem chegam aqui: separe com `isPixDestinationEvent`.
   */
  webhook_url: string;
  reference_id: string;
  /** Centavos de real, inteiro de 1 a 2147483647. */
  amount_cents: number;
  /** Ate 140 caracteres, mostrada a quem paga. */
  description?: string;
  /**
   * Conta da lista de contas de destino, que chega pela API (pxr_): cadastrada por `pixDestinations.create` ou na criacao
   * de um pagamento. Sem ele nem `destination`, vale o destino padrao do flow.
   */
  destination_id?: string;
  destination?: PixPaymentDestinationInput;
  /** CPF e nome de quem paga; nunca voltam em resposta nem em webhook. */
  payer?: PixPaymentPayer;
  /** https para onde quem paga volta. A volta NAO prova pagamento: o webhook e a fonte da verdade. */
  return_url?: string;
  /** De 1800 a 604800; padrao 86400. */
  expires_in_seconds?: number;
}

/** A conta de destino, mascarada. */
export interface PixPaymentDestination {
  id: string;
  /** Desde quando a conta recebe. Conta nova de outro titular: 24 h depois do cadastro. */
  available_from: string;
  holder_name: string;
  holder_document: string;
  ispb: string;
  branch: string;
  account: string;
  account_type: PixAccountType;
}

/** O objeto `pix_payment`: a resposta da criacao e o `data` dos webhooks `pix_payment.*`. Nada de quem paga. */
export interface PixPayment {
  id: string;
  object: 'pix_payment';
  livemode: boolean;
  reference_id: string | null;
  /** null quando o pagamento foi criado sem `flow_id`. */
  flow_id: string | null;
  verification_session_id: string | null;
  status: PixPaymentStatus;
  amount_cents: number;
  currency: 'BRL';
  description: string | null;
  destination: PixPaymentDestination;
  /** O link de quem paga: so na criacao e na repeticao; null no webhook. Nao registre em log. */
  payer_url: string | null;
  return_url: string | null;
  expires_at: string;
  created_at: string;
  /**
   * Quando a instituicao iniciadora registrou a tentativa concluida (pode ser alguns minutos depois do Pix). Nunca e o
   * instante exato do Pix: o `end_to_end_id` acha a transacao no banco.
   */
  paid_at: string | null;
  end_to_end_id: string | null;
  failure: { code: PixPaymentFailureCode; message: string } | null;
  last_attempt: { code: PixPaymentAttemptCode; at: string | null } | null;
}

/**
 * A resposta de POST /pix-payments: o objeto `pix_payment` e o `webhook_secret`, o segredo de assinatura do endereco
 * criado por ESTA chamada a partir da `webhook_url`. So no 201 que o criou; null na repeticao e quando o endereco ja
 * existia. Nao registre em log.
 */
export interface PixPaymentCreated extends PixPayment {
  webhook_secret: string | null;
}

// ── Contas de destino e extrato ──

/** `active`: na lista; `revoked`: revogada ou bloqueada no painel (nao recebe mais). */
export type PixDestinationStatus = 'active' | 'revoked';
/** `organization`: o CNPJ da sua organizacao; `third_party`: outro titular. */
export type PixDestinationOwnership = 'organization' | 'third_party';
/** `credit`: um Pix que caiu; `refund`: uma devolucao que a instituicao iniciadora informou. */
export type PixDestinationEntryType = 'credit' | 'refund';

/**
 * POST /pix-destinations: poe a conta na lista da organizacao sem criar pagamento. O `destination` e o MESMO formato do
 * destino da criacao do pagamento; a identidade da conta e o documento, a instituicao, a agencia, a conta e o tipo (o
 * nome do titular nao entra nela).
 */
export interface CreatePixDestinationRequest {
  destination: PixPaymentDestinationInput;
  /**
   * OBRIGATORIA (sem ela, 400 `webhook_required`): https do seu servidor que recebe os eventos `pix_destination.*` desta
   * conta. Endereco igual a um que voce ja tem no ambiente e reaproveitado; um novo nasce aqui e o segredo volta em
   * `webhook_secret` so no 201. Sem https ou interno e 422 `webhook_url_invalid`. A conta guarda o endereco do primeiro
   * cadastro.
   */
  webhook_url: string;
}

/** O objeto `pix_destination`, so com mascaras. Campo novo pode surgir sem subir a versao: ignore chave desconhecida. */
export interface PixDestination {
  /** pxr_ + ULID. */
  id: string;
  object: 'pix_destination';
  livemode: boolean;
  status: PixDestinationStatus;
  /** true enquanto a conta ativa ainda nao recebe: a espera de 24 h da conta nova de outro titular, ou a liberacao. */
  in_review: boolean;
  /** Desde quando a conta recebe; null quando ela espera a liberacao de uma pessoa (`release_required` true). */
  available_from: string | null;
  /**
   * true quando a conta de outro titular espera a liberacao de um administrador da organizacao no painel, com o
   * segundo fator. Nenhum relogio a libera: ate la, pagamento nela e 422 `destination_not_ready`.
   */
  release_required: boolean;
  ownership: PixDestinationOwnership;
  holder_name: string;
  /** CPF ou CNPJ do titular, mascarado. */
  holder_document: string;
  ispb: string;
  branch: string;
  /** Numero da conta, mascarado. */
  account: string;
  account_type: PixAccountType;
  created_at: string;
  revoked_at: string | null;
}

/**
 * A resposta de POST /pix-destinations: o objeto `pix_destination` e o `webhook_secret` do endereco criado por ESTA
 * chamada (so no 201 que o criou; null na repeticao, que responde 200, e quando o endereco ja existia). Nao registre em
 * log.
 */
export interface PixDestinationCreated extends PixDestination {
  webhook_secret: string | null;
}

/** O resumo da conta, do livro dela na UNIFOKAL. `net_cents` NAO e o saldo do banco. */
export interface PixDestinationSummary {
  received_count: number;
  received_cents: number;
  refunded_count: number;
  /** Soma das devolucoes informadas, em centavos (positiva). */
  refunded_cents: number;
  /** O total corrido: o que caiu nesta conta pela UNIFOKAL menos as devolucoes informadas. */
  net_cents: number;
  /** Quando a instituicao iniciadora registrou a ultima tentativa concluida (pode ser alguns minutos depois do Pix). */
  last_received_at: string | null;
  /** Pagamentos desta conta ainda abertos. Na espera da conta, eles so ficam pagaveis quando ela termina. */
  open_count: number;
}

/** GET /pix-destinations/{id}: a conta com o resumo (so a leitura por id traz o `summary`). */
export interface PixDestinationWithSummary extends PixDestination {
  summary: PixDestinationSummary;
}

/** Uma pagina de contas, da mais nova para a mais antiga (sem o resumo). */
export interface PixDestinationList {
  data: PixDestination[];
  /** Passe em `cursor`, com os mesmos filtros, para a proxima pagina. null na ultima. */
  next_cursor: string | null;
  has_more: boolean;
}

/** Uma pagina de pagamentos da conta, do mais novo para o mais antigo. `payer_url` e sempre null aqui. */
export interface PixDestinationPaymentList {
  data: PixPayment[];
  next_cursor: string | null;
  has_more: boolean;
}

/**
 * Um lancamento do livro da conta: um credito por Pix que caiu, ou uma devolucao que a instituicao iniciadora
 * informou. Nada de quem paga. Campo novo pode surgir sem subir a versao: ignore chave desconhecida.
 */
export interface PixDestinationEntry {
  /** pxl_ + ULID. */
  id: string;
  object: 'pix_destination_entry';
  livemode: boolean;
  destination_id: string;
  /** A posicao do lancamento na conta, sem buraco, a partir de 1. A ordem do extrato e esta, da maior para a menor. */
  sequence: number;
  type: PixDestinationEntryType;
  /** Com sinal: positivo no credito, negativo na devolucao. */
  amount_cents: number;
  currency: 'BRL';
  /** O total corrido da conta depois deste lancamento (nao e o saldo do banco). */
  running_total_cents: number;
  pix_payment_id: string;
  reference_id: string | null;
  /** O identificador fim a fim do Pix: concilie com o extrato do banco por ele. */
  end_to_end_id: string | null;
  /**
   * No `credit`, o mesmo instante do `paid_at` do pagamento: quando a instituicao iniciadora registrou a tentativa
   * concluida (pode ser alguns minutos depois do Pix). No `refund`, quando a instituicao iniciadora registrou a
   * devolucao do pedido (nunca antes do credito do mesmo pagamento).
   */
  settled_at: string;
  /** Quando a UNIFOKAL registrou o lancamento. */
  created_at: string;
}

/** Uma pagina de lancamentos da conta, da sequencia maior para a menor. */
export interface PixDestinationEntryList {
  data: PixDestinationEntry[];
  next_cursor: string | null;
  has_more: boolean;
}

/** Filtros de GET /pix-destinations. `limit` de 1 a 100 (padrao 25). */
export interface PixDestinationListParams {
  status?: PixDestinationStatus;
  limit?: number;
  cursor?: string;
}

/**
 * Filtros de GET /pix-destinations/{id}/payments. `created_from` e `created_to` aceitam data (AAAA-MM-DD) ou instante
 * ISO 8601. `created_from` e inclusivo. `created_to` e exclusivo quando e um instante ISO 8601; uma data sozinha
 * (AAAA-MM-DD) em `created_to` vale ate o fim daquele dia em UTC (o dia entra). Sem fuso, vale UTC; data que nao existe
 * no calendario e 400 `validation_error`.
 */
export interface PixDestinationPaymentListParams {
  status?: PixPaymentStatus;
  created_from?: string;
  created_to?: string;
  limit?: number;
  cursor?: string;
}

/**
 * Filtros de GET /pix-destinations/{id}/entries (faixa sobre `created_at`; a ordem segue a sequencia). `created_from` e
 * `created_to` aceitam data (AAAA-MM-DD) ou instante ISO 8601. `created_from` e inclusivo. `created_to` e exclusivo
 * quando e um instante ISO 8601; uma data sozinha (AAAA-MM-DD) em `created_to` vale ate o fim daquele dia em UTC (o dia
 * entra). Sem fuso, vale UTC; data que nao existe no calendario e 400 `validation_error`.
 */
export interface PixDestinationEntryListParams {
  type?: PixDestinationEntryType;
  created_from?: string;
  created_to?: string;
  limit?: number;
  cursor?: string;
}

/**
 * Os dois eventos da conta de destino, na `webhook_url` da chamada que cadastrou a conta (`pixDestinations.create` ou o `destination` de `pixPayments.create`); conta sem endereco adota o da primeira chamada da API que a usar (nunca em todo endpoint
 * da organizacao).
 */
export type PixDestinationWebhookEvent = 'pix_destination.available' | 'pix_destination.revoked';

/**
 * Envelope dos eventos `pix_destination.*`, que chegam na `webhook_url` da chamada que cadastrou a conta (`pixDestinations.create` ou o `destination` de `pixPayments.create`); conta sem endereco adota o da primeira chamada da API que a usar. O `data` e o objeto `pix_destination` (sem resumo) e o `status` e o do FATO
 * que o evento anuncia. `available` chega UMA vez por conta, quando ela passa a receber; `revoked`, na revogacao.
 * Deduplique pelo `id` (`evt_<pix_destination_id>_<tipo>`).
 */
export interface PixDestinationWebhookEnvelope {
  id: string;
  schema_version: number;
  event: PixDestinationWebhookEvent;
  livemode: boolean;
  created: string;
  data: PixDestination;
}

// ── Bloqueio de IP suspeito (`ip_block`): os eventos `network.ip_blocked` e `network.ip_unblocked` (item 134) ──

/**
 * O que o portao da UNIFOKAL faz com o endereco. `block`: a rede fica recusada (403) ate `expires_at`. `challenge`: o
 * endereco esta numa faixa COMPARTILHADA (NAT de operadora movel, CGNAT da RFC 6598, iCloud Private Relay), usada por
 * muita gente, e o portao so pede uma prova de trabalho que o widget resolve, nunca recusa. Nao bloqueie do seu lado um
 * endereco com `challenge`: voce barraria todo mundo atras da mesma operadora.
 */
export type IpBlockAction = 'block' | 'challenge';
export type IpBlockClass = 'benign' | 'recon' | 'auth_abuse' | 'exploitation' | 'anonymizer';
export type IpBlockReason =
  | 'house_ban'
  | 'org_ban'
  | 'community_blocklist'
  | 'drop_list'
  | 'tor_exit'
  | 'anonymous_network_label'
  | 'vendor_proxy'
  | 'vendor_vpn'
  | 'vendor_recent_abuse'
  | 'hosting_network'
  | 'otp_failures'
  | 'attempt_limit_refusals'
  | 'liveness_failures'
  | 'session_burst'
  | 'shared_range_challenge'
  | 'allowlisted';

/** O bloqueio de um endereco na sua organizacao, por abuso repetido no seu flow. Nunca permanente. */
export interface IpBlock {
  object: 'ip_block';
  /** `ipb_` + ULID. */
  id: string;
  /** O endereco; num IPv6, o bloco de rede inteiro, em notacao CIDR. */
  ip: string;
  /** Leia ANTES de agir do seu lado: `challenge` e faixa compartilhada, so desafio. */
  action: IpBlockAction;
  class: IpBlockClass;
  /** De 0 a 100, deterministico. Nunca e probabilidade. */
  score: number;
  reasons: IpBlockReason[];
  created_at: string;
  expires_at: string;
  /** Quando foi liberado no painel antes do prazo, ou null. */
  released_at: string | null;
  /** A sessao do widget em que o abuso disparou o bloqueio. */
  session_id: string | null;
}

export type IpBlockWebhookEvent = 'network.ip_blocked' | 'network.ip_unblocked';

/**
 * Envelope dos eventos `network.ip_blocked` e `network.ip_unblocked`, no webhook do flow da sessao que disparou o
 * bloqueio. O `data` e o objeto `ip_block`; o `network.ip_unblocked` repete o bloqueio com `released_at`. Deduplique
 * pelo `id` (`evt_<ip_block_id>_<tipo>`).
 */
export interface IpBlockWebhookEnvelope {
  id: string;
  schema_version: number;
  event: IpBlockWebhookEvent;
  livemode: boolean;
  created: string;
  data: IpBlock;
}

// ── Login dos seus usuarios e FGA ──

export type AuthUserStatus = 'pending' | 'active' | 'locked' | 'disabled';
export type AuthMfaFactor = 'totp' | 'sms' | 'email';

/** POST /auth/token: as tres concessoes (RFC 6749). O client_credentials vai com Basic, sem a chave secreta. */
export type AuthTokenRequest =
  | { grant_type: 'authorization_code'; code: string; code_verifier: string }
  | { grant_type: 'refresh_token'; refresh_token: string }
  | { grant_type: 'client_credentials'; audience?: string; scope?: string };

/** O usuario que volta na troca do codigo. */
export interface AuthTokenUser {
  id: string;
  email: string | null;
  email_verified: boolean;
  phone: string | null;
  phone_verified: boolean;
  external_id: string | null;
  status: AuthUserStatus;
  mfa: { enrolled: AuthMfaFactor[] };
  public_metadata: Record<string, unknown>;
  created_at: string;
  last_sign_in_at: string | null;
}

/** A renovacao (refresh_token): sem `user`. Guarde sempre o ultimo refresh: reapresentar um antigo derruba a sessao. */
export interface AuthRefreshResponse {
  access_token: string;
  token_type: 'Bearer';
  expires_in: number;
  refresh_token: string;
  refresh_expires_in: number;
  session_id: string;
  amr: string[];
  acr: 'aal1' | 'aal2';
}

/** A troca do codigo do widget (authorization_code). */
export interface AuthTokenResponse extends AuthRefreshResponse {
  user: AuthTokenUser;
  /** A verificacao do cadastro com KYC no mesmo flow; null no login. */
  verification_id: string | null;
}

/** O token do cliente M2M (client_credentials): sem refresh. */
export interface M2mTokenResponse {
  access_token: string;
  token_type: 'Bearer';
  expires_in: number;
  scope: string;
}

export interface AuthRevokeRequest {
  token?: string;
  token_type_hint?: 'refresh_token';
  session_id?: string;
}

export interface AuthRevokeResponse {
  revoked: true;
}

/** POST /auth/introspect (RFC 7662 2.1). */
export interface AuthIntrospectRequest {
  token: string;
  token_type_hint?: 'access_token';
}

/**
 * RFC 7662 2.2: token inativo, desconhecido, vencido, de outro ambiente, de sessao revogada, de usuario fora de active
 * ou de cliente M2M revogado volta so `{ active: false }`.
 */
export interface AuthIntrospectResponse {
  active: boolean;
  token_type?: 'Bearer';
  sub?: string;
  client_id?: string;
  aud?: string | string[];
  iss?: string;
  exp?: number;
  iat?: number;
  jti?: string;
  /** So no token de usuario: a sessao (familia) que segue viva. */
  sid?: string;
  /** So no token M2M. */
  scope?: string;
}

export interface AuthUser {
  object: 'user';
  id: string;
  status: AuthUserStatus;
  email: string | null;
  email_verified: boolean;
  /** Mascarado na lista; inteiro na leitura por id. */
  phone: string | null;
  phone_verified: boolean;
  external_id: string | null;
  /** Nome do perfil (ate 100 caracteres). Golden desde 78bd07e85. */
  first_name: string | null;
  /** Sobrenome do perfil (ate 100 caracteres). */
  last_name: string | null;
  has_image: boolean;
  /** URL assinada e curta da foto do perfil, ou null. */
  image_url: string | null;
  public_metadata: Record<string, unknown>;
  password_set: boolean;
  created_at: string;
  updated_at: string;
  last_sign_in_at: string | null;
}

export interface AuthUserDetail extends AuthUser {
  private_metadata: Record<string, unknown>;
  password_disabled: boolean;
  mfa_factors: AuthMfaFactor[];
  identity_verification_id: string | null;
}

export interface AuthUserList {
  object: 'list';
  data: AuthUser[];
  has_more: boolean;
  next_cursor: string | null;
}

export interface AuthUserListParams {
  limit?: number;
  cursor?: string;
  email?: string;
  phone?: string;
  external_id?: string;
  status?: AuthUserStatus;
}

export interface AuthUserUpdateRequest {
  external_id?: string | null;
  public_metadata?: Record<string, unknown>;
  private_metadata?: Record<string, unknown>;
  status?: 'active' | 'disabled' | 'locked';
  /** Vazio ou null apaga (o Joi da rota aceita os dois; ate 400 caracteres no corpo). */
  first_name?: string | null;
  last_name?: string | null;
}

export interface AuthUserDeleted {
  object: 'user';
  id: string;
  deleted: true;
}

export interface AuthUserSessionsRevoked {
  revoked: number;
}

/** o pedido de liberacao do recadastro do rosto (motivo de 10 a 500 caracteres). */
export interface AuthFaceReenrollRequest {
  reason: string;
}

/** a liberacao do recadastro do rosto. Vale para o proximo login e vence em 24 h. */
export interface AuthFaceReenrollGrant {
  object: 'face_reenroll_grant';
  id: string;
  user_id: string;
  status: 'pending_approval' | 'authorized' | 'consumed' | 'revoked' | 'expired';
  reason: string;
  requested_via: 'dashboard' | 'api';
  requested_by: string | null;
  approved_by: string | null;
  created_at: string;
  authorized_at: string | null;
  expires_at: string;
  consumed_at: string | null;
  outcome: 'approved' | 'refused' | null;
  decided_at: string | null;
}

/** A lista de espera do cadastro. */
export type AuthWaitlistStatus = 'pending' | 'invited' | 'revoked' | 'completed';

export interface AuthWaitlistEntry {
  object: 'waitlist_entry';
  id: string;
  email: string;
  status: AuthWaitlistStatus;
  created_at: string;
  invited_at: string | null;
  revoked_at: string | null;
  completed_at: string | null;
}

export interface AuthWaitlistList {
  object: 'list';
  data: AuthWaitlistEntry[];
  has_more: boolean;
  next_cursor: string | null;
}

export interface AuthWaitlistListParams {
  status?: AuthWaitlistStatus;
  cursor?: string;
  limit?: number;
}

export type FgaConsistency = 'higher_consistency' | 'minimize_latency';

export interface FgaTupleKey {
  /** `tipo:id`. */
  object: string;
  relation: string;
  /** `tipo:id` ou `tipo:id#relacao` (conjunto de usuarios). */
  user: string;
}

export interface FgaCheckRequest {
  object: string;
  relation: string;
  user: string;
  model_id?: string;
  consistency?: FgaConsistency;
}

export interface FgaCheckResponse {
  allowed: boolean;
  model_id: string;
}

export interface FgaBatchCheckRequest {
  checks: Array<{ object: string; relation: string; user: string; consistency?: FgaConsistency }>;
  model_id?: string;
  consistency?: FgaConsistency;
}

export interface FgaBatchCheckResponse {
  model_id: string;
  /** Na ordem das checagens: a resposta ou o erro daquele item. */
  results: Array<{ allowed: boolean } | { error: { code: string } }>;
}

export interface FgaWriteTuplesRequest {
  writes?: FgaTupleKey[];
  deletes?: FgaTupleKey[];
}

export interface FgaWriteTuplesResponse {
  written: number;
  deleted: number;
  model_id: string;
}

export interface FgaReadTuplesParams {
  object?: string;
  user?: string;
  relation?: string;
  limit?: number;
  cursor?: string;
}

export interface FgaTupleList {
  tuples: FgaTupleKey[];
  next_cursor: string | null;
}

export interface FgaListObjectsRequest {
  type: string;
  relation: string;
  user: string;
  model_id?: string;
}

export interface FgaListObjectsResponse {
  objects: string[];
  truncated: boolean;
  model_id: string;
}

export interface FgaModelRequest {
  schema_version?: string;
  type_definitions: Array<{ type: string; relations?: Record<string, unknown> }>;
}

export interface FgaModelResponse {
  model_id: string;
}

/** um mes do desfecho de uma analise de credito. Sem CPF, nome ou documento: a chave e o par. */
export interface CreditOutcomeInput {
  /** O `analysis_id` (cda_) que o check `credit_decision` entregou. */
  analysis_id: string;
  /** O mes observado, AAAA-MM. */
  period: string;
  /** O credito foi liberado (padrao true). */
  released?: boolean;
  /** O maior atraso do mes, em dias. Obrigatorio com released true. */
  max_days_past_due?: number;
  written_off?: boolean;
  prepaid?: boolean;
}

/** POST /credit-outcomes. Tudo ou nada; idempotente pelo par (analysis_id, period). */
export interface RecordCreditOutcomesRequest {
  outcomes: CreditOutcomeInput[];
}

/** one error of a refused POST /credit-outcomes (`position` = index of the item in the body). */
export interface CreditOutcomeItemError {
  position: number;
  field: 'analysis_id' | 'period' | 'released' | 'max_days_past_due' | 'written_off' | 'prepaid' | null;
  code: string;
  message: string;
}

/** the body of the 422 `credit_outcomes_invalid` (nothing was written). */
export interface CreditOutcomesInvalidError {
  error: 'credit_outcomes_invalid';
  message: string;
  errors_total: number;
  errors: CreditOutcomeItemError[];
}

// ── a API sincrona de credito e a reanalise ─────────────────────────────
/** POST /credit-analyses: a verificacao aprovada do titular, a relacao declarada agora e o pedido novo. */
export interface CreateCreditAnalysisRequest {
  /** A verificacao aprovada (`ver_`), do mesmo ambiente da chave, com o motor `credit_decision` no flow. */
  verification_id: string;
  /** A relacao com o titular (Lei 12.414, art. 15): `existing` ou `prospective`. */
  credit_relationship: 'existing' | 'prospective';
  /** O pedido novo, no mesmo formato do `credit_request` da criacao de sessao. */
  credit_request: CreditRequest;
}

/** Uma analise de credito (`can_`): o estado e, decidida, a mesma decisao do webhook. */
export interface CreditAnalysis {
  id: string;
  object: 'credit_analysis';
  verification_id: string;
  /** running: consultando as fontes; decided: `credit_decision` traz a decisao; failed e canceled: sem decisao. */
  status: 'running' | 'decided' | 'failed' | 'canceled';
  credit_decision: CreditDecisionData | null;
  /** A decisao viva quando a analise comecou (`cda_`): vale ate esta decidir. */
  previous_analysis_id: string | null;
  end_reason: string | null;
  /** As fontes nao consultadas por falta, revogacao ou vencimento da autorizacao do titular. */
  missing_authorizations: Array<{ module: string; reason: string }>;
  created_at: string;
  ended_at: string | null;
}

// ── a medida do Score UNIFOKAL na sua carteira ─────────────────────
/** Uma linha da medida: uma pontuacao (o Score UNIFOKAL de um cartao, a PD de um biro ou o seu modelo), num horizonte e numa faixa. */
export interface CreditScorePerformanceLine {
  subject_type: 'person' | 'company';
  /** house: o Score UNIFOKAL; bureau_pd: a PD de um biro, invertida; client_model: o seu modelo, por versao. */
  kind: 'house' | 'bureau_pd' | 'client_model';
  /** A versao do cartao, `modulo:classe` do biro ou a versao do seu modelo. */
  ref: string;
  /** null = a carteira inteira. */
  flow_id: string | null;
  horizon_months: 6 | 12;
  /** `all` ou uma faixa (as quatro de risco e as dez de 100 pontos, so no Score UNIFOKAL). */
  band: string;
  analyses: number;
  bad: number;
  recomputed: number;
  excluded: number;
  auc: number | null;
  auc_low: number | null;
  auc_high: number | null;
  gini: number | null;
  ks: number | null;
  no_discrimination_p_value: number | null;
  bad_rate_bps: number | null;
  jeffreys_low_bps: number | null;
  jeffreys_high_bps: number | null;
  rank_order: 'ok' | 'inversion' | null;
  paired_ref: string | null;
  paired_p_value: number | null;
  status: 'insufficient_data' | 'ok' | 'no_discrimination';
}

/** O ultimo PSI diario do Score UNIFOKAL de um tipo de titular. */
export interface CreditScorePerformanceDrift {
  day: string;
  psi: number | null;
  critical_value: number | null;
  status: 'empty' | 'insufficient_data' | 'stable' | 'drift';
  n_reference: number;
  n_current: number;
}

export interface CreditScorePerformance {
  object: 'credit_score_performance';
  environment: 'sandbox' | 'production';
  /** O dia medido das linhas; null antes da primeira medida. */
  day: string | null;
  lines: CreditScorePerformanceLine[];
  has_more: boolean;
  next_cursor: string | null;
  drift: { person: CreditScorePerformanceDrift | null; company: CreditScorePerformanceDrift | null };
}

export interface CreditScorePerformanceParams {
  subject_type?: 'person' | 'company';
  kind?: 'house' | 'bureau_pd' | 'client_model';
  horizon_months?: 6 | 12;
  flow_id?: string;
  limit?: number;
  cursor?: string;
}

/** A decisao de uma redecisao da politica de carteira, na ordem de precedencia (a adversa antes da favoravel). */
export type CreditPortfolioDecisionCode = 'review' | 'line_decrease_suggested' | 'watch' | 'line_increase_eligible' | 'remarketing_eligible' | 'maintain';

/**
 * Uma redecisao da politica de carteira num ciclo do monitoramento de credito (GET /credit-portfolio-decisions). E
 * recomendacao para voce decidir: nada e concedido nem ofertado ao titular.
 */
export interface CreditPortfolioDecision {
  id: string;
  object: 'credit_portfolio_decision';
  environment: 'sandbox' | 'production';
  /** A inscricao do titular no monitoramento. */
  subject_id: string;
  /** A verificacao do ciclo que redecidiu. */
  verification_id: string;
  /** A analise de credito viva do titular. */
  analysis_id: string;
  flow_id: string;
  subject_type: 'person' | 'company';
  decision: CreditPortfolioDecisionCode;
  /** Os codigos de motivo das regras que valeram. */
  reasons: string[];
  /** So em line_increase_eligible e line_decrease_suggested, nunca acima do teto legal. */
  limit_suggested_cents: number | null;
  /** A versao (cpol_) da politica de carteira que decidiu. */
  policy_version: string;
  /** A decisao mudou desde a redecisao anterior do titular (a borda do webhook verification.credit_portfolio). */
  changed: boolean;
  created_at: string;
}

export interface CreditPortfolioDecisionList {
  data: CreditPortfolioDecision[];
  next_cursor: string | null;
  has_more: boolean;
}

export interface CreditPortfolioDecisionListParams {
  subject_id?: string;
  flow_id?: string;
  decision?: CreditPortfolioDecisionCode;
  cursor?: string;
  limit?: number;
}

/** O tipo de um caso da mesa de credito. */
export type CreditDeskCaseKind = 'engine_review' | 'holder_review_request' | 'source_check' | 'monitoring_occurrence' | 'portfolio_review';
/** O estado de um caso da mesa. */
export type CreditDeskCaseState = 'open' | 'claimed' | 'awaiting_second' | 'awaiting_holder' | 'decided' | 'expired';
/** A decisao humana de um caso. */
export type CreditDeskDecision = 'approved' | 'declined' | 'limit_changed';
/** O motivo fechado da decisao humana (o catalogo de cada decisao vem em `reason_catalog` do caso). */
export type CreditDeskReasonCode =
  | 'income_confirmed'
  | 'documents_reviewed'
  | 'new_information'
  | 'capacity_adjusted'
  | 'engine_decision_confirmed'
  | 'income_not_confirmed'
  | 'risk_not_accepted'
  | 'risk_accepted_within_policy';

/** Um caso da mesa de credito (GET /credit-desk/cases). Nunca leva documento do titular nem a nota do analista. */
export interface CreditDeskCase {
  id: string;
  kind: CreditDeskCaseKind;
  state: CreditDeskCaseState;
  /** A analise de credito do caso (cda_). */
  analysis_id: string;
  verification_id: string;
  environment: 'sandbox' | 'production';
  engine_decision: 'approved' | 'review' | 'declined';
  /** Quando a analise do caso foi substituida por uma nova. */
  superseded_at: string | null;
  /** O pedido de revisao do titular, no tipo holder_review_request. */
  review_id: string | null;
  source_result: 'matches' | 'does_not_match' | null;
  /** A ocorrencia do monitoramento, no tipo monitoring_occurrence. */
  monitoring_event_id: string | null;
  /** A redecisao de carteira (cpd_) mais nova que pediu a revisao, no tipo portfolio_review. */
  portfolio_decision_id: string | null;
  due_at: string | null;
  overdue: boolean;
  /** 1 e a mais urgente; o vencido sobe para 1. */
  priority: number;
  assigned_to: string | null;
  assigned_at: string | null;
  sla_breached_at: string | null;
  /** O papel a quem o caso vencido foi escalado (owner ou admin). */
  escalated_to_role: string | null;
  product: string | null;
  flow_id: string | null;
  /** Quem esta com o caso agora (membro ou api_key:<id> da chave). */
  claimed_by: string | null;
  claimed_until: string | null;
  decision: CreditDeskDecision | null;
  decided_limit_cents: number | null;
  reason_code: CreditDeskReasonCode | null;
  /** O texto do motivo, que pode ser dito ao titular. */
  reason_text: string | null;
  first_decider: string | null;
  first_decided_at: string | null;
  /** Quem confirmou nos quatro olhos (sempre um membro). */
  second_decider: string | null;
  decided_at: string | null;
  expired_at: string | null;
  created_at: string;
}

export interface CreditDeskCaseList {
  data: CreditDeskCase[];
}

export interface CreditDeskCaseListParams {
  /** open (padrao): a fila; closed: os decididos e os que sairam da mesa. */
  scope?: 'open' | 'closed';
  /** 1 a 200. */
  limit?: number;
  /** Ate quatro tipos. */
  kind?: CreditDeskCaseKind[];
  /** So os casos com prioridade igual ou mais urgente (1 a 5). */
  max_priority?: number;
  overdue?: boolean;
}

/** Um anexo confirmado do caso, por referencia: nunca o arquivo nem um endereco para baixa-lo. */
export interface CreditDeskAttachment {
  id: string;
  kind: 'holder_document' | 'internal_memo' | 'source_printout' | 'other';
  content_type: 'application/pdf' | 'image/jpeg' | 'image/png';
  size_bytes: number;
  /** O sha256 do arquivo medido pelo servidor na confirmacao. */
  sha256: string;
  created_by: string;
  created_at: string;
  confirmed_at: string;
}

/** Um fato do resumo da avaliacao. */
export interface CreditDeskSummaryItem {
  type: 'case' | 'state' | 'outcome' | 'policy' | 'rule' | 'reason' | 'source';
  [field: string]: unknown;
}

/** O resumo da avaliacao para o analista, sempre igual para a mesma entrada. */
export interface CreditDeskSummary {
  version: number;
  /** O texto em pt-BR, uma linha por fato. */
  text: string;
  items: CreditDeskSummaryItem[];
  /** O que esta chave pode fazer agora. */
  actions: Array<{ code: string; text: string }>;
}

/** GET /credit-desk/cases/{id}: o caso, os termos do pedido, a alcada da chave, a analise e o catalogo de motivos. */
export interface CreditDeskCaseDetail {
  case: CreditDeskCase;
  terms: {
    amount_cents?: number | null;
    legal_term?: 'computed' | 'not_binding' | 'unknown';
    /** O maior limite que uma pessoa pode conceder nesta analise (avaliacao responsavel). */
    legal_ceiling_cents?: number | null;
  };
  /** A alcada desta chave. null = a chave nao decide nada. */
  my_authority_cents: number | null;
  /** A analise sob o caso, a mesma leitura do painel. */
  analysis: Record<string, unknown>;
  reason_catalog: Array<{ code?: string; text?: string; decisions?: string[] }>;
  /** null num caso aberto antes do resumo existir. */
  summary: CreditDeskSummary | null;
  attachments: CreditDeskAttachment[];
}

/** O corpo de POST /credit-desk/cases/{id}/decide. `limit_cents` so em limit_changed (e entao obrigatorio). */
export interface DecideCreditDeskCaseRequest {
  decision: CreditDeskDecision;
  /** 1 a 100.000.000.000 centavos. */
  limit_cents?: number;
  reason_code: CreditDeskReasonCode;
  /** 3 a 2.000 caracteres; espacos nas pontas sao removidos antes da validacao. */
  note: string;
}

export interface DecideCreditDeskCaseOptions {
  /** Repetir com a mesma chave devolve a mesma resposta em vez de decidir duas vezes. */
  idempotencyKey?: string;
}

/** Uma secao do pacote com teto: `truncated` diz que ha mais do que o pacote leva. */
export interface CreditAuditSection<T> {
  truncated: boolean;
  data: T[];
}

/** Uma secao paginada do pacote: o `next_cursor` vai no parametro da proxima leitura. */
export interface CreditAuditPage<T> {
  has_more: boolean;
  next_cursor: string | null;
  data: T[];
}

/**
 * GET /credit-analyses/{id}/audit: o pacote de auditoria de uma analise, tudo o que decidiu e o que aconteceu depois.
 * Cada leitura fica na trilha juridica com o SHA-256 do pacote.
 */
export interface CreditAuditPackage {
  object: 'credit_audit_package';
  analysis_id: string;
  verification_id: string;
  environment: 'production' | 'sandbox';
  /** A reanalise que pediu a decisao (can_), ou nulo na analise da verificacao. */
  credit_analysis_id: string | null;
  generated_at: string;
  decision: Record<string, unknown>;
  spent_cents?: number | null;
  /** Verdadeiro quando a analise tem mais pedidos de revisao do que o pacote leva (200). */
  reviews_truncated?: boolean;
  /** O id e o SHA-256 do documento, entao o documento lido e o que decidiu. */
  policy: { id: string; source: 'template' | 'organization' | 'missing'; created_by: string | null; created_at: string | null; document: unknown };
  router: { id: string; created_at: string | null; document: unknown } | null;
  shadow_policy: { id: string; document: unknown } | null;
  /** O teste A/B e o braco sorteado, com o SHA-256 do sal (nunca o sal). */
  experiment: { id: string; arm: string | null; flow_id: string | null; purpose: string | null; status: string | null; salt_sha256: string | null } | null;
  features: {
    feature_version: string;
    dictionary_version: string;
    analysis_date: string;
    features_filled: number;
    aggregation: Record<string, string> | null;
    coverage: unknown;
    vector: Record<string, unknown>;
  } | null;
  replay: unknown;
  desk_cases: CreditAuditSection<
    CreditDeskCase & {
      summary: { summary_version: number; text: string; items: CreditDeskSummaryItem[] } | null;
      attachments: CreditDeskAttachment[];
    }
  >;
  outcomes: CreditAuditSection<{
    id: string;
    period: string;
    released: boolean | null;
    max_days_past_due: number | null;
    written_off: boolean | null;
    prepaid: boolean | null;
    channel: string | null;
    reported_at: string;
    created_at: string;
  }>;
  portfolio_decisions: CreditAuditSection<Record<string, unknown>>;
  agent_runs: CreditAuditSection<{
    id: string;
    agent: string;
    action: string;
    step: string | null;
    actor: string;
    input_hash: string | null;
    output_hash: string | null;
    outcome: string | null;
    created_at: string;
  }>;
  /** Sem corpo nem URL. O `next_cursor` vai em `deliveries_after`. */
  webhook_deliveries: CreditAuditPage<{
    id: string;
    event_type: string;
    endpoint_id: string | null;
    verification_id: string;
    state: 'delivered' | 'retrying' | 'failed' | 'pending';
    status_code: number | null;
    attempts: number;
    created_at: string;
    last_attempt_at: string | null;
    delivered_at: string | null;
    next_retry_at: string | null;
  }> & { truncated: boolean };
  /** A trilha juridica do agregado. O `next_cursor` vai em `trail_after`. */
  trail: CreditAuditPage<{
    seq: string;
    action: string;
    actor_member_id: string | null;
    occurred_at: string;
    created_at: string;
    chained: boolean;
    metadata: Record<string, unknown> | null;
  }>;
  /** O SHA-256 do JSON canonico do pacote sem este campo. */
  package_sha256: string;
}

export interface CreditAuditPackageParams {
  /** O `next_cursor` de `webhook_deliveries` da leitura anterior. */
  deliveries_after?: string;
  /** O `next_cursor` de `trail` da leitura anterior. */
  trail_after?: string;
}

export interface RecordCreditOutcomesResponse {
  received: number;
  created: number;
  updated: number;
  unchanged: number;
  items: Array<{ position: number; analysis_id: string; period: string; status: 'created' | 'updated' | 'unchanged' }>;
}

// ── a empresa do usuario final e o link do portal de admin ──────────────────
export interface AuthOrganizationCreateRequest {
  name: string;
  external_id?: string | null;
  /** Os dominios de e-mail que VOCE confirma que sao da empresa (ficam verificados na hora). */
  domains?: string[];
}

export interface AuthOrganizationDomain {
  id: string;
  domain: string;
  state: 'pending' | 'verified';
  method: 'developer' | 'dns';
  verified_at: string | null;
}

export interface AuthSsoConnection {
  id: string;
  protocol: 'saml' | 'oidc';
  status: 'draft' | 'active' | 'inactive';
  name: string;
  saml_idp_entity_id: string | null;
  saml_idp_sso_url: string | null;
  saml_certificates: Array<{ subject: string; not_after: string }>;
  oidc_issuer: string | null;
  oidc_client_id: string | null;
  default_role: string;
  /** Os dados deste servico que o TI da empresa cadastra no provedor de identidade. */
  sp: { entity_id: string; acs_url: string; metadata_url: string; oidc_redirect_uri: string };
  created_at: string;
}

export interface AuthOrganization {
  id: string;
  name: string;
  external_id: string | null;
  /** A primeira pagina dos dominios, em ordem do dominio; as seguintes saem de `listDomains` com `domains_next_cursor`. */
  domains: AuthOrganizationDomain[];
  domains_next_cursor: string | null;
  domains_has_more: boolean;
  /** No maximo uma conexao SAML e uma OIDC. */
  connections: AuthSsoConnection[];
  created_at: string;
}

/** GET /auth/organizations/{id}: quantos dominios vem na primeira pagina (1 a 100, padrao 25). */
export interface AuthOrganizationGetParams {
  limit?: number;
}

/** GET /auth/organizations/{id}/domains: uma pagina dos dominios (o cursor e o next_cursor da pagina anterior). */
export interface AuthOrganizationDomainListParams {
  cursor?: string;
  limit?: number;
}

export interface AuthOrganizationDomainPage {
  data: AuthOrganizationDomain[];
  next_cursor: string | null;
  has_more: boolean;
}

export type AuthPortalIntent = 'sso' | 'dsync' | 'domain_verification' | 'audit_logs' | 'log_streams';

export interface AuthPortalLinkRequest {
  intent: AuthPortalIntent;
}

export interface AuthPortalLink {
  /** Abra na hora: vale 5 minutos e uma vez. A sessao do portal dura 60 minutos. */
  link: string;
  expires_at: string;
}

// ── os Audit Logs do seu app ────────────────────────────────────────────────────
export interface AuditLogParty {
  type: string;
  id: string;
  name?: string | null;
  metadata?: Record<string, string | number | boolean | null> | null;
}

export interface AuditLogEventRequest {
  /** A empresa (`aorg_`) do seu cliente, ou null para um evento da sua conta. */
  organization_id?: string | null;
  /** `recurso.verbo`, minusculas, ate 100. */
  action: string;
  /** ISO-8601; ate 5 minutos no futuro e dentro da retencao. */
  occurred_at: string;
  actor: AuditLogParty;
  targets: AuditLogParty[];
  context?: { location?: string | null; user_agent?: string | null } | null;
  metadata?: Record<string, string | number | boolean | null> | null;
  version?: number;
}

export interface AuditLogBatchRequest {
  events: AuditLogEventRequest[];
}

export interface AuditLogIngestResponse {
  data: Array<{ id: string; replayed: boolean }>;
}

export interface AuditLogEvent {
  id: string;
  organization_id: string | null;
  action: string;
  occurred_at: string;
  actor: { type: string; id: string; name: string | null; metadata: Record<string, unknown> | null };
  targets: Array<{ type: string; id: string; name: string | null; metadata: Record<string, unknown> | null }>;
  context: { location: string | null; user_agent: string | null };
  metadata: Record<string, unknown> | null;
  version: number;
  created_at: string;
}

export interface AuditLogEventList {
  data: AuditLogEvent[];
  next_cursor: string | null;
}

export interface AuditLogListParams {
  organization_id?: string;
  actions?: string[];
  actor_ids?: string[];
  target_ids?: string[];
  from?: string;
  to?: string;
  limit?: number;
  after?: string;
}

export interface AuditLogExportRequest {
  organization_id?: string | null;
  range_start: string;
  range_end: string;
  actions?: string[];
  actor_ids?: string[];
  target_ids?: string[];
}

export interface AuditLogExport {
  id: string;
  object: 'audit_log_export';
  status: 'pending' | 'running' | 'ready' | 'failed' | 'expired';
  organization_id: string | null;
  range_start: string;
  range_end: string;
  row_count: number | null;
  /** A ponta da cadeia de hash do CSV. */
  last_hash: string | null;
  /** O link de download assinado por 10 minutos (status ready). */
  url: string | null;
  url_expires_at: string | null;
  error: string | null;
  created_at: string;
}

export interface AuditLogSchemaRequest {
  target_types: string[];
  metadata_keys?: string[];
}

export interface AuditLogSchema {
  action: string;
  target_types: string[];
  metadata_keys: string[];
}

export interface AuditLogRetentionRequest {
  organization_id?: string | null;
  /** 1 a 11, ou 12 a 120 em anos inteiros; so aumenta. */
  retention_months: number;
}

export interface AuditLogRetention {
  organization_id: string | null;
  retention_months: number;
  included_days: 30;
}

// ── Assinatura qualificada ICP-Brasil ─────────────────────
// O nivel qualificado assina o PDF com o certificado ICP-Brasil do titular (e-CPF, ou e-CNPJ com o CPF do responsavel)
// na pagina do prestador de assinatura, depois da verificacao aprovada, em PAdES.
// O fluxo: `esignature.createDocument()`, `esignature.uploadDocument(document, pdf)`, a sessao com
// `esignature: {document_sha256, document_id}`, os eventos `esignature.qualified_*` e o PDF por
// `esignature.getSignedDocument(id)`, a UNICA origem do endereco do PDF assinado.

/** Os estados do pedido. Terminais: `signed`, `failed`, `expired` e `canceled` (nunca voltam). */
export type EsignatureRequestStatus =
  | 'created'
  | 'awaiting_signer'
  | 'signed'
  | 'failed'
  | 'expired'
  | 'canceled';

/**
 * Por que o pedido nao terminou `signed` (lista fechada do contrato). `certificate_not_for_signature`: o certificado e
 * um selo eletronico da empresa e nao assina; `no_qualified_certificate`: o titular declarou que nao tem certificado
 * (o pedido termina `failed`).
 */
export type EsignatureQualifiedReason =
  | 'no_qualified_certificate'
  | 'document_hash_mismatch'
  | 'document_encrypted'
  | 'document_has_scripts'
  | 'certificate_holder_mismatch'
  | 'certificate_not_for_signature'
  | 'certificate_invalid'
  | 'user_denied'
  | 'provider_unavailable'
  | 'expired'
  | 'canceled';

/** `pf`: e-CPF do titular; `pj`: e-CNPJ de assinatura, com o CPF do responsavel. */
export type EsignatureHolderKind = 'pf' | 'pj';

/**
 * A politica de upload do PDF: POST multipart/form-data para `url` com TODOS os `fields` (na ordem) e por ultimo o
 * arquivo no campo `file`, com Content-Type application/pdf. O armazenamento recusa arquivo maior que `max_bytes`.
 * `esignature.uploadDocument` faz isso por voce.
 */
export interface EsignatureDocumentUpload {
  url: string;
  fields: Record<string, string>;
  max_bytes: number;
}

/** A resposta de POST /esignature/documents: o id do documento e a politica de upload. */
export interface EsignatureDocument {
  /** esd_ + ULID. */
  id: string;
  object: 'esignature_document';
  upload: EsignatureDocumentUpload;
  /** Ate quando a politica de upload vale. */
  expires_at: string;
}

/** O vinculo do certificado com a verificacao: so booleanos, nunca o numero do documento. */
export interface EsignatureSigner {
  kind: EsignatureHolderKind;
  cpf_match: boolean | null;
  /** So no `pj`: o CNPJ do certificado e o da verificacao. */
  cnpj_match: boolean | null;
  /** So no `pj`: o CPF do responsavel gravado no certificado e o do titular verificado. */
  responsible_cpf_match: boolean | null;
  certificate_serial: string | null;
  certificate_issuer: string | null;
  certificate_not_after: string | null;
}

/**
 * O objeto `esignature_request` (GET /esignature/requests/{id}). Nunca traz endereco do PDF: o PDF assinado sai so por
 * `getSignedDocument`. Campo novo pode surgir sem subir a versao: ignore chave desconhecida.
 */
export interface EsignatureRequest {
  /** esq_ + ULID. */
  id: string;
  object: 'esignature_request';
  status: EsignatureRequestStatus;
  reason: EsignatureQualifiedReason | null;
  verification_id?: string | null;
  session_id?: string | null;
  reference_id?: string | null;
  /** esd_ do PDF enviado. */
  document_id: string;
  original_document_sha256?: string | null;
  /** O SHA-256 do PDF assinado: confira o arquivo baixado contra ele. */
  signed_document_sha256?: string | null;
  format?: 'PAdES' | null;
  /** O PDF original contem JavaScript ou XFA (DOC-ICP-15.01 2.2.1.4). */
  scripts_present?: boolean | null;
  signer?: EsignatureSigner | null;
  created_at: string;
  /** Quando o pedido expira sem assinatura. */
  expires_at: string;
  /** O prazo da triagem do pedido (`created`); o do titular assinar no prestador e `expires_at` menos a reserva da conferencia. */
  holder_deadline_at: string;
  terminal_at?: string | null;
}

/** O pedido no instante do evento, com o aceite do texto e o instante da assinatura. */
export interface EsignatureQualifiedWebhookObject extends EsignatureRequest {
  /** O id do evento de aceite do texto na sessao (o mesmo do dossie da assinatura avancada), ou null. */
  acceptance_event_id: string | null;
  /** O instante da assinatura; so em `esignature.qualified_signed`. */
  signed_at: string | null;
}

export interface EsignatureQualifiedWebhookData {
  esignature_qualified: EsignatureQualifiedWebhookObject;
}

/** Os tres fatos do pedido, no webhook do flow da sessao. */
export type EsignatureQualifiedWebhookEvent =
  | 'esignature.qualified_signed'
  | 'esignature.qualified_failed'
  | 'esignature.qualified_expired';

/**
 * Envelope dos eventos `esignature.qualified_*`. Mesma assinatura, headers e escada de retentativas dos eventos de
 * verificacao. O corpo NUNCA traz endereco: baixe o PDF por `esignature.getSignedDocument(id)`. Deduplique pelo
 * `id` (um por pedido e evento).
 */
export interface EsignatureQualifiedWebhookEnvelope {
  id: string;
  schema_version: number;
  event: EsignatureQualifiedWebhookEvent;
  livemode: boolean;
  created: string;
  data: EsignatureQualifiedWebhookData;
}

// ── Titularidade de conta por Pix de um centavo (pix_ownership) ─────────────────────────────────────────────────────

/** O objeto `pix_ownership_check`: tipos e mascaras do pagador, nunca o documento inteiro. */
export interface PixOwnershipCheck {
  id: string;
  object: 'pix_ownership_check';
  livemode: boolean;
  reference_id: string | null;
  status: 'awaiting_payment' | 'paid' | 'matched' | 'mismatched' | 'unresolved' | 'expired' | 'canceled';
  /** O valor do Pix de confirmacao, em centavos. Volta sempre para quem pagou. */
  amount_cents: number;
  refund_window: 'immediate' | 'up_to_10_business_days';
  expected: { kind: 'declared' | 'subject' | 'company' | 'partner' | 'any'; document_mask: string | null };
  /** true: a cobrança só aceita Pix do documento informado. */
  pinned: boolean;
  payer: { kind: 'subject' | 'company' | 'partner' | 'representative' | 'other' | null; name_mask?: string; document_mask: string | null } | null;
  match: { result: 'matched' | 'mismatched'; basis: 'psp_enforced' | 'exact' | 'mask_and_name' } | null;
  /**
   * true: uma pessoa precisa confirmar este check (casamento por mascara e nome de um socio, disputa do Pix, ou o
   * registro do pagamento indicando que quem pagou nao e o cliente). `matched` com `needs_review` nao e aprovacao.
   */
  needs_review: boolean;
  end_to_end_id: string | null;
  paid_at: string | null;
  refund: { status: 'pending' | 'done' | 'failed'; end_to_end_id: string | null } | null;
  /** O Pix copia e cola, so enquanto aguarda o pagamento. */
  br_code: string | null;
  payer_url: string | null;
  return_url: string | null;
  locale: 'pt-BR' | 'en-US' | 'es-ES';
  metadata: Record<string, string> | null;
  expires_at: string | null;
  attempt: number;
  created_at: string;
  terminal_at: string | null;
}

/** O corpo de POST /pix-ownership-checks: um dos dois, `webhook_url` ou `flow_id`. */
export interface CreatePixOwnershipCheckRequest {
  reference_id: string;
  /** CPF ou CNPJ de quem tem de pagar: Pix de outro documento e recusado. */
  document: string;
  name?: string;
  expires_in?: number;
  return_url?: string;
  locale?: 'pt-BR' | 'en-US' | 'es-ES';
  webhook_url?: string;
  flow_id?: string;
  metadata?: Record<string, string>;
}

/** A resposta de POST /pix-ownership-checks: o objeto e o segredo do endereco criado por ESTA chamada (so uma vez). */
export interface PixOwnershipCheckCreated extends PixOwnershipCheck {
  webhook_secret: string | null;
}

/** O corpo do pagamento simulado do sandbox: o documento de quem paga (outro documento termina `mismatched`). */
export interface SimulatePixOwnershipPaymentRequest {
  document: string;
  name?: string;
}

export type PixOwnershipWebhookEvent =
  | 'pix_ownership.matched'
  | 'pix_ownership.mismatched'
  | 'pix_ownership.expired'
  | 'pix_ownership.unresolved'
  | 'pix_ownership.refunded'
  | 'pix_ownership.review_required';

/** Envelope dos eventos `pix_ownership.*`. Deduplique pelo `id` (no `expired`, um por codigo Pix). */
export interface PixOwnershipWebhookEnvelope {
  id: string;
  schema_version: number;
  event: PixOwnershipWebhookEvent;
  livemode: boolean;
  created: string;
  data: PixOwnershipCheck;
}

// ── Validacao de conta de destino (bank_account_check) ──────────────────────────────────────────────────────────────

/** O objeto `bank_account_check`: o documento, a conta e a chave Pix so por mascara. */
export interface BankAccountCheck {
  id: string;
  object: 'bank_account_check';
  livemode: boolean;
  reference_id: string;
  /**
   * valid: a instituicao aceitou o centavo na conta do titular. invalid: recusou, com `reason` (BE01 = o documento nao e
   * o do titular). inconclusive: sem resposta depois de 3 envios. pending: aguardando. failed_to_send: o centavo nao
   * saiu, nada e cobrado.
   */
  status: 'created' | 'pending' | 'valid' | 'invalid' | 'inconclusive' | 'failed_to_send';
  purpose: 'pre_payment';
  payment_reference: string;
  holder: { name: string | null; document_mask: string | null };
  account: {
    ispb?: string;
    institution_name?: string | null;
    branch?: string | null;
    number_mask?: string | null;
    type?: 'checking' | 'savings' | 'salary' | 'payment' | null;
  } | null;
  pix_key: { type?: 'cpf' | 'cnpj' | 'email' | 'phone' | 'random' | null; key_mask?: string | null } | null;
  reason: { code?: string; description?: string | null } | null;
  end_to_end_id: string | null;
  attempts: number;
  created_at: string;
  terminal_at: string | null;
}

/** O corpo de POST /bank-account-checks: `account` OU `pix_key`; `webhook_url` OU `flow_id`. */
export interface CreateBankAccountCheckRequest {
  reference_id: string;
  /** O unico uso permitido: a etapa anterior a um pagamento seu ao mesmo beneficiario. */
  purpose: 'pre_payment';
  /** O pagamento que voce vai fazer a este beneficiario (a sua chave de auditoria). */
  payment_reference: string;
  holder: { document: string; name: string };
  account?: { ispb?: string; compe?: string; branch: string; number: string; type: 'checking' | 'savings' | 'salary' | 'payment' };
  pix_key?: { type: 'cpf' | 'cnpj' | 'email' | 'phone' | 'random'; key: string };
  webhook_url?: string;
  flow_id?: string;
}

/** A resposta de POST /bank-account-checks: o objeto e o segredo do endereco criado por ESTA chamada (so uma vez). */
export interface BankAccountCheckCreated extends BankAccountCheck {
  webhook_secret: string | null;
}

export type BankAccountCheckWebhookEvent = 'bank_account_check.valid' | 'bank_account_check.invalid' | 'bank_account_check.inconclusive';

/** Os fatos do motor de credito fora da verificacao (caso da mesa, revisao do titular, politica do flow, aviso por regra). */
export type CreditEngineWebhookEvent =
  | 'credit_desk_case.opened'
  | 'credit_desk_case.assigned'
  | 'credit_desk_case.claimed'
  | 'credit_desk_case.released'
  | 'credit_desk_case.decided'
  | 'credit_desk_case.expired'
  | 'credit_desk_case.sla_breached'
  | 'credit_review.requested'
  | 'credit_review.resolved'
  | 'credit_policy.activated'
  | 'credit_policy.rolled_back'
  | 'credit_policy.experiment_started'
  | 'credit_policy.experiment_paused'
  | 'credit_policy.experiment_resumed'
  | 'credit_policy.experiment_ended'
  | 'credit_notification.triggered'
  // os fatos de uma conexao de Open Finance (os indicadores so por GET /open-finance/connections/{id}).
  | 'open_finance.completed'
  | 'open_finance.failed'
  | 'open_finance.declined'
  | 'open_finance.revoked';

/** `data` de `credit_desk_case.*`: o caso como estava no fato. Nunca a nota, o limite decidido nem quem da equipe agiu. */
export interface CreditDeskCaseWebhookData {
  object: 'credit_desk_case';
  id: string;
  kind: CreditDeskCaseKind;
  state: CreditDeskCaseState;
  priority: number;
  analysis_id: string;
  verification_id: string;
  flow_id: string | null;
  product: string | null;
  /** O caso esta atribuido a uma pessoa da equipe. */
  assigned: boolean;
  due_at: string | null;
  sla_breached_at: string | null;
  escalated_to_role: 'owner' | 'admin' | null;
  /** O pedido de revisao do titular, no tipo holder_review_request. */
  review_id: string | null;
  /** A ocorrencia do monitoramento, no tipo monitoring_occurrence. */
  monitoring_event_id: string | null;
  /** A redecisao de carteira (cpd_), no tipo portfolio_review. */
  portfolio_decision_id: string | null;
  source_result: 'matches' | 'does_not_match' | null;
  /** So no caso decidido (nos quatro olhos, depois da segunda pessoa). */
  decision: CreditDeskDecision | null;
  reason_code: CreditDeskReasonCode | null;
  decided_at: string | null;
  awaiting_second: boolean;
  expired_at: string | null;
  created_at: string;
}

/** `data` de `credit_review.*`: o pedido de revisao do titular. Nunca as palavras do titular nem a resposta escrita. */
export interface CreditReviewWebhookData {
  object: 'credit_review';
  id: string;
  status: 'requested' | 'resolved';
  channel: 'email' | 'phone' | 'chat' | 'in_person' | 'letter' | 'app' | 'other';
  analysis_id: string;
  verification_id: string;
  flow_id: string | null;
  requested_at: string;
  /** O prazo de resposta ao titular. */
  due_at: string;
  outcome: 'maintained' | 'changed' | null;
  resolved_at: string | null;
}

/** `data` de `credit_policy.activated` e `credit_policy.rolled_back`. O documento fica no painel. */
export interface CreditPolicyChangeWebhookData {
  object: 'credit_policy_change';
  flow_id: string;
  policy_id: string | null;
  replaced_policy_id: string | null;
  kind: 'rule_set' | 'router';
  purpose: 'origination' | 'portfolio';
  occurred_at: string;
}

export type CreditPolicyExperimentArmName = 'champion' | 'challenger' | 'challenger_1' | 'challenger_2' | 'challenger_3' | 'challenger_4';

/** `data` de `credit_policy.experiment_*`. Nunca o sal do sorteio nem o documento das politicas. */
export interface CreditPolicyExperimentWebhookData {
  object: 'credit_policy_experiment';
  id: string;
  flow_id: string;
  purpose: 'origination' | 'portfolio';
  status: 'running' | 'paused' | 'ended';
  status_reason: 'manual' | 'guard_decline' | 'guard_review' | 'guard_fairness' | 'champion_changed' | 'promoted' | null;
  status_arm: Exclude<CreditPolicyExperimentArmName, 'champion'> | null;
  champion_policy_id: string;
  /** A fatia somada das desafiantes, em pontos-base. */
  share_bps: number;
  arms: CreditPolicyExperimentArmName[];
  started_at: string;
  paused_at: string | null;
  ended_at: string | null;
}

/** `data` de `credit_notification.triggered`: a regra de aviso como estava e a medida da janela. So contagens e codigos. */
export interface CreditNotificationWebhookData {
  object: 'credit_notification';
  /** O disparo (cntg_). */
  id: string;
  /** A regra (cnrl_). */
  rule_id: string;
  /** Nulo quando a regra cobre todos os flows do ambiente. */
  flow_id: string | null;
  target_type: 'decision' | 'reason';
  /** A decisao (approved, review, declined) ou o codigo do motivo. */
  target_value: string;
  policy_type: 'count' | 'percent' | 'percent_change';
  operator: 'eq' | 'gt' | 'gte' | 'lt' | 'lte';
  threshold: number | null;
  /** Pontos-base (10000 = 100%). */
  threshold_bps: number | null;
  min_count: number;
  /** A janela, em minutos. */
  time_window: 60 | 120 | 180 | 240 | 300 | 360 | 720 | 1440 | 2880 | 4320 | 5760 | 7200 | 8640 | 10080;
  baseline_days: number;
  count: number;
  total: number;
  percent_bps: number | null;
  percent_change_bps: number | null;
  /** A media do alvo por janela na linha de base, com 4 casas. */
  baseline_rate_over_time_window: number | null;
  window_start: string;
  window_end: string;
  triggered_at: string;
}

/** O objeto de `data` de um fato do motor, como estava no fato; ramifique por `object`. */
export type CreditEngineWebhookData =
  | CreditDeskCaseWebhookData
  | CreditReviewWebhookData
  | CreditPolicyChangeWebhookData
  | CreditPolicyExperimentWebhookData
  | CreditNotificationWebhookData
  | OpenFinanceConnectionWebhookData;

/**
 * `data` de `open_finance.*`: a conexao no fato (estado, motivo, titularidade). Codigos e datas; os indicadores so por
 * GET /open-finance/connections/{id}. `holder_mismatch` = conta de outra pessoa (sinal de fraude, cobrado).
 */
export interface OpenFinanceConnectionWebhookData {
  object: 'open_finance_connection';
  id: string;
  status: 'awaiting_holder' | 'connecting' | 'processing' | 'completed' | 'declined' | 'failed' | 'expired' | 'revoked';
  failure_reason: string | null;
  holder_match: 'match' | 'mismatch' | 'unavailable' | null;
  mode: 'single_read' | 'monitoring';
  verification_id: string | null;
  flow_id: string | null;
  external_reference: string | null;
  subject_type: 'person' | 'company';
  completed_at: string | null;
  occurred_at: string;
}

/** Envelope dos eventos `credit_desk_case.*`, `credit_review.*` e `credit_policy.*`. Deduplique pelo `id`. */
export interface CreditEngineWebhookEnvelope {
  id: string;
  schema_version: number;
  event: CreditEngineWebhookEvent;
  livemode: boolean;
  created: string;
  data: CreditEngineWebhookData;
}

/** Envelope dos eventos `bank_account_check.*`. Deduplique pelo `id`. */
export interface BankAccountCheckWebhookEnvelope {
  id: string;
  schema_version: number;
  event: BankAccountCheckWebhookEvent;
  livemode: boolean;
  created: string;
  data: BankAccountCheck;
}

/** A resposta de GET /esignature/requests/{id}/signed-document. Endereco novo a cada chamada: nao guarde. */
export interface SignedDocumentLink {
  url: string;
  expires_at: string;
  /** O SHA-256 do PDF assinado; `esignature.downloadSignedDocument` confere os bytes contra ele. */
  sha256: string;
}

/**
 * O corpo de POST /esignature/verifications: UM dos dois, o pedido assinado (`esq_`) ou um PDF enviado (`esd_`). Use os
 * tipos `VerifyEsignatureParams` no metodo, que prendem o "um dos dois" no tsc.
 */
export interface VerifyEsignatureRequest {
  esignature_request_id?: string;
  document_id?: string;
}

/** Exatamente um alvo da conferencia. */
export type VerifyEsignatureParams =
  | { esignature_request_id: string; document_id?: undefined }
  | { document_id: string; esignature_request_id?: undefined };

/** O estado do documento conferido. Nunca "homologado": a conferencia independente e a do ITI. */
export type EsignatureDocumentState =
  | 'approved_strict'
  | 'approved_lta'
  | 'rejected'
  | 'modified_after_signing'
  | 'indeterminate'
  | 'absent';

/** Uma assinatura do PDF conferido. */
export interface EsignatureVerificationSignature {
  state?: 'approved' | 'rejected' | 'indeterminate';
  reason?: string | null;
  policy?: string;
  anchor?: string | null;
  signer?: { kind?: string; cpf_match_with_verification?: boolean | null };
  timestamp?: { state?: string; time?: string | null; authority?: string | null };
}

/** A resposta de POST /esignature/verifications. */
export interface EsignatureVerification {
  object: 'esignature_verification';
  document_state: EsignatureDocumentState;
  reason?: string | null;
  /** O PDF contem JavaScript ou XFA (DOC-ICP-15.01 2.2.1.4). */
  scripts_present: boolean;
  signatures: EsignatureVerificationSignature[];
  checked_at: string;
  /** O validador do ITI, a conferencia independente. */
  independent_check_url: string;
}

/** O corpo de POST /api-keys/self/revoke: a confirmacao explicita. */
export interface RevokeSelfRequest {
  confirm: 'revoke_this_key';
}

/** A chave apresentada nao vale mais (igual para chave desconhecida ou ja revogada). */
export interface ApiKeySelfRevocation {
  revoked: true;
}

// ── Open Finance (item 176): a porta de API. O objeto `open_finance_connection` com o documento mascarado e os
// INDICADORES calculados (centavos, medias mensais salvo quando o nome diz outra coisa; null = nao lido, nunca zero).
// Nunca o extrato, uma transacao, o documento inteiro nem o agregador.
export type OpenFinanceConnectionStatus = 'awaiting_holder' | 'connecting' | 'processing' | 'completed' | 'declined' | 'failed' | 'expired' | 'revoked';
/** holder_mismatch: a conta e de outra pessoa (sinal de fraude; a leitura e cobrada e nada da outra pessoa e guardado). Os demais sao erro, nada cobrado. */
export type OpenFinanceFailureReason = 'consent_not_granted' | 'consent_revoked' | 'institution_unavailable' | 'login_error' | 'provider_unavailable' | 'holder_mismatch' | 'no_data';

export interface OpenFinanceIndicators {
  version: 'of-indicators-v1';
  subject_type: 'person' | 'company';
  coverage_months: number | null;
  income_regular_cents: number | null;
  salary_detected: boolean | null;
  inflow_avg_m1_cents: number | null;
  inflow_avg_m3_cents: number | null;
  inflow_avg_m12_cents: number | null;
  inflow_volatility_bps?: number | null;
  outflow_avg_m3_cents: number | null;
  net_flow_avg_m3_cents: number | null;
  balance_cents: number | null;
  balance_avg_m3_cents?: number | null;
  balance_min_m3_cents?: number | null;
  overdraft_used_cents: number | null;
  loans_active_count: number | null;
  loans_outstanding_cents: number | null;
  loans_installment_cents: number | null;
  loans_max_cet_bps: number | null;
  loans_past_due_installments: number | null;
  card_limit_cents: number | null;
  card_used_cents: number | null;
  card_utilization_bps: number | null;
  card_last_bill_cents: number | null;
  card_min_payment_cents: number | null;
  investments_cents: number | null;
  income_commitment_bps: number | null;
  liquidity_months_x100: number | null;
  payroll_monthly_cents: number | null;
  categories_m3: Record<string, number>;
}

export interface OpenFinanceConnection {
  object: 'open_finance_connection';
  id: string;
  status: OpenFinanceConnectionStatus;
  failure_reason: OpenFinanceFailureReason | null;
  mode: 'single_read' | 'monitoring';
  subject_type: 'person' | 'company';
  document_mask: string | null;
  verification_id: string | null;
  external_reference: string | null;
  holder_match: 'match' | 'mismatch' | 'unavailable' | null;
  indicators: OpenFinanceIndicators | null;
  coverage: { products: Record<string, 'read' | 'partial' | 'unavailable'>; transactions_truncated: boolean; accounts: number } | null;
  price_cents: number | null;
  charged: boolean;
  revoked: boolean;
  livemode: boolean;
  expires_at: string;
  created_at: string;
  completed_at: string | null;
  raw_purge_at: string | null;
  /** So na criacao: o link da pagina de consentimento para mandar ao titular (vale 24 horas). */
  connect_url?: string;
}

/** O corpo de POST /open-finance/connections: `verification_id` (aprovada) ou `document`. */
export interface CreateOpenFinanceConnectionRequest {
  subject_type: 'person' | 'company';
  document?: string;
  representative_document?: string;
  verification_id?: string;
  flow_id?: string;
  mode?: 'single_read' | 'monitoring';
  external_reference?: string;
}

export interface OpenFinanceConnectionListParams {
  limit?: number;
  starting_after?: string;
  status?: OpenFinanceConnectionStatus;
  verification_id?: string;
}

export interface OpenFinanceConnectionList {
  object: 'list';
  data: OpenFinanceConnection[];
  has_more: boolean;
}
