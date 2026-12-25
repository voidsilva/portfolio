import { canTransition } from './view-transition';

type Kind = 'vt-top' | 'vt-page';

let arrived: (() => void) | null = null;
/** Chamado quando a rota nova já está na tela. */
export const signalArrival = () => {
  arrived?.();
  arrived = null;
};

const run = (kind: Kind, change: () => void | Promise<void>) => {
  const root = document.documentElement;
  root.classList.remove('vt-top', 'vt-page');
  root.classList.add(kind);
  const vt = document.startViewTransition(change);
  vt.ready.catch(() => undefined);
  vt.finished.catch(() => undefined).finally(() => root.classList.remove(kind));
};

/** Recomeça a entrada da abertura e o traço da logo. */
const replay = () =>
  document.querySelectorAll('.w > span, .hero > :not(h1), .mark path').forEach((el) =>
    el.getAnimations().forEach((a) => {
      if (!(a instanceof CSSAnimation) || !['word', 'up', 'draw'].includes(a.animationName)) return;
      a.cancel();
      a.play();
    }),
  );

/** Volta ao início da página atual: ela desce e a abertura recomeça. */
export function goToTop() {
  history.replaceState(null, '', location.pathname);
  if (scrollY < 4) return replay();
  if (!canTransition()) return scrollTo({ top: 0, behavior: 'smooth' });
  run('vt-top', () => {
    scrollTo({ top: 0, behavior: 'instant' });
    replay();
  });
}

/** Troca de página com transição. Se a rota demorar, a tela não fica presa. */
export function goToPage(href: string, push: (href: string) => void) {
  if (!canTransition()) return push(href);
  run(href === '/' ? 'vt-top' : 'vt-page', () =>
    new Promise<void>((resolve) => {
      arrived = resolve;
      setTimeout(resolve, 1500);
      push(href);
    }),
  );
}
