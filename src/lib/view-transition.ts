import { flushSync } from 'react-dom';

export const canTransition = () => typeof document !== 'undefined' && 'startViewTransition' in document;

let running: ViewTransition | null = null;
const clear = () => document.querySelectorAll('.is-print').forEach((el) => el.classList.remove('is-print'));

/** Troca de estado com o print viajando de `from` até `to`. Sem suporte no navegador, troca direto. */
export function travel(from: Element | null, change: () => void, to: () => Element | null) {
  if (!canTransition()) {
    flushSync(change);
    return;
  }
  const root = document.documentElement;
  clear();
  from?.classList.add('is-print');
  root.classList.add('vt-sheet');
  const vt = document.startViewTransition(async () => {
    clear();
    flushSync(change);
    const target = to();
    target?.classList.add('is-print');
    const img = target instanceof HTMLImageElement ? target : target?.querySelector('img');
    await img?.decode().catch(() => undefined);
  });
  running = vt;
  // Uma troca nova cancela a anterior: isso rejeita `ready` e não é erro.
  vt.ready.catch(() => undefined);
  vt.finished
    .catch(() => undefined)
    .finally(() => {
      if (running !== vt) return;
      clear();
      root.classList.remove('vt-sheet');
    });
}
