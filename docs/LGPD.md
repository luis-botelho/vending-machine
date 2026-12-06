Documento de engenharia, não parecer jurídico; não afirma conformidade.

# LGPD no Vending Machine — guia interno

Este guia descreve o que o código faz hoje, o que foi apenas validado de forma
estática e o que depende de decisão do dono do produto ou de contrato externo.
Não substitui revisão de advogado nem decisão do controlador. Estado operacional:
`docs/STATUS.md`. Inventário de tratamentos: `docs/ROPA.md`. Handoff da
entrega de consentimento: `docs/LGPD_HANDOFF.md`.

## 1. O que já existe no código

### 1.1 Banco e isolamento

- `supabase/schema.sql` define 13 tabelas: as 12 prévias mais
  `consent_records`. Todas têm `ENABLE ROW LEVEL SECURITY`. O arquivo está
  implementado; ainda não foi executado em projeto de banco.
- As tabelas de tenant são filtradas por associação em `tenant_members`
  (`is_tenant_member`, `is_tenant_owner`, ambos `SECURITY DEFINER`). Leitura,
  inserção, atualização e exclusão têm policies próprias — exceto
  `consent_records`, que não tem policy de DELETE para cliente (ver §2.5 e §3).
- `admin_users` é lista fechada: o usuário vê apenas a própria entrada; a
  inserção é feita por SQL do dono do projeto, nunca pelo cliente.
- `saas_opportunities` é global e só é acessível por `is_admin()`.
- Existem 19 policies adicionais de admin (SELECT em dez tabelas, UPDATE em
  nove), que se somam às de tenant. `is_admin()` depende de `admin_users` sem
  `FORCE ROW LEVEL SECURITY` (registrado como `shortcut:` no schema).
- O schema ainda não foi executado em projeto de teste: a revisão feita foi
  estática, linha por linha. Não há banco nem credencial configurada.

**Verificação objetiva**

- [ ] Abrir `supabase/schema.sql` e conferir `ENABLE ROW LEVEL SECURITY` em cada
      tabela, inclusive `consent_records`.
- [ ] Conferir que não existe política de INSERT/UPDATE/DELETE para cliente em
      `admin_users` nem chave de serviço em arquivo do cliente.
- [ ] Aplicar o schema em projeto de teste e tentar ler um tenant com usuário de
      outro tenant; a leitura deve retornar vazio. **Pendente** (sem banco).

### 1.2 Autenticação e navegador

- `lib/supabase.ts` usa Supabase Auth com `persistSession: true` e
  `autoRefreshToken: true`. A sessão fica no armazenamento local do navegador
  quando há credenciais.
- Sem `NEXT_PUBLIC_SUPABASE_URL`/`NEXT_PUBLIC_SUPABASE_ANON_KEY`, o cliente é
  `null`: `/login` mostra "Conexão pendente" e o app não emite consulta.
- `getTenantId()` deriva o tenant da sessão (`tenant_members`); não há variável
  pública de tenant. O vínculo é o primeiro registro do usuário, sem seletor de
  multi-tenant.

**Verificação objetiva**

- [ ] Confirmar em `lib/supabase.ts` que nenhuma credencial está no código e
      que a ausência de configuração desliga o cliente.
- [ ] Confirmar que `getTenantId()` usa a sessão e que
      `NEXT_PUBLIC_TENANT_ID` não existe mais no repositório.
- [ ] Testar cadastro/login em projeto de teste com `admin_users` real.
      **Pendente** (sem credencial).

### 1.3 Serviços e ausência de disparo outbound

- `lib/services/*.ts` leem e gravam via cliente Supabase, filtrando por
  `tenant_id`. Sem cliente, sessão ou tenant, retornam `[]`, `null` ou `false` —
  nunca dado inventado.
- `appendManualMessage` em `lib/services/messages.ts` **grava** uma mensagem
  com `direction: 'out'` no histórico. O `TODO(outbound)` no arquivo deixa
  explícito: antes de chamar qualquer provedor é obrigatório verificar
  consentimento registrado. Hoje não há chamada a provedor.
