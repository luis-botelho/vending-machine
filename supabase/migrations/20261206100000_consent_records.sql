-- Consentimento para contato outbound. Uma nova linha é uma nova manifestação;
-- revogação é UPDATE em revoked_at. A prova ainda NÃO é imutável: o UPDATE não
-- restringe colunas e as FKs ON DELETE CASCADE apagam a linha quando lead ou
-- tenant some (docs/LGPD.md §3, hardening pendente).
CREATE TABLE IF NOT EXISTS public.consent_records (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id uuid NOT NULL REFERENCES public.tenants (id) ON DELETE CASCADE,
    lead_id uuid NOT NULL,
    purpose text NOT NULL,
    granted boolean NOT NULL,
    source text NOT NULL,
    policy_version text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    revoked_at timestamptz,
    CONSTRAINT consent_records_purpose_check CHECK (purpose IN ('whatsapp', 'email', 'voz')),
    -- FK composta: consentimento não aponta lead de outro tenant, mesmo com
    -- service_role (que ignora RLS). Mesmo padrão de messages/meetings.
    CONSTRAINT consent_records_lead_tenant_fkey
        FOREIGN KEY (lead_id, tenant_id)
        REFERENCES public.leads (id, tenant_id)
        ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_consent_records_tenant_lead_created
    ON public.consent_records (tenant_id, lead_id, created_at DESC);

ALTER TABLE public.consent_records ENABLE ROW LEVEL SECURITY;

-- Sem policy de DELETE e sem UPDATE global: membro lê, insere e revoga no seu
-- tenant; admin global apenas lê.
DROP POLICY IF EXISTS consent_records_select ON public.consent_records;
CREATE POLICY consent_records_select ON public.consent_records FOR SELECT
    USING (EXISTS (SELECT 1 FROM public.tenant_members tm
                   WHERE tm.user_id = auth.uid() AND tm.tenant_id = consent_records.tenant_id));

DROP POLICY IF EXISTS consent_records_insert ON public.consent_records;
CREATE POLICY consent_records_insert ON public.consent_records FOR INSERT
    WITH CHECK (EXISTS (SELECT 1 FROM public.tenant_members tm
                        WHERE tm.user_id = auth.uid() AND tm.tenant_id = consent_records.tenant_id));

DROP POLICY IF EXISTS consent_records_update ON public.consent_records;
CREATE POLICY consent_records_update ON public.consent_records FOR UPDATE
    USING (EXISTS (SELECT 1 FROM public.tenant_members tm
                   WHERE tm.user_id = auth.uid() AND tm.tenant_id = consent_records.tenant_id))
    WITH CHECK (EXISTS (SELECT 1 FROM public.tenant_members tm
                        WHERE tm.user_id = auth.uid() AND tm.tenant_id = consent_records.tenant_id));

DROP POLICY IF EXISTS consent_records_admin_select ON public.consent_records;
CREATE POLICY consent_records_admin_select ON public.consent_records FOR SELECT
    USING (public.is_admin());
