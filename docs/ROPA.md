# Inventário de tratamento (ROPA) — Vending Machine

Documento vivo, não parecer jurídico; não afirma conformidade.

Base: `supabase/schema.sql`, `lib/types.ts`, `lib/services/*.ts` e
`docs/STATUS.md`, conferidos em 30 nov 2026. Registro referido no art. 37 da
Lei nº 13.709/2018 (LGPD). Nenhuma base legal abaixo foi decidida pelo
controlador: onde há indicação, ela está marcada como **a confirmar**.
Nenhuma retenção está implementada no código: todas as linhas dizem
**a definir**. Atualize este arquivo quando o schema ou os serviços mudarem.

Legenda de acesso: **membro do tenant** = usuário autenticado vinculado por
`tenant_members`; **admin global** = usuário em `admin_users`, com policies
adicionais de SELECT/UPDATE nas tabelas de tenant; **dono do projeto** = acesso
por SQL no projeto ou chave de serviço no backend, não pelo navegador.

## Tabelas do Supabase Postgres

Local de todos os registros abaixo: **Supabase Postgres** (projeto sem
credencial configurada neste repositório; `docs/STATUS.md` registra a conexão
como pendente).

| Tabela | Dados tratados | Finalidade real no código | Base legal indicada | Quem acessa | Onde está | Retenção | Observações |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `tenants` | `id`, `name` (derivado de metadado ou do e-mail de cadastro), `owner_id`, `created_at` | Conta/empresa cliente; criada automaticamente no cadastro; listagem e ajuste de estado/limite pelo painel do dono | Execução de contrato (art. 7º, V) **a confirmar** | Membro do tenant (SELECT; UPDATE/DELETE só owner); admin global (SELECT/UPDATE); dono do projeto via SQL | Supabase Postgres | a definir | `owner_id` referencia `auth.users`. Sem `ON DELETE CASCADE`: excluir usuário não apaga histórico do tenant. |
| `tenant_members` | `user_id`, `tenant_id`, `role` (`owner`/`admin`/`member`) | Vínculo do usuário ao tenant e governança de papéis; usado pelas functions `is_tenant_member` e `is_tenant_owner` | Execução de contrato (art. 7º, V) **a confirmar** | Membro do tenant (SELECT); owner (INSERT/UPDATE/DELETE); dono do projeto via SQL | Supabase Postgres | a definir | Funções são `SECURITY DEFINER` para evitar recursão de RLS. |
| `company_profiles` | `name`, `product`, `ticket_medio`, `icp`, `dores`, `objecoes`, `tom_voz`, `updated_at` | "DNA da Empresa": contexto informado pelo cliente para prospecção e conversa do Agente | Consentimento (art. 7º, I) ou legítimo interesse (art. 7º, IX) **a confirmar** | Membro do tenant (SELECT/INSERT/UPDATE/DELETE); admin global (SELECT/UPDATE); dono do projeto via SQL | Supabase Postgres | a definir | `icp`, `dores` e `objecoes` são `jsonb`/texto livre: podem conter dados pessoais além do previsto. |
| `tenant_settings` | `is_active`, `daily_limit`, `window_start`, `window_end`, `channels`, `tenant_id` | Controle operacional: ligar/pausar o Agente, cota diária, janela de atuação e canais | Configuração operacional sem dado pessoal aparente; base legal **a confirmar** se houver dado pessoal em `channels` | Membro do tenant (SELECT/INSERT/UPDATE/DELETE); admin global (SELECT/UPDATE); dono do projeto via SQL | Supabase Postgres | a definir | `channels` é `jsonb` livre; o painel de admin altera `is_active` e `daily_limit`. |
| `integrations` | `kind`, `status`, `secret_ref`, `updated_at`, `tenant_id` | Registrar intenção de conexão de canais/agenda e estado da conexão; `secret_ref` aponta para segredo no Vault | Contrato/consentimento conforme o canal real **a confirmar** | Membro do tenant (SELECT/INSERT/UPDATE/DELETE); admin global (SELECT/UPDATE); dono do projeto via SQL | Supabase Postgres | a definir | `requestConnection` grava `status: 'disconnected'` e `secret_ref: null`. Referência textual sem validação no Vault (`shortcut:` no schema). Nomes de provedor em `lib/types.ts` não são integração verificada. |
| `leads` | `name`, `company`, `channel`, `stage`, `notes`, `owner_user_id`, datas, `tenant_id` | Pipeline/CRM: registrar Lead, mover estágio e assumir responsável | Prospecção: legítimo interesse (art. 7º, IX) ou consentimento (art. 7º, I) **a confirmar** | Membro do tenant (SELECT/INSERT/UPDATE/DELETE); admin global (SELECT/UPDATE); dono do projeto via SQL | Supabase Postgres | a definir | `notes` é texto livre; `owner_user_id` referencia `auth.users`. `claimLead` depende de sessão (marcado `TODO(auth)`). |
| `messages` | `direction`, `channel`, `body`, `created_at`, `lead_id`, `tenant_id` | Histórico de mensagens trocadas com o Lead e métricas do painel | **a confirmar** (depende da finalidade da comunicação e do consentimento de contato) | Membro do tenant (SELECT/INSERT/UPDATE/DELETE); admin global (SELECT/UPDATE); dono do projeto via SQL | Supabase Postgres | a definir | `appendManualMessage` apenas insere no histórico; nenhum envio a provedor. `body` é texto livre e pode conter dados pessoais do titular. |
| `meetings` | `starts_at`, `ends_at`, `title`, `meet_url`, `summary`, `lead_id`, `tenant_id` | Agenda Própria: registrar e listar reuniões marcadas | Execução de contrato ou legítimo interesse **a confirmar** | Membro do tenant (SELECT/INSERT/UPDATE/DELETE); admin global (SELECT/UPDATE); dono do projeto via SQL | Supabase Postgres | a definir | Hoje há só listagem (`listMeetings`); gravação pelo Agente ou calendário não tem contrato. `summary` e `meet_url` podem conter dados pessoais. |
| `agent_jobs` | `status`, `action_type`, `payload` (`jsonb`), `logs` (texto), datas, `tenant_id` | Fila/registro de execuções do Agente | **a confirmar** (sem worker ou contrato de agente definido) | Membro do tenant (SELECT/INSERT/UPDATE/DELETE); admin global (SELECT/UPDATE); dono do projeto via SQL | Supabase Postgres | a definir | `payload` e `logs` são campos livres: podem acumular dados pessoais sem controle de conteúdo. Nenhum worker confirmado existe hoje. |
| `activity_events` | `message`, `level`, `created_at`, `tenant_id` | Feed de atividade do cockpit do Agente | **a confirmar** | Membro do tenant (SELECT/INSERT/UPDATE/DELETE); admin global (SELECT/UPDATE); dono do projeto via SQL | Supabase Postgres | a definir | `listActivityEvents` limita a 20 eventos; `message` é texto livre. |
| `admin_users` | `user_id`, `created_at` | Lista fechada de usuários com acesso global ao site do dono | Controle interno de acesso; base legal **a confirmar** | Próprio usuário (SELECT da própria entrada); dono do projeto via SQL no projeto | Supabase Postgres | a definir | Sem política de INSERT/UPDATE/DELETE para cliente. Bootstrap por SQL, nunca no navegador. Não é canal de titulares. |
| `saas_opportunities` | `company_name`, `contact_name`, `email`, `stage`, `value`, `notes`, `next_follow_up_at`, datas | Funil SaaS do dono: criar oportunidade e mover entre estágios | Relação com cliente prospectivo **a confirmar** | Admin global (SELECT/INSERT/UPDATE/DELETE via `is_admin()`); dono do projeto via SQL | Supabase Postgres | a definir | Tabela global, sem `tenant_id`. `email` e `notes` são dados pessoais quando preenchidos com pessoa física. |
| `consent_records` | `lead_id`, `purpose` (`whatsapp`/`email`/`voz`), `granted`, `source`, `policy_version`, `created_at`, `revoked_at` | Registrar cada manifestação de consentimento/revogação como prova, antes de qualquer disparo | Consentimento (art. 7º, I); ônus da prova e revogação (art. 8º, §§ 2º e 5º) **a confirmar** | Membro do tenant (SELECT/INSERT/UPDATE; sem DELETE); admin global (SELECT); dono do projeto via SQL | Supabase Postgres | a definir | Implementado no schema com RLS, sem política de DELETE para cliente: a revogação é `UPDATE` em `revoked_at`. `lib/services/consent.ts` grava, lista e revoga; nenhum código de envio consulta o registro ainda. **Limitações confirmadas:** UPDATE não restringe colunas e as FKs `ON DELETE CASCADE` apagam a prova quando o Lead ou o tenant é excluído; `revoked_at` usa o relógio do cliente; `created_at` pode ser informado pelo cliente no INSERT; não há FK composta `(tenant_id, lead_id)` nem trigger que impeça associar a linha a lead de outro tenant; não há função central de consentimento vigente por lead e finalidade; e o INSERT é uma atestação do membro do tenant, não prova independente da manifestação do titular. Não tratar como trilha imutável; correções necessárias antes de outbound em `docs/LGPD.md` §3.3. |

