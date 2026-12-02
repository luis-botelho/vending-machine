import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Alata, Instrument_Sans, Spline_Sans_Mono } from 'next/font/google';
import { AppShell } from '@/components/AppShell';
import { CookieConsent } from '@/components/CookieConsent';
import { TenantProvider } from '@/components/TenantProvider';
import './globals.css';

const alata = Alata({
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
  variable: '--font-alata',
});
const instrumentSans = Instrument_Sans({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-instrument-sans',
});
const splineSansMono = Spline_Sans_Mono({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-spline-sans-mono',
});

export const metadata: Metadata = {
  title: 'Vending Machine — SDR Autônomo',
  description: 'SaaS multi-tenant de SDR autônomo.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="pt-BR"
      className={`${alata.variable} ${instrumentSans.variable} ${splineSansMono.variable}`}
    >
      <body className="bg-light-surface text-light-on-surface font-body antialiased">
        <TenantProvider>
          <AppShell>{children}</AppShell>
        </TenantProvider>
        <CookieConsent />
      </body>
    </html>
  );
}
