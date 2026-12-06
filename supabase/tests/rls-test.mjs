// Teste de isolamento multi-tenant contra um Supabase local.
// Requer `supabase start` e SUPABASE_ANON_KEY no ambiente (supabase status).
// Cria dois usuários/tenants descartáveis; não usa dado real e não envia nada.
import { createClient } from '@supabase/supabase-js';

const url = process.env.SUPABASE_URL ?? 'http://127.0.0.1:54321';
const anonKey = process.env.SUPABASE_ANON_KEY;
if (!anonKey) {
  console.error('Defina SUPABASE_ANON_KEY (veja `supabase status`).');
  process.exit(1);
}

const tag = Date.now();
let passed = 0;
const failures = [];

function check(name, condition, detail = '') {
  if (condition) {
    passed += 1;
    console.log(`ok ${passed} - ${name}`);
  } else {
    failures.push(`${name}${detail ? ` (${detail})` : ''}`);
    console.error(`not ok - ${name}${detail ? ` (${detail})` : ''}`);
  }
}

async function newTenantUser(label) {
  const client = createClient(url, anonKey, { auth: { persistSession: false } });
  const email = `teste-${label}-${tag}@example.com`;
  const password = `Teste-${tag}-Aa1!`;
  const { data, error } = await client.auth.signUp({ email, password });
  if (error || !data.session) {
    throw new Error(`cadastro ${label}: ${error?.message ?? 'sem sessão'}`);
  }
  const { data: member, error: memberError } = await client
    .from('tenant_members')
    .select('tenant_id, role')
    .maybeSingle();
  if (memberError || !member) {
    throw new Error(`vínculo ${label}: ${memberError?.message ?? 'sem tenant'}`);
  }
  return { client, userId: data.user.id, tenantId: member.tenant_id, email, password };
}

const other = createClient(url, anonKey, { auth: { persistSession: false } });

const a = await newTenantUser('a');
const b = await newTenantUser('b');
check('tenant A tem owner', Boolean(a.tenantId), a.tenantId);
check('A e B em tenants diferentes', a.tenantId !== b.tenantId);

// 1. A cadastra lead.
const { data: lead, error: leadError } = await a.client
  .from('leads')
  .insert({
    tenant_id: a.tenantId,
    name: 'Lead de teste A',
    company: 'Empresa A',
    channel: 'Indicação',
    notes: 'Dor: teste. Próximo passo: retomar.',
  })
  .select('*')
  .single();
check('A cadastra lead', !leadError && lead?.tenant_id === a.tenantId, leadError?.message);

// 2. A qualifica e move o estágio.
const { data: updated, error: updateError } = await a.client
  .from('leads')
  .update({ notes: 'Qualificado por A', stage: 'em_conversa' })
  .eq('tenant_id', a.tenantId)
  .eq('id', lead.id)
  .select('stage, notes')
  .single();
check(
  'A qualifica e move estágio',
  !updateError && updated?.stage === 'em_conversa' && updated?.notes === 'Qualificado por A',
  updateError?.message,
);

// 3. A grava atividade e mensagem (registro manual, sem envio externo).
const activityInsert = await a.client.from('activity_events').insert({
  tenant_id: a.tenantId,
  message: 'Lead de teste A qualificado.',
  level: 'info',
});
check('A grava atividade', !activityInsert.error, activityInsert.error?.message);

const { data: message, error: messageError } = await a.client
  .from('messages')
  .insert({
    tenant_id: a.tenantId,
    lead_id: lead.id,
    direction: 'out',
    channel: 'Indicação',
    body: 'Resposta registrada manualmente.',
  })
  .select('id, body')
  .single();
check('A registra mensagem no histórico', !messageError && Boolean(message?.id), messageError?.message);

// 4. A enxerga o próprio histórico e a própria atividade.
const { data: aActivity } = await a.client.from('activity_events').select('id').eq('tenant_id', a.tenantId);
check('A lê a própria atividade', (aActivity ?? []).length >= 1);

// 5. B não lê o lead de A, nem filtrando pelo tenant de A.
const { data: bLeads } = await b.client.from('leads').select('id');
check('B não lê leads', (bLeads ?? []).length === 0);
const { data: bCrossRead } = await b.client.from('leads').select('id').eq('id', lead.id);
check('B não lê lead de A por id', (bCrossRead ?? []).length === 0);
const { data: bActivity } = await b.client.from('activity_events').select('id');
check('B não lê atividade de A', (bActivity ?? []).length === 0);
const { data: bMessages } = await b.client.from('messages').select('id');
check('B não lê mensagem de A', (bMessages ?? []).length === 0);

