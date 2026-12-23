import Lenis from 'lenis';
import './styles/site.css';
import type { Project } from './data/content';
import { createStreet } from './street';
import { createShop } from './shop';

const root = document.documentElement;
const $ = <T extends Element = HTMLElement>(s: string, el: ParentNode = document) => el.querySelector(s) as T | null;
const $$ = <T extends Element = HTMLElement>(s: string, el: ParentNode = document) => [...el.querySelectorAll(s)] as T[];
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches || localStorage.getItem('sd-fine') === '1';

const projects: Project[] = JSON.parse($('#data-projects')!.textContent!);

/* ---------- Rolagem ---------- */
const lenis = new Lenis({ duration: 1, smoothWheel: true });
const tex = new Image();
tex.src = '/portao.webp';
const shop = createShop();
const street = createStreet(projects.map((p) => p.sign), tex, shop.live);

/* A cena começa quando a chapa e a letra do letreiro chegam. */
const sign = document.fonts.load('800 100px "Barlow Condensed"', 'PONTO').catch(() => []);
Promise.all([tex.decode().catch(() => {}), Promise.race([sign, wait(2500)])]).then(() => {
  root.classList.add('go');
  if (!tex.naturalWidth) return; // sem a chapa, a abertura fica aberta e o resto rola normal
  root.classList.add('ready');
  street.measure();
  street.enter();
  if (location.hash.length > 1) go(location.hash.slice(1), true);
});

let sizing = 0;
const resized = () => {
  clearTimeout(sizing);
  sizing = window.setTimeout(() => root.classList.contains('ready') && street.measure(), 120);
};
addEventListener('resize', resized);
new ResizeObserver(resized).observe(document.body);

const pv = { x: 0, y: 0, tx: 0, ty: 0, on: false };
const preview = $('.preview')!;
const head = $('.head')!;
const streetEl = $('.street')!;
const shut = $('.contact__stage')!;
let solid = false;
function frame(t: number) {
  lenis.raf(t);
  if (root.classList.contains('ready')) street.frame(t, scrollY, lenis.velocity);
  const below = scrollY > streetEl.offsetHeight - 60 && !shut.classList.contains('is-coming');
  if (below !== solid) head.classList.toggle('is-solid', (solid = below));
  if (pv.on) {
    pv.x += (pv.tx - pv.x) * 0.16;
    pv.y += (pv.ty - pv.y) * 0.16;
    preview.style.transform = `translate3d(${pv.x}px, ${pv.y}px, 0)`;
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

function go(id: string, now = false) {
  const to = id === 'inicio' ? 0 : id === 'projetos' ? street.stop(0) : id === 'contato' ? street.contactAt() : `#${id}`;
  lenis.scrollTo(to, now ? { immediate: true } : { duration: 1.8 });
}
$$('[data-go]').forEach((a) =>
  a.addEventListener('click', (e) => {
    e.preventDefault();
    const id = a.dataset.go!;
    go(id);
    history.replaceState(null, '', id === 'inicio' ? location.pathname : `#${id}`);
  }),
);
$$('[data-shop]').forEach((b) => b.addEventListener('click', () => lenis.scrollTo(street.stop(+b.dataset.shop!), { duration: 1.6 })));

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
  root.classList.add('fine');
  // o realce do menu desliza de um link para o outro
  const nav = $('.nav')!;
  const on = $('.nav__on', nav)!;
  $$('a', nav).forEach((a) =>
    a.addEventListener('pointerenter', () => {
      const fresh = !nav.classList.contains('is-on');
      if (fresh) on.style.transition = 'opacity .2s';
      on.style.transform = `translateX(${a.offsetLeft}px)`;
      on.style.width = `${a.offsetWidth}px`;
      if (fresh) requestAnimationFrame(() => requestAnimationFrame(() => (on.style.transition = '')));
      nav.classList.add('is-on');
    }),
  );
  nav.addEventListener('pointerleave', () => nav.classList.remove('is-on'));
  // botões são puxados de leve pelo mouse
  $$('.btn').forEach((b) => {
    b.addEventListener('pointermove', (e) => {
      const r = b.getBoundingClientRect();
      b.style.setProperty('--mx', `${((e.clientX - r.left - r.width / 2) * 0.12).toFixed(1)}px`);
      b.style.setProperty('--my', `${((e.clientY - r.top - r.height / 2) * 0.18).toFixed(1)}px`);
    });
    b.addEventListener('pointerleave', () => ['--mx', '--my'].forEach((v) => b.style.removeProperty(v)));
  });
  // a luz que corre pela chapa acompanha o mouse; clicar no portão faz ele bater
  addEventListener('pointermove', (e) => street.light(e.clientX, e.clientY), { passive: true });
  root.addEventListener('pointerleave', street.dark);
  // a lupa: a tela do projeto amplia no ponto em que o mouse está
  $$('.shop__shot').forEach((pic) => {
    const im = $('img', pic)!;
    pic.addEventListener('pointermove', (e) => {
      const r = pic.getBoundingClientRect();
      im.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`;
    });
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

$('.street__stage')!.addEventListener('click', (e) => !(e.target as Element).closest('a, button') && street.knock());

/* ---------- Demonstração do Ponto Facial ---------- */
const scan = $('.scan')!;
let run = 0;
async function read() {
  const id = ++run;
  const at = async (ms: number, f: () => void) => {
    await wait(ms);
    if (id === run) f();
  };
  scan.classList.remove('s0', 's1', 's2', 's3');
  await at(60, () => scan.classList.add('s0'));
  await at(500, () => scan.classList.add('s1'));
  await at(800, () => scan.classList.add('s2'));
  await at(1150, () => {
    $('.scan__tag', scan)!.textContent = `Ponto batido às ${new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`;
    scan.classList.add('s3');
  });
}
const first = $('.shop')!;
let wasOpen = false;
new MutationObserver(() => {
  const now = first.classList.contains('is-open') && first.classList.contains('is-on');
  if (now && !wasOpen) read();
  wasOpen = now;
}).observe(first, { attributes: true, attributeFilter: ['class'] });
scan.addEventListener('click', read);

/* ---------- Trajetória: o marcador corre até o item ---------- */
const trail = $('.trail')!;
$$('.trail__item').forEach((it, i) => it.addEventListener('pointerenter', () => trail.style.setProperty('--at', String(i))));
trail.addEventListener('pointerleave', () => trail.style.removeProperty('--at'));

/* ---------- Copiar e-mail ---------- */
$$('[data-copy]').forEach((b) =>
  b.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(b.dataset.copy!);
    } catch {
      location.href = `mailto:${b.dataset.copy}`;
      return;
    }
    b.classList.add('is-done');
    street.knock();
    await wait(2200);
    b.classList.remove('is-done');
  }),
);

/* ---------- Detalhes do projeto ---------- */
const drawer = $('.drawer')!;
const behind = $$('main, .head');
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
