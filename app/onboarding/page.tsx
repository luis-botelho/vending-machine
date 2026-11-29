'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { PageHeader, StatusPill } from '@/components/ui';
import { formatTicket, parseTicketToNumber, splitLines } from '@/lib/format';
import { hasDataConnection } from '@/lib/supabase';
import { getCompanyProfile, saveCompanyProfile } from '@/lib/services/tenants';
import type { CompanyProfile } from '@/lib/types';

const tones = ['Consultivo e Direto', 'Técnico Executivo', 'Amigável e Próximo', 'Provocativo'];

const emptyForm = {
  company: '',
  ticket: '',
  product: '',
  niche: '',
  size: '',
  location: '',
  pains: '',
  objections: '',
  tone: tones[0],
};

type FormState = typeof emptyForm;

const inputClass =
  'w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none transition-colors duration-state-change';
const smallInputClass =
  'w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-body-sm text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none';
const toneIdle =
  'tone-btn px-3 py-1.5 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:bg-light-surface-container-low font-label text-label-md cursor-pointer';
const toneActive =
  'tone-btn px-3 py-1.5 rounded-full border border-light-primary bg-light-secondary-container/70 text-light-primary font-label text-label-md cursor-pointer';

function profileToForm(profile: CompanyProfile): FormState {
  return {
    company: profile.name ?? '',
    ticket: formatTicket(profile.ticket_medio),
    product: profile.product ?? '',
    niche: profile.icp.niche ?? '',
    size: profile.icp.size ?? '',
    location: profile.icp.location ?? '',
    pains: profile.dores.join('\n'),
    objections: profile.objecoes.join('\n'),
    tone: profile.tom_voz ?? tones[0],
  };
}

function previewText(form: FormState): string {
  return `# COMPANY_CONTEXT.md
empresa: "${form.company}"
ticket_medio: "${form.ticket}"
oferta: "${form.product}"

## icp_target
nicho: "${form.niche}"
porte: "${form.size}"
regiao: "${form.location}"

## agency_agents_persona
tom_de_voz: "${form.tone}"
objetivo_primario: "Qualificar dor e agendar reunião no Google Meet"
max_followups: 3`;
}

export default function OnboardingPage() {
  const [form, setForm] = useState<FormState>(emptyForm);
  const [synced, setSynced] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    getCompanyProfile().then((profile) => {
      if (!mounted || !profile) return;
      setForm(profileToForm(profile));
      setSynced(true);
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!feedback) return;
    const timer = window.setTimeout(() => setFeedback(null), 3000);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  const setField = (field: keyof FormState) => (event: { target: { value: string } }) =>
    setForm((current) => ({ ...current, [field]: event.target.value }));

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const saved = await saveCompanyProfile({
      name: form.company,
      product: form.product,
      ticket_medio: parseTicketToNumber(form.ticket),
      icp: { niche: form.niche, size: form.size, location: form.location },
      dores: splitLines(form.pains),
      objecoes: splitLines(form.objections),
      tom_voz: form.tone,
    });
    setSynced(saved);
    setFeedback(
      saved
        ? 'DNA salvo e contexto regenerado com sucesso.'
        : 'Conexão pendente: DNA não persistido. Preencha o ambiente para salvar.',
    );
  }

  return (
    <>
      <PageHeader
        title="Onboarding / DNA da Empresa"
        description="Configure a moeda da Vending Machine: estes dados alimentam o contexto e a persona do agente autônomo."
      >
        <StatusPill tone={synced && hasDataConnection ? 'success' : 'neutral'}>
          {synced && hasDataConnection ? 'Contexto Sincronizado' : 'Conexão pendente'}
        </StatusPill>
      </PageHeader>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-lg items-start">
        <form
          id="dna-form"
          onSubmit={handleSubmit}
          className="xl:col-span-7 flex flex-col gap-gutter-lg bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">Nome da Empresa</span>
              <input id="field-company" type="text" value={form.company} onChange={setField('company')} className={inputClass} />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">Ticket Médio</span>
              <input
                id="field-ticket"
                type="text"
                value={form.ticket}
                onChange={setField('ticket')}
                className={`${inputClass} tabular-nums`}
              />
            </label>
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface">O que vende (Produto ou Serviço)</span>
            <textarea
              id="field-product"
              rows={2}
              value={form.product}
              onChange={setField('product')}
              className={inputClass}
            />
          </label>

          <fieldset className="p-gutter-md rounded-md bg-light-surface-container-low border border-light-outline-variant/60 flex flex-col gap-gutter-md">
            <legend className="font-title text-title-sm text-light-on-surface px-1">Perfil de Cliente Ideal (ICP)</legend>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface-variant">Nicho</span>
                <input id="field-niche" type="text" value={form.niche} onChange={setField('niche')} className={smallInputClass} />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface-variant">Tamanho</span>
                <input id="field-size" type="text" value={form.size} onChange={setField('size')} className={smallInputClass} />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface-variant">Localização</span>
                <input id="field-location" type="text" value={form.location} onChange={setField('location')} className={smallInputClass} />
              </label>
            </div>
          </fieldset>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface">Principais dores que resolve</span>
            <textarea id="field-pains" rows={2} value={form.pains} onChange={setField('pains')} className={inputClass} />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface">Objeções comuns e como rebater</span>
            <textarea
              id="field-objections"
              rows={2}
              value={form.objections}
              onChange={setField('objections')}
              className={inputClass}
            />
          </label>

          <div className="flex flex-col gap-2">
            <span className="font-label text-label-md text-light-on-surface">Tom de Voz do Agente</span>
            <div className="flex flex-wrap gap-gutter-sm" id="tone-selector">
              {tones.map((tone) => (
                <button
                  key={tone}
                  type="button"
                  data-tone={tone}
                  aria-pressed={form.tone === tone}
                  onClick={() => setForm((current) => ({ ...current, tone }))}
                  className={form.tone === tone ? toneActive : toneIdle}
                >
                  {tone}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-gutter-md border-t border-light-outline-variant/60 flex flex-wrap items-center justify-between gap-gutter-md">
            {feedback ? <span className="font-body text-body-sm text-success">{feedback}</span> : null}
            <div className="flex items-center gap-gutter-sm ml-auto">
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-state-change cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">auto_awesome</span>
                Salvar DNA e Atualizar Agente
              </button>
            </div>
          </div>
        </form>

        <aside className="xl:col-span-5 flex flex-col gap-gutter-md">
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between gap-gutter-sm">
              <div className="flex items-center gap-gutter-sm">
                <span className="material-symbols-outlined text-[20px] text-light-primary">description</span>
                <h2 className="font-title text-title-md text-light-on-surface">Contexto do Agente</h2>
              </div>
              <span className="font-mono text-mono-sm px-2 py-0.5 rounded bg-light-surface-container-low text-light-on-surface-variant">
                COMPANY_CONTEXT.md
              </span>
            </div>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Gerado automaticamente a partir do formulário acima junto com os parâmetros de persona do motor de agente{' '}
              <span className="font-mono text-mono-sm">(não verificado)</span>.
            </p>
            <pre
              id="context-preview"
              className="p-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant/60 font-mono text-mono-sm text-light-on-surface overflow-x-auto whitespace-pre-wrap leading-relaxed"
            >
              {previewText(form)}
            </pre>
          </div>
        </aside>
      </div>
    </>
  );
}
