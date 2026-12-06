import { POLICY_VERSION } from '../privacy';
import { getCurrentUserId, getTenantId, supabase } from '../supabase';
import type { ConsentInput, ConsentPurpose, ConsentRecord } from '../types';

const PURPOSES: readonly ConsentPurpose[] = ['whatsapp', 'email', 'voz'];

export async function listConsents(leadId: string): Promise<ConsentRecord[]> {
  const tenantId = await getTenantId();
  if (!supabase || !tenantId || !leadId || !(await getCurrentUserId())) return [];

  const { data, error } = await supabase
    .from('consent_records')
    .select('*')
    .eq('tenant_id', tenantId)
    .eq('lead_id', leadId)
    .order('created_at', { ascending: false });

  if (error || !data) return [];
  return data as ConsentRecord[];
}

// Sempre insere linha nova: sobrescrever apagaria a prova da manifestação anterior.
export async function recordConsent(input: ConsentInput): Promise<boolean> {
  const tenantId = await getTenantId();
  if (!supabase || !tenantId || !(await getCurrentUserId())) return false;
  if (!input || typeof input.granted !== 'boolean' || !PURPOSES.includes(input.purpose)) {
    return false;
  }

  const leadId = input.lead_id?.trim();
  const source = input.source?.trim();
  const policyVersion = input.policy_version?.trim() || POLICY_VERSION;
  if (!leadId || !source) return false;

  // A policy cobre tenant_id, não lead_id: confirma que o lead é do mesmo tenant.
  const { data: lead } = await supabase
    .from('leads')
    .select('id')
    .eq('tenant_id', tenantId)
    .eq('id', leadId)
    .maybeSingle();
  if (!lead) return false;

  const { error } = await supabase.from('consent_records').insert({
    tenant_id: tenantId,
    lead_id: leadId,
    purpose: input.purpose,
    granted: input.granted,
    source,
    policy_version: policyVersion,
  });

  return !error;
}

// Revogação gratuita e fácil (art. 8º §5º): marca a linha, nunca a apaga.
// shortcut: revoked_at usa o relógio do cliente; trocar por now() no banco via
// RPC no hardening de consentimento (ver docs/LGPD.md §3).
export async function revokeConsent(consentId: string): Promise<boolean> {
  const tenantId = await getTenantId();
  if (!supabase || !tenantId || !consentId || !(await getCurrentUserId())) return false;

  const { data, error } = await supabase
    .from('consent_records')
    .update({ revoked_at: new Date().toISOString() })
    .eq('tenant_id', tenantId)
    .eq('id', consentId)
    .is('revoked_at', null)
    .select('id');

  return !error && (data?.length ?? 0) > 0;
}
