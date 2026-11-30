import type { AuthError } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from './supabase';

export type AuthResult = { ok: true; needsConfirmation?: boolean } | { ok: false; message: string };

export const isAuthConfigured = isSupabaseConfigured;

const unavailable: AuthResult = {
  ok: false,
  message: 'Conexão pendente: configure o Supabase para entrar.',
};

const authMessages: Record<string, string> = {
  invalid_credentials: 'E-mail ou senha incorretos.',
  email_not_confirmed: 'Confirme seu e-mail antes de entrar.',
  user_already_exists: 'Já existe uma conta com este e-mail.',
  email_address_invalid: 'Informe um e-mail válido.',
  weak_password: 'Use uma senha mais forte.',
  signup_disabled: 'Cadastro indisponível no momento.',
  over_request_rate_limit: 'Muitas tentativas. Aguarde e tente de novo.',
};

function toMessage(error: AuthError | null): string {
  const fallback = 'Não foi possível concluir. Tente novamente.';
  if (!error?.code) return fallback;
  return authMessages[error.code] ?? fallback;
}

export async function signInWithPassword(email: string, password: string): Promise<AuthResult> {
  if (!supabase) return unavailable;
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  return error ? { ok: false, message: toMessage(error) } : { ok: true };
}

export async function signUp(email: string, password: string): Promise<AuthResult> {
  if (!supabase) return unavailable;
  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) return { ok: false, message: toMessage(error) };
  return { ok: true, needsConfirmation: !data.session };
}

export async function signOut(): Promise<AuthResult> {
  if (!supabase) return unavailable;
  const { error } = await supabase.auth.signOut();
  return error ? { ok: false, message: toMessage(error) } : { ok: true };
}

export async function getCurrentUser() {
  if (!supabase) return null;
  const { data } = await supabase.auth.getUser();
  return data.user ?? null;
}
