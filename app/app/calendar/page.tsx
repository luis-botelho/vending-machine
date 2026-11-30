'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { EmptyState, PageHeader, StatusPill } from '@/components/ui';
import { currentWeekLabel, formatFullMeetingTime, formatMeetingDate, splitLines } from '@/lib/format';
import { hasDataConnection } from '@/lib/supabase';
import { listIntegrations } from '@/lib/services/integrations';
import { listLeads } from '@/lib/services/leads';
import { listMeetings } from '@/lib/services/meetings';
import type { Integration, Lead, Meeting } from '@/lib/types';

export default function CalendarPage() {
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [integrations, setIntegrations] = useState<Integration[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [week, setWeek] = useState('');

  useEffect(() => {
    let mounted = true;
    Promise.all([listMeetings(), listLeads(), listIntegrations()]).then(([loadedMeetings, loadedLeads, loadedIntegrations]) => {
      if (!mounted) return;
      setMeetings(loadedMeetings);
      setLeads(loadedLeads);
      setIntegrations(loadedIntegrations);
      setSelectedId(loadedMeetings[0]?.id ?? null);
      setWeek(currentWeekLabel());
    });
    return () => {
      mounted = false;
    };
  }, []);

  const calendarConnected = integrations.some(
    (item) => item.kind.startsWith('google_calendar') && item.status === 'connected',
  );
  const selected = meetings.find((meeting) => meeting.id === selectedId) ?? null;
  const selectedLead = selected ? (leads.find((lead) => lead.id === selected.lead_id) ?? null) : null;
  const { day, time } = selected ? formatMeetingDate(selected.starts_at) : { day: '—', time: '—' };
  const notes = splitLines(selectedLead?.notes);

  return (
    <>
      <PageHeader
        title="Agenda Própria"
        description="Reuniões marcadas pelo agente sincronizadas com seu Google Calendar e acompanhadas de resumo pré-call."
      >
        <StatusPill tone={calendarConnected ? 'success' : 'neutral'}>
          {calendarConnected ? 'Google Calendar sincronizado' : 'Google Calendar pendente'}
        </StatusPill>
      </PageHeader>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-lg items-start">
        <section className="xl:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-title text-title-md text-light-on-surface">{week || 'Semana: carregando...'}</h2>
            <span className="font-label text-label-md text-light-primary tabular-nums">
              {hasDataConnection ? `${meetings.length} reuniões confirmadas` : 'Reuniões: aguardando conexão'}
            </span>
          </div>

          <div className="flex flex-col gap-gutter-sm">
            {meetings.length === 0 ? (
              <EmptyState
                title="Nenhuma reunião marcada"
                description={hasDataConnection ? 'Não há reuniões registradas para esta semana.' : 'Conexão pendente.'}
              />
            ) : (
              meetings.map((meeting) => {
                const lead = leads.find((item) => item.id === meeting.lead_id) ?? null;
                const active = meeting.id === selectedId;
                const date = formatMeetingDate(meeting.starts_at);
                return (
                  <button
                    key={meeting.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedId(meeting.id)}
                    className={
                      active
                        ? 'meeting-item w-full text-left p-gutter-md rounded-md border-2 border-light-primary bg-light-secondary-container/25 flex items-center justify-between gap-gutter-md cursor-pointer'
                        : 'meeting-item w-full text-left p-gutter-md rounded-md border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container-low flex items-center justify-between gap-gutter-md cursor-pointer transition-colors duration-state-change'
                    }
                  >
                    <div className="flex items-center gap-gutter-md">
                      <div
                        className={`text-center px-3 py-1.5 rounded shrink-0 ${
                          active ? 'bg-light-primary text-light-on-primary' : 'bg-light-surface-container-low text-light-on-surface'
                        }`}
                      >
                        <p className="font-label text-label-sm uppercase">{date.day}</p>
                        <p className="font-title text-title-md tabular-nums">{date.time}</p>
                      </div>
                      <div>
                        <h3 className="font-title text-title-md text-light-on-surface">
                          {lead ? `${lead.name} — ${lead.company ?? 'Empresa não informada'}` : (meeting.title ?? 'Reunião sem título')}
                        </h3>
                        <p className="font-body text-body-sm text-light-on-surface-variant">
                          {meeting.meet_url ? 'Google Meet pronto' : 'Link de reunião pendente'}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`material-symbols-outlined text-[20px] shrink-0 ${
                        active ? 'text-light-primary' : 'text-light-on-surface-variant'
                      }`}
                    >
                      videocam
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </section>

        <aside className="xl:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-2 pb-gutter-sm border-b border-light-outline-variant/60">
            <div>
              <span className="font-label text-label-sm text-light-primary uppercase tracking-wider">Resumo Pré-Call</span>
              <h2 className="font-headline text-headline-md text-light-on-surface mt-0.5">
                {selectedLead?.name ?? selected?.title ?? 'Sem reunião selecionada'}
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant text-balance">
                {notes[0] ?? 'Cargo e empresa não informados.'}
              </p>
            </div>
            <span className="font-mono text-mono-md px-2.5 py-1 rounded bg-light-surface-container-low text-light-on-surface tabular-nums">
              {selected ? formatFullMeetingTime(selected.starts_at) : '—'}
            </span>
          </div>

          <div className="flex flex-col gap-gutter-sm">
            <h3 className="font-title text-title-sm text-light-on-surface">Dor demonstrada na conversa</h3>
            <p className="p-3 rounded bg-light-surface-container-low border border-light-outline-variant/60 font-body text-body-md text-light-on-surface text-balance">
              {selected?.summary ?? 'Sem resumo registrado para esta reunião.'}
            </p>
          </div>

          <div className="flex flex-col gap-gutter-sm">
            <h3 className="font-title text-title-sm text-light-on-surface">Contexto &amp; Objeções Contornadas</h3>
            {notes.length === 0 ? (
              <p className="font-body text-body-sm text-light-on-surface-variant">Sem observações registradas para este lead.</p>
            ) : (
              <ul className="flex flex-col gap-1.5 font-body text-body-sm text-light-on-surface-variant list-disc pl-5">
                {notes.map((note, index) => (
                  <li key={`${index}-${note}`}>{note}</li>
                ))}
              </ul>
            )}
          </div>

          <div className="pt-gutter-md border-t border-light-outline-variant/60 flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between p-2.5 rounded bg-light-surface-container-low">
              <span className="font-mono text-mono-sm text-light-on-surface">
                {selected?.meet_url ?? 'Link não disponível'}
              </span>
              <span className={`font-label text-label-sm ${selected?.meet_url ? 'text-success' : 'text-light-on-surface-variant'}`}>
                {selected?.meet_url ? 'Link ativo' : 'Link pendente'}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-gutter-sm">
              <Link
                href={selectedLead ? `/app/pipeline?lead=${selectedLead.id}` : '/app/pipeline'}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-md hover:bg-light-surface-container-low transition-colors duration-state-change"
              >
                <span>Ver Conversa</span>
              </Link>
              {selected?.meet_url ? (
                <a
                  href={selected.meet_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors duration-state-change"
                >
                  <span className="material-symbols-outlined text-[18px]">videocam</span>
                  <span>Entrar no Meet</span>
                </a>
              ) : (
                <button
                  type="button"
                  disabled
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md opacity-60 cursor-not-allowed"
                >
                  <span className="material-symbols-outlined text-[18px]">videocam</span>
                  <span>Entrar no Meet</span>
                </button>
              )}
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}
