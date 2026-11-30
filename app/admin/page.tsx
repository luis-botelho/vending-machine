'use client';

import { useEffect, useState } from 'react';
import { EmptyState, PageHeader, StatusPill } from '@/components/ui';
import { listAdminTenants, updateAdminTenantSettings } from '@/lib/services/admin';
import type { AdminTenant } from '@/lib/types';
import { AccessMessage, useOwnerAccess } from './owner-ui';

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })
    .format(date)
    .replace('.', '');
}

export default function AdminPage() {
  const access = useOwnerAccess();
  const [tenants, setTenants] = useState<AdminTenant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (access !== 'granted') return;
    let mounted = true;
    setLoading(true);
    setError(false);
    void listAdminTenants().then((loaded) => {
      if (!mounted) return;
      setTenants(loaded ?? []);
      setError(loaded === null);
      setLoading(false);
    });
    return () => {
      mounted = false;
    };
  }, [access, reloadKey]);

  if (access !== 'granted') return <AccessMessage access={access} />;

  async function toggleAgent(tenant: AdminTenant) {
    if (tenant.is_active === null || busyId) return;
    setBusyId(tenant.id);
    const ok = await updateAdminTenantSettings(tenant.id, { is_active: !tenant.is_active });
    if (ok) {
      setTenants((current) =>
        current.map((item) =>
          item.id === tenant.id ? { ...item, is_active: !tenant.is_active } : item,
        ),
      );
    }
    setFeedback(ok ? 'Agente atualizado.' : 'Não foi possível atualizar o Agente.');
    setBusyId(null);
  }

  async function saveLimit(tenant: AdminTenant) {
    if (busyId) return;
    const raw = drafts[tenant.id] ?? (tenant.daily_limit === null ? '' : String(tenant.daily_limit));
    const limit = Number(raw);
    if (!raw.trim() || !Number.isInteger(limit) || limit < 0) {
      setFeedback('Informe um limite diário inteiro e maior ou igual a zero.');
      return;
    }
    setBusyId(tenant.id);
    const ok = await updateAdminTenantSettings(tenant.id, { daily_limit: limit });
    if (ok) {
      setTenants((current) =>
        current.map((item) => (item.id === tenant.id ? { ...item, daily_limit: limit } : item)),
      );
    }
    setFeedback(ok ? 'Limite diário salvo.' : 'Não foi possível salvar o limite diário.');
    setBusyId(null);
  }

  return (
    <>
      <PageHeader
        title="Clientes"
        description="Ligue ou pause o Agente e ajuste o limite diário de cada cliente."
      />

      {feedback ? (
        <p className="font-body text-body-sm text-light-on-surface-variant mb-gutter-md" role="status">
          {feedback}
        </p>
      ) : null}

      {error ? (
        <section className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg">
          <h2 className="font-title text-title-md text-light-on-surface">Não foi possível carregar os clientes</h2>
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
          Carregando clientes...
        </p>
      ) : tenants.length === 0 ? (
        <EmptyState title="Nenhum cliente cadastrado" description="Os clientes aparecem aqui após o cadastro." />
      ) : (
        <section className="overflow-x-auto rounded-lg border border-light-outline-variant bg-light-surface-container-lowest" aria-label="Clientes e controles do Agente">
          <table className="w-full min-w-[860px] text-left">
            <thead className="bg-light-surface-container-low border-b border-light-outline-variant/60">
              <tr className="font-label text-label-sm text-light-on-surface-variant">
                <th scope="col" className="px-gutter-md py-3">Cliente</th>
                <th scope="col" className="px-gutter-md py-3 tabular-nums">Criado em</th>
                <th scope="col" className="px-gutter-md py-3">Agente</th>
                <th scope="col" className="px-gutter-md py-3">Limite diário</th>
                <th scope="col" className="px-gutter-md py-3 tabular-nums">Janela</th>
                <th scope="col" className="px-gutter-md py-3">Ações</th>
              </tr>
            </thead>
            <tbody>
              {tenants.map((tenant) => (
                <tr key={tenant.id} className="border-b border-light-outline-variant/60 last:border-b-0">
                  <td className="px-gutter-md py-3 font-title text-title-sm text-light-on-surface">{tenant.name}</td>
                  <td className="px-gutter-md py-3 font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                    {formatDate(tenant.created_at)}
                  </td>
                  <td className="px-gutter-md py-3">
                    <StatusPill
                      tone={tenant.is_active === null ? 'neutral' : tenant.is_active ? 'success' : 'warning'}
                    >
                      {tenant.is_active === null ? 'Sem configuração' : tenant.is_active ? 'Ativo' : 'Pausado'}
                    </StatusPill>
                  </td>
                  <td className="px-gutter-md py-3">
                    <input
                      type="number"
                      min={0}
                      step={1}
                      value={drafts[tenant.id] ?? (tenant.daily_limit === null ? '' : String(tenant.daily_limit))}
                      onChange={(event) => setDrafts((current) => ({ ...current, [tenant.id]: event.target.value }))}
                      aria-label={`Limite diário de ${tenant.name}`}
                      placeholder="—"
                      className="w-24 rounded border border-light-outline-variant bg-light-surface-container-lowest px-2 py-1.5 font-mono text-mono-sm tabular-nums focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none"
                    />
                  </td>
                  <td className="px-gutter-md py-3 font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                    {tenant.window_start && tenant.window_end
                      ? `${tenant.window_start} – ${tenant.window_end}`
                      : '—'}
                  </td>
                  <td className="px-gutter-md py-3">
                    <div className="flex flex-wrap gap-gutter-sm">
                      <button
                        type="button"
                        disabled={tenant.is_active === null || busyId === tenant.id}
                        onClick={() => void toggleAgent(tenant)}
                        className="rounded border border-light-outline-variant px-2.5 py-1.5 font-label text-label-sm text-light-on-surface hover:bg-light-surface-container-low transition-colors duration-state-change disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {tenant.is_active ? 'Pausar Agente' : 'Ativar Agente'}
                      </button>
                      <button
                        type="button"
                        disabled={busyId === tenant.id}
                        onClick={() => void saveLimit(tenant)}
                        className="rounded bg-light-primary px-2.5 py-1.5 font-label text-label-sm text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Salvar limite
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </>
  );
}
