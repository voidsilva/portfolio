import Lenis from 'lenis';
import './styles/site.css';
import type { Project } from './data/content';

const root = document.documentElement;
const $ = <T extends Element = HTMLElement>(s: string, el: ParentNode = document) => el.querySelector(s) as T | null;
const $$ = <T extends Element = HTMLElement>(s: string, el: ParentNode = document) => [...el.querySelectorAll(s)] as T[];
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches || localStorage.getItem('sd-fine') === '1';
const projects: Project[] = JSON.parse($('#data-projects')?.textContent || '[]');

/* ---------- Rolagem suave ---------- */
const lenis = new Lenis({ duration: 1.1, easing: (t) => 1 - Math.pow(1 - t, 4), smoothWheel: true });
lenis.stop();
const ticks: ((t: number) => void)[] = [];
function raf(t: number) {
  lenis.raf(t);
  for (const f of ticks) f(t);
  requestAnimationFrame(raf);
}
requestAnimationFrame(raf);

function go(id: string) {
  const el = id === 'inicio' ? 0 : document.getElementById(id);
  if (el === null) return;
  lenis.scrollTo(el as HTMLElement | number, { offset: id === 'inicio' ? 0 : -20, duration: 1.4 });
}
$$('[data-go]').forEach((a) =>
  a.addEventListener('click', (e) => {
    e.preventDefault();
    go(a.dataset.go!);
  }),
);

/* ---------- Carregamento ---------- */
const loader = $('.loader')!;
const loaderN = $('.loader__n', loader)!;
const repeat = sessionStorage.getItem('sd-seen') === '1';
function boot() {
  const t0 = performance.now();
  const min = repeat ? 500 : 1700;
  let loaded = false;
  Promise.all([document.fonts.ready, new Promise((r) => (document.readyState === 'complete' ? r(0) : addEventListener('load', r, { once: true })))]).then(() => (loaded = true));
  setTimeout(() => (loaded = true), 4000); // fonte ou imagem lenta nunca prende a entrada
  const step = () => {
    const k = clamp((performance.now() - t0) / min);
    const p = loaded ? k : Math.min(k, 0.9);
    const e = 1 - Math.pow(1 - p, 3);
    loaderN.textContent = String(Math.round(e * 100)).padStart(3, '0');
    loader.style.setProperty('--p', String(e));
    $('.loader__bar i', loader)!.style.transform = `scaleX(${e})`;
    if (p < 1) return requestAnimationFrame(step);
    sessionStorage.setItem('sd-seen', '1');
    loader.classList.add('is-out');
    setTimeout(() => {
      root.classList.remove('is-loading');
      root.classList.add('is-ready');
      lenis.start();
      counters();
    }, 380);
    setTimeout(() => loader.classList.add('is-gone'), 1200);
  };
  requestAnimationFrame(step);
}
boot();

/* ---------- Números que contam ---------- */
function counters() {
  $$('[data-count]').forEach((el, i) => {
    const to = +el.dataset.count!;
    const t0 = performance.now() + 500 + i * 120;
    const dur = 1400;
    el.textContent = '0';
    const f = (now: number) => {
      const k = clamp((now - t0) / dur);
      el.textContent = String(Math.round((1 - Math.pow(1 - k, 4)) * to));
      if (k < 1) requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  });
}

/* ---------- Palavras que giram ---------- */
(() => {
  const rot = $('.rot');
  if (!rot) return;
  const ws = $$('.rot__w', rot);
  let i = 0;
  const fit = () => (rot.style.width = ws[i].offsetWidth + 'px');
  document.fonts.ready.then(fit);
  setInterval(() => {
    const cur = ws[i];
    cur.classList.remove('is-on');
    cur.classList.add('is-off');
    setTimeout(() => cur.classList.remove('is-off'), 700);
    i = (i + 1) % ws.length;
    ws[i].classList.add('is-on');
    fit();
  }, 2600);
})();

/* ---------- Entradas ao aparecer ---------- */
const io = new IntersectionObserver(
  (es) =>
    es.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-in');
      if ((e.target as HTMLElement).dataset.type !== undefined) e.target.classList.add('is-typed');
      io.unobserve(e.target);
    }),
  { rootMargin: '0px 0px -12% 0px', threshold: 0.12 },
);
$$('[data-reveal], [data-split]').forEach((el) => io.observe(el));

