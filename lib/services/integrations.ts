import { getTenantId, supabase } from '../supabase';
import type { Integration, IntegrationKind, IntegrationStatus } from '../types';

function normalizeStatus(value: unknown): IntegrationStatus {
  return value === 'connected' || value === 'error' ? value : 'disconnected';
}

export async function listIntegrations(): Promise<Integration[]> {
  const tenantId = await getTenantId();
  if (!supabase || !tenantId) return [];

  const { data, error } = await supabase
    .from('integrations')
    .select('*')
    .eq('tenant_id', tenantId)
    .order('updated_at', { ascending: false });

  if (error || !data) return [];

  return (data as Record<string, unknown>[]).map((row) => ({
    id: String(row.id),
    tenant_id: tenantId,
    kind: String(row.kind),
    status: normalizeStatus(row.status),
    secret_ref: typeof row.secret_ref === 'string' ? row.secret_ref : null,
    updated_at: typeof row.updated_at === 'string' ? row.updated_at : '',
  }));
}

// TODO(OAuth): fluxo de autorização ainda sem contrato. A chamada registra a
// intenção como `disconnected` e nunca grava token nem marca a conexão como
// pronta. Nenhum nome de provedor aqui implica integração nativa verificada.
export async function requestConnection(kind: IntegrationKind): Promise<boolean> {
  const tenantId = await getTenantId();
  if (!supabase || !tenantId) return false;

  const { data: existing } = await supabase
    .from('integrations')
    .select('id')
    .eq('tenant_id', tenantId)
    .eq('kind', kind)
    .maybeSingle();

  const payload = { tenant_id: tenantId, kind, status: 'disconnected' as const, secret_ref: null };

  const { error } = existing?.id
    ? await supabase.from('integrations').update(payload).eq('id', String(existing.id))
    : await supabase.from('integrations').insert(payload);

  return !error;
}

export async function testCalendarSync(): Promise<boolean> {
  const integrations = await listIntegrations();
  return integrations.some((item) => item.kind === 'google_calendar' && item.status === 'connected');
}
