---
name: Vending Method
description: Use ao implementar, revisar ou entregar qualquer mudança no Vending Machine — branch, commits, camadas, dados, segurança, validação e handoff entre IAs
---

# Método Vending Machine

## Ponto de partida

Leia `AGENTS.md` e `docs/STATUS.md` antes de qualquer alteração. `docs/STATUS.md`
é a fonte da verdade sobre o que existe, o que é só layout e o que está em
decisão. Se o STATUS contradizer o código, atualize o STATUS e diga a divergência.

Use esta skill ao escrever, revisar ou passar adiante qualquer mudança. Ela não
autoriza envio de mensagem, criação de integração nem escolha de fornecedor:
isso depende de contrato e verificação registrados no STATUS.

## Regras fixas

1. **Documentação primeiro.** Toda entrega atualiza `docs/STATUS.md` no mesmo
   trabalho. Documento desatualizado é entrega incompleta.
2. **Uma entrega = uma branch semântica** (`feature/`, `fix/`, `docs/`,
   `security/`, `refactor/`, `test/`, `chore/`). Uma mudança coesa por branch.
3. **Commits convencionais**: `tipo(escopo): descrição imperativa no presente`.
   Tipos: `feat`, `fix`, `docs`, `test`, `refactor`, `security`, `chore`.
4. **Arquitetura em camadas**: UI (`app/`, `components/`) → services (`lib/`) →
   Supabase (`supabase/`). Worker/automação de agente vem depois, com contrato
   explícito. UI não fala direto com banco nem com API externa.
5. **Zero dado mockado escondido na UI.** Array fixo, número inventado ou texto
   "parece real" só serve em demonstração de layout e precisa estar marcado como
   tal. Serviços não inventam resposta quando não há contrato: retornam vazio,
   erro ou `não implementado`.
6. **RLS e segredos fora do código.** Toda tabela com dado de usuário tem
   política RLS. Nada de token, chave ou `.env` commitado; use variáveis de
   ambiente e `.env.example` com placeholders.
7. **Consentimento antes de qualquer disparo outbound.** WhatsApp, e-mail, voz
   ou qualquer mensagem a lead só sai com opt-in registrado e verificável.
   Registre quem consentiu, quando e por qual canal.
8. **Nunca invente nomes de fornecedores, modelos ou integrações.** Se não foi
   verificado em documento, contrato, código ou fonte oficial, escreva
   explicitamente `não verificado`. Não afirme "integração nativa" sem prova.
9. **Voz do produto** (design system Stitch): PT-BR direto, sem hype; "Agente",
   "Lead", "DNA da Empresa", "Reunião Marcada"; rótulos começam com verbo.

## Fluxo

1. Entender: STATUS, design system e os HTMLs de `stitch_vending_machine_sales_agent/`.
   Confirme se a mudança é layout, contrato de dados ou automação.
2. Preparar: branch a partir da branch de integração atualizada (se ainda não
   houver Git, inicialize/confirme antes de criar branches).
3. Implementar: o menor diff completo. Contrato de dados antes de ligar tela a
   serviço. Se o schema mudar, a migração acompanha a entrega.
4. Validar: rode as verificações abaixo e registre o resultado, inclusive falha.
5. Commitar e documentar: código + migração + docs na mesma entrega. Sem
   `--amend` em branch já publicada, sem push force.
6. Handoff: atualize o STATUS com o estado real e as decisões em aberto.

## Definition of Done

- [ ] `npx tsc --noEmit` sem erros (quando o scaffold existir).
- [ ] `npm run build` ok. Confirme os scripts em `package.json` antes de rodar.
- [ ] Uma checagem pequena e reproduzível da mudança: exemplo, asserção,
      query de leitura ou conferência manual de uma tela. Diga o que foi checado.
- [ ] RLS presente nas tabelas touchadas; nenhum segredo no diff.
- [ ] Nenhum disparo outbound sem consentimento registrado.
- [ ] Nenhum nome de fornecedor/modelo/integração afirmado sem verificação.
- [ ] `docs/STATUS.md` reflete o que mudou; `git status` sem sobras.

Se não há banco, credencial ou ambiente configurado, diga explicitamente que a
checagem fica pendente. Não finja que rodou.

## Handoff entre IAs

Ao passar o trabalho adiante, escreva no STATUS, em PT-BR:

- **Já existe:** arquivos e comportamentos verificados no disco.
- **É só layout:** telas/componentes do Stitch sem contrato de dados.
- **Exige contrato antes de implementar:** auth, provedores, schema, eventos.
- **Decisões em aberto:** com opção recomendada e o que precisa ser verificado.
- **Próximo passo:** uma ação concreta, com o arquivo de entrada indicado.

Não descreva infra que ainda não existe como se existisse.
