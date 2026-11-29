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

// TODO(auth): substituir pela leitura do tenant da sessão autenticada quando
// o contrato de auth for fechado. Sem isso, nenhuma consulta é emitida.
export function getTenantId(): string | null {
  return process.env.NEXT_PUBLIC_TENANT_ID || null;
}

export const hasDataConnection = isSupabaseConfigured && Boolean(getTenantId());

// TODO(auth): trocar pelo usuário autenticado ao ligar o fluxo de sessão.
export async function getCurrentUserId(): Promise<string | null> {
  if (!supabase) return null;
  const { data } = await supabase.auth.getUser();
  return data.user?.id ?? null;
}
