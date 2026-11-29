'use client';

import { useEffect, useState } from 'react';
import { PageHeader, StatusPill } from '@/components/ui';
import { useTenant } from '@/components/TenantProvider';
import { listIntegrations, requestConnection, testCalendarSync } from '@/lib/services/integrations';
import type { Integration, IntegrationKind } from '@/lib/types';

const waProviders: { kind: IntegrationKind; label: string }[] = [
  { kind: 'whatsapp:evolution', label: 'Evolution API' },
  { kind: 'whatsapp:z-api', label: 'Z-API' },
  { kind: 'whatsapp:meta', label: 'API Oficial Meta' },
];

const mailProviders: { kind: IntegrationKind; label: string }[] = [
  { kind: 'email:gmail', label: 'Gmail OAuth' },
  { kind: 'email:smtp', label: 'SMTP Próprio' },
];

const providerIdle =
  'px-3 py-1 rounded-full bg-light-surface-container-low text-light-on-surface-variant hover:bg-light-surface-container font-label text-label-sm cursor-pointer';
const providerActive = 'px-3 py-1 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm cursor-pointer';
const outlineButton =
  'px-gutter-md py-1.5 rounded border border-light-outline-variant text-light-on-surface font-label text-label-md hover:bg-light-surface-container-low transition-colors duration-state-change cursor-pointer';

function isConnected(integrations: Integration[], prefix: string): boolean {
  return integrations.some((item) => item.kind.startsWith(prefix) && item.status === 'connected');
}

