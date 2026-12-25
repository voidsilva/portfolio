import { hero } from '@/content/site';
import { DownIcon } from './icons';
import { Words } from './words';

export function Hero() {
  return (
    <section className="hero wrap" aria-labelledby="hero-t">
      <h1 id="hero-t">
        <Words text={hero.title} />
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
