import type { Metadata } from 'next';
import { PageLink } from '@/components/page-link';

export const metadata: Metadata = { title: 'Página não encontrada' };

export default function NotFound() {
  return (
    <div className="wrap page">
      <h1>Esta página não existe.</h1>
      <p className="page__k">O endereço pode ter mudado ou sido digitado errado.</p>
      <p className="actions"><PageLink className="btn" href="/">Voltar ao início</PageLink></p>
    </div>
  );
}
