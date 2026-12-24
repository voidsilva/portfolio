'use client';

import { more } from '@/content/site';
import { ExternalLink } from './external-link';
import { OutIcon } from './icons';
import { Reveal } from './reveal';
import { useGlide } from './use-glide';

export function WorkList() {
  const { box, mark, handlers } = useGlide<HTMLDivElement, HTMLElement>();
  return (
    <div ref={box} className="list" {...handlers}>
      <ul>
        {more.map((m, i) => (
          <Reveal key={m.name} as="li" order={i}>
            <ExternalLink href={m.live ?? m.url}>
              <span className="list__n">{m.name}</span>
              <span className="list__t">{m.note}</span>
              <span className="loop loop--out"><OutIcon /><OutIcon /></span>
            </ExternalLink>
          </Reveal>
        ))}
      </ul>
      <i ref={mark} className="glide" aria-hidden="true" />
    </div>
  );
}