- `requestConnection` em `lib/services/integrations.ts` registra apenas
  intenção com `status: 'disconnected'` e `secret_ref: null`. Nenhum OAuth está
  implementado; os rótulos de provedor em `lib/types.ts` não implicam
  integração nativa verificada.
- `integrations.secret_ref` guarda uma referência textual, nunca o segredo em
  claro; não há validação de existência no Vault (`shortcut:` no schema).
- Nenhum e-mail, WhatsApp ou voz é disparado pelo código atual.

**Verificação objetiva**

- [ ] `grep` por chamadas HTTP ou SDK de mensageria em `lib/` e `app/`: não deve
      haver envio outbound.
- [ ] Confirmar que `appendManualMessage` só executa `insert` em `messages`.
- [ ] Confirmar que nenhum `.env` com valor real está no repositório.

### 1.4 Telas e banner de cookies — implementado, pendente de validação

`components/CookieConsent.tsx` (montado em `app/layout.tsx`), as rotas
`/privacidade` e `/cookies` e os links de rodapé estão implementados no disco.
O build e o typecheck passaram; o comportamento no navegador (clique, recusa,
salvar categorias e revogar) foi revisado por leitura de código, não por
interação real. Nada foi implantado em ambiente público.

O que precisa ser conferido antes de tratar como concluído:

- [ ] Recusa no primeiro nível com o mesmo destaque de aceitar, sem atalho que
      favoreça uma escolha (guia ANPD).
- [ ] Categorias não essenciais desmarcadas por padrão; segunda camada com as
      finalidades de cada categoria.
- [ ] Nenhum recurso de terceiro carregado antes da escolha do titular.
- [ ] Registro de consentimento com data, versão do texto e finalidade; prova
      associada ao titular (art. 8º, § 2º).
- [ ] Revogação gratuita e facilmente acessível, sem custo e sem etapas
      projetadas para desistir (art. 8º, § 5º).
- [ ] Preferência persistida em `localStorage` (chave `vm_cookie_consent`, com
      `version`, `created_at` e categorias) e lida antes de qualquer script
      opcional.
- [ ] Rotas `/privacidade` e `/cookies` existem e dizem o que o código faz
      hoje — sem afirmar tags ou categorias que não estão ativas.

## 2. O que exige decisão do dono ou contrato externo

Nada abaixo autoriza código que dependa da decisão. Não há nome, e-mail,
telefone ou prazo interno definido — preencher com dados reais quando houver
decisão formal.

### 2.1 Encarregado (DPO) e canal de titulares — art. 41 e art. 18

- O controlador precisa indicar encarregado e tornar o canal de comunicação
  conhecido dos titulares e da ANPD. O código não tem encarregado, endereço de
  contato nem fluxo de requisição de titular.
- O `admin_users` é controle interno de acesso ao site do dono; **não** é canal
  de titulares.

**Verificação objetiva**

- [ ] Decisão registrada: quem é o encarregado (ou registro de que a
      designação não foi feita).
- [ ] Canal público de titulares existe e é localizável sem login.
- [ ] Existe procedimento para os direitos do art. 18 (confirmação, acesso,
      correção, eliminação, portabilidade, informação de compartilhamento,
      revogação), com registro da requisição e da resposta.
- [ ] Política de privacidade informa finalidade, duração, identificação e
      contato do controlador, compartilhamento e direitos (art. 9º).

### 2.2 Operadores e DPAs

- Supabase é o armazenamento usado em runtime. Não há contrato de tratamento
  (DPA) verificado no repositório.
- `next/font/google` faz uma requisição de build ao Google Fonts; as fontes
  ficam self-hospedadas no site publicado. O uso é de build, não de runtime.
- Provedores de WhatsApp, e-mail e voz não estão verificados. Nenhum nome deve
  ser afirmado como integração nativa sem fonte oficial e contrato.

**Verificação objetiva**

- [ ] Para cada operador real: contrato vigente consultável, com finalidade,
      duração, tipo de dado, medidas de segurança e obrigações do operador.
- [ ] Transferência internacional, se houver: base e salvaguarda verificadas em
      documento; não presumir localização do provedor.
- [ ] `docs/STATUS.md` registrado como `não verificado` até a confirmação.

### 2.3 Política de retenção aprovada

