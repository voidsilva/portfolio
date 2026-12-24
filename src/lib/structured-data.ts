import type { Project } from '@/content/schema';
import { profile, projects } from '@/content/site';
import { projectPath } from './paths';

const person = { '@type': 'Person', '@id': `${profile.url}/#paulo`, name: profile.name, jobTitle: profile.role, url: profile.url, sameAs: [profile.github] };

const software = (p: Project) => ({
  '@type': p.repo ? 'SoftwareSourceCode' : 'CreativeWork',
  name: p.name,
  description: p.summary,
  url: `${profile.url}${projectPath(p.id)}`,
  codeRepository: p.repo,
  author: { '@id': person['@id'] },
});

export const homeData = () => ({
  '@context': 'https://schema.org',
  '@graph': [
    person,
    { '@type': 'WebSite', name: profile.brand, url: profile.url, inLanguage: 'pt-BR', author: { '@id': person['@id'] } },
    { '@type': 'ItemList', name: 'Projetos', itemListElement: projects.map((p, i) => ({ '@type': 'ListItem', position: i + 1, item: software(p) })) },
  ],
});

export const projectData = (p: Project) => ({ '@context': 'https://schema.org', '@graph': [person, software(p)] });
