# Estado real do Vending Machine

Atualizado em 06 dez 2026. Esta é a fonte da verdade operacional. Se o código
estiver diferente, atualize este arquivo e sinalize a divergência.

## O que existe hoje

- Cinco telas em HTML do Stitch, em
  `stitch_vending_machine_sales_agent/`:
  - `1._onboarding_dna_da_empresa/code.html` — DNA da Empresa
  - `2._central_de_conex_es/code.html` — Central de Conexões
  - `3._painel_de_controle/code.html` — Painel de Controle
  - `4._pipeline_crm_vivo/code.html` — Pipeline / CRM Vivo
  - `5._agenda_pr_pria/code.html` — Agenda Própria
- `vending_machine_design_system.md`: identidade visual, tipografia, vozes e
  componentes (badge, button, card, input field, toggle).
- Os HTMLs trazem botões, switches e scripts de demonstração. São referência de
  layout e interação, **não** contrato de dados nem backend.
- `supabase/schema.sql`: 13 tabelas e 67 policies. As 11 tabelas de tenant têm
  RLS por membro; `admin_users` e `saas_opportunities` completam o site do dono.
  `public.is_admin()` usa `SECURITY DEFINER` e 19 policies admin adicionais
  (SELECT em 10 tabelas, UPDATE em 9) não enfraquecem as de tenant. Bootstrap do
  dono feito por SQL no projeto, com placeholder de e-mail — nunca no cliente.
  `supabase/migrations/` versiona o schema (inicial + integridade lead/tenant +
  settings padrão + `consent_records`); `supabase/schema.sql` espelha o estado
  final.
- `consent_records` registra manifestação de consentimento por `lead_id`,
  `purpose` (`whatsapp|email|voz`), `granted`, `source`, `policy_version`,
  `created_at` e `revoked_at`. `lib/services/consent.ts` grava, lista e revoga.
  A prova **ainda não é imutável**: o UPDATE não restringe colunas e as FKs
  `ON DELETE CASCADE` apagam a linha com o lead/tenant. Nenhum código de envio
  consulta o registro — não há envio.
- `.env.example`: três variáveis (URL, chave anon e chave de serviço), sem
  valores reais. O tenant é derivado da sessão em `tenant_members`; a antiga
  `NEXT_PUBLIC_TENANT_ID` foi removida.
- App Next.js 14 (App Router + TypeScript + Tailwind v3):
  - `/` — apresentação pública do produto, com CTA **Entrar**.
  - `/login` — entrar e criar conta com Supabase Auth (e-mail e senha).
  - `/app`, `/app/onboarding`, `/app/integrations`, `/app/pipeline`,
    `/app/calendar` — as cinco telas do cliente, com `AppShell`,
    `TenantProvider` e botão **Sair**.
  - `/app/pipeline` — fluxo comercial mínimo funcional: cadastrar lead (nome,
    empresa, canal e qualificação), editar a qualificação e o próximo passo,
    avançar/voltar estágio e registrar mensagem no histórico. Cadastro,
    qualificação e mudança de estágio gravam `activity_events`, que alimenta o
    histórico do Painel. Nenhuma mensagem é enviada ao lead: a resposta manual é
    só registro no banco.
  - `/admin` — painel do dono: ligar/pausar o Agente e alterar limite diário de
    cada cliente, com casca própria e fora da navegação do cliente.
  - `/funil` — funil SaaS do dono: kanban de seis estágios, criar oportunidade
    e mover de estágio.
  - `/privacidade` — política de privacidade de engenharia (sem inventar
    encarregado, prazo ou conformidade).
  - `/cookies` — inventário das chaves locais e botão para revogar a escolha de
    cookies; banner com recusa no primeiro nível e preferência em
    `localStorage` (`vm_cookie_consent`).
- Sem credenciais ou sessão, login mostra "Conexão pendente" e desabilita o
  envio; `/admin` e `/funil` mostram "Conexão pendente"/"Acesso restrito" sem
  nenhum dado. Nenhum cliente ou oportunidade é inventada.
- Isolamento multi-tenant testado em stack Supabase local (CLI + Docker):
  `npm run test:rls` cria dois usuários/tenants descartáveis e passou 24
  asserções — leitura e escrita cruzadas bloqueadas, anônimo bloqueado, lead do
  próprio tenant visível, settings criados no cadastro, mensagem não pode
  apontar lead de outro tenant e consentimento não pode ser lido nem gravado
  apontando lead de outro tenant. Nada é enviado ao lead.
- `npx supabase db reset` reaplicou as quatro migrations numa base vazia: 67
  policies e `consent_records` com FK composta `(lead_id, tenant_id)`; o teste
  de RLS passou depois do reset. Antes do reset foi feito dump de segurança em
  `/tmp/opencode/vm-local-backup-20261206-0323.dump`.
- Fluxo comercial percorrido no navegador com dois usuários: cadastro, lead,
  qualificação, dois avanços de estágio e mensagem manual persistidos; recarga
  mantém os dados; Painel conta lead e mensagem; tenant B não vê nada de A;
  sem sessão, `/app/pipeline` redireciona para `/login`; com a API fora do ar, o
  cadastro mostra "Não foi possível cadastrar o lead. Verifique conexão e
  sessão." e a tela volta ao normal quando a API retorna.
- `npx tsc --noEmit` e `npm run build` executados aqui: ok. As rotas
  responderam HTTP 200 no servidor local. HTML gerado conferido: landing com os
  textos do produto, sem dados fictícios do Stitch.
