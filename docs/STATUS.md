# Estado real do Vending Machine

Atualizado em 29 nov 2026. Esta é a fonte da verdade operacional. Se o código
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
- `supabase/schema.sql`: 10 tabelas com RLS por tenant, trigger de cadastro que
  cria tenant + owner, índices e helpers de associação. Governança de
  `tenant_members` e alterações em `tenants` restrita a `owner`.
- `.env.example`: quatro variáveis, sem valores reais.
- Scaffold Next.js 14 (App Router + TypeScript + Tailwind v3) com as cinco
  telas convertidas, `AppShell`, `TenantProvider` e services Supabase em `lib/`.
  Sem dados inventados: sem conexão, a UI mostra pendência/vazio.
- `npx tsc --noEmit` e `npm run build` executados aqui: ok, 8 páginas geradas.
  Conferência no HTML gerado: as 5 rotas trazem "Conexão pendente" e nenhum
  dado fictício do Stitch.
- Repositório público: `https://github.com/luis-botelho/vending-machine`,
  default `main`. PR #1 mergeada com squash. Toda edição sai em branch
  semântica com commit convencional, push e PR para `main`.

## Verificações pendentes

- Executar `supabase/schema.sql` em projeto de teste e validar RLS com dois
  tenants (a revisão aqui foi estática).
- Rodar a aplicação contra um tenant autenticado; leitura/escrita dos services
  foi validada por tipos e build, não por banco real.
- Não há `.env` com credenciais; o app roda localmente em estado de conexão
  pendente.

## O que NÃO existe ainda

- Nada deployado: sem URL de produção, sem ambiente homologado.
- Nenhuma credencial configurada (Supabase, canais de mensageria, calendário).
- Nenhum disparo outbound implementado ou autorizado. Não há tabela de
  consentimento: o Contrato de opt-in precisa ser escrito antes de qualquer envio.
- Nenhuma integração com motor de agente confirmada.

## Decisões tomadas

- **Stack:** Next.js App Router + TypeScript + Tailwind v3.
- **Dados:** Supabase com RLS. Políticas acompanham o schema.
- **Interações:** derivadas do HTML do Stitch; o HTML orienta o comportamento,
  mas não define contrato de API.
- **Serviços:** sem dados inventados. Sem contrato, retornam vazio, erro ou
  `não implementado`.
- **Metodologia:** uma entrega = uma branch semântica; commits convencionais;
  docs no mesmo trabalho; `npx tsc --noEmit` + `npm run build` + uma checagem
  pequena como Definition of Done.

## Decisões em aberto

| Tema | Situação | O que resolve |
| --- | --- | --- |
| Fluxo de auth | não definido | Escolher provedor/sessão e escrever contrato antes de proteger rotas |
| Provedor de WhatsApp | não verificado | Verificar documentação oficial e contrato; então registrar opt-in e disparo |
| Provedor de voz | não verificado | Verificar documentação oficial e custos antes de qualquer implementação |
| Motor de agente (Hermes / agency-agents) | **não verificado** | Confirmar existência, API e forma de integração em fonte oficial; não afirmar "integração nativa" |
| Modelos de linguagem específicos | não verificados | Nenhum nome de modelo é assumido; validar antes de citar |
| Registro de consentimento para outbound | sem contrato | Definir tabela/campo, quem consentiu, quando e por qual canal antes de implementar envio |

Nenhuma decisão acima autoriza código que dependa dela.

## Próximos passos

1. Fechar o contrato de auth (sessão, escopo de acesso, RLS por usuário) e
   remover a ponte `NEXT_PUBLIC_TENANT_ID`.
2. Executar o schema em Supabase de teste e provar o isolamento entre tenants.
3. Definir, com verificação, o provedor de WhatsApp/voz e o motor de agente.
4. Escrever o contrato de consentimento antes de qualquer disparo outbound.
5. Conferir as telas em navegador (pixel a pixel ficou pendente) e ligar cada
   uma ao seu serviço com um tenant autenticado.

## Handoff para a próxima IA

- **Já existe:** cinco HTMLs do Stitch, o design system, `supabase/schema.sql`,
  `.env.example`, o scaffold Next.js com as cinco telas e os services, conferidos
  no disco; `tsc`/`build` ok e HTML gerado sem mocks.
- **É só layout:** switches de segurança do painel e botões de conexão ficam em
  estado local/TODO; não representam integração real nem fluxo autorizado.
- **Exige contrato antes de implementar:** auth, consentimento para outbound,
  conexões de calendário, envio de mensagens, voz, execução do agente.
- **Não verificado:** Hermes, agency-agents, provedores e modelos. Trate como
  inexistente até verificação em fonte oficial.
- **Por onde começar:** este arquivo, depois
  `stitch_vending_machine_sales_agent/vending_machine_design_system.md` e o
  HTML da tela que será implementada. Não use o HTML como contrato de dados.
