import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import type { ReactNode } from 'react';
import { RouteSignal } from '@/components/page-link';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import { contentSchema } from '@/content/schema';
import { hero, more, profile, projects } from '@/content/site';
import './globals.css';

// Só no build: um link quebrado ou um campo faltando derruba o build, não o site.
contentSchema.parse({ projects, more });

const font = localFont({ src: '../assets/instrument-sans.woff2', weight: '400 600', display: 'swap', variable: '--font' });

const title = `${profile.name} · ${profile.role}`;

export const metadata: Metadata = {
  metadataBase: new URL(profile.url),
  title: { default: title, template: `%s · ${profile.name}` },
  description: `${profile.name}, ${profile.role.toLowerCase()}. ${hero.title}`,
  authors: [{ name: profile.name, url: profile.url }],
  creator: profile.name,
  formatDetection: { telephone: false, address: false, email: false },
  openGraph: { type: 'website', locale: 'pt_BR', siteName: profile.brand, title, description: hero.title, url: '/' },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = { themeColor: '#ffffff' };

// Roda antes da primeira pintura: o tema salvo entra sem piscar.
const boot = `(function(){var r=document.documentElement;r.classList.add("js");try{var t=localStorage.getItem("tema");if(t==="claro"||t==="escuro")r.dataset.tema=t}catch(e){}})()`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" className={font.variable} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
      </head>
      <body>
        <a className="skip" href="#conteudo">Pular para o conteúdo</a>
        <div id="inicio" />
        <RouteSignal />
        <SiteHeader />
        <main id="conteudo" tabIndex={-1}>{children}</main>
        <footer><SiteFooter /></footer>
      </body>
    </html>
  );
}
