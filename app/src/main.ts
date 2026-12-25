import './styles/site.css';
import type { Project } from './data/content';

const root = document.documentElement;
if (!document.startViewTransition) document.documentElement.classList.add('no-vt');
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

/* ---------- Realce que desliza entre os itens do menu e da lista ---------- */
$$('.nav, .list').forEach((box) => {
  const mark = $('.glide', box);
  const go = (a: HTMLElement) => {
    const first = !box.classList.contains('is-gliding');
    if (first) mark.style.transition = 'opacity .2s';
    const o = box.getBoundingClientRect();
    const r = a.getBoundingClientRect();
    mark.style.translate = `${r.left - o.left}px ${r.top - o.top}px`;
    mark.style.width = `${r.width}px`;
    mark.style.height = `${r.height}px`;
    if (first) {
      void mark.offsetWidth; // nasce já no lugar; só depois passa a deslizar
      mark.style.transition = '';
    }
    box.classList.add('is-gliding');
  };
  $$('a', box).forEach((a) => {
    a.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && go(a));
  });
  box.addEventListener('pointerleave', () => box.classList.remove('is-gliding'));
});

/* ---------- Trajetória: a linha se preenche conforme a leitura ---------- */
const path = $('.path');
const steps = $$('li', path);
let queued = false;
const fill = () => {
  queued = false;
  const end = steps[steps.length - 1].offsetTop; // a linha termina no último ponto
  const read = Math.min(Math.max(innerHeight * 0.72 - path.getBoundingClientRect().top, 0), end);
  path.style.setProperty('--tail', `${path.offsetHeight - end - 10}px`);
  path.style.setProperty('--fill', String(read / end));
  steps.forEach((li) => li.classList.toggle('is-on', li.offsetTop <= read && read > 0));
};
const queue = () => {
  if (!queued) requestAnimationFrame(fill);
  queued = true;
};
addEventListener('scroll', queue, { passive: true });
addEventListener('resize', queue);
fill();