- Nenhuma tabela tem regra de exclusão, expiração ou anonimização no código.
  `docs/ROPA.md` marca retenção como **a definir** em todas as linhas.

**Verificação objetiva**

- [ ] Documento aprovado com prazo e critério por categoria de dado.
- [ ] Implementação conferida no banco (job, política ou rotina manual) —
      não basta o texto da política.
- [ ] Exceções de conservação (art. 16) tratadas explicitamente.

### 2.4 RIPD (relatório de impacto) — quando aplicável

- Não há RIPD no repositório. A necessidade depende da operação real (perfil,
  decisão automatizada, tratamento de alto risco) e de solicitação da ANPD.
- O Agente e o worker ainda não têm contrato definido; não há como afirmar que
  RIPD não será necessário.

**Verificação objetiva**

- [ ] Decisão registrada sobre RIPD para cada atividade de prospecção e
      decisão automatizada, com justificativa.
- [ ] Se houver solicitação da ANPD, relatório com processos, riscos e
      salvaguardas (art. 5º, XVII) localizado e datado.

### 2.5 Consentimento antes de qualquer disparo outbound

- Regra do repositório: nenhum WhatsApp, e-mail ou voz sem consentimento
  registrado. `consent_records` e `lib/services/consent.ts` estão implementados:
  o serviço insere uma linha por manifestação (`lead_id`, `purpose`, `granted`,
  `source`, `policy_version`), consulta o histórico e revoga por `UPDATE` em
  `revoked_at`, sem apagar a linha. A tabela não tem política de DELETE para
  cliente; admin global tem apenas SELECT. A versão do texto vem de
  `lib/privacy.ts` (`POLICY_VERSION`) quando não é informada. Nenhum código de
  envio consulta esse registro hoje — a prova ainda tem as limitações da §3.
- Consentimento deve ser livre, informado e inequívoco, para finalidade
  determinada (art. 5º, XII); autorização genérica é nula (art. 8º, § 4º); o
  ônus da prova é do controlador (art. 8º, § 2º); revogação é gratuita e
  facilitada (art. 8º, § 5º).

**Verificação objetiva**

- [ ] `consent_records` existe no schema final com RLS, sem DELETE para cliente
      e registra `lead_id`, `purpose`, `granted`, `source`, `policy_version`,
      `created_at` e `revoked_at`.
- [ ] `lib/services/consent.ts` valida entrada incompleta e confirma que o Lead
      pertence ao mesmo tenant antes de gravar.
- [ ] Nenhum código de envio consulta apenas uma flag local: ele precisa
      consultar o registro antes do disparo. Hoje não há código de envio.
- [ ] Revogação gera efeito no registro e interrompe novos envios.
- [ ] Envio real bloqueado em teste quando não há registro válido. **Pendente**
      (sem provedor verificável).

## 3. Limitações conhecidas da prova de consentimento

**Bloqueador:** `consent_records` **não** é uma trilha imutável hoje. Nenhum
envio outbound pode ser autorizado antes de corrigir os pontos abaixo e provar
a correção com teste de RLS. A correção está planejada como PR próprio
(`fix/consentimento-imutavel`), depois de auth SSR e tenant da sessão.

### 3.1 Limitações atuais

1. **UPDATE amplo.** A policy `consent_records_update` valida apenas o tenant;
   um membro pode reescrever `granted`, `created_at`, `policy_version` ou
   limpar `revoked_at`, além de mover a linha para outro `tenant_id`/`lead_id`
   em que também seja membro. A revogação deveria ser a única alteração
   permitida, com `now()` do banco.
2. **FK em cascata.** `lead_id` e `tenant_id` usam `ON DELETE CASCADE`: excluir
   o Lead ou o tenant apaga a prova, sem passar por policy de DELETE.
3. **Relógio do cliente.** `revokeConsent()` grava `revoked_at` com
   `new Date().toISOString()` no navegador; a data pode divergir do servidor.
4. **Data de criação informada no INSERT.** `created_at` tem `DEFAULT now()`,
   mas o cliente pode enviar o campo explicitamente. O banco não garante a
   data da manifestação.
