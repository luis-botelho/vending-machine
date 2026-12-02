'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { COOKIE_CONSENT_VERSION } from '@/lib/privacy';

export const COOKIE_CONSENT_KEY = 'vm_cookie_consent';
const OPEN_SETTINGS_EVENT = 'vm:open-cookie-settings';

type Categories = {
  necessary: true;
  preferences: boolean;
  measurement: boolean;
  advertising: boolean;
};

type Consent = {
  version: typeof COOKIE_CONSENT_VERSION;
  created_at: string;
  categories: Categories;
};

const denied: Categories = {
  necessary: true,
  preferences: false,
  measurement: false,
  advertising: false,
};

const allowed: Categories = {
  necessary: true,
  preferences: true,
  measurement: true,
  advertising: true,
};

const optionalCategories = [
  {
    key: 'preferences',
    title: 'Preferências',
    description: 'Reservado para lembrar escolhas de visualização quando existirem.',
  },
  {
    key: 'measurement',
    title: 'Medição',
    description: 'Reservado para medir o uso das páginas quando houver medição ativa.',
  },
  {
    key: 'advertising',
    title: 'Publicidade',
    description: 'Reservado para anúncios personalizados se existirem no futuro.',
  },
] as const;

const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary';
const actionClass = `inline-flex items-center justify-center px-gutter-md py-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-primary font-label text-label-md hover:bg-light-surface-container-low transition-colors duration-state-change ${focusRing}`;
const textLinkClass = `font-label text-label-md text-light-primary underline underline-offset-2 hover:text-light-primary-container ${focusRing}`;

function readConsent(): Consent | null {
  try {
    const raw = window.localStorage.getItem(COOKIE_CONSENT_KEY);
    if (!raw) return null;
    const value: unknown = JSON.parse(raw);
    if (typeof value !== 'object' || value === null) return null;
    const record = value as Record<string, unknown>;
    const categories = record.categories as Record<string, unknown> | undefined;
    if (
      record.version !== COOKIE_CONSENT_VERSION ||
      typeof record.created_at !== 'string' ||
      !categories ||
      categories.necessary !== true ||
      typeof categories.preferences !== 'boolean' ||
      typeof categories.measurement !== 'boolean' ||
      typeof categories.advertising !== 'boolean'
    ) {
      return null;
    }
    return {
      version: COOKIE_CONSENT_VERSION,
      created_at: record.created_at,
      categories: {
        necessary: true,
        preferences: categories.preferences,
        measurement: categories.measurement,
        advertising: categories.advertising,
      },
    };
  } catch {
    return null;
  }
}

export function ManageCookiesButton({ className = '' }: { className?: string }) {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(OPEN_SETTINGS_EVENT))}
      className={`inline-flex items-center justify-center px-gutter-md py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant font-label text-label-md hover:bg-light-surface-container-low hover:text-light-primary transition-colors duration-state-change ${focusRing} ${className}`}
    >
      Gerenciar cookies
    </button>
  );
}

