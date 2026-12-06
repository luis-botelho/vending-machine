# Vending Machine

Cockpit de vendas autônomas: o cliente configura o **DNA da Empresa**, conecta
canais e agenda, liga o **Agente** e acompanha leads, conversas e reuniões.

> Estado real e decisões em aberto: [`docs/STATUS.md`](docs/STATUS.md).
> Como trabalhamos: [`docs/METODOLOGIA.md`](docs/METODOLOGIA.md).
> Privacidade e consentimento: [`docs/LGPD.md`](docs/LGPD.md) e
> [`docs/ROPA.md`](docs/ROPA.md).

## Stack

- Next.js 14 (App Router), TypeScript e Tailwind CSS v3
- Supabase (PostgreSQL, RLS por tenant, Supabase Auth)
- Telas de referência do Stitch em `stitch_vending_machine_sales_agent/`

## Rodar localmente

```sh
npm ci
cp .env.example .env.local   # preencha com o projeto Supabase
npm run dev                  # http://localhost:3000
```

Para rodar contra um Supabase local (Docker) e testar o isolamento por tenant:

```sh
npx supabase start
npx supabase db reset        # aplica migrations + seed local
# copie API_URL e ANON_KEY de `npx supabase status` para .env.local
npm run test:rls             # dois tenants descartáveis, sem envio externo
```

Sem credenciais, o login mostra "Conexão pendente" e as áreas do dono ficam em
"Acesso restrito" — não há dado inventado, envio de mensagem nem integração
ativa. O tenant vem da sessão (`tenant_members`); `NEXT_PUBLIC_TENANT_ID` não
existe mais.

## Rotas

| Rota | Uso |
| --- | --- |
| `/` | Apresentação pública do produto |
| `/login` | Entrar e criar conta com e-mail e senha |
| `/app` e `/app/*` | Cockpit do cliente (5 telas) |
| `/admin` | Painel do dono: clientes, Agente e limite diário |
| `/funil` | Funil de vendas do SaaS (oportunidades) |
| `/privacidade` | Privacidade e direitos do titular |
| `/cookies` | Chaves locais e revogação da escolha de cookies |

## Fluxo comercial do MVP

O `/app/pipeline` é o fluxo mínimo de ponta a ponta: cadastrar lead, qualificar
(empresa, canal, dor e próximo passo), mover entre estágios e registrar mensagem
no histórico. Cadastro, qualificação e mudança de estágio gravam atividade no
Painel. Ainda não há envio ao lead, motor de agente, pesquisa automática nem
importação de lista.

## Preparar o banco

As migrations versionadas estão em `supabase/migrations/` e são a fonte do
schema; `supabase/schema.sql` espelha o estado final para consulta.

1. Projeto hospedado: aplique `supabase/schema.sql` no SQL Editor (ou as
   migrations via CLI). Ambiente local: `npx supabase db reset`.
2. Para liberar o painel do dono, insira o usuário após o cadastro:

```sql
INSERT INTO public.admin_users (user_id)
SELECT id FROM auth.users WHERE email = '<email-do-dono>';
```

O acesso de admin é global por desenho. A chave de serviço nunca vai para o
navegador.

## Verificação

```sh
npx tsc --noEmit
npm run build
npm run test:rls   # precisa do Supabase local e SUPABASE_ANON_KEY
```

Auth e tenant ainda estão em ponte provisória. O consentimento para outbound tem
schema e serviço, mas nenhum envio existe e a prova ainda precisa de correção —
veja o STATUS e `docs/LGPD.md`.
