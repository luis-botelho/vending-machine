import { getTenantId, supabase } from '../supabase';
import type { Message } from '../types';

export async function listMessages(leadId: string): Promise<Message[]> {
  const tenantId = await getTenantId();
  if (!supabase || !tenantId || !leadId) return [];

  const { data, error } = await supabase
    .from('messages')
    .select('*')
    .eq('tenant_id', tenantId)
    .eq('lead_id', leadId)
    .order('created_at', { ascending: true });

  if (error || !data) return [];
  return data as Message[];
}

export async function listTenantMessages(): Promise<Message[]> {
  const tenantId = await getTenantId();
  if (!supabase || !tenantId) return [];

  const { data, error } = await supabase
    .from('messages')
    .select('*')
    .eq('tenant_id', tenantId)
    .order('created_at', { ascending: true });

  if (error || !data) return [];
  return data as Message[];
}

// TODO(outbound): antes de chamar qualquer provedor é obrigatório verificar o
// consentimento registrado. Esta versão só grava a mensagem no histórico.
export async function appendManualMessage(leadId: string, body: string): Promise<boolean> {
  const tenantId = await getTenantId();
  if (!supabase || !tenantId || !leadId || !body.trim()) return false;

  const { data: lead } = await supabase
    .from('leads')
    .select('channel')
    .eq('tenant_id', tenantId)
    .eq('id', leadId)
    .maybeSingle();

  const { error } = await supabase.from('messages').insert({
    tenant_id: tenantId,
    lead_id: leadId,
    direction: 'out',
    channel: typeof lead?.channel === 'string' ? lead.channel : null,
    body: body.trim(),
  });

  return !error;
}
