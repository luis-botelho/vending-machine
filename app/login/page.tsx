'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { isAuthConfigured, signInWithPassword, signUp } from '@/lib/auth';

type Mode = 'entrar' | 'criar';

const focusRing = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary';
const inputClass =
  'w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none transition-colors duration-state-change';
const tabIdle =
  'flex-1 px-gutter-md py-2 rounded font-label text-label-md text-light-on-surface-variant hover:bg-light-surface-container-low transition-colors duration-state-change cursor-pointer';
const tabActive =
  'flex-1 px-gutter-md py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md cursor-pointer';

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>('entrar');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const disabled = !isAuthConfigured || submitting;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (disabled) return;
    setSubmitting(true);
    setFeedback(null);

    const result = mode === 'entrar' ? await signInWithPassword(email, password) : await signUp(email, password);
    setSubmitting(false);

    if (!result.ok) {
      setFeedback(result.message);
      return;
    }
    if (result.needsConfirmation) {
      setFeedback('Confirme seu e-mail para entrar.');
      return;
    }
    router.push('/app');
  }

  return (
    <div className="min-h-screen bg-light-surface text-light-on-surface flex flex-col">
      <header className="border-b border-light-outline-variant bg-light-surface-container-lowest">
        <div className="mx-auto max-w-7xl px-gutter-lg lg:px-gutter-xl h-16 flex items-center justify-between gap-gutter-md">
          <Link href="/" className={`flex items-center gap-gutter-sm ${focusRing}`}>
            <div className="w-8 h-8 rounded bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                smart_toy
              </span>
            </div>
            <span className="font-headline text-title-md">Vending Machine</span>
          </Link>
          <Link href="/" className={`font-label text-label-md text-light-primary hover:underline ${focusRing}`}>
            Voltar
          </Link>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-gutter-lg py-section">
        <section
          aria-labelledby="acesso-form-titulo"
          className="w-full max-w-md bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-xl flex flex-col gap-gutter-lg"
        >
          <div className="flex flex-col gap-1">
            <span className="font-mono text-mono-sm uppercase tracking-wider text-light-primary">Acesso</span>
            <h1 id="acesso-form-titulo" className="font-headline text-headline-lg">
              Acessar o Vending Machine
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Use seu e-mail e senha para abrir o painel do Agente.
            </p>
          </div>

          <div className="flex gap-1 p-1 rounded bg-light-surface-container-low border border-light-outline-variant/60" role="group" aria-label="Modo de acesso">
            <button
              type="button"
              aria-pressed={mode === 'entrar'}
              onClick={() => {
                setMode('entrar');
                setFeedback(null);
              }}
              className={`${mode === 'entrar' ? tabActive : tabIdle} ${focusRing}`}
            >
              Entrar
            </button>
            <button
              type="button"
              aria-pressed={mode === 'criar'}
              onClick={() => {
                setMode('criar');
                setFeedback(null);
              }}
              className={`${mode === 'criar' ? tabActive : tabIdle} ${focusRing}`}
            >
              Criar conta
            </button>
          </div>

          {!isAuthConfigured ? (
            <p className="inline-flex items-center gap-gutter-sm px-gutter-md py-2 rounded-md bg-light-surface-container-low border border-light-outline-variant font-label text-label-md text-light-on-surface-variant">
              <span className="material-symbols-outlined text-[18px] text-light-primary" aria-hidden="true">
                cloud_off
              </span>
              Conexão pendente
            </p>
          ) : null}

          <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
            <label className="flex flex-col gap-1.5" htmlFor="login-email">
              <span className="font-label text-label-md text-light-on-surface">E-mail</span>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="voce@empresa.com"
                className={inputClass}
              />
            </label>

            <label className="flex flex-col gap-1.5" htmlFor="login-password">
              <span className="font-label text-label-md text-light-on-surface">Senha</span>
              <input
                id="login-password"
                type="password"
                autoComplete={mode === 'entrar' ? 'current-password' : 'new-password'}
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className={inputClass}
              />
            </label>

            <button
              type="submit"
              disabled={disabled}
              className={`inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-state-change disabled:opacity-60 disabled:cursor-not-allowed ${focusRing}`}
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                {mode === 'entrar' ? 'login' : 'person_add'}
              </span>
              {mode === 'entrar' ? 'Entrar' : 'Criar conta'}
            </button>
          </form>

          {feedback ? (
            <p className="font-body text-body-sm text-light-on-surface-variant" role="status" aria-live="polite">
              {feedback}
            </p>
          ) : null}
        </section>
      </main>
    </div>
  );
}
