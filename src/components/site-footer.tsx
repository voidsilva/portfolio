import { profile } from '@/content/site';
import { ExternalLink } from './external-link';
import { UpIcon } from './icons';
import { PageLink, TopLink } from './page-link';

export function SiteFooter() {
  return (
    <div className="wrap foot">
      <span>© {new Date().getFullYear()} {profile.name}</span>
      <PageLink className="under" href="/privacidade">Privacidade</PageLink>
      <ExternalLink className="under" href={profile.github}>GitHub</ExternalLink>
      <TopLink className="top">Voltar ao topo<UpIcon /></TopLink>
    </div>
  );
}
