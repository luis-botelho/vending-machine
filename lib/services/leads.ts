import { getCurrentUserId, getTenantId, supabase } from '../supabase';
import type { Lead, LeadInput, LeadStage, LeadUpdate } from '../types';

export async function listLeads(): Promise<Lead[]> {
  const tenantId = await getTenantId();
  if (!supabase || !tenantId) return [];

  const { data, error } = await supabase
    .from('leads')
    .select('*')
    .eq('tenant_id', tenantId)
    .order('created_at', { ascending: false });

  if (error || !data) return [];
  return data as Lead[];
}

export async function createLead(input: LeadInput): Promise<Lead | null> {
  const tenantId = await getTenantId();
  const name = input.name.trim();
  if (!supabase || !tenantId || !name) return null;

  const { data, error } = await supabase
    .from('leads')
    .insert({
      tenant_id: tenantId,
      name,
      company: input.company?.trim() || null,
      channel: input.channel?.trim() || null,
      notes: input.notes?.trim() || null,
    })
    .select('*')
    .single();

  if (error || !data) return null;
  return data as Lead;
}

export async function updateLead(leadId: string, input: LeadUpdate): Promise<boolean> {
  const tenantId = await getTenantId();
  if (!supabase || !tenantId || !leadId) return false;

  const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (input.name !== undefined) {
    const name = input.name.trim();
    if (!name) return false;
    patch.name = name;
  }
  if (input.company !== undefined) patch.company = input.company?.trim() || null;
  if (input.channel !== undefined) patch.channel = input.channel?.trim() || null;
  if (input.notes !== undefined) patch.notes = input.notes?.trim() || null;

  const { error } = await supabase
    .from('leads')
    .update(patch)
    .eq('tenant_id', tenantId)
    .eq('id', leadId);

  return !error;
}

export async function updateLeadStage(leadId: string, stage: LeadStage): Promise<boolean> {
  const tenantId = await getTenantId();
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
  const tenantId = await getTenantId();
  const userId = await getCurrentUserId();
  if (!supabase || !tenantId || !userId) return false;

  const { error } = await supabase
    .from('leads')
    .update({ owner_user_id: userId, updated_at: new Date().toISOString() })
    .eq('tenant_id', tenantId)
    .eq('id', leadId);

  return !error;
}