## Tratamento no navegador

| Item | Dados tratados | Finalidade real | Base legal indicada | Quem acessa | Onde está | Retenção | Observações |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Sessão de auth | Identificador da sessão do Supabase Auth (`persistSession: true`, `autoRefreshToken: true`) | Manter usuário autenticado entre requisições e páginas | Execução de contrato (art. 7º, V) **a confirmar** | Usuário daquele navegador; Supabase Auth | Armazenamento local do navegador + Supabase Auth | a definir | Sem URL/chave configurada, o cliente é `null` e a sessão não é criada. `getTenantId()` ainda lê `NEXT_PUBLIC_TENANT_ID` (ponte `TODO(auth)`). |
| Preferência de cookies | `vm_cookie_consent`: `version`, `created_at` e categorias (`necessary` sempre ativa; `preferences`, `measurement`, `advertising`) | Respeitar aceite/recusa e evitar carregar recurso opcional antes da escolha | Consentimento (art. 5º, XII; art. 7º, I); prova e revogação (art. 8º) **a confirmar** | Usuário daquele navegador | `localStorage` | a definir | Implementado em `components/CookieConsent.tsx` e montado em `app/layout.tsx`; build e typecheck ok, interação no navegador não testada. As categorias opcionais são reservadas (sem tag ativa) e a preferência fica só no navegador: não é prova server-side nem substitui `consent_records` para tratamentos fora do navegador. |

## Disparos outbound

- Não existe envio de WhatsApp, e-mail ou voz no código atual. A única escrita
  de mensagem (`appendManualMessage`) vai para a tabela `messages`, sem chamar
  provedor.
- Conexões em `integrations` são apenas região de intenção (`disconnected`,
  sem segredo). Nenhum provedor foi verificado em fonte oficial.
- Regra do repositório: consentimento registrado antes de qualquer disparo.
  `consent_records` e `lib/services/consent.ts` estão implementados, mas nenhum
  chamador de envio os consulta: a verificação de bloqueio continua pendente e
  a prova ainda não é imutável (`docs/LGPD.md` §3).

## Fontes

- Lei nº 13.709/2018, texto compilado:
  https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm
- ANPD, Guia orientativo "Cookies e proteção de dados pessoais" (modificado em
  23/01/2025):
  https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/guia_orientativo_cookies_e_protecao_de_dados_pessoais
