'use client';

import { useEffect } from 'react';
import { canTransition } from '@/lib/view-transition';
import { HalfIcon } from './icons';

const root = () => document.documentElement;

/** A barra do navegador no celular acompanha o fundo da página. */
const paintBar = () => {
  const bar = document.querySelector<HTMLMetaElement>('meta[name=theme-color]');
  if (bar) bar.content = getComputedStyle(root()).getPropertyValue('--bg').trim();
};

const swap = () => {
  const next = root().dataset.tema === 'escuro' ? 'claro' : 'escuro';
  root().dataset.tema = next;
  paintBar();
  try {
    localStorage.setItem('tema', next);
  } catch {
    /* sem armazenamento: vale só para esta visita */
  }
};

export function ThemeToggle() {
  useEffect(paintBar, []);

  const toggle = (button: HTMLButtonElement) => {
    if (!canTransition()) return swap();
    const r = button.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    const far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root().classList.add('vt-theme');
    const vt = document.startViewTransition(swap);
    vt.ready
      .then(() =>
        root().animate(
          { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${far}px at ${x}px ${y}px)`] },
          { duration: 650, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', pseudoElement: '::view-transition-new(root)' },
        ),
      )
      .catch(() => undefined);
    vt.finished.catch(() => undefined).finally(() => root().classList.remove('vt-theme'));
  };

  return (
    <button className="theme" type="button" aria-label="Trocar entre tema claro e escuro" onClick={(e) => toggle(e.currentTarget)}>
      <HalfIcon />
    </button>
  );
}
