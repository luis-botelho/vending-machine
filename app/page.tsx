import Link from 'next/link';

const flow = [
  {
    title: 'Configurar DNA da Empresa',
    description: 'Descreva a oferta, o cliente ideal e a forma de conversar do Agente.',
    icon: 'psychology',
  },
  {
    title: 'Conectar agenda e canais',
    description: 'Ligue a agenda e os canais de abordagem antes de ativar o Agente.',
    icon: 'hub',
  },
  {
    title: 'Ativar Agente',
    description: 'Ligue ou pause a operação e ajuste os limites de segurança.',
    icon: 'bolt',
  },
  {
    title: 'Acompanhar leads e reuniões',
    description: 'Leia as conversas e siga cada Reunião Marcada na agenda.',
    icon: 'monitoring',
  },
];

const screens = [
  {
    title: 'DNA da Empresa',
    description: 'Configure o contexto que orienta o Agente.',
    icon: 'psychology',
  },
  {
    title: 'Central de Conexões',
    description: 'Conecte a agenda e os canais de abordagem.',
    icon: 'hub',
  },
  {
    title: 'Painel de Controle',
    description: 'Ligue ou pause o Agente e acompanhe a operação.',
    icon: 'speed',
  },
  {
    title: 'Pipeline / CRM Vivo',
    description: 'Acompanhe leads, conversas e estágios.',
    icon: 'view_kanban',
  },
  {
    title: 'Agenda Própria',
    description: 'Acompanhe Reuniões Marcadas e o resumo pré-call.',
    icon: 'calendar_month',
  },
];

const focusRing = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-light-surface text-light-on-surface">
      <header className="border-b border-light-outline-variant bg-light-surface-container-lowest">
        <div className="mx-auto max-w-7xl px-gutter-lg lg:px-gutter-xl h-16 flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-sm">
            <div className="w-8 h-8 rounded bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                smart_toy
              </span>
            </div>
            <p className="font-headline text-title-md">Vending Machine</p>
          </div>
          <Link
            href="/login"
            className={`inline-flex items-center gap-gutter-sm px-gutter-md py-2 rounded border border-light-outline-variant font-label text-label-md text-light-on-surface hover:bg-light-surface-container-low transition-colors duration-state-change ${focusRing}`}
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              login
            </span>
            Entrar
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-gutter-lg lg:px-gutter-xl">
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl py-section lg:py-16 items-center">
          <div className="lg:col-span-7 flex flex-col gap-gutter-lg">
            <span className="font-mono text-mono-sm uppercase tracking-wider text-light-primary">
              Agente de vendas autônomo
            </span>
            <h1 className="font-display text-display-lg-mobile md:text-display-lg text-balance">
              Configure o DNA da Empresa. Conecte agenda e canais. Ative o Agente.
            </h1>
            <p className="font-body text-body-lg text-light-on-surface-variant text-pretty max-w-2xl">
              Acompanhe leads, conversas e Reuniões Marcadas no mesmo cockpit, com o Agente operando dentro dos limites que você define.
            </p>
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <Link
                href="/login"
                className={`inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-state-change ${focusRing}`}
              >
                Entrar
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  arrow_forward
                </span>
              </Link>
              <Link
                href="/login"
                className={`inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-lg hover:bg-light-surface-container-low transition-colors duration-state-change ${focusRing}`}
              >
                Criar conta
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <section
              aria-labelledby="fluxo-titulo"
              className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md"
            >
              <div className="flex items-center justify-between gap-gutter-sm pb-gutter-md border-b border-light-outline-variant/60">
                <h2 id="fluxo-titulo" className="font-headline text-headline-sm">
                  Fluxo do Agente
                </h2>
                <span className="material-symbols-outlined text-[22px] text-light-primary" aria-hidden="true">
                  route
                </span>
              </div>
              <ol className="flex flex-col gap-gutter-sm">
                {flow.map((step) => (
                  <li
                    key={step.title}
                    className="flex items-start gap-gutter-md p-gutter-md rounded-md bg-light-surface-container-low border border-light-outline-variant/60"
                  >
                    <span
                      className="material-symbols-outlined text-[20px] text-light-primary shrink-0"
                      aria-hidden="true"
                    >
                      {step.icon}
                    </span>
                    <div className="flex flex-col gap-0.5">
                      <p className="font-title text-title-sm text-light-on-surface">{step.title}</p>
                      <p className="font-body text-body-sm text-light-on-surface-variant">{step.description}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          </div>
        </section>

        <section aria-labelledby="telas-titulo" className="py-section border-t border-light-outline-variant/60">
          <div className="flex flex-col gap-gutter-sm mb-gutter-xl">
            <span className="font-mono text-mono-sm uppercase tracking-wider text-light-primary">
              Vending Machine
            </span>
            <h2 id="telas-titulo" className="font-headline text-headline-lg">
              As telas do Agente
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              Cada etapa tem um lugar próprio: configurar, conectar, ativar, acompanhar leads e reunir a agenda.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-gutter-md">
            {screens.map((screen) => (
              <article
                key={screen.title}
                className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md"
              >
                <div className="w-10 h-10 rounded-md bg-light-secondary-container/60 text-light-primary flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                    {screen.icon}
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <h3 className="font-title text-title-md text-light-on-surface">{screen.title}</h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant">{screen.description}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section
          aria-labelledby="acesso-titulo"
          className="my-section bg-light-primary text-light-on-primary rounded-lg p-gutter-xl flex flex-col md:flex-row md:items-center justify-between gap-gutter-lg"
        >
          <div className="flex flex-col gap-gutter-sm">
            <h2 id="acesso-titulo" className="font-display text-headline-lg">
              Ative o Agente
            </h2>
            <p className="font-body text-body-md text-light-on-primary-container">
              Comece pelo DNA da Empresa e conecte a agenda antes de ligar a operação.
            </p>
          </div>
          <Link
            href="/login"
            className={`inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded bg-light-surface-container-lowest text-light-primary font-label text-label-lg hover:bg-light-surface-container-low transition-colors duration-state-change shrink-0 ${focusRing}`}
          >
            Entrar
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              arrow_forward
            </span>
          </Link>
        </section>
      </main>

      <footer className="border-t border-light-outline-variant bg-light-surface-container-lowest">
        <div className="mx-auto max-w-7xl px-gutter-lg lg:px-gutter-xl py-gutter-lg flex flex-wrap items-center justify-between gap-gutter-sm">
          <p className="font-label text-label-md text-light-on-surface-variant">Vending Machine</p>
          <nav aria-label="Links legais" className="flex flex-wrap items-center gap-gutter-md">
            <Link
              href="/privacidade"
              className={`font-label text-label-md text-light-primary hover:underline ${focusRing}`}
            >
              Privacidade
            </Link>
            <Link
              href="/cookies"
              className={`font-label text-label-md text-light-primary hover:underline ${focusRing}`}
            >
              Cookies
            </Link>
            <Link
              href="/login"
              className={`font-label text-label-md text-light-primary hover:underline ${focusRing}`}
            >
              Entrar
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
