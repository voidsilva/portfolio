import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BackIcon, NextIcon } from '@/components/icons';
import { JsonLd } from '@/components/json-ld';
import { PageLink } from '@/components/page-link';
import { ProjectDetails } from '@/components/project-details';
import { projects } from '@/content/site';
import { projectPath } from '@/lib/paths';
import { projectData } from '@/lib/structured-data';

type Props = { params: Promise<{ id: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => projects.map(({ id }) => ({ id }));

const find = async ({ params }: Props) => {
  const { id } = await params;
  return projects.findIndex((p) => p.id === id);
};

export async function generateMetadata(props: Props): Promise<Metadata> {
  const p = projects[await find(props)];
  if (!p) return {};
  const url = projectPath(p.id);
  return {
    title: p.name,
    description: p.summary,
    alternates: { canonical: url },
    openGraph: { type: 'article', locale: 'pt_BR', title: p.name, description: p.summary, url, images: [{ url: p.image.src.src, width: p.image.src.width, height: p.image.src.height, alt: p.image.alt }] },
  };
}

export default async function ProjectPage(props: Props) {
  const i = await find(props);
  const p = projects[i];
  const next = projects[(i + 1) % projects.length];
  if (!p || !next) notFound();

  return (
    <article className="wrap page">
      <JsonLd data={projectData(p)} />
      <Link className="back" href="/#projetos"><BackIcon />Todos os projetos</Link>
      <h1>{p.name}</h1>
      <p className="page__k">{p.summary}</p>
      <ProjectDetails project={p} heading="h2" />
      <PageLink className="next" href={projectPath(next.id)}>
        <span>Próximo projeto</span>
        <b>{next.name}</b>
        <NextIcon />
      </PageLink>
    </article>
  );
}
