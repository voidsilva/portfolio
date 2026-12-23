import Lenis from 'lenis';
import './styles/site.css';
import type { Project } from './data/content';
import { createTrace } from './trace';

const root = document.documentElement;
const $ = <T extends Element = HTMLElement>(s: string, el: ParentNode = document) => el.querySelector(s) as T | null;
const $$ = <T extends Element = HTMLElement>(s: string, el: ParentNode = document) => [...el.querySelectorAll(s)] as T[];
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches || localStorage.getItem('sd-fine') === '1';

/* ---------- Entrada: espera a foto e a letra, no máximo 2,5 s ---------- */
const cut = $<HTMLImageElement>('.hero__cut img')!;
Promise.race([Promise.all([cut.decode().catch(() => {}), document.fonts.ready]), wait(2500)]).then(() => root.classList.add('go'));

/* ---------- Rolagem ---------- */
const lenis = new Lenis({ duration: 0.9, smoothWheel: true });
const heroEl = $('.hero')!;
const trace = createTrace();
let dirty = true;
lenis.on('scroll', () => (dirty = true));
let sizing = 0;
const resized = () => {
  clearTimeout(sizing);
  sizing = window.setTimeout(() => ((dirty = true), trace.measure()), 120);
};
addEventListener('resize', resized);
new ResizeObserver(resized).observe(document.body);

function onScroll() {
  // ele se abaixa atrás da tela conforme a página sobe
  if (scrollY < heroEl.offsetHeight) cut.style.setProperty('--py', `${(scrollY * 0.45).toFixed(1)}px`);
}

let px = 0;
let tx = 0;
const pv = { x: 0, y: 0, tx: 0, ty: 0, on: false };
const preview = $('.preview')!;
function frame(t: number) {
  lenis.raf(t);
  if (dirty) {
    dirty = false;
    onScroll();
  }
  trace.frame(t);
  if (Math.abs(tx - px) > 0.05) {
    px += (tx - px) * 0.07;
    heroEl.style.setProperty('--px', `${px.toFixed(2)}px`);
  }
  if (pv.on) {
    pv.x += (pv.tx - pv.x) * 0.16;
    pv.y += (pv.ty - pv.y) * 0.16;
    preview.style.transform = `translate3d(${pv.x}px, ${pv.y}px, 0)`;
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

$$('[data-go]').forEach((a) =>
  a.addEventListener('click', (e) => {
    e.preventDefault();
    const id = a.dataset.go!;
    lenis.scrollTo(id === 'inicio' ? 0 : `#${id}`, { duration: 1.2 });
    history.replaceState(null, '', id === 'inicio' ? location.pathname : `#${id}`);
  }),
);

/* ---------- Entradas ao aparecer ---------- */
const io = new IntersectionObserver(
  (es) =>
    es.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-in');
      io.unobserve(e.target);
    }),
  { rootMargin: '0px 0px -12% 0px' },
);
$$('[data-in]').forEach((el) => io.observe(el));

