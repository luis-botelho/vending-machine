# Como trabalhamos no Vending Machine

Resumo de uma página da skill `.opencode/skills/vending-method/SKILL.md`.
Estado atual: `docs/STATUS.md`.

## Como trabalhamos

Começamos pelo que existe. Antes de mexer no código, lemos o STATUS e o HTML do
Stitch da tela envolvida. O HTML define layout e interação; não define contrato
de dados. Se uma decisão não foi verificada, ela fica marcada como
`não verificado` — não vira premissa.

Uma entrega é uma mudança coesa em uma branch semântica (`feature/`, `fix/`,
`docs/`, `security/`, `refactor/`, `test/`, `chore/`), com commits
`tipo(escopo): descrição`. Código, migração e documentação saem juntos.
Atualizar o STATUS não é opcional.

A arquitetura é em camadas: UI (`app/`, `components/`) chama services (`lib/`),
que acessam o Supabase (`supabase/`). Worker de agente entra depois, com
contrato escrito. Não existe dado mockado escondido na UI: sem contrato, o
serviço retorna vazio, erro ou `não implementado`.

Toda tabela com dado de usuário tem RLS. Segredos ficam fora do código, em
variáveis de ambiente. Nenhum disparo outbound (WhatsApp, e-mail, voz) acontece
sem consentimento registrado. Nenhum nome de fornecedor, modelo ou integração é
afirmado sem verificação em fonte oficial.

## O que toda entrega deve conter

1. A mudança em si, no menor diff que resolve o problema inteiro.
2. Migração e políticas RLS, se o schema mudou.
3. Uma checagem pequena e reproduzível da mudança, com o resultado relatado.
4. `docs/STATUS.md` atualizado com o que passou a existir e o que ficou em
   aberto.
5. Branch, commits convencionais e nenhum segredo no diff.

## Definition of Done

- [ ] `npx tsc --noEmit` sem erros e `npm run build` ok (scripts conferidos no
      `package.json`; se o scaffold ainda não existir, diga que ficou pendente).
- [ ] Uma checagem pequena executada: asserção, exemplo, leitura no banco ou
      conferência manual de uma tela.
- [ ] RLS revisada; nenhum segredo; consentimento verificado antes de disparo.
- [ ] Nenhuma afirmação não verificada sobre fornecedores, modelos ou
      integrações.
- [ ] STATUS atualizado e `git status` sem sobras.

Sem banco ou credencial configurada, a verificação é reportada como pendente —
nunca como concluída.
