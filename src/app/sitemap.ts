import type { MetadataRoute } from 'next';
import { profile, projects } from '@/content/site';
import { projectPath } from '@/lib/paths';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  return ['', ...projects.map((p) => projectPath(p.id)), '/privacidade'].map((path) => ({ url: `${profile.url}${path || '/'}` }));
}
