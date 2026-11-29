'use client';

import { useId, type ReactNode } from 'react';

export function PageHeader({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md pb-gutter-lg mb-gutter-lg border-b border-light-outline-variant/60">
      <div>
        <h1 className="font-headline text-headline-lg text-light-on-surface text-balance">{title}</h1>
        <p className="font-body text-body-md text-light-on-surface-variant mt-1 text-pretty">{description}</p>
      </div>
      {children ? <div className="flex items-center gap-gutter-sm shrink-0">{children}</div> : null}
    </header>
  );
}

export function StatusPill({
  tone = 'neutral',
  children,
}: {
  tone?: 'success' | 'warning' | 'neutral' | 'tertiary';
  children: ReactNode;
}) {
  const toneClass = {
    success: 'bg-success-container text-on-success-container',
    warning: 'bg-warning-container text-on-warning-container',
    neutral: 'bg-light-surface-container-high text-light-on-surface-variant',
    tertiary: 'bg-light-tertiary-container text-light-on-tertiary-container',
  }[tone];
  const dotClass = {
    success: 'bg-success',
    warning: 'bg-warning',
    neutral: 'bg-light-outline',
    tertiary: 'bg-light-tertiary',
  }[tone];

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-label text-label-sm ${toneClass}`}
      role="status"
    >
      <span className={`w-1.5 h-1.5 rounded-full ${dotClass}`} />
      {children}
    </span>
  );
}

export function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <div className="p-gutter-md rounded-md bg-light-surface-container-low border border-light-outline-variant/60 flex flex-col gap-1">
      <p className="font-title text-title-sm text-light-on-surface">{title}</p>
      <p className="font-body text-body-sm text-light-on-surface-variant">{description}</p>
    </div>
  );
}

export function SafetyToggle({
  title,
  description,
  checked,
  onChange,
}: {
  title: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  const labelId = useId();
  return (
    <div className="flex items-start justify-between gap-gutter-md p-gutter-md rounded-md border border-light-outline-variant bg-light-surface-container-lowest">
      <div className="flex flex-col gap-0.5" id={labelId}>
        <span className="font-title text-title-sm text-light-on-surface">{title}</span>
        <span className="font-body text-body-sm text-light-on-surface-variant">{description}</span>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={labelId}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-state-change mt-0.5 ${
          checked ? 'bg-light-primary' : 'bg-light-outline-variant'
        }`}
      >
        <span
          className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-light-on-primary transition-transform duration-state-change ${
            checked ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  );
}
