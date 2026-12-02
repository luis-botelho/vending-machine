import type { Metadata } from 'next';
import Link from 'next/link';
import { ManageCookiesButton } from '@/components/CookieConsent';
import { POLICY_VERSION } from '@/lib/privacy';

export const metadata: Metadata = {
  title: 'Cookies — Vending Machine',
  description: 'Chaves locais e preferência de cookies do Vending Machine.',
};

const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary';
const footerLink = `font-label text-label-md text-light-primary hover:underline ${focusRing}`;
const buttonClass = `inline-flex items-center justify-center px-gutter-lg py-3 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-state-change ${focusRing}`;

export default function CookiesPage() {
  return (
    <div className="min-h-screen bg-light-surface text-light-on-surface">
      <header className="border-b border-light-outline-variant bg-light-surface-container-lowest">
        <div className="mx-auto max-w-3xl px-gutter-lg lg:px-gutter-xl h-16 flex items-center justify-between gap-gutter-md">
          <p className="font-headline text-title-md">Vending Machine</p>
          <Link href="/" className={footerLink}>
            Voltar ao início
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-gutter-lg lg:px-gutter-xl py-section flex flex-col gap-section">
        <div className="flex flex-col gap-gutter-sm">
          <span className="font-mono text-mono-sm uppercase tracking-wider text-light-primary">
            Cookies
          </span>
          <h1 className="font-display text-display-lg-mobile md:text-display-lg">Cookies</h1>
          <p className="font-body text-body-lg text-pretty">
            Esta página descreve as chaves armazenadas no navegador pelo código hoje.
          </p>
        </div>

        <section aria-labelledby="chaves-titulo" className="flex flex-col gap-gutter-md">
          <h2 id="chaves-titulo" className="font-headline text-headline-sm">
            O que existe hoje
          </h2>
          <div className="overflow-x-auto rounded-md border border-light-outline-variant bg-light-surface-container-lowest">
            <table className="w-full text-left font-body text-body-sm">
              <thead className="bg-light-surface-container-low font-title text-title-sm">
                <tr>
                  <th scope="col" className="p-gutter-md">Chave</th>
                  <th scope="col" className="p-gutter-md">Categoria</th>
                  <th scope="col" className="p-gutter-md">Finalidade</th>
                  <th scope="col" className="p-gutter-md">Duração</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-t border-light-outline-variant/60">
                  <td className="p-gutter-md align-top">
                    <code className="font-mono text-mono-sm">vm_cookie_consent</code>
                    <span className="block text-light-on-surface-variant">localStorage</span>
                  </td>
                  <td className="p-gutter-md align-top">
                    Registro de consentimento
                    <span className="block text-light-on-surface-variant">necessário</span>
                  </td>
                  <td className="p-gutter-md align-top">
                    Registra a versão, a data e as categorias escolhidas para reaplicar a escolha e
                    permitir a revogação.
                  </td>
                  <td className="p-gutter-md align-top">Até você alterar ou apagar a chave</td>
                </tr>
                <tr className="border-t border-light-outline-variant/60">
                  <td className="p-gutter-md align-top">
                    <code className="font-mono text-mono-sm">{'sb-<projeto>-auth-token'}</code>
                    <span className="block text-light-on-surface-variant">
                      localStorage · padrão do Supabase Auth
                    </span>
                  </td>
                  <td className="p-gutter-md align-top">Necessária ao login</td>
                  <td className="p-gutter-md align-top">
                    Mantém a sessão de quem entrou com e-mail e senha.
                  </td>
                  <td className="p-gutter-md align-top">Até você sair</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="font-body text-body-md text-light-on-surface-variant">
            A preferência só é gravada quando você escolhe. A sessão do Supabase Auth só aparece
            depois que você entra com e-mail e senha.
          </p>
        </section>

        <section aria-labelledby="ausencia-titulo" className="flex flex-col gap-gutter-sm">
          <h2 id="ausencia-titulo" className="font-headline text-headline-sm">
            O que não existe hoje
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Não há cookies de medição ou publicidade ativos, nem pixels ou tags de terceiros. As
            fontes do Google são baixadas apenas durante o build; no site, os arquivos são servidos
            pelo próprio domínio. O Supabase é usado para autenticação e operação do produto e
            recebe os dados necessários ao login e às telas internas. As categorias opcionais de
            medição ou publicidade começam desligadas; nenhuma tag opcional é carregada antes da
            sua escolha.
          </p>
        </section>

        <section aria-labelledby="escolha-titulo" className="flex flex-col gap-gutter-md">
          <h2 id="escolha-titulo" className="font-headline text-headline-sm">
            Escolher e revogar
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Você pode aceitar, rejeitar ou rever cada categoria a qualquer momento, sem cadastro e
            sem e-mail. A revogação usa o mesmo caminho da escolha. A preferência fica só neste
            navegador e não é enviada ao servidor.
          </p>
          <ManageCookiesButton className={buttonClass} />
          <p className="font-body text-body-md text-light-on-surface-variant">
            Detalhes sobre finalidades e bases legais estão em
            <Link href="/privacidade" className={footerLink}>
              {' '}
              Privacidade
            </Link>
            .
          </p>
        </section>

        <section aria-labelledby="navegador-titulo" className="flex flex-col gap-gutter-sm">
          <h2 id="navegador-titulo" className="font-headline text-headline-sm">
            Bloquear ou remover no navegador
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Abra as configurações do navegador, entre em Privacidade e dados do site e remova os
            dados deste endereço. Se quiser só impedir novas gravações, ative o bloqueio de cookies
            e de armazenamento do site. Ao voltar, o banner de escolha aparece de novo.
          </p>
        </section>
      </main>

      <footer className="border-t border-light-outline-variant bg-light-surface-container-lowest">
        <div className="mx-auto max-w-3xl px-gutter-lg lg:px-gutter-xl py-gutter-lg flex flex-wrap items-center justify-between gap-gutter-sm">
          <p className="font-label text-label-md text-light-on-surface-variant">
            Vending Machine · Versão {POLICY_VERSION}
          </p>
          <nav aria-label="Links legais" className="flex flex-wrap items-center gap-gutter-md">
            <Link href="/privacidade" className={footerLink}>
              Privacidade
            </Link>
            <Link href="/cookies" className={footerLink}>
              Cookies
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
