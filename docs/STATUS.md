# Estado real do Vending Machine

Atualizado em 02 dez 2026. Esta é a fonte da verdade operacional. Se o código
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
- `supabase/schema.sql`: 12 tabelas e 63 policies. As 10 tabelas de tenant têm
  RLS por membro; `admin_users` e `saas_opportunities` completam o site do dono.
  `public.is_admin()` usa `SECURITY DEFINER` e 18 policies admin adicionais
  (SELECT/UPDATE em 9 tabelas) não enfraquecem as de tenant. Bootstrap do dono
  feito por SQL no projeto, com placeholder de e-mail — nunca no cliente.
- `.env.example`: quatro variáveis, sem valores reais.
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
- Sem credenciais ou sessão, login mostra "Conexão pendente" e desabilita o
  envio; `/admin` e `/funil` mostram "Conexão pendente"/"Acesso restrito" sem
  nenhum dado. Nenhum cliente ou oportunidade é inventada.
- `npx tsc --noEmit` e `npm run build` executados aqui: ok. As rotas
  responderam HTTP 200 no servidor local. HTML gerado conferido: landing com os
  textos do produto, sem dados fictícios do Stitch.
- Guardas dos serviços de admin e funil testadas com Supabase nulo: seis
  asserções ok (retornam vazio/false em vez de inventar resposta). Os serviços
  de lead (`createLead`, `updateLead`, `logActivity`) usam o mesmo guard: sem
  Supabase ou tenant retornam `null`/`false` e a tela mostra "Conexão pendente".
- Fluxo do pipeline percorrido no navegador contra `next start` sem Supabase:
  "Novo lead" abre o formulário, campos têm rótulo acessível, o envio cai em
  "Conexão pendente: lead não cadastrado" e o Painel carrega sem erro de
  console. Persistência real não foi exercitada.
- Repositório público: `https://github.com/luis-botelho/vending-machine`,
  default `main`. PRs #1 e #2 mergeadas com squash. Toda edição sai em branch
  semântica com commit convencional, push e PR para `main`.

## Verificações pendentes

- Executar `supabase/schema.sql` em projeto de teste e validar RLS com dois
  tenants e um admin (a revisão aqui foi estática, linha por linha).
- Rodar a aplicação contra um tenant autenticado e um `admin_users` real;
  leitura/escrita dos services foi validada por tipos, build e guardas, não por
  banco real.
- Não há `.env` com credenciais; o app roda localmente em estado de conexão
  pendente.
- Conferir as telas em navegador, pixel a pixel.

## O que NÃO existe ainda

- Nada deployado: sem URL de produção, sem ambiente homologado.
- Nenhuma credencial configurada (Supabase, canais de mensageria, calendário).
- Nenhum disparo outbound implementado ou autorizado. Não há tabela de
  consentimento: o contrato de opt-in precisa ser escrito antes de qualquer
  envio.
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
| Fluxo de auth | implementado com Supabase Auth; sem instância configurada | Preencher `.env.local`, aplicar o schema, testar cadastro/login e remover a ponte `NEXT_PUBLIC_TENANT_ID` |
| Acesso do dono | `admin_users` e `is_admin()` no schema, ainda não executados | Aplicar o schema e inserir o `user_id` do dono por SQL |
| Funil SaaS | `saas_opportunities` no schema, ainda não executado | Aplicar o schema antes de usar `/funil` |
| Provedor de WhatsApp | não verificado | Verificar documentação oficial e contrato; então registrar opt-in e disparo |
| Provedor de voz | não verificado | Verificar documentação oficial e custos antes de qualquer implementação |
| Motor de agente (Hermes / agency-agents) | **não verificado** | Confirmar existência, API e forma de integração em fonte oficial; não afirmar "integração nativa" |
| Modelos de linguagem específicos | não verificados | Nenhum nome de modelo é assumido; validar antes de citar |
| Registro de consentimento para outbound | sem contrato | Definir tabela/campo, quem consentiu, quando e por qual canal antes de implementar envio |

Nenhuma decisão acima autoriza código que dependa dela.

## Próximos passos

1. Preencher as credenciais Supabase e aplicar o schema em projeto de teste.
2. Fazer o bootstrap do dono via SQL e provar o isolamento entre tenants e o
   acesso global do admin.
3. Conferir cadastro/login, `/admin` e `/funil` com banco real.
4. Definir, com verificação, o provedor de WhatsApp/voz e o motor de agente.
5. Escrever o contrato de consentimento antes de qualquer disparo outbound.
6. Conferir as telas em navegador (pixel a pixel ficou pendente).

## Handoff para a próxima IA

- **Já existe:** cinco HTMLs do Stitch, o design system, `supabase/schema.sql`
  com admin e funil, `.env.example`, landing, login, cinco telas em `/app` e as
  áreas `/admin` e `/funil`, conferidos no disco; `tsc`/`build` ok e HTML gerado
  sem mocks.
- **É só layout:** switches de segurança do painel e botões de conexão ficam em
  estado local/TODO; não representam integração real nem fluxo autorizado.
- **Exige contrato antes de implementar:** consentimento para outbound,
  conexões de calendário, envio de mensagens, voz, execução do agente.
- **Não verificado:** Hermes, agency-agents, provedores e modelos. Trate como
  inexistente até verificação em fonte oficial.
- **Por onde começar:** este arquivo, depois
  `stitch_vending_machine_sales_agent/vending_machine_design_system.md` e o
  HTML da tela que será implementada. Não use o HTML como contrato de dados.