/* ---------- Topo: some ao descer, volta ao subir; pílula do menu ---------- */
const head = $('.head')!;
const pill = $('.nav__pill')!;
const navLinks = $$<HTMLAnchorElement>('.nav a');
const tabs = $$('.tabbar a');
let lastY = 0;
lenis.on('scroll', ({ scroll, direction }: { scroll: number; direction: number }) => {
  head.classList.toggle('is-solid', scroll > 40);
  if (!document.body.classList.contains('lock')) head.classList.toggle('is-hidden', direction > 0 && scroll > 400 && scroll - lastY > 0);
  lastY = scroll;
});
function placePill(a?: HTMLElement) {
  if (!a) return void (pill.style.opacity = '0');
  pill.style.opacity = '1';
  pill.style.width = a.offsetWidth + 'px';
  pill.style.transform = `translateX(${a.offsetLeft}px)`;
}
let active: HTMLElement | undefined;
navLinks.forEach((a) => {
  a.addEventListener('mouseenter', () => placePill(a));
  a.addEventListener('mouseleave', () => placePill(active));
});
const secIO = new IntersectionObserver(
  (es) =>
    es.forEach((e) => {
      if (!e.isIntersecting) return;
      const id = e.target.id;
      active = navLinks.find((a) => a.dataset.go === id);
      navLinks.forEach((a) => a.classList.toggle('is-on', a === active));
      tabs.forEach((a) => a.classList.toggle('is-on', a.dataset.go === id));
      placePill(active);
    }),
  { rootMargin: '-45% 0px -50% 0px' },
);
['inicio', 'sobre', 'trajetoria', 'projetos', 'stack', 'contato'].forEach((id) => {
  const el = id === 'inicio' ? $('.hero') : document.getElementById(id);
  if (el) secIO.observe(el);
});

/* ---------- Coisas presas à rolagem ---------- */
const bar = $('.progress i')!;
const words = $$('.bigtext span');
const bigtext = $('.bigtext');
const rail = $('.tl__rail i');
const tl = $('.tl');
const tlItems = $$('.tl__item');
const parallax = $$<HTMLImageElement>('[data-parallax]');
let seen = '';
ticks.push(() => {
  const vh = innerHeight;
  // Parado, não mede nem pinta nada
  const key = `${scrollY}|${vh}|${innerWidth}|${document.body.offsetHeight}`;
  if (key === seen) return;
  seen = key;
  const max = document.documentElement.scrollHeight - vh;
  bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;

  if (bigtext) {
    const r = bigtext.getBoundingClientRect();
    const k = clamp((vh * 0.85 - r.top) / (r.height + vh * 0.35));
    const n = words.length;
    words.forEach((w, i) => {
      const o = clamp(k * n * 1.15 - i, 0, 1);
      w.style.setProperty('--o', String(0.16 + o * 0.84));
    });
  }

  if (tl && rail) {
    const r = tl.getBoundingClientRect();
    const k = clamp((vh * 0.6 - r.top) / r.height);
    rail.style.setProperty('--p', String(k));
    tlItems.forEach((it) => it.classList.toggle('is-lit', it.getBoundingClientRect().top < vh * 0.6));
  }

  for (const img of parallax) {
    const r = img.parentElement!.getBoundingClientRect();
    if (r.bottom < 0 || r.top > vh) continue;
    const k = (r.top + r.height / 2 - vh / 2) / vh;
    img.style.setProperty('--py', `${(-8 + k * 8).toFixed(2)}%`);
  }
});

