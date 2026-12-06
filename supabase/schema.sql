-- =============================================================================
-- Vending Machine — schema inicial (Supabase / PostgreSQL)
-- =============================================================================
-- Arquivo idempotente: pode ser reaplicado quantas vezes for necessário.
-- Convenções:
--   * todo id é uuid gerado por gen_random_uuid() (nativo do PostgreSQL 13+);
--   * dado de negócio do cockpit pertence a um tenant (isolamento por RLS);
--   * dado do site admin é global por desenho (ver notas no fim);
--   * índices compostos começam por tenant_id para servirem ao filtro do RLS;
--   * valores de enum são textos validados por CHECK (o front recebe strings).
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Tabelas
-- -----------------------------------------------------------------------------

-- Tenant = conta/empresa cliente. Criado automaticamente no cadastro do usuário.
CREATE TABLE IF NOT EXISTS public.tenants (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text NOT NULL,
    -- Sem ON DELETE CASCADE: excluir um usuário não pode apagar o histórico do tenant.
    owner_id uuid NOT NULL REFERENCES auth.users (id),
    created_at timestamptz NOT NULL DEFAULT now()
);

-- Membros do tenant. A PK composta impede vínculo duplicado do mesmo usuário.
CREATE TABLE IF NOT EXISTS public.tenant_members (
    user_id uuid NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
    tenant_id uuid NOT NULL REFERENCES public.tenants (id) ON DELETE CASCADE,
    role text NOT NULL DEFAULT 'member',
    PRIMARY KEY (user_id, tenant_id)
);

-- DNA da Empresa: contexto usado pelo Agente para prospecção e conversa.
CREATE TABLE IF NOT EXISTS public.company_profiles (
    tenant_id uuid PRIMARY KEY REFERENCES public.tenants (id) ON DELETE CASCADE,
    name text,
    product text,
    ticket_medio numeric(12,2) CHECK (ticket_medio >= 0),
    icp jsonb NOT NULL DEFAULT '{}'::jsonb,
    dores jsonb NOT NULL DEFAULT '[]'::jsonb,
    objecoes jsonb NOT NULL DEFAULT '[]'::jsonb,
    tom_voz text,
    updated_at timestamptz NOT NULL DEFAULT now()
);

-- Controles operacionais do Agente: ligado/desligado, cota e janela de atuação.
CREATE TABLE IF NOT EXISTS public.tenant_settings (
    tenant_id uuid PRIMARY KEY REFERENCES public.tenants (id) ON DELETE CASCADE,
    is_active boolean NOT NULL DEFAULT false,
    daily_limit integer NOT NULL DEFAULT 30 CHECK (daily_limit >= 0),
    window_start time without time zone NOT NULL DEFAULT '09:00'::time,
    window_end time without time zone NOT NULL DEFAULT '18:00'::time,
    channels jsonb NOT NULL DEFAULT '{}'::jsonb
);

-- Integrações de canais/agenda. secret_ref guarda SOMENTE a chave do segredo no
-- Vault (ex.: 'vault:<nome_do_segredo>'), nunca o token em claro.
-- shortcut: secret_ref é uma referência textual sem validação de existência no Vault, atualizar quando o worker passar a resolver/validar segredos server-side com a chave de serviço.
CREATE TABLE IF NOT EXISTS public.integrations (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id uuid NOT NULL REFERENCES public.tenants (id) ON DELETE CASCADE,
    kind text NOT NULL,
    status text NOT NULL DEFAULT 'disconnected',
    secret_ref text,
    updated_at timestamptz NOT NULL DEFAULT now()
);

