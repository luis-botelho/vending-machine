'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { EmptyState, PageHeader, StatusPill } from '@/components/ui';
import { hasDataConnection } from '@/lib/supabase';
import { logActivity } from '@/lib/services/activity';
import { claimLead, createLead, listLeads, updateLead, updateLeadStage } from '@/lib/services/leads';
import { appendManualMessage, listMessages } from '@/lib/services/messages';
import type { Lead, LeadStage, Message } from '@/lib/types';

const stages: { id: LeadStage; label: string; badgeClass: string }[] = [
  {
    id: 'encontrado',
    label: 'Encontrado',
    badgeClass: 'bg-light-surface-container-high text-light-on-surface',
  },
  {
    id: 'abordado',
    label: 'Abordado',
    badgeClass: 'bg-light-surface-container-high text-light-on-surface',
  },
  {
    id: 'em_conversa',
    label: 'Em Conversa',
    badgeClass: 'bg-light-secondary-container text-light-primary',
  },
  {
    id: 'reuniao_marcada',
    label: 'Reunião',
    badgeClass: 'bg-success-container text-on-success-container',
  },
  {
    id: 'descartado',
    label: 'Descartado',
    badgeClass: 'bg-light-surface-container-high text-light-on-surface',
  },
];

const cardBase =
  'bg-light-surface-container-lowest border border-light-outline-variant rounded p-2.5 flex flex-col gap-1.5';

const fieldClass =
  'w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-2.5 py-1.5 font-body text-body-sm text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none';

const emptyLeadForm = { name: '', company: '', channel: '', notes: '' };