/* ---------- Mouse ---------- */
if (fine) {
  heroEl.addEventListener('pointermove', (e) => (tx = (e.clientX / innerWidth - 0.5) * -26));
  heroEl.addEventListener('pointerleave', () => (tx = 0));
  // a lupa: a tela do projeto amplia no ponto em que o mouse está
  $$('.case__pic').forEach((pic) => {
    const im = $('img', pic)!;
    pic.addEventListener('pointermove', (e) => {
      const r = pic.getBoundingClientRect();
      im.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`;
    });
  });
  // o preenchimento entra pelo lado de onde o mouse veio
  $$('.btn, .row').forEach((b) => {
    const from = (e: PointerEvent) => {
      const r = b.getBoundingClientRect();
      b.style.setProperty('--fx', `${e.clientX - r.left}px`);
      b.style.setProperty('--fy', e.clientY < r.top + r.height / 2 ? 'top' : 'bottom');
      b.style.setProperty('--fyp', `${e.clientY - r.top}px`);
    };
    b.addEventListener('pointerenter', from);
    b.addEventListener('pointerleave', from);
  });
  const img = $<HTMLImageElement>('img', preview)!;
  $$('.row').forEach((row) => {
    const place = (e: PointerEvent) => {
      pv.tx = Math.min(e.clientX + 28, innerWidth - 320);
      pv.ty = Math.min(e.clientY - 95, innerHeight - 200);
    };
    row.addEventListener('pointerenter', (e) => {
      if (!row.dataset.preview) return;
      place(e);
      if (!pv.on) [pv.x, pv.y] = [pv.tx, pv.ty];
      pv.on = true;
      img.src = row.dataset.preview;
      preview.classList.add('is-on');
    });
    row.addEventListener('pointermove', place);
    row.addEventListener('pointerleave', () => {
      pv.on = false;
      preview.classList.remove('is-on');
    });
  });
}

/* ---------- As telas do topo se revezam ---------- */
const screen = $('.hero__screen')!;
const shots = $$<HTMLImageElement>('img', screen);
const caps = $$('.hero__cap span');
let shot = 0;
setInterval(() => {
  if (document.hidden || scrollY > innerHeight || !root.classList.contains('go')) return;
  const next = (shot + 1) % shots.length;
  if (!shots[next].complete || !shots[next].naturalWidth) return;
  shots.forEach((im, i) => {
    im.classList.toggle('was-on', i === shot);
    im.classList.toggle('is-on', i === next);
  });
  caps.forEach((c, i) => {
    c.classList.toggle('was-on', i === shot);
    c.classList.toggle('is-on', i === next);
  });
  shot = next;
  screen.dataset.open = shots[next].dataset.k;
}, 3600);
shots.forEach((im) => (im.loading = 'eager'));

/* ---------- Demonstração do Ponto Facial ---------- */
const scan = $('.scan')!;
let run = 0;
async function read() {
  const id = ++run;
  const at = async (ms: number, f: () => void) => {
    await wait(ms);
    if (id === run) f();
  };
  scan.classList.remove('s1', 's2', 's3');
  await at(500, () => scan.classList.add('s1'));
  await at(800, () => scan.classList.add('s2'));
  await at(1150, () => {
    $('.scan__tag', scan)!.textContent = `Ponto batido às ${new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`;
    scan.classList.add('s3');
  });
}
new IntersectionObserver((es) => es[es.length - 1].isIntersecting && read(), { threshold: 0.8 }).observe(scan);
scan.addEventListener('click', read);

/* ---------- Trajetória: o marcador corre até o item ---------- */
const trail = $('.trail')!;
$$('.trail__item').forEach((it, i) => it.addEventListener('pointerenter', () => trail.style.setProperty('--at', String(i))));
trail.addEventListener('pointerleave', () => trail.style.removeProperty('--at'));

/* ---------- Copiar e-mail ---------- */
$$('[data-copy]').forEach((b) =>
  b.addEventListener('click', async () => {
    const label = $('.copy__t', b)!;
    try {
      await navigator.clipboard.writeText(b.dataset.copy!);
    } catch {
      location.href = `mailto:${b.dataset.copy}`;
      return;
    }
    b.classList.add('is-done');
    label.textContent = 'E-mail copiado';
    await wait(2200);
    b.classList.remove('is-done');
    label.textContent = 'Copiar e-mail';
  }),
);

/* ---------- Detalhes do projeto ---------- */
const projects: Project[] = JSON.parse($('#data-projects')!.textContent!);
const drawer = $('.drawer')!;
const behind = $$('main, .head, .contact');
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
let back: HTMLElement | null = null;
let timer = 0;
function open(i: number) {
  const p = projects[i];
  const link = (href: string, t: string, cls = 'btn') => `<a class="${cls}" href="${href}" target="_blank" rel="noopener noreferrer">${esc(t)}</a>`;
  back = document.activeElement as HTMLElement;
  $('.drawer__body', drawer)!.innerHTML = `<img src="${p.image.src}" alt="${esc(p.image.alt)}" />
    <h2 id="drawer-t">${esc(p.name)}</h2><p>${esc(p.kicker)}, ${p.year}</p>
    <h3>O problema</h3><p>${esc(p.problem)}</p>
    <h3>O que eu fiz</h3><p>${esc(p.solution)}</p>
    <h3>Tecnologias</h3><p>${p.stack.map(esc).join(', ')}</p>
    <div class="drawer__links">${p.demo ? link(p.demo.url, p.demo.label) : ''}${p.repo ? link(p.repo, 'Ver o código', 'btn btn--line') : ''}</div>`;
  $('.drawer__panel', drawer)!.scrollTop = 0;
  clearTimeout(timer);
  drawer.hidden = false;
  behind.forEach((el) => (el.inert = true));
  lenis.stop();
  drawer.getBoundingClientRect();
  drawer.classList.add('is-open');
  $('.drawer__x', drawer)!.focus({ preventScroll: true });
}
function close() {
  if (!drawer.classList.contains('is-open')) return;
  drawer.classList.remove('is-open');
  behind.forEach((el) => (el.inert = false));
  lenis.start();
  timer = window.setTimeout(() => (drawer.hidden = true), 550);
  back?.focus({ preventScroll: true });
}
$$('[data-open]').forEach((b) => b.addEventListener('click', () => open(+b.dataset.open!)));
$$('[data-close]').forEach((b) => b.addEventListener('click', close));
addEventListener('keydown', (e) => e.key === 'Escape' && close());
