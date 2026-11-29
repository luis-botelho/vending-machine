import { getCurrentUserId, getTenantId, supabase } from '../supabase';
import type { Lead, LeadStage } from '../types';

export async function listLeads(): Promise<Lead[]> {
  const tenantId = getTenantId();
  if (!supabase || !tenantId) return [];

  const { data, error } = await supabase
    .from('leads')
    .select('*')
    .eq('tenant_id', tenantId)
    .order('created_at', { ascending: false });

  if (error || !data) return [];
  return data as Lead[];
}

export async function updateLeadStage(leadId: string, stage: LeadStage): Promise<boolean> {
  const tenantId = getTenantId();
  if (!supabase || !tenantId) return false;

  const { error } = await supabase
    .from('leads')
    .update({ stage, updated_at: new Date().toISOString() })
    .eq('tenant_id', tenantId)
    .eq('id', leadId);

  return !error;
}

// TODO(auth): vincular o usuário da sessão ao lead assumido. Sem sessão, a
// assunção fica apenas no estado local da tela e não é persistida.
export async function claimLead(leadId: string): Promise<boolean> {
  const tenantId = getTenantId();
  const userId = await getCurrentUserId();
  if (!supabase || !tenantId || !userId) return false;

  const { error } = await supabase
    .from('leads')
    .update({ owner_user_id: userId, updated_at: new Date().toISOString() })
    .eq('tenant_id', tenantId)
    .eq('id', leadId);

  return !error;
}
