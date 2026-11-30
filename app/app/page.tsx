'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useTenant } from '@/components/TenantProvider';
import { EmptyState, PageHeader, SafetyToggle, StatusPill } from '@/components/ui';
import { getDashboardData } from '@/lib/services/dashboard';
import type { DashboardData } from '@/lib/services/dashboard';
import type { ActivityLevel } from '@/lib/types';

const emptyData: DashboardData = {
  metrics: {
    leadsFound: 0,
    messagesSent: 0,
    answersReceived: 0,
    meetingsBooked: 0,
    approachesToday: 0,
  },
  activity: [],
};

const levelIcon: Record<ActivityLevel, string> = {
  info: 'bolt',
  success: 'event_available',
  warning: 'warning',
  error: 'block',
};

export default function DashboardPage() {
  const { isActive, setIsActive, dailyLimit, setDailyLimit, windowStart, windowEnd, feedback, isConnected } =
    useTenant();
  const [data, setData] = useState<DashboardData>(emptyData);
  const [commercialHours, setCommercialHours] = useState(true);
  const [smartPause, setSmartPause] = useState(true);

  useEffect(() => {
    let mounted = true;
    getDashboardData().then((loaded) => {
      if (mounted) setData(loaded);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const windowLabel =
    windowStart && windowEnd ? `Janela ativa: ${windowStart} – ${windowEnd}` : 'Janela ativa: não configurada';
  const value = (count: number) => (isConnected ? count : '—');

  return (
    <>
      <PageHeader
        title="Painel de Controle"
        description="Ligue ou pause a prospecção autônoma, ajuste limites de segurança e acompanhe as metas do dia."
      >
        <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">{windowLabel}</span>
      </PageHeader>

      <section className="mb-gutter-lg bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col md:flex-row md:items-center justify-between gap-gutter-lg">
        <div className="flex items-start gap-gutter-md">
          <div
            className={`w-12 h-12 rounded-md flex items-center justify-center shrink-0 ${
              isActive ? 'bg-success-container text-on-success-container' : 'bg-warning-container text-on-warning-container'
            }`}
          >
            <span className="material-symbols-outlined text-[26px]">{isActive ? 'bolt' : 'pause_circle'}</span>
          </div>
          <div>
            <div className="flex items-center gap-gutter-sm flex-wrap">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                {isActive ? 'Agente em Operação' : 'Agente Pausado'}
              </h2>
              <StatusPill tone={isActive ? 'success' : 'warning'}>
                {isActive ? 'Rodando agora' : 'Pausado'}
              </StatusPill>
            </div>
            <p className="font-body text-body-md text-light-on-surface-variant mt-1">
              {!isConnected && !isActive
                ? 'Conexão pendente. Configure o ambiente para acompanhar a operação do agente.'
                : isActive
                  ? 'Agente ligado. Abordagens respeitam a janela e o limite diário configurados.'
                  : 'Novas abordagens suspensas. Reuniões já marcadas seguem confirmadas na agenda.'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsActive(!isActive)}
          className={`inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded font-label text-label-lg transition-colors duration-state-change shrink-0 ${
            isActive
              ? 'bg-light-surface-container-low border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container'
              : 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
          }`}
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            {isActive ? 'pause' : 'play_arrow'}
          </span>
          {isActive ? 'Pausar Agente' : 'Ativar Agente'}
        </button>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-md mb-gutter-lg items-stretch">
        {[
          {
            title: 'Leads Encontrados',
            icon: 'person_search',
            amount: data.metrics.leadsFound,
            note: 'Total de leads no tenant',
          },
          {
            title: 'Mensagens Enviadas',
            icon: 'send',
            amount: data.metrics.messagesSent,
            note: 'Registro de mensagens enviadas',
          },
          {
            title: 'Respostas Recebidas',
            icon: 'forum',
            amount: data.metrics.answersReceived,
            note: 'Mensagens recebidas dos leads',
          },
          {
            title: 'Reuniões Marcadas',
            icon: 'event_available',
            amount: data.metrics.meetingsBooked,
            note: 'Reuniões registradas na agenda',
          },
        ].map((card) => (
          <article
            key={card.title}
            className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-sm"
          >
            <header className="flex items-center justify-between gap-gutter-sm">
              <h3 className="font-title text-title-sm text-light-on-surface-variant">{card.title}</h3>
              <span className="material-symbols-outlined text-[20px] text-light-primary">{card.icon}</span>
            </header>
            <div>
              <p className="font-headline text-display-lg text-light-on-surface tabular-nums">{value(card.amount)}</p>
              <p className="font-body text-body-sm text-light-on-surface-variant mt-1 tabular-nums">{card.note}</p>
            </div>
          </article>
        ))}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        <section className="lg:col-span-6 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
          <div>
            <h2 className="font-title text-title-md text-light-on-surface">Controles de Segurança</h2>
            <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
              Proteja seu domínio e número contra bloqueios mantendo ritmo humano.
            </p>
          </div>

          <div className="p-gutter-md rounded-md bg-light-surface-container-low border border-light-outline-variant/60 flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="daily-limit" className="font-title text-title-sm text-light-on-surface">
                Máximo de abordagens por dia
              </label>
              <span id="daily-limit-val" className="font-mono text-mono-md text-light-primary font-semibold tabular-nums">
                {dailyLimit === null ? '— / dia' : `${dailyLimit} / dia`}
              </span>
            </div>
            <input
              id="daily-limit"
              type="range"
              min="10"
              max="80"
              step="5"
              value={dailyLimit ?? 10}
              onChange={(event) => setDailyLimit(Number(event.target.value))}
              className="w-full accent-light-primary cursor-pointer"
            />
            <div className="flex justify-between font-label text-label-sm text-light-on-surface-variant tabular-nums">
              <span>10 (Conservador)</span>
              <span>30 (Recomendado)</span>
              <span>80 (Agressivo)</span>
            </div>
          </div>

          {/* TODO(db): persistir estas flags em contrato próprio; channels não as cobre. */}
          <SafetyToggle
            title="Horário comercial (09h às 18h)"
            description="Dispara mensagens apenas de segunda a sexta dentro do expediente."
            checked={commercialHours}
            onChange={setCommercialHours}
          />
          <SafetyToggle
            title="Pausa inteligente para intervenção humana"
            description="Notifica você e pausa o agente se o lead pedir proposta formal ou contrato."
            checked={smartPause}
            onChange={setSmartPause}
          />
          {feedback ? <p className="font-body text-body-sm text-light-on-surface-variant">{feedback}</p> : null}
        </section>

        <section className="lg:col-span-6 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-title text-title-md text-light-on-surface">Atividade Recente do Agente</h2>
            <Link href="/app/pipeline" className="font-label text-label-md text-light-primary hover:underline">
              Ver Pipeline
            </Link>
          </div>

          {data.activity.length === 0 ? (
            <EmptyState
              title="Sem atividade registrada"
              description={
                isConnected
                  ? 'Nenhum evento de agente foi registrado para este tenant.'
                  : 'Conexão pendente. Os eventos aparecem quando o ambiente estiver configurado.'
              }
            />
          ) : (
            <ul className="divide-y divide-light-outline-variant/60">
              {data.activity.map((event) => (
                <li key={event.id} className="py-3 flex items-start justify-between gap-gutter-md">
                  <div className="flex items-start gap-gutter-sm">
                    <span className={`material-symbols-outlined text-[20px] mt-0.5 ${event.level === 'success' ? 'text-success' : event.level === 'error' ? 'text-light-error' : 'text-light-primary'}`}>
                      {levelIcon[event.level]}
                    </span>
                    <div>
                      <p className="font-body text-body-md text-light-on-surface">{event.message}</p>
                    </div>
                  </div>
                  <time
                    dateTime={event.created_at}
                    className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums shrink-0"
                  >
                    {new Date(event.created_at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                  </time>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
