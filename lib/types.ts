// Contrato alinhado a supabase/schema.sql. Tipos espelham as colunas das tabelas.

export type Tenant = {
  id: string;
  name: string;
  owner_id: string;
  created_at: string;
};

export type TenantMember = {
  user_id: string;
  tenant_id: string;
  role: 'owner' | 'admin' | 'member';
};

export type CompanyProfile = {
  tenant_id: string;
  name: string | null;
  product: string | null;
  ticket_medio: number | null;
  icp: { niche?: string; size?: string; location?: string };
  dores: string[];
  objecoes: string[];
  tom_voz: string | null;
  updated_at: string;
};

export type CompanyProfileInput = {
  name: string;
  product: string;
  ticket_medio: number | null;
  icp: { niche: string; size: string; location: string };
  dores: string[];
  objecoes: string[];
  tom_voz: string;
};

export type TenantSettings = {
  tenant_id: string;
  is_active: boolean;
  daily_limit: number;
  window_start: string;
  window_end: string;
  channels: Record<string, boolean>;
};

export type IntegrationStatus = 'connected' | 'disconnected' | 'error';

// `kind` é texto livre no banco. O sufixo após ":" identifica o provedor
// escolhido na tela; o prefixo agrupa o canal exibido no card.
export type IntegrationKind =
  | 'google_calendar'
  | 'whatsapp:evolution'
  | 'whatsapp:z-api'
  | 'whatsapp:meta'
  | 'email:gmail'
  | 'email:smtp'
  | 'voice';

export type Integration = {
  id: string;
  tenant_id: string;
  kind: IntegrationKind | string;
  status: IntegrationStatus;
  // Referência de segredo no Vault, nunca o segredo em claro.
  secret_ref: string | null;
  updated_at: string;
};

export type LeadStage =
  | 'encontrado'
  | 'abordado'
  | 'em_conversa'
  | 'reuniao_marcada'
  | 'descartado';

export type Lead = {
  id: string;
  tenant_id: string;
  name: string;
  company: string | null;
  channel: string | null;
  stage: LeadStage;
  notes: string | null;
  owner_user_id: string | null;
  created_at: string;
  updated_at: string;
};

export type LeadInput = {
  name: string;
  company?: string | null;
  channel?: string | null;
  notes?: string | null;
};

export type LeadUpdate = Partial<LeadInput>;

export type Message = {
  id: string;
  tenant_id: string;
  lead_id: string;
  direction: 'in' | 'out';
  channel: string | null;
  body: string;
  created_at: string;
};

export type Meeting = {
  id: string;
  tenant_id: string;
  lead_id: string;
  starts_at: string;
  ends_at: string;
  title: string | null;
  meet_url: string | null;
  summary: string | null;
};

export type AgentJobStatus = 'pending' | 'running' | 'done' | 'failed';

export type AgentJob = {
  id: string;
  tenant_id: string;
  status: AgentJobStatus;
  action_type: string;
  payload: Record<string, unknown>;
  logs: string;
  created_at: string;
  updated_at: string;
};

export type ActivityLevel = 'info' | 'success' | 'warning' | 'error';

export type ActivityEvent = {
  id: string;
  tenant_id: string;
  message: string;
  level: ActivityLevel;
  created_at: string;
};

export type DashboardMetrics = {
  leadsFound: number;
  messagesSent: number;
  answersReceived: number;
  meetingsBooked: number;
  approachesToday: number;
};

// Tipos aditivos para a área do dono. Campos sem linha de configuração ficam
// null: a UI exibe "—" em vez de inventar valor padrão.
export type AdminTenant = {
  id: string;
  name: string;
  created_at: string;
  is_active: boolean | null;
  daily_limit: number | null;
  window_start: string | null;
  window_end: string | null;
};

export type AdminTenantSettingsPatch = {
  is_active?: boolean;
  daily_limit?: number;
};

export type OpportunityStage =
  | 'novo'
  | 'qualificado'
  | 'proposta'
  | 'negociacao'
  | 'fechado'
  | 'perdido';

export type Opportunity = {
  id: string;
  company_name: string;
  contact_name: string | null;
  email: string | null;
  stage: OpportunityStage;
  value: number | null;
  notes: string | null;
  next_follow_up_at: string | null;
  created_at: string;
  updated_at: string;
};

export type OpportunityInput = {
  company_name: string;
  contact_name?: string | null;
  email?: string | null;
  value?: number | null;
  next_follow_up_at?: string | null;
  notes?: string | null;
};

// Consentimento para outbound. Cada linha é uma manifestação: nunca se
// sobrescreve o histórico (ônus da prova é do controlador, LGPD art. 8º §2º).
export type ConsentPurpose = 'whatsapp' | 'email' | 'voz';

export type ConsentRecord = {
  id: string;
  tenant_id: string;
  lead_id: string;
  purpose: ConsentPurpose;
  granted: boolean;
  source: string;
  policy_version: string;
  created_at: string;
  revoked_at: string | null;
};

// tenant_id vem de getTenantId() (sessão via tenant_members); created_at vem do
// banco. policy_version cai na constante do app se omitida.
export type ConsentInput = {
  lead_id: string;
  purpose: ConsentPurpose;
  granted: boolean;
  source: string;
  policy_version?: string;
};