// 6. B não altera o lead de A.
const { data: bUpdate } = await b.client
  .from('leads')
  .update({ name: 'invadido' })
  .eq('id', lead.id)
  .select('id');
check('B não altera lead de A', (bUpdate ?? []).length === 0);

// 7. B não escreve no tenant de A.
const { error: bCrossInsert } = await b.client
  .from('leads')
  .insert({ tenant_id: a.tenantId, name: 'Lead cruzado' });
check('B não insere lead no tenant de A', Boolean(bCrossInsert), bCrossInsert?.message);
const { error: bCrossActivity } = await b.client
  .from('activity_events')
  .insert({ tenant_id: a.tenantId, message: 'atividade cruzada' });
check('B não insere atividade no tenant de A', Boolean(bCrossActivity), bCrossActivity?.message);
const { error: bCrossLeadMessage } = await b.client
  .from('messages')
  .insert({ tenant_id: b.tenantId, lead_id: lead.id, direction: 'out', body: 'mensagem cruzada' });
check(
  'B não registra mensagem apontando lead de A',
  Boolean(bCrossLeadMessage),
  bCrossLeadMessage?.message,
);

// 8. Consentimento: A registra, revoga e B não lê nem aponta para lead de A.
const { data: consent, error: consentError } = await a.client
  .from('consent_records')
  .insert({
    tenant_id: a.tenantId,
    lead_id: lead.id,
    purpose: 'whatsapp',
    granted: true,
    source: 'teste',
    policy_version: 'teste',
  })
  .select('id, granted, revoked_at')
  .single();
check('A registra consentimento', !consentError && consent?.granted === true, consentError?.message);

const { data: revoked, error: revokeError } = await a.client
  .from('consent_records')
  .update({ revoked_at: new Date().toISOString() })
  .eq('tenant_id', a.tenantId)
  .eq('id', consent.id)
  .select('id, revoked_at');
check('A revoga consentimento', !revokeError && (revoked ?? []).length === 1, revokeError?.message);

const { data: bConsents } = await b.client.from('consent_records').select('id');
check('B não lê consentimento de A', (bConsents ?? []).length === 0);

const { error: bCrossConsent } = await b.client.from('consent_records').insert({
  tenant_id: b.tenantId,
  lead_id: lead.id,
  purpose: 'whatsapp',
  granted: true,
  source: 'teste',
  policy_version: 'teste',
});
check(
  'B não registra consentimento apontando lead de A',
  Boolean(bCrossConsent),
  bCrossConsent?.message,
);

const { error: anonConsent } = await other.from('consent_records').insert({
  tenant_id: a.tenantId,
  lead_id: lead.id,
  purpose: 'email',
  granted: true,
  source: 'teste',
  policy_version: 'teste',
});
check('anônimo não registra consentimento', Boolean(anonConsent), anonConsent?.message);

// 9. Sem sessão não lê nem escreve.
const { data: anonLeads } = await other.from('leads').select('id');
check('anônimo não lê leads', (anonLeads ?? []).length === 0);
const { error: anonInsert } = await other
  .from('leads')
  .insert({ tenant_id: a.tenantId, name: 'Lead anônimo' });
check('anônimo não insere lead', Boolean(anonInsert), anonInsert?.message);

// 10. A enxerga só o próprio tenant e tem configurações padrão.
const { data: aTenants } = await a.client.from('tenants').select('id');
check('A lê só o próprio tenant', (aTenants ?? []).length === 1 && aTenants[0].id === a.tenantId);
const { data: aSettings } = await a.client
  .from('tenant_settings')
  .select('tenant_id, daily_limit')
  .maybeSingle();
check(
  'tenant novo nasce com configurações',
  aSettings?.tenant_id === a.tenantId && aSettings?.daily_limit === 30,
  aSettings ? '' : 'sem linha',
);

// Limpeza do dado de teste (mantém usuários locais).
await a.client.from('messages').delete().eq('lead_id', lead.id);
await a.client.from('activity_events').delete().eq('tenant_id', a.tenantId);
await a.client.from('leads').delete().eq('id', lead.id);
await a.client.auth.signOut();
await b.client.auth.signOut();

console.log(`\n${passed} ok, ${failures.length} falha(s)`);
if (failures.length > 0) {
  console.error('Falhas:', failures);
  process.exit(1);
}
