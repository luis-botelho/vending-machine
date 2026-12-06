# Handoff — fechamento da entrega LGPD

> Snapshot de 30 nov–02 dez 2026. Estado atual em `docs/STATUS.md`; o tenant
> agora vem da sessão e `consent_records` tem migration própria.

**Data da Missão 03:** 30 nov 2026
**Atualização:** 02 dez 2026 (Missão 03.2)
**Branch:** `feat/lgpd-cookies` (HEAD `ef79f85`, igual a `origin/main`)
**Escopo:** fechar a entrega de privacidade/consentimento já iniciada. Nenhum
commit, push, deploy, migração em produção ou atualização de dependência foi
feito. Autenticação SSR, middleware, worker, agente e integrações continuam fora
de escopo.

> Documento de engenharia, não parecer jurídico. Não afirma conformidade LGPD.

## 1. Arquivos alterados nesta missão

Os arquivos abaixo já existiam como parte da entrega LGPD não commitada; esta
missão editou o conteúdo. `git diff` só mostra os rastreados — os não rastreados
aparecem no `git status`.

| Arquivo | Estado Git | Alteração nesta missão |
| --- | --- | --- |
| `lib/privacy.ts` | novo | `POLICY_VERSION` e `COOKIE_CONSENT_VERSION` compartilhados. |
| `lib/types.ts` | M | Comentário do tenant corrigido; `policy_version` agora opcional. |
| `lib/services/consent.ts` | não rastreado | Usa `POLICY_VERSION` como padrão; `shortcut:` do relógio do cliente. |
| `components/CookieConsent.tsx` | não rastreado | Versão do `localStorage` vem da constante. |
| `supabase/schema.sql` | M | Apenas comentários: remove a afirmação de trilha imutável e registra a limitação. |
| `app/privacidade/page.tsx` | não rastreado | Runtime x build, bases “a confirmar”, retenção real, versão compartilhada. |
| `app/cookies/page.tsx` | não rastreado | Runtime x build, preferência só local, versão compartilhada. |
| `docs/LGPD.md` | não rastreado | Estado real, contagem de policies e nova §3 de limitações. |
| `docs/ROPA.md` | não rastreado | Remove “em implementação”; registra limitações da prova. |
| `docs/STATUS.md` | M | 13 tabelas/67 policies, rotas novas, consentimento, pendências e handoff. |
| `README.md` | M | Rotas `/privacidade` e `/cookies`; estado do consentimento. |
| `docs/LGPD_HANDOFF.md` | novo | Este documento. |

Não alterados nesta missão: `app/globals.css`, `app/layout.tsx`, `app/page.tsx`,
`tailwind.config.js`, `public/fonts/*`, `VENDING_MACHINE_AUDIT.md` e
`docs/NEXT_EXECUTION_PLAN.md`. Nenhuma alteração anterior foi descartada.

## 2. Correções realizadas

- **Comentário de tenant:** `lib/types.ts` não diz mais que `tenant_id` vem da
  sessão. Diz que vem de `getTenantId()`, hoje `NEXT_PUBLIC_TENANT_ID`
  (ponte provisória). A resolução pela sessão **não** foi implementada.
- **Versão da política:** `lib/privacy.ts` centraliza `POLICY_VERSION`
  (`30/11/2026`) e `COOKIE_CONSENT_VERSION` (`1`). `recordConsent()` usa a
  constante quando o chamador não envia `policy_version`; rodapés de
  `/privacidade` e `/cookies` usam a mesma constante; o banner usa a versão de
  formato.
- **Trilha não é mais chamada de imutável:** comentários do schema e documentos
  passam a declarar que UPDATE amplo e FK em cascata ainda alteram/apagam a
  prova. A integridade **não foi corrigida** nesta entrega: exige RPC, mudança
  de FK e teste de RLS, planejados para PR próprio.
