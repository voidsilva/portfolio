'use client';

import { useCallback, useRef, type PointerEvent } from 'react';

/** Realce que desliza de um link para outro dentro de uma caixa (menu e lista). */
export function useGlide<Box extends HTMLElement, Mark extends HTMLElement>() {
  const box = useRef<Box>(null);
  const mark = useRef<Mark>(null);

  const onPointerOver = useCallback((e: PointerEvent) => {
    const el = mark.current;
    const link = e.target instanceof Element ? e.target.closest('a') : null;
    if (!el || !box.current || !link || e.pointerType !== 'mouse') return;
    const first = !box.current.classList.contains('is-gliding');
    if (first) el.style.transition = 'opacity .2s';
    const o = box.current.getBoundingClientRect();
    const r = link.getBoundingClientRect();
    el.style.translate = `${r.left - o.left}px ${r.top - o.top}px`;
    el.style.width = `${r.width}px`;
    el.style.height = `${r.height}px`;
    if (first) {
      void el.offsetWidth; // nasce já no lugar; só depois passa a deslizar
      el.style.transition = '';
    }
    box.current.classList.add('is-gliding');
  }, []);
  const onPointerLeave = useCallback(() => box.current?.classList.remove('is-gliding'), []);

  return { box, mark, handlers: { onPointerOver, onPointerLeave } };
}
