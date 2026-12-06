import { getTenantId, supabase } from '../supabase';
import type { Meeting } from '../types';

export async function listMeetings(): Promise<Meeting[]> {
  const tenantId = await getTenantId();
  if (!supabase || !tenantId) return [];

  const { data, error } = await supabase
    .from('meetings')
    .select('*')
    .eq('tenant_id', tenantId)
    .order('starts_at', { ascending: true });

  if (error || !data) return [];
  return data as Meeting[];
}