- Guardas dos serviços de admin e funil testadas com Supabase nulo: seis
  asserções ok (retornam vazio/false em vez de inventar resposta). Os serviços
  de lead (`createLead`, `updateLead`, `logActivity`) usam o mesmo guard: sem
  Supabase ou tenant retornam `null`/`false` e a tela mostra erro de conexão.
- Repositório público: `https://github.com/luis-botelho/vending-machine`,
  default `main`. PRs #1 e #2 mergeadas com squash. Toda edição sai em branch
  semântica com commit convencional, push e PR para `main`.

## Verificações pendentes

- Repetir as migrations e o teste de RLS em projeto Supabase hospedado: o que
  passou foi o stack local (Postgres 17 + GoTrue + PostgREST). Não há
  credencial de projeto externo nem deploy; nada foi validado na nuvem.
- Executar o bootstrap do admin (`admin_users`) e conferir `/admin` e `/funil`
  com banco real; o fluxo do cliente foi o exercitado.
- Conferir as telas em navegador, pixel a pixel.

## O que NÃO existe ainda

- Nada deployado: sem URL de produção, sem ambiente homologado.
- Nenhuma credencial de projeto externo configurada; o stack local usa valores
  de desenvolvimento em `.env.local` (não rastreado). Nenhum canal de mensageria
  ou calendário conectado.
- Nenhum disparo outbound implementado ou autorizado. Existe `consent_records`
  (tabela, RLS, serviço e teste), mas nenhum código de envio consulta esse
  registro — o contrato de opt-in continua pendente.
- Nenhuma integração com motor de agente confirmada.
- Nenhum cliente ou oportunidade real cadastrada: as áreas do dono ficam vazias
  até existir banco.

## Decisões tomadas

- **Stack:** Next.js App Router + TypeScript + Tailwind v3.
- **Dados:** Supabase com RLS. Políticas acompanham o schema.
- **Interações:** derivadas do HTML do Stitch; o HTML orienta o comportamento,
  mas não define contrato de API.
- **Serviços:** sem dados inventados. Sem contrato, retornam vazio, erro ou
  `não implementado`.
- **Auth:** Supabase Auth com e-mail e senha. Sem sessão não há acesso ao app.
- **Site do dono:** lista fechada em `admin_users`, bootstrap via SQL do
  projeto. Acesso de admin é global por desenho; a chave de serviço nunca vai
  para o navegador.
- **Metodologia:** uma entrega = uma branch semântica; commits convencionais;
  docs no mesmo trabalho; `npx tsc --noEmit` + `npm run build` + uma checagem
  pequena como Definition of Done.

## Decisões em aberto

| Tema | Situação | O que resolve |
| --- | --- | --- |
| Fluxo de auth | testado em stack local: cadastro/login, guarda de rota e tenant por sessão | Repetir em projeto hospedado; hoje não há credencial externa |
| Acesso do dono | `admin_users` e `is_admin()` no schema, ainda não executados | Aplicar as migrations no projeto e inserir o `user_id` do dono por SQL |
| Funil SaaS | `saas_opportunities` no schema, ainda não executado | Aplicar as migrations antes de usar `/funil` |
| Provedor de WhatsApp | não verificado | Verificar documentação oficial e contrato; então registrar opt-in e disparo |
| Provedor de voz | não verificado | Verificar documentação oficial e custos antes de qualquer implementação |
| Motor de agente (Hermes / agency-agents) | **não verificado** | Confirmar existência, API e forma de integração em fonte oficial; não afirmar "integração nativa" |
| Modelos de linguagem específicos | não verificados | Nenhum nome de modelo é assumido; validar antes de citar |
| Registro de consentimento para outbound | tabela, RLS, serviço e teste prontos; sem contrato de envio | Definir quem consulta a prova, imutabilidade (UPDATE amplo + cascade) e prazo antes de implementar envio |

Nenhuma decisão acima autoriza código que dependa dela.

## Próximos passos

1. Aplicar as migrations no projeto Supabase hospedado e repetir `test:rls`.
2. Fazer o bootstrap do dono via SQL e provar o acesso global do admin.
3. Conferir `/admin` e `/funil` com banco real.
4. Definir, com verificação, o provedor de WhatsApp/voz e o motor de agente.
5. Escrever o contrato de consentimento antes de qualquer disparo outbound.
6. Conferir as telas em navegador (pixel a pixel ficou pendente).

## Handoff para a próxima IA

- **Já existe:** cinco HTMLs do Stitch, o design system, migrations versionadas
  (schema de 13 tabelas com admin, funil e consentimento), `.env.example`,
  landing, login, cinco telas em `/app` e as áreas `/admin` e `/funil`;
  `/privacidade`, `/cookies` e banner de consentimento; `tsc`/`build` ok e HTML
  gerado sem mocks. O fluxo comercial persiste no Supabase local, com 24
  asserções de isolamento e dois usuários testados no navegador.
- **É só layout:** switches de segurança do painel e botões de conexão ficam em
  estado local/TODO; não representam integração real nem fluxo autorizado.
- **Exige contrato antes de implementar:** consentimento para outbound,
  conexões de calendário, envio de mensagens, voz, execução do agente.
- **Não verificado:** Supabase hospedado, Hermes, agency-agents, provedores e
  modelos. Trate como inexistente até verificação em fonte oficial.
- **Por onde começar:** este arquivo, depois
  `stitch_vending_machine_sales_agent/vending_machine_design_system.md` e o
  HTML da tela que será implementada. Não use o HTML como contrato de dados.