/* ---------- Tema: a cor nova se abre a partir do botão ---------- */
const themeBtn = $('.theme');
const bar = $<HTMLMetaElement>('meta[name=theme-color]');
const paintBar = () => (bar.content = getComputedStyle(root).getPropertyValue('--bg').trim());
paintBar();
themeBtn.addEventListener('click', () => {
  const swap = () => {
    root.dataset.tema = root.dataset.tema === 'escuro' ? 'claro' : 'escuro';
    paintBar();
    try {
      localStorage.setItem('tema', root.dataset.tema);
    } catch {
      /* sem armazenamento: vale só para esta visita */
    }
  };
  if (!document.startViewTransition) return swap();
  const r = themeBtn.getBoundingClientRect();
  const x = r.left + r.width / 2;
  const y = r.top + r.height / 2;
  const far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  root.classList.add('vt-theme');
  const vt = document.startViewTransition(swap);
  vt.ready
    .then(() =>
      root.animate(
        { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${far}px at ${x}px ${y}px)`] },
        { duration: 650, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', pseudoElement: '::view-transition-new(root)' },
      ),
    )
    .catch(() => {});
  vt.finished.finally(() => root.classList.remove('vt-theme'));
});

/* ---------- Voltar ao início (logo e rodapé): a página desce e a abertura recomeça ---------- */
const replay = () =>
  $$<Element>('.w > span, .hero > :not(h1), .mark path').forEach((el) =>
    el.getAnimations().forEach((a) => {
      if (!(a instanceof CSSAnimation) || !['word', 'up', 'draw'].includes(a.animationName)) return;
      a.cancel();
      a.play();
    }),
  );
$$<HTMLAnchorElement>('a[href="#inicio"]').forEach((a) =>
  a.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (!document.startViewTransition) return; // sem suporte: rolagem suave normal
    e.preventDefault();
    history.replaceState(history.state, '', location.pathname);
    if (scrollY < 4) return replay();
    root.classList.add('vt-top');
    const vt = document.startViewTransition(() => {
      scrollTo({ top: 0, behavior: 'instant' });
      onScroll();
      replay();
    });
    vt.ready.catch(() => {});
    vt.finished.finally(() => root.classList.remove('vt-top'));
  }),
);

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

/* ---------- Detalhes do projeto: o print do cartão vira o print da janela ---------- */
const projects: Project[] = JSON.parse($('#data-projects').textContent!);
const sheet = $<HTMLDialogElement>('.sheet');
const body = $('.sheet__body');
const cards = $$('[data-open]');
const pics = $$('.card__pic img');
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const link = (href: string, t: string, cls = '') => `<a class="btn ${cls}" href="${href}" target="_blank" rel="noopener noreferrer">${esc(t)}</a>`;
let current = 0;

const write = (i: number) => {
  current = i;
  const p = projects[i];
  const next = projects[(i + 1) % projects.length];
  body.innerHTML = `<h2 id="sheet-t">${esc(p.name)}</h2><p class="sheet__k">${esc(p.summary)}</p>
    <div class="sheet__pic"><img src="${p.image.src}" alt="${esc(p.image.alt)}" width="1600" height="900" /></div>
    <div class="facts"><div><h3>O problema</h3><p>${esc(p.problem)}</p></div><div><h3>O que eu fiz</h3><p>${esc(p.solution)}</p></div><div><h3>Tecnologias</h3><p>${p.stack.map(esc).join(', ')}</p></div></div>
    ${p.private ? '<p class="private">Projeto privado: o código e o acesso não são públicos.</p>' : `<p class="actions">${p.demo ? link(p.demo.url, p.demo.label) : ''}${p.repo ? link(p.repo, 'Ver código', 'btn--soft') : ''}</p>`}
    <button class="next" type="button"><span>Próximo projeto</span><b>${esc(next.name)}</b><svg class="ico" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 10h11M11 5.500l4.500 4.500-4.500 4.500"/></svg></button>`;
  sheet.scrollTop = 0;
};

/** Troca de estado com o print viajando entre `from` e `to`. Sem suporte, troca direto. */
let running: ViewTransition | null = null;
const travel = (from: HTMLElement | null, change: () => void, to: () => HTMLElement | null) => {
  if (!document.startViewTransition) return change();
  const clear = () => $$('.is-print').forEach((el) => el.classList.remove('is-print'));
  clear();
  from?.classList.add('is-print');
  root.classList.add('vt-sheet');
  const vt = document.startViewTransition(async () => {
    clear();
    change();
    const el = to();
    el?.classList.add('is-print');
    const img = el?.querySelector('img');
    await img?.decode().catch(() => {});
  });
  running = vt;
  vt.finished.finally(() => {
    if (running !== vt) return;
    clear();
    root.classList.remove('vt-sheet');
  });
};

const visible = (el: HTMLElement) => {
  const r = el.getBoundingClientRect();
  return r.bottom > 80 && r.top < innerHeight;
};
const sheetPic = () => $('.sheet__pic', sheet);
const show = (i: number) =>
  travel(
    pics[i],
    () => {
      write(i);
      if (!sheet.open) sheet.showModal();
    },
    sheetPic,
  );
const hide = () => {
  // Se o cartão ou o print estiver fora da vista, a janela só some.
  const back = visible(pics[current]) && sheet.scrollTop < 160;
  travel(back ? sheetPic() : null, () => sheet.close(), () => (back ? pics[current] : null));
};

// O botão "voltar" do navegador (e do celular) fecha a janela em vez de sair do site.
if (history.state?.project !== undefined) history.replaceState(null, '');
const leave = () => (history.state?.project !== undefined ? history.back() : hide());
cards.forEach((b) =>
  b.addEventListener('click', () => {
    const i = +b.dataset.open!;
    history.pushState({ project: i }, '');
    show(i);
  }),
);
addEventListener('popstate', () => {
  const i = history.state?.project;
  if (i !== undefined) show(i);
  else if (sheet.open) hide();
});
sheet.addEventListener('cancel', (e) => {
  e.preventDefault();
  leave();
});
sheet.addEventListener('close', () => {
  if (history.state?.project !== undefined) history.back();
});
$('.sheet__x').addEventListener('click', leave);

const outside = (e: MouseEvent) => {
  const r = sheet.getBoundingClientRect();
  return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
};
sheet.addEventListener('click', (e) => {
  // clientX 0 vem de clique por teclado
  if (e.target === sheet && e.detail && outside(e)) leave();
});
// A página não rola por trás da janela (sem sumir com a barra, o que faria o layout pular).
sheet.addEventListener('wheel', (e) => (outside(e) || sheet.scrollHeight <= sheet.clientHeight) && e.preventDefault(), { passive: false });
sheet.addEventListener('touchmove', (e) => e.target === sheet && e.preventDefault(), { passive: false });

body.addEventListener('click', (e) => {
  if (!(e.target as Element).closest('.next')) return;
  const i = (current + 1) % projects.length;
  history.replaceState({ project: i }, '');
  body.animate({ opacity: [1, 0], translate: ['0 0', '-14px 0'] }, { duration: 160, easing: 'ease-in', fill: 'forwards' }).finished.then((out) => {
    write(i);
    out.cancel();
    body.animate({ opacity: [0, 1], translate: ['22px 0', '0 0'] }, { duration: 480, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
    $<HTMLElement>('.sheet__x').focus({ preventScroll: true });
  });
});
