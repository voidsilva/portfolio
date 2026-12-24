'use client';

/** Última rede: aparece se até o layout quebrar, por isso não depende de nada. */
export default function GlobalError({ reset }: { reset: () => void }) {
  return (
    <html lang="pt-BR">
      <body style={{ margin: 0, padding: '18vh 24px', maxWidth: 640, font: '18px/1.5 system-ui, sans-serif' }}>
        <title>Algo deu errado</title>
        <h1 style={{ fontWeight: 500 }}>Algo deu errado por aqui.</h1>
        <p>Tente carregar a página de novo.</p>
        <button type="button" onClick={reset} style={{ padding: '12px 20px', font: 'inherit' }}>Tentar de novo</button>
      </body>
    </html>
  );
}