/* ---------- Cursor, botões magnéticos, holofote e foto que inclina ---------- */
if (fine) {
  root.classList.add('has-cursor');
  const cur = $('.cursor')!;
  const label = $('.cursor__label', cur)!;
  const glow = $('.hero');
  let mx = innerWidth / 2,
    my = innerHeight / 2,
    cx = mx,
    cy = my;
  addEventListener('pointermove', (e) => {
    mx = e.clientX;
    my = e.clientY;
    hover(e.target as Element);
    if (glow && my < glow.offsetHeight + 200) {
      glow.style.setProperty('--mx', `${mx}px`);
      glow.style.setProperty('--my', `${my + scrollY}px`);
    }
  });
  function hover(t: Element | null) {
    const lab = t?.closest<HTMLElement>('[data-cursor]');
    cur.classList.toggle('is-label', !!lab);
    if (lab) label.textContent = lab.dataset.cursor!;
    cur.classList.toggle('is-link', !lab && !!t?.closest('a, button, [data-spot]'));
  }
  // Ao rolar sem mexer o mouse, o que está embaixo do cursor muda
  lenis.on('scroll', () => hover(document.elementFromPoint(mx, my)));
  addEventListener('pointerdown', () => cur.classList.add('is-down'));
  addEventListener('pointerup', () => cur.classList.remove('is-down'));
  document.addEventListener('pointerleave', () => (cur.style.opacity = '0'));
  document.addEventListener('pointerenter', () => (cur.style.opacity = '1'));
  ticks.push(() => {
    cx = lerp(cx, mx, 0.2);
    cy = lerp(cy, my, 0.2);
    cur.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
  });

  $$('[data-magnetic]').forEach((b) => {
    b.addEventListener('pointermove', (e) => {
      const r = b.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2;
      const y = e.clientY - r.top - r.height / 2;
      b.style.transform = `translate(${x * 0.22}px, ${y * 0.3}px)`;
    });
    b.addEventListener('pointerleave', () => (b.style.transform = ''));
  });

  $$('[data-spot]').forEach((c) =>
    c.addEventListener('pointermove', (e) => {
      const r = c.getBoundingClientRect();
      c.style.setProperty('--sx', `${e.clientX - r.left}px`);
      c.style.setProperty('--sy', `${e.clientY - r.top}px`);
    }),
  );

  const tilt = $('[data-tilt]');
  const card = $('.portrait__card');
  if (tilt && card) {
    tilt.addEventListener('pointermove', (e) => {
      const r = tilt.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      card.style.setProperty('--ry', `${(x - 0.5) * 12}deg`);
      card.style.setProperty('--rx', `${(0.5 - y) * 10}deg`);
      card.style.setProperty('--gx', `${x * 100}%`);
      card.style.setProperty('--gy', `${y * 100}%`);
    });
    tilt.addEventListener('pointerleave', () => {
      card.style.setProperty('--rx', '0deg');
      card.style.setProperty('--ry', '0deg');
    });
  }

  /* Prévia que segue o mouse na lista de projetos */
  const pv = $('.preview')!;
  const pvImg = $<HTMLImageElement>('img', pv)!;
  let px = 0,
    py = 0,
    tx = 0,
    ty = 0,
    on = false;
  $$('.row').forEach((row) => {
    row.addEventListener('pointerenter', () => {
      const src = row.dataset.preview;
      on = !!src;
      if (src) {
        pvImg.src = src;
        pv.style.setProperty('--rot', `${(Math.random() - 0.5) * 8}deg`);
      }
      pv.classList.toggle('is-on', on);
    });
    row.addEventListener('pointerleave', () => {
      on = false;
      pv.classList.remove('is-on');
    });
  });
  addEventListener('pointermove', (e) => {
    tx = e.clientX + 200;
    ty = e.clientY;
  });
  ticks.push(() => {
    px = lerp(px, tx, 0.14);
    py = lerp(py, ty, 0.14);
    pv.style.left = `${Math.min(px, innerWidth - 190)}px`;
    pv.style.top = `${py}px`;
  });
}

