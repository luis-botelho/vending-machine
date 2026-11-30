import { supabase } from '../supabase';
import type { Opportunity, OpportunityInput, OpportunityStage } from '../types';
import { isAdmin } from './admin';

const STAGES: OpportunityStage[] = [
  'novo',
  'qualificado',
  'proposta',
  'negociacao',
  'fechado',
  'perdido',
];

function asStage(value: unknown): OpportunityStage | null {
  return STAGES.find((stage) => stage === value) ?? null;
}

function asNumber(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && value.trim()) {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return null;
}

function asText(value: unknown): string | null {
  return typeof value === 'string' && value.trim() ? value : null;
}

export async function listOpportunities(): Promise<Opportunity[] | null> {
  if (!(await isAdmin())) return [];

  const { data, error } = await supabase!
    .from('saas_opportunities')
    .select('*')
    .order('created_at', { ascending: false });

  if (error || !data) return null;

  return data.flatMap((row): Opportunity[] => {
    const stage = asStage(row.stage);
    if (!stage || typeof row.company_name !== 'string') return [];
    return [
      {
        id: String(row.id),
        company_name: row.company_name,
        contact_name: asText(row.contact_name),
        email: asText(row.email),
        stage,
        value: asNumber(row.value),
        notes: asText(row.notes),
        next_follow_up_at: asText(row.next_follow_up_at),
        created_at: asText(row.created_at) ?? '',
        updated_at: asText(row.updated_at) ?? '',
      },
    ];
  });
}

export async function createOpportunity(input: OpportunityInput): Promise<boolean> {
  if (!(await isAdmin())) return false;

  const companyName = input.company_name?.trim();
  if (!companyName) return false;

  const value = asNumber(input.value);
  if (value !== null && value < 0) return false;

  let nextFollowUp: string | null = null;
  if (input.next_follow_up_at) {
    const parsed = new Date(input.next_follow_up_at);
    if (Number.isNaN(parsed.getTime())) return false;
    nextFollowUp = parsed.toISOString();
  }

  const { error } = await supabase!.from('saas_opportunities').insert({
    company_name: companyName,
    contact_name: input.contact_name?.trim() || null,
    email: input.email?.trim() || null,
    value,
    notes: input.notes?.trim() || null,
    next_follow_up_at: nextFollowUp,
    stage: 'novo' satisfies OpportunityStage,
  });

  return !error;
}

export async function updateOpportunityStage(
  id: string,
  stage: OpportunityStage,
): Promise<boolean> {
  if (!id || asStage(stage) !== stage || !(await isAdmin())) return false;

  const { data, error } = await supabase!
    .from('saas_opportunities')
    .update({ stage, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select('id');

  return !error && (data?.length ?? 0) > 0;
}