5. **Sem integridade composta entre `tenant_id` e `lead_id`.** As policies de
   INSERT/UPDATE validam apenas `tenant_id`; não há FK composta nem trigger que
   exija que o lead pertença ao mesmo tenant. Uma linha pode ser associada a
   lead de outro tenant, ou mover-se entre tenants/leads, sem validação
   adicional adequada.
6. **Sem função central de consentimento vigente.** `listConsents()` devolve o
   histórico e `revokeConsent()` altera uma linha por `id`. Não existe função
   única que responda "existe consentimento válido para este lead e finalidade
   agora?" nem regra para revogar todos os grants anteriores. Cada chamador
   futuro pode interpretar o histórico de forma diferente.
7. **Registro é atestação do operador.** Um membro do tenant pode inserir
   `granted=true` para qualquer lead do próprio tenant. O registro prova o que
   o membro declarou; não é prova independente da manifestação do titular.

Além disso, `POLICY_VERSION` centraliza o rótulo, mas não existe re-solicitação
de consentimento quando o texto muda. O banner de cookies usa a versão de
formato `COOKIE_CONSENT_VERSION` (localStorage), separada da versão do texto.

### 3.2 Riscos enquanto as limitações existirem

- Uma linha de consentimento pode apontar para lead ou tenant incorreto e ser
  lida por engano por um gate de outbound que filtre apenas por `lead_id`.
- `granted`, `created_at`, `policy_version` e `revoked_at` podem ser reescritos
  por UPDATE; a prova deixa de refletir a manifestação original.
- Excluir o Lead ou o tenant apaga a prova, inclusive sem intenção de fraude.
- A data gravada pode ser anterior ou posterior ao fato, por relógio do
  navegador ou por INSERT direto.
- Revogar uma linha não necessariamente encerra um grant anterior da mesma
  finalidade; não há regra única de "consentimento vigente".
- A atestação intra-tenant não impede que um membro registre consentimento que
  o titular não deu. Esse é um risco de governança do tenant, não uma falha
  técnica isolada.
- Hoje não há código de envio, então os riscos não estão materializados em
  disparo real; eles bloqueiam a autorização do primeiro outbound.

### 3.3 Correções necessárias antes de outbound

- RPC de revogação que escreva apenas `revoked_at` com `now()` do banco;
  remover ou vedar o UPDATE direto das demais colunas.
- Trigger ou default que force `created_at = now()` e impeça o cliente de
  informar a data.
- FK composta `(tenant_id, lead_id)` — com o índice único correspondente — ou
  trigger equivalente; validar também que a linha não muda de tenant/lead.
- Preservar a prova quando o Lead ou o tenant for excluído (remoção lógica,
  arquivo de auditoria ou `ON DELETE SET NULL` com histórico separado).
- Função única `has_active_consent(lead, purpose)` com regra explícita: última
  manifestação aplicável, revogação de todos os grants anteriores e falha
  fechada quando não houver registro.
- Testes de RLS com dois tenants e admin: INSERT/UPDATE forjados devem falhar;
  revogação deve funcionar; exclusão de lead não pode apagar a prova.
- Documentar que o registro é atestação do operador e qual evidência externa
  (ex.: comprovante da conversa) acompanha a manifestação.
- Re-solicitar consentimento quando o texto ou a finalidade mudar, e decidir se
  categorias ainda sem tag podem ser consentidas antecipadamente.

## 4. Fontes oficiais

- Lei nº 13.709/2018 (LGPD), texto compilado no Planalto — art. 5º, 7º, 8º,
  9º, 15, 16, 18, 19, 37 e 41:
  https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm
- ANPD — Guia orientativo "Cookies e proteção de dados pessoais" (página
  publicada em 22/11/2024, modificada em 23/01/2025):
  https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/guia_orientativo_cookies_e_protecao_de_dados_pessoais
- PDF do guia (mesmo endereço da ANPD):
  https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/guia-orientativo-cookies-e-protecao-de-dados-pessoais.pdf

Orientações do guia usadas neste documento: recusa simples no primeiro nível
com igual destaque, categorias não essenciais desmarcadas por padrão, segundo
nível com finalidades, prova do consentimento (data/versão/finalidade),
revogação gratuita e nenhum recurso de terceiro antes da escolha.