/* ---------- Tema com círculo que se abre do botão ---------- */
$('[data-theme-toggle]')?.addEventListener('click', (e) => {
  const next = root.dataset.theme === 'light' ? 'dark' : 'light';
  const apply = () => {
    root.dataset.theme = next;
    localStorage.setItem('sd-theme', next);
    $('meta[name="theme-color"]')?.setAttribute('content', next === 'light' ? '#F6F6F3' : '#08090D');
  };
  const d = document as Document & { startViewTransition?: (f: () => void) => { ready: Promise<void> } };
  if (!d.startViewTransition) return apply();
  const { clientX: x, clientY: y } = e as MouseEvent;
  const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  d.startViewTransition(apply).ready.then(() => {
    root.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] }, { duration: 750, easing: 'cubic-bezier(.76,0,.24,1)', pseudoElement: '::view-transition-new(root)' });
  });
});

/* ---------- Copiar e-mail ---------- */
const toast = $('.toast')!;
let toastT = 0;
function say(t: string) {
  toast.textContent = t;
  toast.classList.add('is-on');
  clearTimeout(toastT);
  toastT = window.setTimeout(() => toast.classList.remove('is-on'), 2200);
}
$$('[data-copy]').forEach((b) =>
  b.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(b.dataset.copy!);
    } catch {
      /* sem permissão: o link de e-mail continua ali */
    }
    b.classList.add('is-done');
    $('.copy__t', b)!.textContent = 'Copiado';
    say('E-mail copiado. Fico no aguardo!');
    setTimeout(() => {
      b.classList.remove('is-done');
      $('.copy__t', b)!.textContent = 'Copiar';
    }, 2200);
  }),
);

/* ---------- Painel do projeto ---------- */
const drawer = $('.drawer')!;
const body = $('.drawer__body', drawer)!;
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
let lastFocus: HTMLElement | null = null;
let hideT = 0;
const behind = $$('main, .head, .tabbar');
function open(i: number) {
  const p = projects[i];
  if (!p) return;
  lastFocus = document.activeElement as HTMLElement;
  drawer.style.setProperty('--accent', p.accent);
  const parts = [
    `<div class="dw__img"><img src="${p.image.src}" alt="${esc(p.image.alt)}" /></div>`,
    `<p class="dw__k">${esc(p.kicker)} · ${p.year}</p>`,
    `<h3 class="dw__t" id="drawer-t">${esc(p.name)}</h3>`,
    `<p class="dw__p">${esc(p.summary)}</p>`,
    `<div class="dw__blk"><h4>O problema</h4><p>${esc(p.problem)}</p></div>`,
    `<div class="dw__blk"><h4>O que eu construí</h4><p>${esc(p.solution)}</p></div>`,
    `<div class="dw__blk"><h4>Stack</h4><ul class="dw__stack">${p.stack.map((s) => `<li>${esc(s)}</li>`).join('')}</ul></div>`,
    `<div class="dw__links">${p.demo ? `<a class="btn btn--solid" href="${p.demo.url}" target="_blank" rel="noopener noreferrer">${esc(p.demo.label)}</a>` : ''}${p.repo ? `<a class="btn btn--ghost" href="${p.repo}" target="_blank" rel="noopener noreferrer">Ver o código</a>` : ''}</div>`,
  ];
  body.innerHTML = parts.map((h, k) => h.replace(/^<(\w+)/, `<$1 style="--d:${k}"`)).join('');
  clearTimeout(hideT);
  behind.forEach((el) => (el.inert = true));
  drawer.hidden = false;
  document.body.classList.add('lock');
  lenis.stop();
  requestAnimationFrame(() => requestAnimationFrame(() => drawer.classList.add('is-open')));
  $<HTMLButtonElement>('.drawer__x', drawer)!.focus({ preventScroll: true });
}
function close() {
  if (drawer.hidden) return;
  drawer.classList.remove('is-open');
  document.body.classList.remove('lock');
  behind.forEach((el) => (el.inert = false));
  lenis.start();
  hideT = window.setTimeout(() => (drawer.hidden = true), 750);
  lastFocus?.focus({ preventScroll: true });
}
$$('[data-open]').forEach((b) => b.addEventListener('click', () => open(+b.dataset.open!)));
$$('[data-close]', drawer).forEach((b) => b.addEventListener('click', close));
addEventListener('keydown', (e) => e.key === 'Escape' && close());

// Para testes automáticos
(window as unknown as { __sd: unknown }).__sd = { lenis, open, close };
