import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(url && anonKey);

// Cliente navegador: as políticas RLS do schema fazem o isolamento por tenant.
export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(url as string, anonKey as string, {
      auth: { persistSession: true, autoRefreshToken: true },
    })
  : null;

// "Conectado" aqui significa apenas que o cliente Supabase está configurado.
// O acesso a dado depende de sessão e é barrado pela RLS.
export const hasDataConnection = isSupabaseConfigured;

// O tenant vem do vínculo do usuário autenticado (tenant_members). O filtro
// por tenant_id continua em cada query, mas a barreira final é a RLS.
let tenantCache: { userId: string; tenantId: string | null } | null = null;

export async function getTenantId(): Promise<string | null> {
  if (!supabase) return null;

  const {
    data: { session },
  } = await supabase.auth.getSession();
  const user = session?.user;
  if (!user) {
    tenantCache = null;
    return null;
  }
  if (tenantCache?.userId === user.id) return tenantCache.tenantId;

  const { data, error } = await supabase
    .from('tenant_members')
    .select('tenant_id')
    .eq('user_id', user.id)
    .order('role', { ascending: false })
    .limit(1)
    .maybeSingle();

  const tenantId = error || !data ? null : (data as { tenant_id: string }).tenant_id;
  tenantCache = { userId: user.id, tenantId };
  return tenantId;
}

export async function getCurrentUserId(): Promise<string | null> {
  if (!supabase) return null;
  const {
    data: { session },
  } = await supabase.auth.getSession();
  return session?.user.id ?? null;
}
