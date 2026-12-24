'use client';

import { useEffect } from 'react';
import { profile } from '@/content/site';

/** Se algum componente quebrar, a pessoa ainda tem o menu, um botão para tentar de novo e o e-mail. */
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => console.error(error), [error]);
  return (
    <div className="wrap page" role="alert">
      <h1>Algo deu errado por aqui.</h1>
      <p className="page__k">Tente de novo. Se continuar, me avise em {profile.email}.</p>
      <p className="actions"><button className="btn" type="button" onClick={reset}>Tentar de novo</button></p>
    </div>
  );
}