- **Serviços externos:** `/privacidade` separa runtime (Supabase) de build
  (`next/font/google`, com fonte self-hospedada no site). `/cookies` repete a
  distinção.
- **Bases legais:** a página pública não as apresenta mais como decisão do
  controlador; cada linha leva “(a confirmar)”. O ROPA continua marcando todas
  como **a confirmar**.
- **Retenção e exclusão:** a página diz que não há rotina de expiração,
  anonimização ou exclusão de conta, em vez de sugerir que existe.
- **Documentação:** `docs/LGPD.md` e `docs/ROPA.md` trocam “em implementação
  nesta entrega” por “implementado, pendente de validação”; `docs/STATUS.md` e
  `README.md` refletem 13 tabelas, 67 policies, 19 policies de admin e as rotas
  novas.

## 3. Testes executados

| Comando / checagem | Resultado |
| --- | --- |
| `npm run typecheck` | Passou, sem saída. |
| `npm run build` | Passou: Next 14.2.35, build otimizado, 14/14 páginas estáticas, 11 rotas de app + `_not-found`. |
| `npx next start` + `curl` em 11 rotas | `/`, `/login`, `/app`, `/app/onboarding`, `/app/integrations`, `/app/pipeline`, `/app/calendar`, `/admin`, `/funil`, `/privacidade`, `/cookies` = HTTP 200. Servidor parado em seguida. |
| `git diff --check` | Sem erros de whitespace. |
| Contagem do schema | `rg`: 13 `CREATE TABLE`, 13 `ENABLE ROW LEVEL SECURITY`, 67 `CREATE POLICY`, 19 policies `*_admin_*`. |
| Schema x serviço | Revisão estática: colunas de `consent_records` batem com o insert de `recordConsent`; `tenant_id` e `created_at` não vêm da UI. |
| Fluxo do banner | Revisão de código: aceitar grava tudo; rejeitar grava só `necessary`; categorias opcionais começam desmarcadas; “Gerenciar cookies” reabre e permite revogar; tudo em `localStorage`. |

**Não foi executado:** interação real no navegador, execução do schema no
banco, teste de RLS com dois tenants, teste do serviço de consentimento contra
banco real, `npm audit` (dependências congeladas por regra da missão).

## 4. Limitações que permanecem

- A prova de consentimento não é imutável: `consent_records_update` aceita
  qualquer coluna e as FKs `ON DELETE CASCADE` apagam a linha com o Lead ou o
  tenant.
- `revoked_at` é gravado com o relógio do navegador.
- `POLICY_VERSION` é única, mas não há re-solicitação quando o texto muda.
- A preferência de cookies fica só no navegador; não é prova server-side.
- Nenhum código de envio consulta `consent_records` — correto hoje, porque não
  há envio; precisa ser criado antes do primeiro outbound.
- O schema continua editado em `supabase/schema.sql`, sem migrações versionadas.
- RLS e consentimento seguem sem execução real; a validação é estática.

## 5. Riscos de segurança ainda abertos

| Risco | Situação |
| --- | --- |
| Next 14.2.35 com advisory crítico | Aberto; atualização é PR separado e proibida nesta missão. |
| Sem gate de rota/servidor | `/app`, `/admin` e `/funil` renderizam sem sessão; RLS é a única barreira. |
| Tenant por `NEXT_PUBLIC_TENANT_ID` | Ponte provisória ainda ativa; qualquer visitante pode apontar para outro tenant se a RLS falhar. |
| Prova de consentimento mutável | UPDATE amplo + cascade + relógio do cliente; bloqueia autorização de outbound. |
| RLS não executada | Isolamento entre tenants e admin não provado. |
| Sessão em `localStorage` | Sem cookie `HttpOnly`, sem middleware, sem headers de segurança. |
| Sem CI/testes | Nenhum gate automático de typecheck, build, audit ou RLS. |

## 6. Critérios para aprovar a PR

