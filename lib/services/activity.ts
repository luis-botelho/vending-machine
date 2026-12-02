import { getTenantId, supabase } from '../supabase';
import type { ActivityEvent, ActivityLevel } from '../types';

export async function listActivityEvents(): Promise<ActivityEvent[]> {
  const tenantId = await getTenantId();
  if (!supabase || !tenantId) return [];

  const { data, error } = await supabase
    .from('activity_events')
    .select('*')
    .eq('tenant_id', tenantId)
    .order('created_at', { ascending: false })
    .limit(20);

  if (error || !data) return [];
  return data as ActivityEvent[];
}

export async function logActivity(
  message: string,
  level: ActivityLevel = 'info',
): Promise<boolean> {
  const tenantId = await getTenantId();
  if (!supabase || !tenantId || !message.trim()) return false;

  const { error } = await supabase.from('activity_events').insert({
    tenant_id: tenantId,
    message: message.trim(),
    level,
  });

  return !error;
}
