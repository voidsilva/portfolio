'use client';

import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';

type Props = { as?: 'div' | 'article' | 'li' | 'h2'; order?: number; className?: string; id?: string; children: ReactNode };

/** Entrada discreta quando o bloco aparece na tela. */
export function Reveal({ as = 'div', order, className, id, children }: Props) {
  const Tag = as as 'div';
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        el.classList.add('is-in');
        io.disconnect();
      },
      { rootMargin: '0px 0px -8% 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <Tag ref={ref} id={id} className={className} data-in="" style={order === undefined ? undefined : ({ '--n': order } as CSSProperties)}>
      {children}
    </Tag>
  );
}
