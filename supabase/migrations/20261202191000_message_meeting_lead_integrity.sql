-- Integridade multi-tenant: mensagem/reunião não podem referenciar lead de
-- outro tenant. A FK composta garante o vínculo mesmo com service_role, que
-- ignora RLS. Aditivo: não altera nem apaga linhas.
-- Se já existirem linhas cruzadas, a criação da FK falha e nada é destruído;
-- nesse caso, liste e corrija os vínculos antes de reaplicar.

ALTER TABLE public.leads
    DROP CONSTRAINT IF EXISTS leads_id_tenant_key;
ALTER TABLE public.leads
    ADD CONSTRAINT leads_id_tenant_key UNIQUE (id, tenant_id);

ALTER TABLE public.messages
    DROP CONSTRAINT IF EXISTS messages_lead_id_fkey;
ALTER TABLE public.messages
    DROP CONSTRAINT IF EXISTS messages_lead_tenant_fkey;
ALTER TABLE public.messages
    ADD CONSTRAINT messages_lead_tenant_fkey
    FOREIGN KEY (lead_id, tenant_id)
    REFERENCES public.leads (id, tenant_id)
    ON DELETE CASCADE;

ALTER TABLE public.meetings
    DROP CONSTRAINT IF EXISTS meetings_lead_id_fkey;
ALTER TABLE public.meetings
    DROP CONSTRAINT IF EXISTS meetings_lead_tenant_fkey;
ALTER TABLE public.meetings
    ADD CONSTRAINT meetings_lead_tenant_fkey
    FOREIGN KEY (lead_id, tenant_id)
    REFERENCES public.leads (id, tenant_id)
    ON DELETE CASCADE;
