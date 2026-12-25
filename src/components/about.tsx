import { about, tools } from '@/content/site';
import { Journey } from './journey';
import { Reveal } from './reveal';
import { Words } from './words';

export function About() {
  return (
    <section className="wrap sec about" id="sobre" aria-labelledby="sobre-t">
      <Reveal className="about__l">
        <h2 id="sobre-t" className="words"><Words text="Sobre" /></h2>
        {about.map((text) => (
          <p key={text} className="about__p">{text}</p>
        ))}
        <dl className="tools">
          {tools.map(([area, names]) => (
            <div key={area}>
              <dt>{area}</dt>
              <dd>{names}</dd>
            </div>
          ))}
        </dl>
      </Reveal>
      <Journey />
    </section>
  );
}
