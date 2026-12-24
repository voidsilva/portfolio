import Link from 'next/link';
import { profile } from '@/content/site';
import { ExternalLink } from './external-link';
import { UpIcon } from './icons';

export function SiteFooter() {
  return (
    <div className="wrap foot">
      <span>© {new Date().getFullYear()} {profile.name}</span>
      <Link className="under" href="/privacidade">Privacidade</Link>
      <ExternalLink className="under" href={profile.github}>GitHub</ExternalLink>
      <a className="top" href="#inicio">Voltar ao topo<UpIcon /></a>
    </div>
  );
}