1. Nenhuma alteração anterior descartada; diff restrito à entrega LGPD e docs.
2. `npm run typecheck`, `npm run build` e `git diff --check` verdes.
3. Documentação coerente com o código: 13 tabelas, 67 policies, rotas
   `/privacidade` e `/cookies`, consentimento implementado e **não** imutável.
4. Nenhuma promessa de agente, envio ou sincronização adicionada; nenhum
   fornecedor, DPO, prazo ou contato inventado.
5. Nenhuma dependência alterada, nenhum segredo, nenhum commit em `main`.
6. Revisor aceita explicitamente que a integridade da prova fica como
   bloqueador documentado, a ser corrigida antes de qualquer outbound.

## 7. Comandos sugeridos para revisar o diff

```sh
git status --short
git diff -- README.md docs/STATUS.md lib/types.ts supabase/schema.sql

# Arquivos não rastreados:
git diff --no-index /dev/null lib/privacy.ts
git diff --no-index /dev/null lib/services/consent.ts
git diff --no-index /dev/null components/CookieConsent.tsx
git diff --no-index /dev/null app/privacidade/page.tsx
git diff --no-index /dev/null app/cookies/page.tsx
git diff --no-index /dev/null docs/LGPD.md
git diff --no-index /dev/null docs/ROPA.md

rg -n 'POLICY_VERSION|COOKIE_CONSENT_VERSION|policy_version' lib app docs
rg -c '^CREATE TABLE|^CREATE POLICY|ENABLE ROW LEVEL SECURITY' supabase/schema.sql
npm run typecheck && npm run build
git diff --check
```

## 8. Missão 03.2 — correções finais pré-merge (02 dez 2026)

Escopo: corrigir apenas os achados da revisão 03.1. Sem commit, push,
deploy, migração, dependência nova ou hardening de auth/RLS/integrações.

### 8.1 Arquivos alterados nesta missão

| Arquivo | Alteração |
| --- | --- |
| `components/AppShell.tsx` | `/privacidade` e `/cookies` entram em `isPublic`. |
| `app/cookies/page.tsx` | A chave `vm_cookie_consent` deixa de ser chamada de “Preferência”; passa a “Registro de consentimento — necessário”. |
| `README.md` | `/privacidade` passa a “Privacidade e direitos do titular”. |
| `docs/STATUS.md` | Banner explicado como primeira visita; depois da escolha, o gerenciamento reabre pelo botão ou por `/cookies`. |
| `docs/LGPD.md` | §1.1 corrige a exceção de DELETE; §3 separa limitações, riscos e correções antes de outbound, com os seis pontos pedidos. |
| `docs/ROPA.md` | Linha de `consent_records` registra as mesmas limitações e aponta para `LGPD.md` §3.3. |
| `docs/LGPD_HANDOFF.md` | Esta seção. |

Não foram alterados: `VENDING_MACHINE_AUDIT.md`,
`docs/NEXT_EXECUTION_PLAN.md`, `public/fonts/*`, schema, serviços ou
dependências.

### 8.2 Correções realizadas

- **AppShell:** as duas páginas públicas deixam de receber sidebar, navegação
  do cockpit, botão **Sair** e a consulta `listTenantMessages()`; cada página
  mantém um único `<main>`.
- **Documentação de consentimento:** `LGPD.md` §3.1 lista as limitações atuais
  (UPDATE amplo, cascade, relógio do cliente, `created_at` no INSERT, ausência
  de FK composta `tenant_id`/`lead_id`, ausência de função de consentimento
  vigente e atestação pelo membro do tenant); §3.2 lista os riscos; §3.3 lista
  as correções obrigatórias antes de outbound. O ROPA repete o essencial na
  linha da tabela.
- **Textos:** exceção de DELETE em `consent_records`, rótulo da chave local,
  descrição da rota no README e comportamento do banner no STATUS.

### 8.3 Validações executadas

