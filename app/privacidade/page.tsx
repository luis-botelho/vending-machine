import type { Metadata } from 'next';
import Link from 'next/link';
import { POLICY_VERSION } from '@/lib/privacy';

export const metadata: Metadata = {
  title: 'Privacidade — Vending Machine',
  description: 'Tratamento de dados implementado no Vending Machine.',
};

const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary';
const footerLink = `font-label text-label-md text-light-primary hover:underline ${focusRing}`;

export default function PrivacidadePage() {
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
            Privacidade
          </span>
          <h1 className="font-display text-display-lg-mobile md:text-display-lg">Privacidade</h1>
          <p className="font-body text-body-lg text-pretty">
            Esta página descreve o tratamento implementado no código hoje. Não é parecer
            jurídico nem afirma conformidade.
          </p>
        </div>

        <section aria-labelledby="dados-titulo" className="flex flex-col gap-gutter-md">
          <h2 id="dados-titulo" className="font-headline text-headline-sm">
            Dados que o app trata
          </h2>
          <ul className="flex flex-col gap-gutter-sm font-body text-body-md text-light-on-surface-variant">
            <li>
              <strong className="text-light-on-surface">Conta:</strong> e-mail e senha usados no
              cadastro e no login, no Supabase Auth. A senha não é armazenada pelo código do app.
            </li>
            <li>
              <strong className="text-light-on-surface">Tenant e membros:</strong> empresa, vínculo
              de usuários e papéis (owner, admin, member), com isolamento por RLS. As policies
              estão definidas em <code className="font-mono text-mono-sm">supabase/schema.sql</code>, mas
              ainda não foram executadas nem validadas em banco real.
            </li>
            <li>
              <strong className="text-light-on-surface">DNA da Empresa:</strong> nome, produto,
              ticket médio, perfil do cliente ideal, dores, objeções e tom de voz.
            </li>
            <li>
              <strong className="text-light-on-surface">Configurações e integrações:</strong>{' '}
              estado do Agente, limite diário, janela de atuação e canais. Em integrações, o app
              guarda apenas <code className="font-mono text-mono-sm">secret_ref</code>, uma
              referência a segredo — nunca o token em claro.
            </li>
            <li>
              <strong className="text-light-on-surface">
                Leads, mensagens, reuniões e atividade:
              </strong>{' '}
              nome e dados do Lead, histórico de mensagens, horários e resumo de reuniões, fila de
              execuções e eventos do painel.
            </li>
            <li>
              <strong className="text-light-on-surface">Área do dono:</strong> a lista{' '}
              <code className="font-mono text-mono-sm">admin_users</code> e as oportunidades em{' '}
              <code className="font-mono text-mono-sm">saas_opportunities</code> (empresa, contato,
              e-mail, estágio, valor, notas e próximo acompanhamento).
            </li>
            <li>
              <strong className="text-light-on-surface">Consentimento de contato:</strong> o schema
              define <code className="font-mono text-mono-sm">consent_records</code> com finalidade,
              origem, versão do texto e data/hora da manifestação. A tabela ainda não foi executada
              em banco e nenhum disparo outbound está implementado ou autorizado.
            </li>
            <li>
              <strong className="text-light-on-surface">Preferência de cookies:</strong> a chave
              local <code className="font-mono text-mono-sm">vm_cookie_consent</code> guarda, no
              navegador, versão, data e categorias escolhidas.
            </li>
          </ul>
        </section>

        <section aria-labelledby="bases-titulo" className="flex flex-col gap-gutter-md">
          <h2 id="bases-titulo" className="font-headline text-headline-sm">
            Finalidades e bases legais
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant">
            As bases abaixo são indicação técnica do repositório. A decisão final cabe ao
            controlador e ainda não foi registrada: onde há dúvida, o inventário interno marca
            &quot;a confirmar&quot;.
          </p>
          <div className="overflow-x-auto rounded-md border border-light-outline-variant bg-light-surface-container-lowest">
            <table className="w-full text-left font-body text-body-sm">
              <thead className="bg-light-surface-container-low font-title text-title-sm">
                <tr>
                  <th scope="col" className="p-gutter-md">Dados</th>
                  <th scope="col" className="p-gutter-md">Finalidade</th>
                  <th scope="col" className="p-gutter-md">Base legal</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-t border-light-outline-variant/60">
                  <td className="p-gutter-md align-top">Conta, tenant, DNA, operação e área do dono</td>
                  <td className="p-gutter-md align-top">Criar a conta e operar o cockpit</td>
                  <td className="p-gutter-md align-top">Execução de contrato (a confirmar)</td>
                </tr>
                <tr className="border-t border-light-outline-variant/60">
                  <td className="p-gutter-md align-top">Sessão de login e preferência necessária</td>
                  <td className="p-gutter-md align-top">Manter o acesso e a segurança do app</td>
                  <td className="p-gutter-md align-top">Legítimo interesse (a confirmar)</td>
                </tr>
                <tr className="border-t border-light-outline-variant/60">
                  <td className="p-gutter-md align-top">Categorias opcionais de cookies</td>
                  <td className="p-gutter-md align-top">Aplicar a escolha a futuras tags</td>
                  <td className="p-gutter-md align-top">Consentimento (a confirmar)</td>
                </tr>
                <tr className="border-t border-light-outline-variant/60">
                  <td className="p-gutter-md align-top">Contato com Leads</td>
                  <td className="p-gutter-md align-top">Enviar mensagens, quando o envio existir</td>
                  <td className="p-gutter-md align-top">
                    Consentimento registrado antes do disparo (a confirmar); hoje sem envio
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section aria-labelledby="compartilhamento-titulo" className="flex flex-col gap-gutter-sm">
          <h2 id="compartilhamento-titulo" className="font-headline text-headline-sm">
            Compartilhamento
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Em runtime, o único serviço externo chamado pelo código é o Supabase, dependência
            verificada em package.json, para Auth, banco de dados e políticas de acesso. Durante o
            build, <code className="font-mono text-mono-sm">next/font/google</code> baixa as fontes
            do Google Fonts; no site publicado, os arquivos de fonte são servidos pelo próprio
            domínio, sem requisição ao Google. Não há analytics, pixel, provedor de mensageria ou
            motor de agente integrado.
          </p>
        </section>

        <section aria-labelledby="direitos-titulo" className="flex flex-col gap-gutter-sm">
          <h2 id="direitos-titulo" className="font-headline text-headline-sm">
            Direitos do titular
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant">
            A LGPD, art. 18, prevê: confirmar a existência do tratamento; acessar os dados;
            corrigir dados incompletos, inexatos ou desatualizados; anonimizar, bloquear ou
            eliminar dados desnecessários ou tratados em desconformidade; transferir os dados a
            outro serviço; saber com quem os dados foram compartilhados; revogar o consentimento;
            e pedir a revisão de decisões automatizadas.
          </p>
          <p className="font-body text-body-md text-light-on-surface-variant">
            O canal para titulares será informado pelo controlador. A preferência de cookies você
            altera por conta própria, sem cadastro e sem e-mail, em
            <Link href="/cookies" className={footerLink}>
              {' '}
              Cookies
            </Link>
            .
          </p>
        </section>

        <section aria-labelledby="retencao-titulo" className="flex flex-col gap-gutter-sm">
          <h2 id="retencao-titulo" className="font-headline text-headline-sm">
            Retenção
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Os dados do app ficam no banco até existir exclusão. Prazos específicos por categoria: a
            definir; ainda não há rotina de expiração ou anonimização no código, nem fluxo de
            exclusão de conta. A preferência de cookies permanece no navegador até você alterá-la ou
            apagá-la; a sessão de login permanece até você sair.
          </p>
        </section>

        <section aria-labelledby="encargado-titulo" className="flex flex-col gap-gutter-sm">
          <h2 id="encargado-titulo" className="font-headline text-headline-sm">
            Encargado e canal de titulares
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant">
            A ser informado pelo controlador.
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
