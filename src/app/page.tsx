import type { Metadata } from 'next';
import { About } from '@/components/about';
import { Contact } from '@/components/contact';
import { Hero } from '@/components/hero';
import { JsonLd } from '@/components/json-ld';
import { ProjectShowcase } from '@/components/project-showcase';
import { Reveal } from '@/components/reveal';
import { Words } from '@/components/words';
import { WorkList } from '@/components/work-list';
import { homeData } from '@/lib/structured-data';

export const metadata: Metadata = { alternates: { canonical: '/' } };

export default function Home() {
  return (
    <>
      <JsonLd data={homeData()} />
      <Hero />
      <section className="wrap work" id="projetos" aria-labelledby="projetos-t">
        <h2 className="sr" id="projetos-t">Projetos</h2>
        <ProjectShowcase />
      </section>
      <section className="wrap sec" aria-labelledby="mais-t">
        <Reveal as="h2" id="mais-t" className="words"><Words text="Outros trabalhos" /></Reveal>
        <WorkList />
      </section>
      <About />
      <Contact />
    </>
  );
}
