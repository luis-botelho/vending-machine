# Vending Machine

Cockpit de vendas autônomas: o cliente configura o **DNA da Empresa**, conecta
canais e agenda, liga o **Agente** e acompanha leads, conversas e reuniões.

> Estado real e decisões em aberto: [`docs/STATUS.md`](docs/STATUS.md).
> Como trabalhamos: [`docs/METODOLOGIA.md`](docs/METODOLOGIA.md).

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

Sem credenciais, o login mostra "Conexão pendente" e as áreas do dono ficam em
"Acesso restrito" — não há dado inventado, envio de mensagem nem integração
ativa.

## Rotas

| Rota | Uso |
| --- | --- |
| `/` | Apresentação pública do produto |
| `/login` | Entrar e criar conta com e-mail e senha |
| `/app` e `/app/*` | Cockpit do cliente (5 telas) |
| `/admin` | Painel do dono: clientes, Agente e limite diário |
| `/funil` | Funil de vendas do SaaS (oportunidades) |

## Fluxo comercial do MVP

O `/app/pipeline` é o fluxo mínimo de ponta a ponta: cadastrar lead, qualificar
(empresa, canal, dor e próximo passo), mover entre estágios e registrar mensagem
no histórico. Cadastro, qualificação e mudança de estágio gravam atividade no
Painel. Ainda não há envio ao lead, motor de agente, pesquisa automática nem
importação de lista.

## Preparar o banco

1. Aplique `supabase/schema.sql` no SQL Editor do projeto Supabase.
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
```

Auth, consentimento para outbound e motor de agente ainda não têm contrato
fechado — veja o STATUS.
