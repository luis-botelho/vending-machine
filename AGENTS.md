# Vending Machine — instruções para agentes de código

Fonte de verdade operacional. Leia antes de alterar qualquer coisa. O estado
real do produto está em `docs/STATUS.md`; a metodologia em
`.opencode/skills/vending-method/SKILL.md` e o resumo para o CEO em
`docs/METODOLOGIA.md`.

## Regras de ouro

1. `docs/STATUS.md` manda: diga o que existe, o que é só layout e o que está em
   decisão. Documentação acompanha código na mesma entrega.
2. Uma entrega = uma branch semântica (`feature/`, `fix/`, `docs/`, `security/`,
   `refactor/`, `test/`, `chore/`). Uma mudança coesa por branch.
3. Commits convencionais: `tipo(escopo): descrição imperativa no presente`.
4. Arquitetura: UI → services → Supabase. Worker de agente depois, só com
   contrato. Nada de segredo ou `.env` commitado.
5. RLS em toda tabela com dado de usuário. Consentimento registrado antes de
   qualquer mensagem outbound (WhatsApp, e-mail, voz).
6. Nunca invente fornecedor, modelo ou integração: se não há verificação,
   escreva `não verificado`. Não afirme "integração nativa" sem prova.
7. Sem dado mockado escondido na UI. Serviço sem contrato retorna vazio/erro,
   nunca resposta inventada.
8. Publicação: toda edição sai em branch semântica, com commit convencional e
   push. Abra PR para `main` com squash merge. Nunca comite direto em `main`.

## Mapa do repositório

```text
stitch_vending_machine_sales_agent/   telas HTML do Stitch + design system (referência)
app/          Next.js App Router: 5 telas + layout
components/   AppShell, TenantProvider e primitivas de UI
lib/          tipos, cliente Supabase e services por domínio
supabase/     schema.sql com RLS (migrações versionadas ainda não criadas)
docs/         STATUS, METODOLOGIA e decisões
.opencode/    skill vending-method e comandos para IAs
```

Mapa conferido em 29 nov 2026. Antes de assumir contrato ou script, confirme no
disco — auth e integrações ainda não têm contrato fechado.

## Comandos

Após o scaffold, confirme os scripts em `package.json` e rode:

```sh
npm ci
npm run dev
npx tsc --noEmit
npm run build
```

Checagem pequena da mudança: uma asserção, um exemplo executável, uma leitura
no banco ou a conferência manual de uma tela. Registre o que foi checado. Se
não há banco ou credencial, diga que a verificação ficou pendente.

## Convenções críticas

- Interações das telas vêm do HTML do Stitch. HTML é referência de layout e
  comportamento de demonstração, não contrato de dados.
- Voz PT-BR direta, sem hype: **Agente**, **Lead**, **DNA da Empresa**,
  **Reunião Marcada**; rótulos começam com verbo.
- Visual: jade profundo, superfícies claras, bordas 1px, `tabular-nums` em
  métricas. Desktop-first (1280px+), colapso em telas menores.
- Números e datas em formato brasileiro (`R$ 12.500`, `09:00 – 18:00`).

## Checklist antes de entregar

- [ ] `npx tsc --noEmit` e `npm run build` (ou motivo explícito da pendência).
- [ ] Uma checagem pequena executada e relatada.
- [ ] RLS revisada nas tabelas touchadas; nenhum segredo no diff.
- [ ] Nenhum disparo outbound sem consentimento.
- [ ] Nenhum fornecedor/modelo/integração citado sem verificação.
- [ ] `docs/STATUS.md` atualizado; `git status` sem sobras.
