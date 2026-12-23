import './styles/site.css';
import type { Project } from './data/content';

const root = document.documentElement;
const $ = <T extends Element = HTMLElement>(s: string, el: ParentNode = document) => el.querySelector(s) as T;
const $$ = <T extends Element = HTMLElement>(s: string, el: ParentNode = document) => [...el.querySelectorAll(s)] as T[];

/* ---------- Cabeçalho: ganha uma linha quando a página rola ---------- */
const head = $('.head');
const onScroll = () => head.classList.toggle('is-down', scrollY > 12);
addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* ---------- Seção atual no menu ---------- */
const links = $$<HTMLAnchorElement>('.nav a');
const spy = new IntersectionObserver(
  (es) =>
    es.forEach((e) => {
      const a = links.find((l) => l.hash === `#${e.target.id}`);
      if (e.isIntersecting) a?.setAttribute('aria-current', 'true');
      else a?.removeAttribute('aria-current');
    }),
  { rootMargin: '-45% 0px -54% 0px' },
);
['projetos', 'sobre', 'contato'].forEach((id) => spy.observe(document.getElementById(id)!));

/* ---------- Entrada discreta ao aparecer ---------- */
const io = new IntersectionObserver(
  (es) =>
    es.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-in');
      io.unobserve(e.target);
    }),
  { rootMargin: '0px 0px -8% 0px' },
);
$$('[data-in]').forEach((el) => io.observe(el));

/* ---------- Tema ---------- */
const dark = () => root.dataset.tema === 'escuro';
$('.theme').addEventListener('click', () => {
  const swap = () => {
    root.dataset.tema = dark() ? 'claro' : 'escuro';
    try {
      localStorage.setItem('tema', root.dataset.tema);
    } catch {
      /* sem armazenamento: vale só para esta visita */
    }
  };
  if (document.startViewTransition) document.startViewTransition(swap);
  else swap();
});

/* ---------- Copiar e-mail ---------- */
const status = $('[role=status]');
$$('[data-copy]').forEach((b) =>
  b.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(b.dataset.copy!);
    } catch {
      location.href = `mailto:${b.dataset.copy}`;
      return;
    }
    b.classList.add('is-done');
    status.textContent = 'E-mail copiado';
    setTimeout(() => {
      b.classList.remove('is-done');
      status.textContent = '';
    }, 2000);
  }),
);

/* ---------- Detalhes do projeto ---------- */
const projects: Project[] = JSON.parse($('#data-projects').textContent!);
const sheet = $<HTMLDialogElement>('.sheet');
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const link = (href: string, t: string, cls = '') => `<a class="btn ${cls}" href="${href}" target="_blank" rel="noopener noreferrer">${esc(t)}</a>`;
$$('[data-open]').forEach((b) =>
  b.addEventListener('click', () => {
    const p = projects[+b.dataset.open!];
    $('.sheet__body').innerHTML = `<h2 id="sheet-t">${esc(p.name)}</h2><p class="sheet__k">${esc(p.summary)}</p>
      <div class="sheet__pic"><img src="${p.image.src}" alt="${esc(p.image.alt)}" width="1600" height="1000" /></div>
      <h3>O problema</h3><p>${esc(p.problem)}</p><h3>O que eu fiz</h3><p>${esc(p.solution)}</p><h3>Tecnologias</h3><p>${p.stack.map(esc).join(', ')}</p>
      <p class="actions">${p.demo ? link(p.demo.url, p.demo.label) : ''}${p.repo ? link(p.repo, 'Ver código', 'btn--soft') : ''}</p>`;
    sheet.showModal();
    sheet.scrollTop = 0;
  }),
);
$('.sheet__x').addEventListener('click', () => sheet.close());
sheet.addEventListener('click', (e) => e.target === sheet && sheet.close());
