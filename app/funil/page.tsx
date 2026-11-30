'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { EmptyState, PageHeader, StatusPill } from '@/components/ui';
import { formatTicket, parseTicketToNumber } from '@/lib/format';
import {
  createOpportunity,
  listOpportunities,
  updateOpportunityStage,
} from '@/lib/services/opportunities';
import type { Opportunity, OpportunityStage } from '@/lib/types';
import { AccessMessage, useOwnerAccess } from '../admin/owner-ui';

const STAGES: { id: OpportunityStage; label: string; tone: 'success' | 'warning' | 'neutral' }[] = [
  { id: 'novo', label: 'Novo', tone: 'neutral' },
  { id: 'qualificado', label: 'Qualificado', tone: 'neutral' },
  { id: 'proposta', label: 'Proposta', tone: 'warning' },
  { id: 'negociacao', label: 'Negociação', tone: 'warning' },
  { id: 'fechado', label: 'Fechado', tone: 'success' },
  { id: 'perdido', label: 'Perdido', tone: 'neutral' },
];

function formatFollowUp(value: string | null): string {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
    .format(date)
    .replace('.', '');
}

export default function FunilPage() {
  const access = useOwnerAccess();
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [company, setCompany] = useState('');
  const [contact, setContact] = useState('');
  const [email, setEmail] = useState('');
  const [value, setValue] = useState('');
  const [followUp, setFollowUp] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (access !== 'granted') return;
    let mounted = true;
    setLoading(true);
    setError(false);
    void listOpportunities().then((loaded) => {
      if (!mounted) return;
      setOpportunities(loaded ?? []);
      setError(loaded === null);
      setLoading(false);
    });
    return () => {
      mounted = false;
    };
  }, [access, reloadKey]);

  if (access !== 'granted') return <AccessMessage access={access} />;

  async function submitOpportunity(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const companyName = company.trim();
    if (!companyName) {
      setFeedback('Informe a empresa.');
      return;
    }
    const amount = value.trim() ? parseTicketToNumber(value) : null;
    if (value.trim() && amount === null) {
      setFeedback('Informe um valor válido.');
      return;
    }
    const followUpDate = followUp ? new Date(followUp) : null;
    if (followUpDate && Number.isNaN(followUpDate.getTime())) {
      setFeedback('Informe um acompanhamento válido.');
      return;
    }

    const created = await createOpportunity({
      company_name: companyName,
      contact_name: contact,
      email,
      value: amount,
      next_follow_up_at: followUpDate?.toISOString() ?? null,
      notes,
    });

    if (!created) {
      setFeedback('Não foi possível criar a oportunidade.');
      return;
    }
    setCompany('');
    setContact('');
    setEmail('');
    setValue('');
    setFollowUp('');
    setNotes('');
    setFeedback('Oportunidade criada.');
    setReloadKey((key) => key + 1);
  }

  async function changeStage(opportunity: Opportunity, direction: -1 | 1) {
    const index = STAGES.findIndex((stage) => stage.id === opportunity.stage);
    const target = STAGES[index + direction];
    if (!target || target.id === opportunity.stage || busyId) return;
    setBusyId(opportunity.id);
    const ok = await updateOpportunityStage(opportunity.id, target.id);
    if (ok) {
      setOpportunities((current) =>
        current.map((item) =>
          item.id === opportunity.id ? { ...item, stage: target.id } : item,
        ),
      );
    }
    setFeedback(ok ? 'Estágio atualizado.' : 'Não foi possível mover a oportunidade.');
    setBusyId(null);
  }

  const inputClass =
    'w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-body-sm text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none';
  const labelClass = 'font-label text-label-md text-light-on-surface-variant';

  return (
    <>
      <PageHeader
        title="Funil de vendas"
        description="Registre oportunidades do SaaS e mova cada uma entre os estágios."
      >
        <button
          type="button"
          onClick={() => setReloadKey((key) => key + 1)}
          className="rounded border border-light-outline-variant px-gutter-md py-2 font-label text-label-md text-light-on-surface hover:bg-light-surface-container-low transition-colors duration-state-change"
        >
          Atualizar lista
        </button>
      </PageHeader>

      {feedback ? (
        <p className="font-body text-body-sm text-light-on-surface-variant mb-gutter-md" role="status">
          {feedback}
        </p>
      ) : null}

      <form
        onSubmit={(event) => void submitOpportunity(event)}
        className="mb-gutter-lg rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md"
      >
        <h2 className="font-title text-title-md text-light-on-surface mb-gutter-md">Criar oportunidade</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
          <label className="flex flex-col gap-1">
            <span className={labelClass}>Empresa</span>
            <input required value={company} onChange={(event) => setCompany(event.target.value)} className={inputClass} placeholder="Nome da empresa" />
          </label>
          <label className="flex flex-col gap-1">
            <span className={labelClass}>Contato</span>
            <input value={contact} onChange={(event) => setContact(event.target.value)} className={inputClass} placeholder="Nome do contato" />
          </label>
          <label className="flex flex-col gap-1">
            <span className={labelClass}>E-mail</span>
            <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} className={inputClass} placeholder="contato@empresa.com" />
          </label>
          <label className="flex flex-col gap-1">
            <span className={labelClass}>Valor</span>
            <input value={value} onChange={(event) => setValue(event.target.value)} className={`${inputClass} tabular-nums`} placeholder="R$ 0" inputMode="decimal" />
          </label>
          <label className="flex flex-col gap-1">
            <span className={labelClass}>Próximo acompanhamento</span>
            <input type="datetime-local" value={followUp} onChange={(event) => setFollowUp(event.target.value)} className={`${inputClass} tabular-nums`} />
          </label>
          <label className="flex flex-col gap-1 md:col-span-3">
            <span className={labelClass}>Notas</span>
            <textarea rows={2} value={notes} onChange={(event) => setNotes(event.target.value)} className={inputClass} placeholder="Contexto da oportunidade" />
          </label>
        </div>
        <button
          type="submit"
          className="mt-gutter-md rounded bg-light-primary px-gutter-md py-2 font-label text-label-md text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change"
        >
          Criar oportunidade
        </button>
      </form>

      {error ? (
        <section className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg">
          <h2 className="font-title text-title-md text-light-on-surface">Não foi possível carregar o funil</h2>
          <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
            A consulta ao banco falhou. Nenhum dado foi exibido.
          </p>
          <button
            type="button"
            onClick={() => setReloadKey((key) => key + 1)}
            className="mt-gutter-md rounded bg-light-primary px-gutter-md py-2 font-label text-label-md text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change"
          >
            Tentar novamente
          </button>
        </section>
      ) : loading ? (
        <p className="font-body text-body-md text-light-on-surface-variant" role="status">
          Carregando oportunidades...
        </p>
      ) : opportunities.length === 0 ? (
        <EmptyState title="Nenhuma oportunidade" description="Crie a primeira oportunidade no formulário acima." />
      ) : (
        <section className="overflow-x-auto pb-gutter-sm" aria-label="Quadro do funil de vendas">
          <div className="grid grid-cols-6 gap-gutter-sm min-w-[1200px]">
            {STAGES.map((stage, stageIndex) => {
              const cards = opportunities.filter((item) => item.stage === stage.id);
              return (
                <div
                  key={stage.id}
                  className="bg-light-surface-container-low rounded-md border border-light-outline-variant/60 p-2.5 flex flex-col gap-gutter-sm"
                >
                  <div className="flex items-center justify-between px-1">
                    <h2 className="font-title text-title-sm text-light-on-surface">{stage.label}</h2>
                    <StatusPill tone={stage.tone}>
                      <span className="tabular-nums">{cards.length}</span>
                    </StatusPill>
                  </div>
                  {cards.length === 0 ? (
                    <EmptyState title="Sem oportunidades" description="Nenhuma oportunidade neste estágio." />
                  ) : (
                    cards.map((opportunity) => (
                      <article
                        key={opportunity.id}
                        className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-2.5 flex flex-col gap-1.5"
                      >
                        <h3 className="font-title text-title-sm text-light-on-surface">{opportunity.company_name}</h3>
                        <p className="font-body text-body-sm text-light-on-surface-variant">
                          {opportunity.contact_name ?? 'Contato não informado'}
                        </p>
                        {opportunity.email ? (
                          <p className="font-mono text-mono-sm text-light-on-surface-variant break-all">{opportunity.email}</p>
                        ) : null}
                        <p className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                          {opportunity.value === null ? '—' : formatTicket(opportunity.value)}
                        </p>
                        <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                          Acompanhar: {formatFollowUp(opportunity.next_follow_up_at)}
                        </p>
                        {opportunity.notes ? (
                          <p className="font-body text-body-sm text-light-on-surface-variant">{opportunity.notes}</p>
                        ) : null}
                        <div className="flex items-center justify-between border-t border-light-outline-variant/60 pt-1.5">
                          <button
                            type="button"
                            disabled={stageIndex === 0 || busyId === opportunity.id}
                            onClick={() => void changeStage(opportunity, -1)}
                            aria-label={`Mover ${opportunity.company_name} para ${STAGES[stageIndex - 1]?.label ?? 'estágio anterior'}`}
                            className="font-label text-label-sm text-light-primary hover:underline disabled:text-light-on-surface-variant disabled:no-underline disabled:cursor-not-allowed"
                          >
                            ← Mover
                          </button>
                          <button
                            type="button"
                            disabled={stageIndex === STAGES.length - 1 || busyId === opportunity.id}
                            onClick={() => void changeStage(opportunity, 1)}
                            aria-label={`Mover ${opportunity.company_name} para ${STAGES[stageIndex + 1]?.label ?? 'próximo estágio'}`}
                            className="font-label text-label-sm text-light-primary hover:underline disabled:text-light-on-surface-variant disabled:no-underline disabled:cursor-not-allowed"
                          >
                            Mover →
                          </button>
                        </div>
                      </article>
                    ))
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}
    </>
  );
}