-- Leads do funil: encontrado → abordado → em_conversa → reuniao_marcada/descartado.
CREATE TABLE IF NOT EXISTS public.leads (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id uuid NOT NULL REFERENCES public.tenants (id) ON DELETE CASCADE,
    name text NOT NULL,
    company text,
    channel text,
    stage text NOT NULL DEFAULT 'encontrado',
    notes text,
    owner_user_id uuid REFERENCES auth.users (id) ON DELETE SET NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

-- Histórico de mensagens trocadas com o Lead (in = recebida, out = enviada).
CREATE TABLE IF NOT EXISTS public.messages (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id uuid NOT NULL REFERENCES public.tenants (id) ON DELETE CASCADE,
    lead_id uuid NOT NULL REFERENCES public.leads (id) ON DELETE CASCADE,
    direction text NOT NULL,
    channel text,
    body text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
);

-- Consentimento para contato outbound. Uma nova linha é uma nova manifestação;
-- revogação é UPDATE em revoked_at. Campos guardam finalidade (purpose), origem
-- (source), versão do texto (policy_version) e data/hora (created_at).
-- Limitação conhecida: o UPDATE não restringe colunas e as FKs ON DELETE CASCADE
-- apagam a linha quando lead/tenant some; a prova ainda não é imutável.
CREATE TABLE IF NOT EXISTS public.consent_records (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id uuid NOT NULL REFERENCES public.tenants (id) ON DELETE CASCADE,
    lead_id uuid NOT NULL REFERENCES public.leads (id) ON DELETE CASCADE,
    purpose text NOT NULL,
    granted boolean NOT NULL,
    source text NOT NULL,
    policy_version text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    revoked_at timestamptz,
    CONSTRAINT consent_records_purpose_check CHECK (purpose IN ('whatsapp', 'email', 'voz'))
);

-- Reuniões marcadas pelo Agente ou pelo usuário.
CREATE TABLE IF NOT EXISTS public.meetings (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id uuid NOT NULL REFERENCES public.tenants (id) ON DELETE CASCADE,
    lead_id uuid NOT NULL REFERENCES public.leads (id) ON DELETE CASCADE,
    starts_at timestamptz NOT NULL,
    ends_at timestamptz NOT NULL,
    title text,
    meet_url text,
    summary text,
    CONSTRAINT meetings_period_check CHECK (ends_at > starts_at)
);

-- Fila/registro de execuções do Agente. logs em texto simples (uma linha por evento).
CREATE TABLE IF NOT EXISTS public.agent_jobs (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id uuid NOT NULL REFERENCES public.tenants (id) ON DELETE CASCADE,
    status text NOT NULL DEFAULT 'pending',
    action_type text NOT NULL,
    payload jsonb NOT NULL DEFAULT '{}'::jsonb,
    logs text NOT NULL DEFAULT '',
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

-- Feed de atividade exibido no cockpit do Agente.
CREATE TABLE IF NOT EXISTS public.activity_events (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id uuid NOT NULL REFERENCES public.tenants (id) ON DELETE CASCADE,
    message text NOT NULL,
    level text NOT NULL DEFAULT 'info',
    created_at timestamptz NOT NULL DEFAULT now()
);

-- Site admin: lista fechada de usuários com acesso global de leitura/gestão.
-- Bootstrap feito pelo dono do projeto no SQL Editor, nunca pelo cliente:
--   INSERT INTO public.admin_users (user_id)
--   SELECT id FROM auth.users WHERE email = '<email-do-dono>';
-- Sem política de INSERT/UPDATE/DELETE para cliente: a escrita é feita por SQL
-- do dono do projeto ou pelo backend com a chave de serviço.
CREATE TABLE IF NOT EXISTS public.admin_users (
    user_id uuid PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,
    created_at timestamptz NOT NULL DEFAULT now()
);

-- Funil SaaS do site admin: oportunidades são globais, sem tenant_id.
CREATE TABLE IF NOT EXISTS public.saas_opportunities (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_name text NOT NULL,
    contact_name text,
    email text,
    stage text NOT NULL DEFAULT 'novo'
        CHECK (stage IN ('novo', 'qualificado', 'proposta', 'negociacao', 'fechado', 'perdido')),
    value numeric(12,2) CHECK (value >= 0),
    notes text,
    next_follow_up_at timestamptz,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

-- -----------------------------------------------------------------------------
-- CHECKs idempotentes: recados de status usados pelo front
-- -----------------------------------------------------------------------------

ALTER TABLE public.tenant_members DROP CONSTRAINT IF EXISTS tenant_members_role_check;
ALTER TABLE public.tenant_members
    ADD CONSTRAINT tenant_members_role_check CHECK (role IN ('owner', 'admin', 'member'));

ALTER TABLE public.integrations DROP CONSTRAINT IF EXISTS integrations_status_check;
ALTER TABLE public.integrations
    ADD CONSTRAINT integrations_status_check
    CHECK (status IN ('connected', 'disconnected', 'error'));

ALTER TABLE public.leads DROP CONSTRAINT IF EXISTS leads_stage_check;
ALTER TABLE public.leads
    ADD CONSTRAINT leads_stage_check
    CHECK (stage IN ('encontrado', 'abordado', 'em_conversa', 'reuniao_marcada', 'descartado'));

ALTER TABLE public.messages DROP CONSTRAINT IF EXISTS messages_direction_check;
ALTER TABLE public.messages
    ADD CONSTRAINT messages_direction_check CHECK (direction IN ('in', 'out'));

ALTER TABLE public.consent_records DROP CONSTRAINT IF EXISTS consent_records_purpose_check;
ALTER TABLE public.consent_records
    ADD CONSTRAINT consent_records_purpose_check
    CHECK (purpose IN ('whatsapp', 'email', 'voz'));

ALTER TABLE public.agent_jobs DROP CONSTRAINT IF EXISTS agent_jobs_status_check;
ALTER TABLE public.agent_jobs
    ADD CONSTRAINT agent_jobs_status_check
    CHECK (status IN ('pending', 'running', 'done', 'failed'));

ALTER TABLE public.activity_events DROP CONSTRAINT IF EXISTS activity_events_level_check;
ALTER TABLE public.activity_events
    ADD CONSTRAINT activity_events_level_check
    CHECK (level IN ('info', 'success', 'warning', 'error'));

-- -----------------------------------------------------------------------------
-- Índices (filtro por tenant + ordenações usadas pelo front)
-- -----------------------------------------------------------------------------

CREATE INDEX IF NOT EXISTS idx_tenants_owner_id ON public.tenants (owner_id);

CREATE INDEX IF NOT EXISTS idx_tenant_members_tenant_id ON public.tenant_members (tenant_id);

-- tenant_id já é PK em company_profiles e tenant_settings; não precisa de índice extra.

CREATE INDEX IF NOT EXISTS idx_integrations_tenant_kind ON public.integrations (tenant_id, kind);

CREATE INDEX IF NOT EXISTS idx_leads_tenant_stage ON public.leads (tenant_id, stage);
CREATE INDEX IF NOT EXISTS idx_leads_tenant_created ON public.leads (tenant_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_leads_owner_user_id ON public.leads (owner_user_id);

CREATE INDEX IF NOT EXISTS idx_messages_lead_created ON public.messages (tenant_id, lead_id, created_at);
CREATE INDEX IF NOT EXISTS idx_messages_lead_id ON public.messages (lead_id);

CREATE INDEX IF NOT EXISTS idx_consent_records_tenant_lead_created
    ON public.consent_records (tenant_id, lead_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_meetings_tenant_starts ON public.meetings (tenant_id, starts_at);
CREATE INDEX IF NOT EXISTS idx_meetings_lead_id ON public.meetings (lead_id);

CREATE INDEX IF NOT EXISTS idx_agent_jobs_tenant_status ON public.agent_jobs (tenant_id, status);
CREATE INDEX IF NOT EXISTS idx_agent_jobs_tenant_created ON public.agent_jobs (tenant_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_activity_events_tenant_created
    ON public.activity_events (tenant_id, created_at DESC);

-- -----------------------------------------------------------------------------
-- Atualização automática de updated_at
-- -----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.touch_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
    NEW.updated_at := now();
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_company_profiles_updated_at ON public.company_profiles;
CREATE TRIGGER trg_company_profiles_updated_at
    BEFORE UPDATE ON public.company_profiles
    FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

DROP TRIGGER IF EXISTS trg_integrations_updated_at ON public.integrations;
CREATE TRIGGER trg_integrations_updated_at
    BEFORE UPDATE ON public.integrations
    FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

DROP TRIGGER IF EXISTS trg_leads_updated_at ON public.leads;
CREATE TRIGGER trg_leads_updated_at
    BEFORE UPDATE ON public.leads
    FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

DROP TRIGGER IF EXISTS trg_agent_jobs_updated_at ON public.agent_jobs;
CREATE TRIGGER trg_agent_jobs_updated_at
    BEFORE UPDATE ON public.agent_jobs
    FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

DROP TRIGGER IF EXISTS trg_saas_opportunities_updated_at ON public.saas_opportunities;
CREATE TRIGGER trg_saas_opportunities_updated_at
    BEFORE UPDATE ON public.saas_opportunities
    FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- -----------------------------------------------------------------------------
-- Helper de associação ao tenant
-- -----------------------------------------------------------------------------
-- SECURITY DEFINER evita recursão infinita de RLS: uma policy sobre
-- tenant_members não pode consultar a própria tabela diretamente.
CREATE OR REPLACE FUNCTION public.is_tenant_member(p_tenant_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.tenant_members tm
        WHERE tm.user_id = auth.uid()
          AND tm.tenant_id = p_tenant_id
    );
$$;

REVOKE ALL ON FUNCTION public.is_tenant_member(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_tenant_member(uuid) TO authenticated, service_role;

-- Mesma ideia para operações de governança: membro comum não pode alterar
-- vínculos nem promover a si próprio a owner.
CREATE OR REPLACE FUNCTION public.is_tenant_owner(p_tenant_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.tenant_members tm
        WHERE tm.user_id = auth.uid()
          AND tm.tenant_id = p_tenant_id
          AND tm.role = 'owner'
    );
$$;

REVOKE ALL ON FUNCTION public.is_tenant_owner(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_tenant_owner(uuid) TO authenticated, service_role;

-- -----------------------------------------------------------------------------
-- Helper de admin do site
-- -----------------------------------------------------------------------------
-- SECURITY DEFINER lê admin_users sem avaliar a RLS da própria tabela,
-- evitando recursão nas policies que chamam esta função.
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.admin_users au
        WHERE au.user_id = auth.uid()
    );
$$;

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated, service_role;

-- -----------------------------------------------------------------------------
-- Cadastro: cria tenant + vínculo owner para cada novo usuário
-- -----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_tenant_id uuid;
BEGIN
    INSERT INTO public.tenants (name, owner_id)
    VALUES (
        coalesce(
            NEW.raw_user_meta_data ->> 'name',
            NEW.raw_user_meta_data ->> 'full_name',
            split_part(coalesce(NEW.email, ''), '@', 1),
            'Minha empresa'
        ),
        NEW.id
    )
    RETURNING id INTO v_tenant_id;

    INSERT INTO public.tenant_members (user_id, tenant_id, role)
    VALUES (NEW.id, v_tenant_id, 'owner');

    INSERT INTO public.tenant_settings (tenant_id)
    VALUES (v_tenant_id);

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- -----------------------------------------------------------------------------
-- RLS — todas as tabelas, todas as operações
-- -----------------------------------------------------------------------------

ALTER TABLE public.tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tenant_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.company_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tenant_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.integrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.consent_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.meetings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.agent_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saas_opportunities ENABLE ROW LEVEL SECURITY;

-- tenants (alvo = tenants.id)
DROP POLICY IF EXISTS tenants_select ON public.tenants;
CREATE POLICY tenants_select ON public.tenants FOR SELECT
    USING (EXISTS (SELECT 1 FROM public.tenant_members tm
                   WHERE tm.user_id = auth.uid() AND tm.tenant_id = tenants.id));

DROP POLICY IF EXISTS tenants_insert ON public.tenants;
CREATE POLICY tenants_insert ON public.tenants FOR INSERT
    WITH CHECK (EXISTS (SELECT 1 FROM public.tenant_members tm
                        WHERE tm.user_id = auth.uid() AND tm.tenant_id = tenants.id));

DROP POLICY IF EXISTS tenants_update ON public.tenants;
CREATE POLICY tenants_update ON public.tenants FOR UPDATE
    USING (public.is_tenant_owner(tenants.id))
    WITH CHECK (public.is_tenant_owner(tenants.id));

DROP POLICY IF EXISTS tenants_delete ON public.tenants;
CREATE POLICY tenants_delete ON public.tenants FOR DELETE
    USING (public.is_tenant_owner(tenants.id));

-- tenant_members (usa helpers por causa da recursão descrita acima;
-- governança restrita a owner)
DROP POLICY IF EXISTS tenant_members_select ON public.tenant_members;
CREATE POLICY tenant_members_select ON public.tenant_members FOR SELECT
    USING (public.is_tenant_member(tenant_id));

DROP POLICY IF EXISTS tenant_members_insert ON public.tenant_members;
CREATE POLICY tenant_members_insert ON public.tenant_members FOR INSERT
    WITH CHECK (public.is_tenant_owner(tenant_id));

DROP POLICY IF EXISTS tenant_members_update ON public.tenant_members;
CREATE POLICY tenant_members_update ON public.tenant_members FOR UPDATE
    USING (public.is_tenant_owner(tenant_id))
    WITH CHECK (public.is_tenant_owner(tenant_id));

DROP POLICY IF EXISTS tenant_members_delete ON public.tenant_members;
CREATE POLICY tenant_members_delete ON public.tenant_members FOR DELETE
    USING (public.is_tenant_owner(tenant_id));

-- company_profiles
DROP POLICY IF EXISTS company_profiles_select ON public.company_profiles;
CREATE POLICY company_profiles_select ON public.company_profiles FOR SELECT
    USING (EXISTS (SELECT 1 FROM public.tenant_members tm
                   WHERE tm.user_id = auth.uid() AND tm.tenant_id = company_profiles.tenant_id));

DROP POLICY IF EXISTS company_profiles_insert ON public.company_profiles;
CREATE POLICY company_profiles_insert ON public.company_profiles FOR INSERT
    WITH CHECK (EXISTS (SELECT 1 FROM public.tenant_members tm
                        WHERE tm.user_id = auth.uid() AND tm.tenant_id = company_profiles.tenant_id));

DROP POLICY IF EXISTS company_profiles_update ON public.company_profiles;
CREATE POLICY company_profiles_update ON public.company_profiles FOR UPDATE
    USING (EXISTS (SELECT 1 FROM public.tenant_members tm
                   WHERE tm.user_id = auth.uid() AND tm.tenant_id = company_profiles.tenant_id))
    WITH CHECK (EXISTS (SELECT 1 FROM public.tenant_members tm
                        WHERE tm.user_id = auth.uid() AND tm.tenant_id = company_profiles.tenant_id));

DROP POLICY IF EXISTS company_profiles_delete ON public.company_profiles;
CREATE POLICY company_profiles_delete ON public.company_profiles FOR DELETE
    USING (EXISTS (SELECT 1 FROM public.tenant_members tm
                   WHERE tm.user_id = auth.uid() AND tm.tenant_id = company_profiles.tenant_id));

-- tenant_settings
DROP POLICY IF EXISTS tenant_settings_select ON public.tenant_settings;
CREATE POLICY tenant_settings_select ON public.tenant_settings FOR SELECT
    USING (EXISTS (SELECT 1 FROM public.tenant_members tm
                   WHERE tm.user_id = auth.uid() AND tm.tenant_id = tenant_settings.tenant_id));

DROP POLICY IF EXISTS tenant_settings_insert ON public.tenant_settings;
CREATE POLICY tenant_settings_insert ON public.tenant_settings FOR INSERT
    WITH CHECK (EXISTS (SELECT 1 FROM public.tenant_members tm
                        WHERE tm.user_id = auth.uid() AND tm.tenant_id = tenant_settings.tenant_id));

DROP POLICY IF EXISTS tenant_settings_update ON public.tenant_settings;
CREATE POLICY tenant_settings_update ON public.tenant_settings FOR UPDATE
    USING (EXISTS (SELECT 1 FROM public.tenant_members tm
                   WHERE tm.user_id = auth.uid() AND tm.tenant_id = tenant_settings.tenant_id))
    WITH CHECK (EXISTS (SELECT 1 FROM public.tenant_members tm
                        WHERE tm.user_id = auth.uid() AND tm.tenant_id = tenant_settings.tenant_id));

DROP POLICY IF EXISTS tenant_settings_delete ON public.tenant_settings;
CREATE POLICY tenant_settings_delete ON public.tenant_settings FOR DELETE
    USING (EXISTS (SELECT 1 FROM public.tenant_members tm
                   WHERE tm.user_id = auth.uid() AND tm.tenant_id = tenant_settings.tenant_id));

-- integrations
DROP POLICY IF EXISTS integrations_select ON public.integrations;
CREATE POLICY integrations_select ON public.integrations FOR SELECT
    USING (EXISTS (SELECT 1 FROM public.tenant_members tm
                   WHERE tm.user_id = auth.uid() AND tm.tenant_id = integrations.tenant_id));

DROP POLICY IF EXISTS integrations_insert ON public.integrations;
CREATE POLICY integrations_insert ON public.integrations FOR INSERT
    WITH CHECK (EXISTS (SELECT 1 FROM public.tenant_members tm
                        WHERE tm.user_id = auth.uid() AND tm.tenant_id = integrations.tenant_id));

DROP POLICY IF EXISTS integrations_update ON public.integrations;
CREATE POLICY integrations_update ON public.integrations FOR UPDATE
    USING (EXISTS (SELECT 1 FROM public.tenant_members tm
                   WHERE tm.user_id = auth.uid() AND tm.tenant_id = integrations.tenant_id))
    WITH CHECK (EXISTS (SELECT 1 FROM public.tenant_members tm
                        WHERE tm.user_id = auth.uid() AND tm.tenant_id = integrations.tenant_id));

DROP POLICY IF EXISTS integrations_delete ON public.integrations;
CREATE POLICY integrations_delete ON public.integrations FOR DELETE
    USING (EXISTS (SELECT 1 FROM public.tenant_members tm
                   WHERE tm.user_id = auth.uid() AND tm.tenant_id = integrations.tenant_id));

-- leads
DROP POLICY IF EXISTS leads_select ON public.leads;
CREATE POLICY leads_select ON public.leads FOR SELECT
    USING (EXISTS (SELECT 1 FROM public.tenant_members tm
                   WHERE tm.user_id = auth.uid() AND tm.tenant_id = leads.tenant_id));

DROP POLICY IF EXISTS leads_insert ON public.leads;
CREATE POLICY leads_insert ON public.leads FOR INSERT
    WITH CHECK (EXISTS (SELECT 1 FROM public.tenant_members tm
                        WHERE tm.user_id = auth.uid() AND tm.tenant_id = leads.tenant_id));

DROP POLICY IF EXISTS leads_update ON public.leads;
CREATE POLICY leads_update ON public.leads FOR UPDATE
    USING (EXISTS (SELECT 1 FROM public.tenant_members tm
                   WHERE tm.user_id = auth.uid() AND tm.tenant_id = leads.tenant_id))
    WITH CHECK (EXISTS (SELECT 1 FROM public.tenant_members tm
                        WHERE tm.user_id = auth.uid() AND tm.tenant_id = leads.tenant_id));

DROP POLICY IF EXISTS leads_delete ON public.leads;
CREATE POLICY leads_delete ON public.leads FOR DELETE
    USING (EXISTS (SELECT 1 FROM public.tenant_members tm
                   WHERE tm.user_id = auth.uid() AND tm.tenant_id = leads.tenant_id));

-- messages
DROP POLICY IF EXISTS messages_select ON public.messages;
CREATE POLICY messages_select ON public.messages FOR SELECT
    USING (EXISTS (SELECT 1 FROM public.tenant_members tm
                   WHERE tm.user_id = auth.uid() AND tm.tenant_id = messages.tenant_id));

DROP POLICY IF EXISTS messages_insert ON public.messages;
CREATE POLICY messages_insert ON public.messages FOR INSERT
    WITH CHECK (EXISTS (SELECT 1 FROM public.tenant_members tm
                        WHERE tm.user_id = auth.uid() AND tm.tenant_id = messages.tenant_id));

DROP POLICY IF EXISTS messages_update ON public.messages;
CREATE POLICY messages_update ON public.messages FOR UPDATE
    USING (EXISTS (SELECT 1 FROM public.tenant_members tm
                   WHERE tm.user_id = auth.uid() AND tm.tenant_id = messages.tenant_id))
    WITH CHECK (EXISTS (SELECT 1 FROM public.tenant_members tm
                        WHERE tm.user_id = auth.uid() AND tm.tenant_id = messages.tenant_id));

DROP POLICY IF EXISTS messages_delete ON public.messages;
CREATE POLICY messages_delete ON public.messages FOR DELETE
    USING (EXISTS (SELECT 1 FROM public.tenant_members tm
                   WHERE tm.user_id = auth.uid() AND tm.tenant_id = messages.tenant_id));

-- consent_records: sem policy de DELETE, mas o UPDATE não restringe colunas e
-- as FKs ON DELETE CASCADE ainda apagam a linha. Não tratar como trilha
-- imutável até a correção do hardening (docs/LGPD.md §3).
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

-- meetings
DROP POLICY IF EXISTS meetings_select ON public.meetings;
CREATE POLICY meetings_select ON public.meetings FOR SELECT
    USING (EXISTS (SELECT 1 FROM public.tenant_members tm
                   WHERE tm.user_id = auth.uid() AND tm.tenant_id = meetings.tenant_id));

DROP POLICY IF EXISTS meetings_insert ON public.meetings;
CREATE POLICY meetings_insert ON public.meetings FOR INSERT
    WITH CHECK (EXISTS (SELECT 1 FROM public.tenant_members tm
                        WHERE tm.user_id = auth.uid() AND tm.tenant_id = meetings.tenant_id));

DROP POLICY IF EXISTS meetings_update ON public.meetings;
CREATE POLICY meetings_update ON public.meetings FOR UPDATE
    USING (EXISTS (SELECT 1 FROM public.tenant_members tm
                   WHERE tm.user_id = auth.uid() AND tm.tenant_id = meetings.tenant_id))
    WITH CHECK (EXISTS (SELECT 1 FROM public.tenant_members tm
                        WHERE tm.user_id = auth.uid() AND tm.tenant_id = meetings.tenant_id));

DROP POLICY IF EXISTS meetings_delete ON public.meetings;
CREATE POLICY meetings_delete ON public.meetings FOR DELETE
    USING (EXISTS (SELECT 1 FROM public.tenant_members tm
                   WHERE tm.user_id = auth.uid() AND tm.tenant_id = meetings.tenant_id));

-- agent_jobs
DROP POLICY IF EXISTS agent_jobs_select ON public.agent_jobs;
CREATE POLICY agent_jobs_select ON public.agent_jobs FOR SELECT
    USING (EXISTS (SELECT 1 FROM public.tenant_members tm
                   WHERE tm.user_id = auth.uid() AND tm.tenant_id = agent_jobs.tenant_id));

DROP POLICY IF EXISTS agent_jobs_insert ON public.agent_jobs;
CREATE POLICY agent_jobs_insert ON public.agent_jobs FOR INSERT
    WITH CHECK (EXISTS (SELECT 1 FROM public.tenant_members tm
                        WHERE tm.user_id = auth.uid() AND tm.tenant_id = agent_jobs.tenant_id));

DROP POLICY IF EXISTS agent_jobs_update ON public.agent_jobs;
CREATE POLICY agent_jobs_update ON public.agent_jobs FOR UPDATE
    USING (EXISTS (SELECT 1 FROM public.tenant_members tm
                   WHERE tm.user_id = auth.uid() AND tm.tenant_id = agent_jobs.tenant_id))
    WITH CHECK (EXISTS (SELECT 1 FROM public.tenant_members tm
                        WHERE tm.user_id = auth.uid() AND tm.tenant_id = agent_jobs.tenant_id));

DROP POLICY IF EXISTS agent_jobs_delete ON public.agent_jobs;
CREATE POLICY agent_jobs_delete ON public.agent_jobs FOR DELETE
    USING (EXISTS (SELECT 1 FROM public.tenant_members tm
                   WHERE tm.user_id = auth.uid() AND tm.tenant_id = agent_jobs.tenant_id));

-- activity_events
DROP POLICY IF EXISTS activity_events_select ON public.activity_events;
CREATE POLICY activity_events_select ON public.activity_events FOR SELECT
    USING (EXISTS (SELECT 1 FROM public.tenant_members tm
                   WHERE tm.user_id = auth.uid() AND tm.tenant_id = activity_events.tenant_id));

DROP POLICY IF EXISTS activity_events_insert ON public.activity_events;
CREATE POLICY activity_events_insert ON public.activity_events FOR INSERT
    WITH CHECK (EXISTS (SELECT 1 FROM public.tenant_members tm
                        WHERE tm.user_id = auth.uid() AND tm.tenant_id = activity_events.tenant_id));

DROP POLICY IF EXISTS activity_events_update ON public.activity_events;
CREATE POLICY activity_events_update ON public.activity_events FOR UPDATE
    USING (EXISTS (SELECT 1 FROM public.tenant_members tm
                   WHERE tm.user_id = auth.uid() AND tm.tenant_id = activity_events.tenant_id))
    WITH CHECK (EXISTS (SELECT 1 FROM public.tenant_members tm
                        WHERE tm.user_id = auth.uid() AND tm.tenant_id = activity_events.tenant_id));

DROP POLICY IF EXISTS activity_events_delete ON public.activity_events;
CREATE POLICY activity_events_delete ON public.activity_events FOR DELETE
    USING (EXISTS (SELECT 1 FROM public.tenant_members tm
                   WHERE tm.user_id = auth.uid() AND tm.tenant_id = activity_events.tenant_id));

-- -----------------------------------------------------------------------------
-- Site admin — tabelas próprias
-- -----------------------------------------------------------------------------
-- admin_users: o usuário só vê a própria entrada; escrita apenas por SQL do dono.
DROP POLICY IF EXISTS admin_users_select ON public.admin_users;
CREATE POLICY admin_users_select ON public.admin_users FOR SELECT
    USING (user_id = auth.uid());

-- saas_opportunities: somente administradores do site.
DROP POLICY IF EXISTS saas_opportunities_select ON public.saas_opportunities;
CREATE POLICY saas_opportunities_select ON public.saas_opportunities FOR SELECT
    USING (public.is_admin());

DROP POLICY IF EXISTS saas_opportunities_insert ON public.saas_opportunities;
CREATE POLICY saas_opportunities_insert ON public.saas_opportunities FOR INSERT
    WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS saas_opportunities_update ON public.saas_opportunities;
CREATE POLICY saas_opportunities_update ON public.saas_opportunities FOR UPDATE
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS saas_opportunities_delete ON public.saas_opportunities;
CREATE POLICY saas_opportunities_delete ON public.saas_opportunities FOR DELETE
    USING (public.is_admin());

-- -----------------------------------------------------------------------------
-- Site admin — políticas adicionais (somam-se às atuais, não as enfraquecem)
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS tenants_admin_select ON public.tenants;
CREATE POLICY tenants_admin_select ON public.tenants FOR SELECT
    USING (public.is_admin());

DROP POLICY IF EXISTS tenants_admin_update ON public.tenants;
CREATE POLICY tenants_admin_update ON public.tenants FOR UPDATE
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS tenant_settings_admin_select ON public.tenant_settings;
CREATE POLICY tenant_settings_admin_select ON public.tenant_settings FOR SELECT
    USING (public.is_admin());

DROP POLICY IF EXISTS tenant_settings_admin_update ON public.tenant_settings;
CREATE POLICY tenant_settings_admin_update ON public.tenant_settings FOR UPDATE
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS company_profiles_admin_select ON public.company_profiles;
CREATE POLICY company_profiles_admin_select ON public.company_profiles FOR SELECT
    USING (public.is_admin());

DROP POLICY IF EXISTS company_profiles_admin_update ON public.company_profiles;
CREATE POLICY company_profiles_admin_update ON public.company_profiles FOR UPDATE
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS integrations_admin_select ON public.integrations;
CREATE POLICY integrations_admin_select ON public.integrations FOR SELECT
    USING (public.is_admin());

DROP POLICY IF EXISTS integrations_admin_update ON public.integrations;
CREATE POLICY integrations_admin_update ON public.integrations FOR UPDATE
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS leads_admin_select ON public.leads;
CREATE POLICY leads_admin_select ON public.leads FOR SELECT
    USING (public.is_admin());

DROP POLICY IF EXISTS leads_admin_update ON public.leads;
CREATE POLICY leads_admin_update ON public.leads FOR UPDATE
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS messages_admin_select ON public.messages;
CREATE POLICY messages_admin_select ON public.messages FOR SELECT
    USING (public.is_admin());

DROP POLICY IF EXISTS messages_admin_update ON public.messages;
CREATE POLICY messages_admin_update ON public.messages FOR UPDATE
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

-- Admin lê a trilha de consentimento; continua sem UPDATE/DELETE global.
DROP POLICY IF EXISTS consent_records_admin_select ON public.consent_records;
CREATE POLICY consent_records_admin_select ON public.consent_records FOR SELECT
    USING (public.is_admin());

DROP POLICY IF EXISTS meetings_admin_select ON public.meetings;
CREATE POLICY meetings_admin_select ON public.meetings FOR SELECT
    USING (public.is_admin());

DROP POLICY IF EXISTS meetings_admin_update ON public.meetings;
CREATE POLICY meetings_admin_update ON public.meetings FOR UPDATE
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS activity_events_admin_select ON public.activity_events;
CREATE POLICY activity_events_admin_select ON public.activity_events FOR SELECT
    USING (public.is_admin());

DROP POLICY IF EXISTS activity_events_admin_update ON public.activity_events;
CREATE POLICY activity_events_admin_update ON public.activity_events FOR UPDATE
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS agent_jobs_admin_select ON public.agent_jobs;
CREATE POLICY agent_jobs_admin_select ON public.agent_jobs FOR SELECT
    USING (public.is_admin());

DROP POLICY IF EXISTS agent_jobs_admin_update ON public.agent_jobs;
CREATE POLICY agent_jobs_admin_update ON public.agent_jobs FOR UPDATE
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

-- -----------------------------------------------------------------------------
-- Notas de segurança
-- -----------------------------------------------------------------------------
-- Acesso de admin é global por desenho: as policies _admin_select/_admin_update
-- se somam às políticas de tenant (RLS é permissiva, com OR), sem enfraquecer o
-- isolamento dos demais usuários. A chave de serviço nunca vai para o navegador:
-- fica no backend e só é usada onde o contrato exigir operação fora da sessão.
-- shortcut: is_admin() depende de o dono da função não estar sujeito a RLS em admin_users (padrão no Supabase), atualizar se FORCE ROW LEVEL SECURITY for ativado nessa tabela.
-- Fim do schema.

-- -----------------------------------------------------------------------------
-- Integridade multi-tenant (ver migrations/20261202191000_...)
-- FK composta impede mensagem/reunião referenciando lead de outro tenant.
-- -----------------------------------------------------------------------------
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

ALTER TABLE public.consent_records
    DROP CONSTRAINT IF EXISTS consent_records_lead_id_fkey;
ALTER TABLE public.consent_records
    DROP CONSTRAINT IF EXISTS consent_records_lead_tenant_fkey;
ALTER TABLE public.consent_records
    ADD CONSTRAINT consent_records_lead_tenant_fkey
    FOREIGN KEY (lead_id, tenant_id)
    REFERENCES public.leads (id, tenant_id)
    ON DELETE CASCADE;
