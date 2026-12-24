'use client';

import { useEffect, useRef } from 'react';
import { journey } from '@/content/site';
import { Reveal } from './reveal';

/** Linha do tempo que se preenche conforme a leitura. */
export function Journey() {
  const ref = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const path = ref.current;
    if (!path) return;
    const steps = [...path.querySelectorAll('li')];
    let frame = 0;
    const fill = () => {
      frame = 0;
      const end = steps.at(-1)?.offsetTop ?? 0; // a linha termina no último ponto
      if (!end) return;
      const read = Math.min(Math.max(innerHeight * 0.72 - path.getBoundingClientRect().top, 0), end);
      path.style.setProperty('--tail', `${path.offsetHeight - end - 10}px`);
      path.style.setProperty('--fill', String(read / end));
      steps.forEach((li) => li.classList.toggle('is-on', li.offsetTop <= read && read > 0));
    };
    const queue = () => {
      frame ||= requestAnimationFrame(fill);
    };
    fill();
    addEventListener('scroll', queue, { passive: true });
    addEventListener('resize', queue);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener('scroll', queue);
      removeEventListener('resize', queue);
    };
  }, []);

  return (
    <ol ref={ref} className="path">
      {journey.map((j) => (
        <Reveal key={j.title} as="li">
          <p className="path__w">{j.when}</p>
          <div>
            <h3>{j.title}</h3>
            <p>{j.text}</p>
          </div>
        </Reveal>
      ))}
    </ol>
  );
}
