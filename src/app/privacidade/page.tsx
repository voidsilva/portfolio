import type { Metadata } from 'next';
import { BackIcon } from '@/components/icons';
import { PageLink } from '@/components/page-link';
import { profile } from '@/content/site';

export const metadata: Metadata = {
  title: 'Privacidade',
  description: `O que o site ${profile.brand} guarda sobre quem visita.`,
  alternates: { canonical: '/privacidade' },
};

export default function Privacy() {
  return (
    <article className="wrap page">
      <PageLink className="back" href="/"><BackIcon />Início</PageLink>
      <h1>Privacidade</h1>
      <p className="page__k">Este site não usa cookies, não tem anúncios e não rastreia visitas.</p>
      <h2>O que fica no seu aparelho</h2>
      <p>Só a sua escolha entre tema claro e escuro. Ela fica no seu navegador e nunca é enviada para mim.</p>
      <h2>Hospedagem</h2>
      <p>O site fica no GitHub Pages. O GitHub pode registrar o endereço IP de quem acessa, por segurança, seguindo a política de privacidade dele.</p>
      <h2>Contato</h2>
      <p>Se você me escrever, uso o seu e-mail só para responder. Para pedir que eu apague a conversa, escreva para <a className="link" href={`mailto:${profile.email}`}>{profile.email}</a>.</p>
    </article>
  );
}
