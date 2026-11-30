'use client';

import Link from 'next/link';
import { useEffect, useState, type ReactNode } from 'react';
import { isSupabaseConfigured } from '@/lib/supabase';
import { isAdmin } from '@/lib/services/admin';

export type OwnerAccess = 'checking' | 'pending' | 'restricted' | 'granted';

export function useOwnerAccess(): OwnerAccess {
  const [access, setAccess] = useState<OwnerAccess>('checking');

  useEffect(() => {
    let mounted = true;
    if (!isSupabaseConfigured) {
      setAccess('pending');
      return;
    }
    void isAdmin().then((allowed) => {
      if (mounted) setAccess(allowed ? 'granted' : 'restricted');
    });
    return () => {
      mounted = false;
    };
  }, []);

  return access;
}

export function AccessMessage({ access }: { access: OwnerAccess }) {
  if (access === 'checking') {
    return (
      <p className="font-body text-body-md text-light-on-surface-variant" role="status">
        Verificando acesso...
      </p>
    );
  }
  const restricted = access === 'restricted';
  return (
    <section
      className="max-w-xl rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg"
      role={restricted ? 'alert' : 'status'}
    >
      <h1 className="font-headline text-headline-md text-light-on-surface">
        {restricted ? 'Acesso restrito' : 'Conexão pendente'}
      </h1>
      <p className="font-body text-body-md text-light-on-surface-variant mt-2">
        {restricted
          ? 'Área disponível apenas para administradores com sessão ativa.'
          : 'Configure a conexão com o banco para liberar esta área.'}
      </p>
    </section>
  );
}

export function OwnerShell({ children }: { children: ReactNode }) {
  const navLink = 'font-label text-label-md text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change';

  return (
    <div className="min-h-screen bg-light-surface text-light-on-surface">
      <header className="border-b border-light-outline-variant/60 bg-light-surface-container-lowest">
        <div className="mx-auto max-w-7xl px-gutter-lg lg:px-gutter-xl py-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-sm">
            <span className="font-headline text-title-md text-light-on-surface">Vending Machine</span>
            <span className="font-label text-label-sm text-light-on-surface-variant">Área do dono</span>
          </div>
          <nav aria-label="Navegação do dono" className="flex items-center gap-gutter-lg">
            <Link href="/admin" className={navLink}>Clientes</Link>
            <Link href="/funil" className={navLink}>Funil de vendas</Link>
            <Link href="/app" className={navLink}>Voltar para /app</Link>
          </nav>
        </div>
      </header>
      <div className="mx-auto max-w-7xl px-gutter-lg lg:px-gutter-xl py-gutter-xl">{children}</div>
    </div>
  );
}
