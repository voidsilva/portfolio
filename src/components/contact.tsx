import { profile } from '@/content/site';
import { CopyEmail } from './copy-email';
import { Reveal } from './reveal';
import { Words } from './words';

export function Contact() {
  return (
    <section className="wrap contact-sec" id="contato" aria-labelledby="contato-t">
      <Reveal className="contact">
        <h2 id="contato-t" className="words"><Words text="Tem um processo preso na planilha?" /></h2>
        <p>Me conta como funciona hoje. Eu respondo por e-mail.</p>
        <div className="actions">
          <a className="btn" href={`mailto:${profile.email}`}>{profile.email}</a>
          <CopyEmail />
        </div>
      </Reveal>
    </section>
  );
}
