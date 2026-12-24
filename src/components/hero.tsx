import type { CSSProperties } from 'react';
import { hero } from '@/content/site';
import { DownIcon } from './icons';

export function Hero() {
  return (
    <section className="hero wrap" aria-labelledby="hero-t">
      <h1 id="hero-t">
        {/* cada palavra sobe de dentro de uma máscara na abertura */}
        {hero.title.split(' ').flatMap((word, i) => [
          i ? ' ' : '',
          <span key={i} className="w">
            <span style={{ '--i': i } as CSSProperties}>{word}</span>
          </span>,
        ])}
      </h1>
      <p className="hero__text">{hero.text}</p>
      <p className="actions">
        <a className="btn" href="#projetos">
          Ver projetos
          <span className="loop"><DownIcon /><DownIcon /></span>
        </a>
        <a className="btn btn--soft" href="#contato">Falar comigo</a>
      </p>
    </section>
  );
}
