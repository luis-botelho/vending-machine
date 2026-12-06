'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { usePathname } from 'next/navigation';
import { hasDataConnection, supabase } from '@/lib/supabase';
import { getTenantSettings, updateTenantSettings } from '@/lib/services/settings';
import { getCurrentTenant } from '@/lib/services/tenants';
import type { TenantSettings } from '@/lib/types';

type LocalOverride = Partial<Pick<TenantSettings, 'is_active' | 'daily_limit'>>;

type TenantContextValue = {
  tenantName: string | null;
  settings: TenantSettings | null;
  isActive: boolean;
  dailyLimit: number | null;
  windowStart: string | null;
  windowEnd: string | null;
  isConnected: boolean;
  feedback: string | null;
  setIsActive: (value: boolean) => void;
  setDailyLimit: (value: number) => void;
};

const TenantContext = createContext<TenantContextValue | null>(null);

function isPublicPath(pathname: string): boolean {
  return (
    pathname === '/' ||
    pathname === '/login' ||
    pathname === '/privacidade' ||
    pathname === '/cookies' ||
    pathname.startsWith('/admin') ||
    pathname.startsWith('/funil')
  );
}

export function TenantProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isPublic = isPublicPath(pathname);
  const [tenantName, setTenantName] = useState<string | null>(null);
  const [settings, setSettings] = useState<TenantSettings | null>(null);
  const [override, setOverride] = useState<LocalOverride>({});
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (!hasDataConnection || !supabase) return;

    function load() {
      if (isPublic) {
        setTenantName(null);
        setSettings(null);
        return () => {};
      }
      let cancelled = false;
      Promise.all([getCurrentTenant(), getTenantSettings()]).then(([tenant, loadedSettings]) => {
        if (cancelled) return;
        setTenantName(tenant?.name ?? null);
        setSettings(loadedSettings);
      });
      return () => {
        cancelled = true;
      };
    }

    let cancel = load();
    const { data: subscription } = supabase.auth.onAuthStateChange((_event, session) => {
      cancel();
      if (session) {
        cancel = load();
      } else {
        setTenantName(null);
        setSettings(null);
      }
    });

    return () => {
      cancel();
      subscription.subscription.unsubscribe();
    };
  }, [isPublic]);

  const persist = useCallback(
    async (patch: LocalOverride) => {
      if (!settings) {
        setFeedback('Conexão pendente: alteração válida apenas nesta sessão.');
        return;
      }
      const ok = await updateTenantSettings(patch);
      setFeedback(ok ? 'Configuração salva.' : 'Não foi possível salvar a configuração.');
      if (ok) {
        setSettings({ ...settings, ...patch });
      } else {
        setOverride((current) => ({
          ...current,
          ...('is_active' in patch ? { is_active: settings.is_active } : {}),
          ...('daily_limit' in patch ? { daily_limit: settings.daily_limit } : {}),
        }));
      }
    },
    [settings],
  );

  const value = useMemo<TenantContextValue>(
    () => ({
      tenantName,
      settings,
      isActive: override.is_active ?? settings?.is_active ?? false,
      dailyLimit: override.daily_limit ?? settings?.daily_limit ?? null,
      windowStart: settings?.window_start ?? null,
      windowEnd: settings?.window_end ?? null,
      isConnected: hasDataConnection && settings !== null,
      feedback,
      setIsActive: (is_active) => {
        setOverride((current) => ({ ...current, is_active }));
        void persist({ is_active });
      },
      setDailyLimit: (daily_limit) => {
        setOverride((current) => ({ ...current, daily_limit }));
        void persist({ daily_limit });
      },
    }),
    [override, feedback, persist, settings, tenantName],
  );

  return <TenantContext.Provider value={value}>{children}</TenantContext.Provider>;
}

export function useTenant(): TenantContextValue {
  const context = useContext(TenantContext);
  if (!context) throw new Error('useTenant precisa estar dentro de TenantProvider');
  return context;
}
