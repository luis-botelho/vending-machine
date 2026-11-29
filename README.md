# Vending Machine

Cockpit de vendas autônomas: o cliente configura o **DNA da Empresa**, conecta
canais e agenda, liga o **Agente** e acompanha leads, conversas e reuniões.

> Estado real e decisões em aberto: [`docs/STATUS.md`](docs/STATUS.md).
> Como trabalhamos: [`docs/METODOLOGIA.md`](docs/METODOLOGIA.md).

## Stack

- Next.js 14 (App Router), TypeScript e Tailwind CSS v3
- Supabase (PostgreSQL, RLS por tenant)
- Telas de referência do Stitch em `stitch_vending_machine_sales_agent/`

## Rodar localmente

```sh
npm ci
cp .env.example .env.local   # preencha com o projeto Supabase
npm run dev                  # http://localhost:3000
```

Sem credenciais, as telas abrem em estado honesto de "Conexão pendente": não há
dado inventado, envio de mensagem nem integração ativa.

## Verificação

```sh
npx tsc --noEmit
npm run build
```

O schema em `supabase/schema.sql` deve ser aplicado em um projeto Supabase de
teste antes de uso em produção. Auth, consentimento para outbound e motor de
agente ainda não têm contrato fechado — veja o STATUS.
