import { getTenantId, supabase } from '../supabase';
import type { ActivityEvent } from '../types';

export async function listActivityEvents(): Promise<ActivityEvent[]> {
  const tenantId = getTenantId();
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
