'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import { hasDataConnection } from '@/lib/supabase';
import { listTenantMessages } from '@/lib/services/messages';
import { useTenant } from './TenantProvider';

const navItems = [
  { href: '/', label: 'Painel de Controle', icon: 'speed' },
  { href: '/onboarding', label: 'DNA da Empresa', icon: 'psychology' },
  { href: '/integrations', label: 'Central de Conexões', icon: 'hub' },
  { href: '/pipeline', label: 'Pipeline & CRM', icon: 'view_kanban' },
  { href: '/calendar', label: 'Agenda Própria', icon: 'calendar_month' },
];

const linkBase =
  'flex items-center gap-gutter-sm px-3 py-2 rounded font-label text-label-lg whitespace-nowrap';
const linkActive = 'bg-light-secondary-container/60 text-light-primary font-semibold';
const linkIdle =
  'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface transition-colors duration-state-change';

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { tenantName, isActive, isConnected, dailyLimit } = useTenant();
  const [approaches, setApproaches] = useState<number | null>(null);

  useEffect(() => {
    if (!hasDataConnection) return;
    let mounted = true;
    listTenantMessages().then((messages) => {
      if (!mounted) return;
      const today = new Date().toISOString().slice(0, 10);
      setApproaches(messages.filter((item) => item.direction === 'out' && item.created_at.startsWith(today)).length);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const pillClass =
    !isConnected || !hasDataConnection
      ? 'inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-light-surface-container-high text-light-on-surface-variant font-label text-label-sm'
      : isActive
        ? 'inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm'
        : 'inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm';

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      <aside className="w-full lg:w-60 shrink-0 bg-light-surface-container-lowest border-b lg:border-b-0 lg:border-r border-light-outline-variant lg:min-h-screen flex flex-col justify-between p-gutter-md">
        <div>
          <div className="flex items-center gap-gutter-sm px-2 py-1.5">
            <div className="w-8 h-8 rounded bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px]">smart_toy</span>
            </div>
            <div className="min-w-0">
              <p className="font-headline text-title-md text-light-on-surface leading-tight">Vending Machine</p>
              <p className="font-label text-label-sm text-light-on-surface-variant">Agente SDR Autônomo</p>
            </div>
          </div>

          <nav aria-label="Navegação principal" className="mt-gutter-lg flex lg:flex-col gap-1 overflow-x-auto pb-1 lg:pb-0">
            {navItems.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={`${linkBase} ${active ? linkActive : linkIdle}`}
                >
                  <span
                    className="material-symbols-outlined text-[20px]"
                    style={active ? { fontVariationSettings: "'FILL' 1" } : undefined}
                  >
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="hidden lg:flex flex-col gap-gutter-sm p-3 rounded-md bg-light-surface-container-low border border-light-outline-variant/60 mt-gutter-lg">
          <div className="flex items-center justify-between gap-2">
            <span className="font-title text-title-sm text-light-on-surface truncate">
              {tenantName ?? 'Tenant não conectado'}
            </span>
            <span className={pillClass}>
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  !isConnected || !hasDataConnection
                    ? 'bg-light-outline'
                    : isActive
                      ? 'bg-success'
                      : 'bg-warning'
                }`}
              />
              {!isConnected || !hasDataConnection ? 'Conexão pendente' : isActive ? 'Ativo' : 'Pausado'}
            </span>
          </div>
          <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
            {isConnected && approaches !== null && dailyLimit !== null
              ? `${approaches} / ${dailyLimit} abordagens hoje`
              : 'Abordagens hoje: aguardando conexão'}
          </p>
        </div>
      </aside>

      <main className="flex-1 min-w-0 p-gutter-lg lg:p-gutter-xl max-w-7xl">{children}</main>
    </div>
  );
}