| Checagem | Resultado |
| --- | --- |
| `npm run typecheck` | Passou, exit 0. |
| `npm run build` | Passou: Next 14.2.35, 14/14 páginas estáticas, 11 rotas de app. O `npm run dev` foi identificado (cwd deste repositório) e encerrado; o `next-server` remanescente foi encerrado antes do `next start`. Nenhum processo desconhecido foi tocado. |
| `git diff --check` | Sem saída, exit 0. |
| `next start` + smoke | `/`, `/login`, `/app`, `/app/onboarding`, `/app/integrations`, `/app/pipeline`, `/app/calendar`, `/admin`, `/funil`, `/privacidade`, `/cookies` = HTTP 200. |
| `/privacidade` e `/cookies` | HTTP 200; 1 `<main>` em cada; nenhuma ocorrência de “Navegação principal”, “Sair”, “Agente SDR Autônomo” ou “Painel de Controle”. |
| Servidor local | `next start` encerrado após o smoke; `npm run dev` restaurado em `http://localhost:3000`. |

### 8.4 Limitações não resolvidas

- A prova de consentimento continua mutável e sem teste real de RLS; as
  limitações completas estão em `docs/LGPD.md` §3.1 e bloqueiam outbound.
- Nenhum teste com banco real, dois tenants, admin ou navegador foi executado.
- `POLICY_VERSION` não dispara re-solicitação quando o texto muda; a escolha de
  cookies para futuras tags continua como preferência local, não prova
  server-side.
- A fonte de ícones continua com 4.026.236 bytes e `font-display: block`.
- O schema continua em `supabase/schema.sql`, sem migração versionada.

### 8.5 Decisão sobre os documentos internos

`VENDING_MACHINE_AUDIT.md`, `docs/NEXT_EXECUTION_PLAN.md` e
`public/fonts/material-symbols-outlined.woff2` estão **não rastreados**
(confirmado com `git ls-files --error-unmatch`). Recomendação: manter os dois
documentos **fora do PR LGPD público**; eles descrevem furos de RLS e um plano
de ataque/correção. Não foram apagados, movidos ou renomeados.

O plano está desatualizado e deve ser revisado depois, não nesta missão:
`docs/NEXT_EXECUTION_PLAN.md:150` diz que não há constantes compartilhadas;
`:159` diz que o STATUS tem 12 tabelas e 63 policies; `:183` fala de
`version: 1` literal; `:368` ainda lista quatro inconsistências que a Missão 03
fechou. A auditoria também é um retrato pré-correção.

### 8.6 Decisão sobre a fonte de ícones

O arquivo `public/fonts/material-symbols-outlined.woff2` existe, é um WOFF2
válido, tem **4.026.236 bytes** e é referenciado por
`app/globals.css` (`@font-face` com `url('/fonts/material-symbols-outlined.woff2')`).
Se ele não for incluído no commit/PR, os ícones de ligadura caem para a fonte
de fallback e a interface quebra visualmente. Recomendação: **incluir o binário
no PR LGPD** se os ícones fazem parte da entrega; não remover nem substituir
agora. Reduzir/subsetar a fonte fica para hardening de performance.

### 8.7 Checklist final de merge

- [x] `npm run typecheck` verde.
- [x] `npm run build` verde (14/14 páginas; 11 rotas de app).
- [x] `git diff --check` limpo.
- [x] 11 rotas HTTP 200 no `next start`.
- [x] `/privacidade` e `/cookies` sem sidebar, sem **Sair**, sem cockpit e com
      um único `<main>`.
- [x] Documentação de consentimento completa e sem afirmação de conformidade.
- [x] Decisão registrada sobre auditoria/plano e sobre a fonte de ícones.
- [ ] RLS e serviço de consentimento testados em banco real — bloqueia
      outbound, não este merge.
- [ ] Banner testado em navegador/leitor de tela — pendente.
- [ ] Commit, push e PR: fora desta missão; nenhum foi feito.
