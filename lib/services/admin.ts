import { getCurrentUserId, supabase } from '../supabase';
import type { AdminTenant, AdminTenantSettingsPatch } from '../types';

// Toda leitura/escrita depende da RPC is_admin(). Sem cliente, sessão ou
// permissão, o serviço não consulta nada e devolve vazio/false.
export async function isAdmin(): Promise<boolean> {
  if (!supabase) return false;

  const userId = await getCurrentUserId();
  if (!userId) return false;

  const { data, error } = await supabase.rpc('is_admin');
  return !error && data === true;
}

function asString(value: unknown): string | null {
  return typeof value === 'string' && value.trim() ? value : null;
}

function asNumber(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && value.trim()) {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return null;
}

export async function listAdminTenants(): Promise<AdminTenant[] | null> {
  if (!(await isAdmin())) return [];

  const { data, error } = await supabase!
    .from('tenants')
    .select('id, name, created_at')
    .order('created_at', { ascending: false });

  if (error || !data) return null;

  const settingsResult = await supabase!
    .from('tenant_settings')
    .select('tenant_id, is_active, daily_limit, window_start, window_end');

  if (settingsResult.error || !settingsResult.data) return null;

  const settingsById = new Map(
    settingsResult.data.map((row) => [String(row.tenant_id), row] as const),
  );

  return data.map((row) => {
    const settings = settingsById.get(String(row.id));
    const limit = settings ? asNumber(settings.daily_limit) : null;
    return {
      id: String(row.id),
      name: asString(row.name) ?? 'Cliente sem nome',
      created_at: String(row.created_at ?? ''),
      is_active: settings ? Boolean(settings.is_active) : null,
      daily_limit: limit !== null && limit >= 0 ? Math.trunc(limit) : null,
      window_start: asString(settings?.window_start)?.slice(0, 5) ?? null,
      window_end: asString(settings?.window_end)?.slice(0, 5) ?? null,
    };
  });
}

export async function updateAdminTenantSettings(
  tenantId: string,
  patch: AdminTenantSettingsPatch,
): Promise<boolean> {
  if (!tenantId || !(await isAdmin())) return false;

  const update: AdminTenantSettingsPatch = {};
  if (patch.is_active !== undefined) update.is_active = patch.is_active;
  if (patch.daily_limit !== undefined) {
    const limit = asNumber(patch.daily_limit);
    if (limit === null || limit < 0 || !Number.isInteger(limit)) return false;
    update.daily_limit = limit;
  }
  if (Object.keys(update).length === 0) return false;

  const { data, error } = await supabase!
    .from('tenant_settings')
    .update(update)
    .eq('tenant_id', tenantId)
    .select('tenant_id');

  return !error && (data?.length ?? 0) > 0;
}