export default function PipelinePage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [manualIds, setManualIds] = useState<Set<string>>(new Set());
  const [manualMode, setManualMode] = useState(false);
  const [reply, setReply] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [leadForm, setLeadForm] = useState(emptyLeadForm);
  const [savingLead, setSavingLead] = useState(false);
  const [detail, setDetail] = useState(emptyLeadForm);
  const [savingDetail, setSavingDetail] = useState(false);
  const chatRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let mounted = true;
    listLeads().then((loaded) => {
      if (!mounted) return;
      setLeads(loaded);
      setSelectedId(loaded[0]?.id ?? null);
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    let mounted = true;
    if (!selectedId) {
      setMessages([]);
      return;
    }
    setManualMode(false);
    listMessages(selectedId).then((loaded) => {
      if (mounted) setMessages(loaded);
    });
    return () => {
      mounted = false;
    };
  }, [selectedId]);

  useEffect(() => {
    if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight;
  }, [messages]);

  useEffect(() => {
    const lead = leads.find((item) => item.id === selectedId);
    setDetail({
      name: lead?.name ?? '',
      company: lead?.company ?? '',
      channel: lead?.channel ?? '',
      notes: lead?.notes ?? '',
    });
  }, [leads, selectedId]);

  const selectedLead = leads.find((lead) => lead.id === selectedId) ?? null;
  const filtered = leads.filter((lead) =>
    `${lead.name} ${lead.company ?? ''}`.toLocaleLowerCase('pt-BR').includes(query.toLocaleLowerCase('pt-BR')),
  );

  function setLeadField(field: keyof typeof emptyLeadForm) {
    return (event: { target: { value: string } }) =>
      setLeadForm((current) => ({ ...current, [field]: event.target.value }));
  }

  function setDetailField(field: keyof typeof emptyLeadForm) {
    return (event: { target: { value: string } }) =>
      setDetail((current) => ({ ...current, [field]: event.target.value }));
  }

  async function submitLead(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = leadForm.name.trim();
    if (!name) {
      setFeedback('Informe o nome do lead para cadastrar.');
      return;
    }

    setSavingLead(true);
    const created = await createLead({
      name,
      company: leadForm.company,
      channel: leadForm.channel,
      notes: leadForm.notes,
    });
    setSavingLead(false);

    if (!created) {
      setFeedback('Não foi possível cadastrar o lead. Verifique conexão e sessão.');
      return;
    }

    setLeads((current) => [created, ...current]);
    setSelectedId(created.id);
    setLeadForm(emptyLeadForm);
    setCreating(false);
    setFeedback(`Lead ${created.name} cadastrado.`);
    await logActivity(`Lead cadastrado: ${created.name}.`, 'success');
  }

  async function submitDetail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedLead) return;
    const name = detail.name.trim();
    if (!name) {
      setFeedback('O lead precisa de um nome.');
      return;
    }

    setSavingDetail(true);
    const ok = await updateLead(selectedLead.id, {
      name,
      company: detail.company,
      channel: detail.channel,
      notes: detail.notes,
    });
    setSavingDetail(false);

    if (!ok) {
      setFeedback('Não foi possível salvar a qualificação. Verifique conexão e sessão.');
      return;
    }

    setLeads((current) =>
      current.map((item) =>
        item.id === selectedLead.id
          ? {
              ...item,
              name,
              company: detail.company.trim() || null,
              channel: detail.channel.trim() || null,
              notes: detail.notes.trim() || null,
            }
          : item,
      ),
    );
    setFeedback('Qualificação e próximo passo salvos.');
    await logActivity(`Lead ${name}: qualificação atualizada.`);
  }

  async function changeStage(lead: Lead, direction: -1 | 1) {
    const index = stages.findIndex((stage) => stage.id === lead.stage);
    const target = stages[index + direction];
    if (!target || target.id === lead.stage) return;
    const ok = await updateLeadStage(lead.id, target.id);
    if (!ok) {
      setFeedback('Não foi possível mudar o estágio. Verifique conexão e sessão.');
      return;
    }
    setLeads((current) => current.map((item) => (item.id === lead.id ? { ...item, stage: target.id } : item)));
    await logActivity(`Lead ${lead.name}: ${stages[index].label} → ${target.label}.`);
  }

  async function toggleTakeover() {
    if (!selectedLead) return;
    if (manualMode) {
      setManualMode(false);
      return;
    }
    setManualMode(true);
    const ok = await claimLead(selectedLead.id);
    setFeedback(
      ok
        ? 'Atendimento assumido e vinculado ao seu usuário.'
        : 'Atendimento assumido nesta sessão; vincule a sessão para persistir a assunção.',
    );
  }

  async function submitReply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = reply.trim();
    if (!body || !selectedLead) return;

    const localId = `local-${Date.now()}`;
    const optimistic: Message = {
      id: localId,
      tenant_id: selectedLead.tenant_id,
      lead_id: selectedLead.id,
      direction: 'out',
      channel: selectedLead.channel,
      body,
      created_at: new Date().toISOString(),
    };
    setMessages((current) => [...current, optimistic]);
    setManualIds((current) => new Set(current).add(localId));
    setReply('');

    const ok = await appendManualMessage(selectedLead.id, body);
    if (!ok) setFeedback('Mensagem registrada apenas nesta sessão; não foi possível persistir.');
  }

  return (
    <>
      <PageHeader
        title="Pipeline / CRM Vivo"
        description="Cadastre e qualifique leads, mova entre estágios e mantenha o histórico. Nada é enviado ao lead por aqui: a resposta é apenas registrada no histórico."
      >
        <button
          type="button"
          onClick={() => {
            setCreating((current) => !current);
            setFeedback(null);
          }}
          aria-expanded={creating}
          className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors duration-state-change cursor-pointer"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            person_add
          </span>
          {creating ? 'Fechar cadastro' : 'Novo lead'}
        </button>
        <div className="relative w-full sm:w-64">
          <span aria-hidden="true" className="material-symbols-outlined text-[18px] text-light-on-surface-variant absolute left-3 top-2.5 pointer-events-none">
            search
          </span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label="Buscar lead ou empresa"
            placeholder="Buscar lead ou empresa..."
            className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest pl-9 pr-3 py-2 font-body text-body-sm text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none"
          />
        </div>
      </PageHeader>

      {creating ? (
        <form
          onSubmit={submitLead}
          className="mb-gutter-lg bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md"
        >
          <div>
            <h2 className="font-title text-title-md text-light-on-surface">Cadastrar lead</h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              O lead entra no estágio Encontrado. A qualificação pode ser completada depois.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">Nome *</span>
              <input
                type="text"
                required
                value={leadForm.name}
                onChange={setLeadField('name')}
                className={fieldClass}
                placeholder="Ex.: Maria Souza"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">Empresa</span>
              <input
                type="text"
                value={leadForm.company}
                onChange={setLeadField('company')}
                className={fieldClass}
                placeholder="Ex.: Padaria Central"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">Canal de origem</span>
              <input
                type="text"
                value={leadForm.channel}
                onChange={setLeadField('channel')}
                className={fieldClass}
                placeholder="Ex.: Instagram, indicação, lista"
              />
            </label>
          </div>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface">Qualificação e próximo passo</span>
            <textarea
              rows={3}
              value={leadForm.notes}
              onChange={setLeadField('notes')}
              className={fieldClass}
              placeholder="Dor, objeção, prioridade e quando retomar"
            />
          </label>
          <div className="flex items-center justify-end gap-gutter-sm">
            <button
              type="button"
              onClick={() => {
                setCreating(false);
                setLeadForm(emptyLeadForm);
              }}
              className="px-gutter-md py-2 rounded border border-light-outline-variant font-label text-label-md text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={savingLead}
              className="px-gutter-md py-2 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container disabled:opacity-60 cursor-pointer"
            >
              {savingLead ? 'Salvando...' : 'Salvar lead'}
            </button>
          </div>
        </form>
      ) : null}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-lg items-start">
        <section className="xl:col-span-8 overflow-x-auto pb-2" aria-label="Quadro Kanban do Pipeline">
          <div className="grid grid-cols-5 gap-gutter-sm min-w-[780px]">
            {stages.map((stage) => {
              const stageLeads = filtered.filter((lead) => lead.stage === stage.id);
              return (
                <div
                  key={stage.id}
                  className="bg-light-surface-container-low rounded-md p-2.5 flex flex-col gap-gutter-sm border border-light-outline-variant/60"
                >
                  <div className="flex items-center justify-between px-1">
                    <h2 className="font-title text-title-sm text-light-on-surface">{stage.label}</h2>
                    <span className={`px-1.5 py-0.5 rounded-full font-label text-label-sm tabular-nums ${stage.badgeClass}`}>
                      {hasDataConnection ? stageLeads.length : '—'}
                    </span>
                  </div>
                  {stageLeads.length === 0 ? (
                    <EmptyState title="Nenhum lead" description={hasDataConnection ? 'Nenhum lead neste estágio.' : 'Conexão pendente.'} />
                  ) : (
                    stageLeads.map((lead) => {
                      const stageIndex = stages.findIndex((item) => item.id === lead.stage);
                      return (
                        <div
                          key={lead.id}
                          className={`${cardBase} ${selectedId === lead.id ? 'border-2 border-light-primary' : 'hover:border-light-primary'}`}
                        >
                          <button
                            type="button"
                            onClick={() => setSelectedId(lead.id)}
                            aria-pressed={selectedId === lead.id}
                            className="flex flex-col gap-1.5 text-left"
                          >
                            <p className="font-title text-title-sm text-light-on-surface">{lead.name}</p>
                            <p className="font-body text-body-sm text-light-on-surface-variant">{lead.company ?? 'Empresa não informada'}</p>
                            <span className="font-mono text-mono-sm text-light-on-surface-variant">
                              {lead.channel ?? 'Canal não informado'}
                            </span>
                          </button>
                          <div className="flex items-center justify-between border-t border-light-outline-variant/60 pt-1.5">
                            <button
                              type="button"
                              disabled={stageIndex === 0}
                              onClick={() => void changeStage(lead, -1)}
                              aria-label={`Mover ${lead.name} para ${stages[stageIndex - 1]?.label ?? 'estágio anterior'}`}
                              className="font-mono text-mono-sm text-light-primary disabled:text-light-on-surface-variant cursor-pointer disabled:cursor-not-allowed"
                            >
                              ← Estágio
                            </button>
                            <button
                              type="button"
                              disabled={stageIndex === stages.length - 1}
                              onClick={() => void changeStage(lead, 1)}
                              aria-label={`Mover ${lead.name} para ${stages[stageIndex + 1]?.label ?? 'próximo estágio'}`}
                              className="font-mono text-mono-sm text-light-primary disabled:text-light-on-surface-variant cursor-pointer disabled:cursor-not-allowed"
                            >
                              Estágio →
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              );
            })}
          </div>
        </section>

        <aside className="xl:col-span-4 bg-light-surface-container-lowest border border-light-outline-variant rounded-md flex flex-col">
          <header className="p-gutter-md border-b border-light-outline-variant/60 flex items-start justify-between gap-gutter-sm">
            {selectedLead ? (
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-title text-title-md text-light-on-surface">{selectedLead.name}</h2>
                  <StatusPill tone={manualMode ? 'warning' : 'neutral'}>
                    {manualMode
                      ? 'Modo manual'
                      : (stages.find((stage) => stage.id === selectedLead.stage)?.label ?? 'Sem estágio')}
                  </StatusPill>
                </div>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {selectedLead.company ?? 'Empresa não informada'}
                </p>
              </div>
            ) : (
              <div>
                <h2 className="font-title text-title-md text-light-on-surface">Histórico do Lead</h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">Selecione um lead no pipeline</p>
              </div>
            )}
          </header>

          {selectedLead ? (
            <form
              onSubmit={submitDetail}
              className="p-gutter-md border-b border-light-outline-variant/60 flex flex-col gap-gutter-sm"
            >
              <div className="flex items-center justify-between gap-gutter-sm">
                <h3 className="font-title text-title-sm text-light-on-surface">Qualificação</h3>
                <span className="font-mono text-mono-sm text-light-on-surface-variant">
                  Cadastrado em {new Date(selectedLead.created_at).toLocaleDateString('pt-BR')}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface-variant">Nome</span>
                  <input
                    type="text"
                    required
                    value={detail.name}
                    onChange={setDetailField('name')}
                    className={fieldClass}
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface-variant">Empresa</span>
                  <input
                    type="text"
                    value={detail.company}
                    onChange={setDetailField('company')}
                    className={fieldClass}
                  />
                </label>
              </div>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-on-surface-variant">Canal de origem</span>
                <input
                  type="text"
                  value={detail.channel}
                  onChange={setDetailField('channel')}
                  className={fieldClass}
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Qualificação e próximo passo
                </span>
                <textarea
                  rows={3}
                  value={detail.notes}
                  onChange={setDetailField('notes')}
                  className={fieldClass}
                  placeholder="Dor, objeção, prioridade e quando retomar"
                />
              </label>
              <button
                type="submit"
                disabled={savingDetail}
                className="self-end px-gutter-md py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container disabled:opacity-60 cursor-pointer"
              >
                {savingDetail ? 'Salvando...' : 'Salvar qualificação'}
              </button>
            </form>
          ) : null}

          <div
            id="chat-messages"
            ref={chatRef}
            className="p-gutter-md flex flex-col gap-gutter-sm max-h-[380px] overflow-y-auto bg-light-surface-container-low/50"
          >
            {messages.length === 0 ? (
              <EmptyState
                title="Sem mensagens registradas"
                description={hasDataConnection ? 'Nenhuma mensagem neste histórico.' : 'Conexão pendente.'}
              />
            ) : (
              messages.map((message) => {
                const outgoing = message.direction === 'out';
                return (
                  <div
                    key={message.id}
                    className={`max-w-[85%] rounded-md p-3 ${
                      outgoing
                        ? `${manualIds.has(message.id) ? 'bg-light-secondary text-light-on-secondary' : 'bg-light-primary text-light-on-primary'} self-end`
                        : 'self-start bg-light-surface-container-lowest border border-light-outline-variant'
                    }`}
                  >
                    <p className="font-body text-body-sm">{message.body}</p>
                    <span
                      className={`block font-mono text-mono-sm opacity-75 mt-1 ${
                        outgoing ? 'text-right' : 'text-light-on-surface-variant'
                      }`}
                    >
                      {outgoing ? (manualIds.has(message.id) ? 'Você' : 'Saída') : (selectedLead?.name ?? 'Lead')} •{' '}
                      {new Date(message.created_at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                );
              })
            )}
          </div>

          <footer className="p-gutter-md border-t border-light-outline-variant/60 flex flex-col gap-gutter-sm">
            <button
              id="takeover-btn"
              type="button"
              onClick={() => void toggleTakeover()}
              disabled={!selectedLead}
              className={
                manualMode
                  ? 'w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-md hover:bg-light-surface-container-low cursor-pointer'
                  : 'w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2 rounded bg-light-tertiary text-light-on-tertiary font-label text-label-lg hover:bg-light-tertiary-container transition-colors duration-state-change cursor-pointer disabled:opacity-60'
              }
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                {manualMode ? 'smart_toy' : 'pan_tool'}
              </span>
              {manualMode ? 'Encerrar atendimento manual' : 'Assumir atendimento manual'}
            </button>

            {manualMode ? (
              <form id="manual-reply-form" onSubmit={submitReply} className="flex gap-2">
                <input
                  id="manual-reply-input"
                  type="text"
                  value={reply}
                  onChange={(event) => setReply(event.target.value)}
                  placeholder="Registre a resposta enviada ao lead"
                  className="flex-1 rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-body-sm text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none"
                />
                <button type="submit" className="px-3 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container cursor-pointer">
                  Registrar
                </button>
              </form>
            ) : null}
            {feedback ? <p className="font-body text-body-sm text-light-on-surface-variant">{feedback}</p> : null}
          </footer>
        </aside>
      </div>
    </>
  );
}
