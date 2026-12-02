import { getTenantId, supabase } from '../supabase';
import type { CompanyProfile, CompanyProfileInput, Tenant } from '../types';

function asStringArray(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === 'string')
    : [];
}

function asIcp(value: unknown): CompanyProfile['icp'] {
  if (!value || typeof value !== 'object') return {};
  const raw = value as Record<string, unknown>;
  return {
    niche: typeof raw.niche === 'string' ? raw.niche : undefined,
    size: typeof raw.size === 'string' ? raw.size : undefined,
    location: typeof raw.location === 'string' ? raw.location : undefined,
  };
}

export async function getCurrentTenant(): Promise<Tenant | null> {
  const tenantId = await getTenantId();
  if (!supabase || !tenantId) return null;

  const { data, error } = await supabase
    .from('tenants')
    .select('id, name, owner_id, created_at')
    .eq('id', tenantId)
    .maybeSingle();

  if (error || !data) return null;
  return data as Tenant;
}

export async function getCompanyProfile(): Promise<CompanyProfile | null> {
  const tenantId = await getTenantId();
  if (!supabase || !tenantId) return null;

  const { data, error } = await supabase
    .from('company_profiles')
    .select('*')
    .eq('tenant_id', tenantId)
    .maybeSingle();

  if (error || !data) return null;

  const row = data as Record<string, unknown>;
  return {
    tenant_id: tenantId,
    name: typeof row.name === 'string' ? row.name : null,
    product: typeof row.product === 'string' ? row.product : null,
    ticket_medio: typeof row.ticket_medio === 'number' ? row.ticket_medio : null,
    icp: asIcp(row.icp),
    dores: asStringArray(row.dores),
    objecoes: asStringArray(row.objecoes),
    tom_voz: typeof row.tom_voz === 'string' ? row.tom_voz : null,
    updated_at: typeof row.updated_at === 'string' ? row.updated_at : '',
  };
}

export async function saveCompanyProfile(input: CompanyProfileInput): Promise<boolean> {
  const tenantId = await getTenantId();
  if (!supabase || !tenantId) return false;

  const { error } = await supabase.from('company_profiles').upsert({
    tenant_id: tenantId,
    name: input.name,
    product: input.product,
    ticket_medio: input.ticket_medio,
    icp: input.icp,
    dores: input.dores,
    objecoes: input.objecoes,
    tom_voz: input.tom_voz,
  });

  return !error;
}
