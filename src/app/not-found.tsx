import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = { title: 'Página não encontrada' };

export default function NotFound() {
  return (
    <div className="wrap page">
      <h1>Esta página não existe.</h1>
      <p className="page__k">O endereço pode ter mudado ou sido digitado errado.</p>
      <p className="actions"><Link className="btn" href="/">Voltar ao início</Link></p>
    </div>
  );
}
