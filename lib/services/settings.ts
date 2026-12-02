import { getTenantId, supabase } from '../supabase';
import type { TenantSettings } from '../types';

type SettingsPatch = Partial<
  Pick<TenantSettings, 'is_active' | 'daily_limit' | 'window_start' | 'window_end' | 'channels'>
>;

export async function getTenantSettings(): Promise<TenantSettings | null> {
  const tenantId = await getTenantId();
  if (!supabase || !tenantId) return null;

  const { data, error } = await supabase
    .from('tenant_settings')
    .select('*')
    .eq('tenant_id', tenantId)
    .maybeSingle();

  if (error || !data) return null;

  const row = data as Record<string, unknown>;
  return {
    tenant_id: tenantId,
    is_active: Boolean(row.is_active),
    daily_limit: typeof row.daily_limit === 'number' ? row.daily_limit : 0,
    window_start: typeof row.window_start === 'string' ? row.window_start.slice(0, 5) : '',
    window_end: typeof row.window_end === 'string' ? row.window_end.slice(0, 5) : '',
    channels:
      row.channels && typeof row.channels === 'object'
        ? (row.channels as Record<string, boolean>)
        : {},
  };
}

export async function updateTenantSettings(patch: SettingsPatch): Promise<boolean> {
  const tenantId = await getTenantId();
  if (!supabase || !tenantId) return false;

  const { error } = await supabase
    .from('tenant_settings')
    .upsert({ tenant_id: tenantId, ...patch });

  return !error;
}