export default function IntegrationsPage() {
  const { dailyLimit } = useTenant();
  const [integrations, setIntegrations] = useState<Integration[]>([]);
  const [selected, setSelected] = useState<Record<'whatsapp' | 'email', IntegrationKind>>({
    whatsapp: 'whatsapp:evolution',
    email: 'email:gmail',
  });
  const [feedback, setFeedback] = useState<string | null>(null);
  const [syncLabel, setSyncLabel] = useState('Testar Sincronização');

  useEffect(() => {
    let mounted = true;
    listIntegrations().then((loaded) => {
      if (mounted) setIntegrations(loaded);
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (syncLabel === 'Testar Sincronização') return;
    const timer = window.setTimeout(() => setSyncLabel('Testar Sincronização'), 2000);
    return () => window.clearTimeout(timer);
  }, [syncLabel]);

  const groups = ['google_calendar', 'whatsapp', 'email', 'voice'];
  const activeCount = groups.filter((group) => isConnected(integrations, group)).length;
  const calendarConnected = isConnected(integrations, 'google_calendar');
  const whatsappConnected = isConnected(integrations, 'whatsapp');
  const emailConnected = isConnected(integrations, 'email');

  async function connect(kind: IntegrationKind, group: 'whatsapp' | 'email') {
    setSelected((current) => ({ ...current, [group]: kind }));
    const registered = await requestConnection(kind);
    setIntegrations(await listIntegrations());
    setFeedback(
      registered
        ? 'Conexão pendente: fluxo OAuth ainda não implementado. Nenhum segredo foi gravado.'
        : 'Conexão pendente: configure o ambiente para registrar a intenção.',
    );
  }

  async function testSync() {
    const ok = await testCalendarSync();
    setSyncLabel(ok ? 'Agenda Sincronizada' : 'Sincronização indisponível');
  }

  return (
    <>
      <PageHeader
        title="Central de Conexões"
        description="Conecte sua agenda para o agente marcar horários livres e configure os canais de saída para abordagem."
      >
        <span className="font-label text-label-md text-light-on-surface-variant tabular-nums">
          {activeCount} de 4 integrações ativas
        </span>
      </PageHeader>

      <section className="mb-section">
        <h2 className="font-headline text-headline-sm text-light-on-surface mb-gutter-md">Agenda e Videoconferência</h2>
        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col md:flex-row md:items-center justify-between gap-gutter-lg">
          <div className="flex items-start gap-gutter-md">
            <div className="w-11 h-11 rounded-md bg-light-secondary-container/60 text-light-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[24px]">calendar_add_on</span>
            </div>
            <div>
              <div className="flex items-center gap-gutter-sm flex-wrap">
                <h3 className="font-title text-title-md text-light-on-surface">Google Calendar + Google Meet</h3>
                <StatusPill tone={calendarConnected ? 'success' : 'neutral'}>
                  {calendarConnected ? 'Conectado via OAuth' : 'Conexão pendente'}
                </StatusPill>
              </div>
              <p className="font-body text-body-md text-light-on-surface-variant mt-1">
                O agente consulta sua disponibilidade em tempo real e gera automaticamente o link do Google Meet ao confirmar a reunião.
              </p>
              <p className="font-mono text-mono-sm text-light-on-surface-variant mt-2">
                {calendarConnected ? 'Conta vinculada: não informada' : 'Conta vinculada: não disponível'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-gutter-sm shrink-0">
            <button
              id="gcal-btn"
              type="button"
              onClick={testSync}
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-lg hover:bg-light-surface-container-low transition-colors duration-state-change cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                {syncLabel === 'Agenda Sincronizada' ? 'check' : 'sync'}
              </span>
              {syncLabel}
            </button>
          </div>
        </article>
      </section>

      <section className="mb-section">
        <h2 className="font-headline text-headline-sm text-light-on-surface mb-gutter-md">Canais de Saída</h2>
        <p className="font-body text-body-sm text-light-on-surface-variant mb-gutter-md">
          Provedores listados na referência visual; disponibilidade não verificada. Os botões registram apenas a intenção de conexão.
        </p>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg items-stretch">
          <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-md">
              <header className="flex items-start justify-between gap-gutter-sm">
                <div className="flex items-center gap-gutter-sm">
                  <div className="w-10 h-10 rounded-md bg-success-container text-on-success-container flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-[22px]">chat</span>
                  </div>
                  <div>
                    <h3 className="font-title text-title-md text-light-on-surface">WhatsApp</h3>
                    <p className="font-body text-body-sm text-light-on-surface-variant">Abordagem direta e qualificação em tempo real</p>
                  </div>
                </div>
                <span
                  className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                    whatsappConnected ? 'bg-success-container text-on-success-container' : 'bg-light-surface-container-high text-light-on-surface-variant'
                  }`}
                >
                  {whatsappConnected ? 'Conectado' : 'Conexão pendente'}
                </span>
              </header>

              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Provedor WhatsApp">
                {waProviders.map((provider) => (
                  <button
                    key={provider.kind}
                    type="button"
                    aria-pressed={selected.whatsapp === provider.kind}
                    onClick={() => void connect(provider.kind, 'whatsapp')}
                    className={selected.whatsapp === provider.kind ? providerActive : providerIdle}
                  >
                    {provider.label}
                  </button>
                ))}
              </div>

              <div className="p-3 rounded bg-light-surface-container-low border border-light-outline-variant/60 flex items-center justify-between gap-2">
                <span className="font-body text-body-sm text-light-on-surface-variant">Instância ativa</span>
                <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                  {whatsappConnected ? 'Não informada' : 'Não disponível'}
                </span>
              </div>
            </div>

            <footer className="pt-gutter-sm border-t border-light-outline-variant/60 flex items-center justify-between gap-gutter-sm">
              <span className="font-body text-body-sm text-light-on-surface-variant">
                {whatsappConnected ? 'Webhook verificado' : 'Webhook pendente'}
              </span>
              <button type="button" onClick={() => void connect(selected.whatsapp, 'whatsapp')} className={outlineButton}>
                Configurar Instância
              </button>
            </footer>
          </article>

          <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-md">
              <header className="flex items-start justify-between gap-gutter-sm">
                <div className="flex items-center gap-gutter-sm">
                  <div className="w-10 h-10 rounded-md bg-light-secondary-container/70 text-light-primary flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-[22px]">mail</span>
                  </div>
                  <div>
                    <h3 className="font-title text-title-md text-light-on-surface">E-mail Corporativo</h3>
                    <p className="font-body text-body-sm text-light-on-surface-variant">Cadências B2B e envio de convites</p>
                  </div>
                </div>
                <span
                  className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                    emailConnected ? 'bg-success-container text-on-success-container' : 'bg-light-surface-container-high text-light-on-surface-variant'
                  }`}
                >
                  {emailConnected ? 'Conectado' : 'Conexão pendente'}
                </span>
              </header>

              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Provedor E-mail">
                {mailProviders.map((provider) => (
                  <button
                    key={provider.kind}
                    type="button"
                    aria-pressed={selected.email === provider.kind}
                    onClick={() => void connect(provider.kind, 'email')}
                    className={selected.email === provider.kind ? providerActive : providerIdle}
                  >
                    {provider.label}
                  </button>
                ))}
              </div>

              <div className="p-3 rounded bg-light-surface-container-low border border-light-outline-variant/60 flex items-center justify-between gap-2">
                <span className="font-body text-body-sm text-light-on-surface-variant">Remetente</span>
                <span className="font-mono text-mono-sm text-light-on-surface truncate">
                  {emailConnected ? 'Não informado' : 'Não disponível'}
                </span>
              </div>
            </div>

            <footer className="pt-gutter-sm border-t border-light-outline-variant/60 flex items-center justify-between gap-gutter-sm">
              <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                {dailyLimit === null ? 'Limite não configurado' : `Limite: ${dailyLimit} envios/dia`}
              </span>
              <button type="button" onClick={() => void connect(selected.email, 'email')} className={outlineButton}>
                Gerenciar Conta
              </button>
            </footer>
          </article>
        </div>
      </section>

      <section>
        <h2 className="font-headline text-headline-sm text-light-on-surface mb-gutter-md">Expansão de Voz (Fase 2)</h2>
        <article className="bg-light-surface-container-low border border-light-outline-variant rounded-md p-gutter-lg flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
          <div className="flex items-start gap-gutter-md">
            <div className="w-10 h-10 rounded-md bg-light-surface-container-high text-light-on-surface-variant flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[22px]">call</span>
            </div>
            <div>
              <div className="flex items-center gap-gutter-sm flex-wrap">
                <h3 className="font-title text-title-md text-light-on-surface">Telefonia &amp; Voz IA (Retell AI / Twilio)</h3>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-light-surface-container-high text-light-on-surface-variant font-label text-label-sm">
                  Fase 2 • Em breve
                </span>
              </div>
              <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
                Ligações de qualificação automática com voz natural em português e transferência ao vivo para seu time comercial.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setFeedback('Aviso não registrado: esta funcionalidade ainda não foi implementada.')}
            className="px-gutter-md py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-md hover:bg-light-surface-container transition-colors duration-state-change shrink-0 cursor-pointer"
          >
            Avisar quando liberar
          </button>
        </article>
      </section>

      {feedback ? <p className="font-body text-body-sm text-light-on-surface-variant mt-gutter-md">{feedback}</p> : null}
    </>
  );
}
