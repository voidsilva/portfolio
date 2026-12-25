'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { menu, profile } from '@/content/site';
import { Mark } from './icons';
import { PageLink } from './page-link';
import { ThemeToggle } from './theme-toggle';
import { useGlide } from './use-glide';

export function SiteHeader() {
  const [down, setDown] = useState(false);
  const [current, setCurrent] = useState<string | null>(null);
  const { box, mark, handlers } = useGlide<HTMLElement, HTMLElement>();

  useEffect(() => {
    const onScroll = () => setDown(scrollY > 12);
    onScroll();
    addEventListener('scroll', onScroll, { passive: true });
    return () => removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const spy = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          const { id } = e.target;
          setCurrent((now) => (e.isIntersecting ? id : now === id ? null : now));
        }),
      { rootMargin: '-45% 0px -54% 0px' },
    );
    menu.forEach(({ id }) => {
      const section = document.getElementById(id);
      if (section) spy.observe(section);
    });
    return () => spy.disconnect();
  }, []);

  return (
    <header className={down ? 'head is-down' : 'head'}>
      <div className="wrap head__in">
        <PageLink className="brand" href="/" aria-label={`${profile.brand}, voltar ao início`}>
          <Mark />
          <span>{profile.brand}</span>
        </PageLink>
        <nav ref={box} className="nav" aria-label="Seções" {...handlers}>
          {menu.map((m) => (
            <Link key={m.id} href={`/#${m.id}`} aria-current={current === m.id ? 'true' : undefined}>
              {m.label}
            </Link>
          ))}
          <i ref={mark} className="glide" aria-hidden="true" />
        </nav>
        <ThemeToggle />
      </div>
    </header>
  );
}
