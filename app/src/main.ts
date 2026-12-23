import Lenis from 'lenis';
import './styles/site.css';
import type { Project } from './data/content';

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
let dirty = true;
lenis.on('scroll', () => (dirty = true));
addEventListener('resize', () => (dirty = true));
new ResizeObserver(() => (dirty = true)).observe(document.body);

const line = $('.tl__line i')!;
const tl = $('.tl')!;
const items = $$('.tl__item');
const heroEl = $('.hero')!;
function onScroll() {
  const vh = innerHeight;
  // ele desce um pouco atrás da borda do painel conforme a página sobe
  if (scrollY < heroEl.offsetHeight) cut.style.setProperty('--py', `${(scrollY * 0.12).toFixed(1)}px`);
  const r = tl.getBoundingClientRect();
  if (r.top < vh && r.bottom > 0) {
    line.style.transform = `scaleY(${Math.min(1, Math.max(0, (vh * 0.68 - r.top) / r.height))})`;
  }
  items.forEach((it) => it.classList.toggle('is-on', it.getBoundingClientRect().top < vh * 0.66));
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
  if (Math.abs(tx - px) > 0.05) {
    px += (tx - px) * 0.07;
    cut.style.setProperty('--px', `${px.toFixed(2)}px`);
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

/* ---------- Demonstração do Ponto Facial ---------- */
const scan = $('.scan')!;
const steps = $$('.steps li');
const now = (i: number) => steps.forEach((s, k) => s.classList.toggle('is-now', k === i));
let run = 0;
async function read() {
  const id = ++run;
  const at = async (ms: number, f: () => void) => {
    await wait(ms);
    if (id === run) f();
  };
  scan.classList.remove('s1', 's2', 's3');
  now(-1);
  await at(250, () => (scan.classList.add('s1'), now(0)));
  await at(1000, () => (scan.classList.add('s2'), now(1)));
  await at(1250, () => {
    const h = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    $('.scan__tag span', scan)!.textContent = `Presença registrada às ${h}`;
    scan.classList.add('s3');
    now(2);
  });
}
new IntersectionObserver(
  (es, o) => {
    if (!es[0].isIntersecting) return;
    o.disconnect();
    read();
  },
  { threshold: 0.55 },
).observe($('.scan__pic')!);
$('[data-scan]')!.addEventListener('click', read);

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
