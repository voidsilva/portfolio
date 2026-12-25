'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, type ComponentProps, type MouseEvent, type ReactNode } from 'react';
import { goToPage, goToTop, signalArrival } from '@/lib/page-transition';

type Props = Omit<ComponentProps<typeof Link>, 'href'> & { href: string };

/** Link entre páginas do site, com transição. Para a página atual, volta ao topo. */
export function PageLink({ href, ...rest }: Props) {
  const router = useRouter();
  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (href === location.pathname) goToTop();
    else goToPage(href, router.push);
  };
  return <Link {...rest} href={href} onClick={onClick} />;
}

/** Avisa a transição que a página nova chegou. */
export function RouteSignal() {
  const pathname = usePathname();
  useEffect(signalArrival, [pathname]);
  return null;
}

export function TopLink({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <a
      className={className}
      href="#inicio"
      onClick={(e) => {
        e.preventDefault();
        goToTop();
      }}
    >
      {children}
    </a>
  );
}