export function CookieConsent() {
  const [consent, setConsent] = useState<Consent | null>(null);
  const [ready, setReady] = useState(false);
  const [view, setView] = useState<'closed' | 'banner' | 'settings'>('banner');
  const [draft, setDraft] = useState<Categories>(denied);
  const [error, setError] = useState<string | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const focusOnView = useRef(false);

  useEffect(() => {
    const saved = readConsent();
    if (saved) {
      setConsent(saved);
      setDraft(saved.categories);
      setView('closed');
    }
    setReady(true);

    const openSettings = () => {
      setDraft(readConsent()?.categories ?? denied);
      setError(null);
      focusOnView.current = true;
      setView('settings');
    };
    window.addEventListener(OPEN_SETTINGS_EVENT, openSettings);
    return () => window.removeEventListener(OPEN_SETTINGS_EVENT, openSettings);
  }, []);

  useEffect(() => {
    if (focusOnView.current && view !== 'closed') {
      headingRef.current?.focus();
      focusOnView.current = false;
    }
  }, [view]);

  function persist(categories: Categories) {
    const record: Consent = {
      version: COOKIE_CONSENT_VERSION,
      created_at: new Date().toISOString(),
      categories: { ...categories, necessary: true },
    };
    try {
      window.localStorage.setItem(COOKIE_CONSENT_KEY, JSON.stringify(record));
    } catch {
      setError('Não foi possível salvar a preferência neste navegador.');
      return;
    }
    setConsent(record);
    setDraft(denied);
    setError(null);
    setView('closed');
  }

  function openSettings() {
    setDraft(readConsent()?.categories ?? denied);
    setError(null);
    focusOnView.current = true;
    setView('settings');
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== 'Escape') return;
    if (view === 'settings') {
      focusOnView.current = true;
      setView('banner');
    } else if (consent) {
      setView('closed');
    }
  }

  if (!ready) return null;

  return (
    <>
      {view === 'closed' && consent ? (
        <ManageCookiesButton className="fixed bottom-gutter-md right-gutter-md z-40" />
      ) : null}

      {view !== 'closed' ? (
        <div
          role="dialog"
          aria-modal="false"
          aria-labelledby="vm-cookie-title"
          aria-describedby="vm-cookie-description"
          onKeyDown={handleKeyDown}
          className="fixed inset-x-0 bottom-0 z-50 p-gutter-md"
        >
          <div className="mx-auto max-w-3xl rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg shadow-[0_8px_30px_rgba(0,0,0,0.12)]">
            <h2
              id="vm-cookie-title"
              ref={headingRef}
              tabIndex={-1}
              className="font-headline text-headline-sm outline-none"
            >
              {view === 'banner' ? 'Escolha sobre cookies' : 'Configurar cookies'}
            </h2>
            <p
              id="vm-cookie-description"
              className="mt-2 font-body text-body-sm text-light-on-surface-variant"
            >
              {view === 'banner'
                ? 'Nada opcional é ligado sem sua decisão. Hoje não há tags de medição ou publicidade ativas: guardamos a escolha para aplicá-la a futuras tags.'
                : 'As categorias opcionais começam desmarcadas. Hoje não há tags ativas nelas; sua escolha fica registrada e será aplicada a futuras tags.'}
            </p>
            <div className="mt-gutter-sm flex flex-wrap items-center gap-gutter-md">
              <Link href="/privacidade" className={textLinkClass}>
                Ler Privacidade
              </Link>
              <Link href="/cookies" className={textLinkClass}>
                Ler Cookies
              </Link>
            </div>

            {view === 'banner' ? (
              <div className="mt-gutter-lg flex flex-col sm:flex-row gap-gutter-sm">
                <button type="button" onClick={() => persist(allowed)} className={actionClass}>
                  Aceitar tudo
                </button>
                <button type="button" onClick={() => persist(denied)} className={actionClass}>
                  Rejeitar não necessários
                </button>
                <button type="button" onClick={openSettings} className={actionClass}>
                  Configurar
                </button>
              </div>
            ) : (
              <div className="mt-gutter-lg flex flex-col gap-gutter-md">
                <div className="p-gutter-md rounded-md border border-light-outline-variant bg-light-surface-container-low">
                  <p className="font-title text-title-sm text-light-on-surface">
                    Necessários — sempre ativo
                  </p>
                  <p className="mt-1 font-body text-body-sm text-light-on-surface-variant">
                    Mantém o login e guarda a sua escolha de cookies. Não é uma opção de
                    consentimento: é necessário para o funcionamento.
                  </p>
                </div>

                <fieldset className="flex flex-col gap-gutter-sm">
                  <legend className="sr-only">Categorias opcionais</legend>
                  {optionalCategories.map((category) => (
                    <label
                      key={category.key}
                      className="flex items-start gap-gutter-md p-gutter-md rounded-md border border-light-outline-variant bg-light-surface-container-lowest cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={draft[category.key]}
                        onChange={(event) =>
                          setDraft({ ...draft, [category.key]: event.target.checked })
                        }
                        className={`mt-0.5 h-4 w-4 shrink-0 accent-light-primary ${focusRing}`}
                      />
                      <span>
                        <span className="block font-title text-title-sm text-light-on-surface">
                          {category.title}
                        </span>
                        <span className="block font-body text-body-sm text-light-on-surface-variant">
                          {category.description}
                        </span>
                      </span>
                    </label>
                  ))}
                </fieldset>

                <div className="flex flex-col sm:flex-row gap-gutter-sm">
                  <button type="button" onClick={() => persist(denied)} className={actionClass}>
                    Rejeitar tudo
                  </button>
                  <button type="button" onClick={() => persist(draft)} className={actionClass}>
                    Salvar escolhas
                  </button>
                </div>
              </div>
            )}

            {error ? (
              <p role="alert" className="mt-gutter-md font-body text-body-sm text-light-error">
                {error}
              </p>
            ) : null}
          </div>
        </div>
      ) : null}
    </>
  );
}
