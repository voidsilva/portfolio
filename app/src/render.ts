// Monta o HTML do site em tempo de build (vite.config.ts injeta no index.html).
// O conteúdo chega pronto: aparece sem esperar JavaScript e o Google lê tudo.
import { profile, hero, about, journey, fair, projects, more, principles, tools, MENU } from './data/content';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const MARK = `<svg class="mark" viewBox="0 0 64 64" fill="none" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M33 18H19a7 7 0 0 0 0 14h8a7 7 0 0 1 0 14H11" stroke="currentColor"/><path d="M36 12h1a20 20 0 0 1 0 40h-1" stroke="var(--yellow)"/></svg>`;
const ARROW = `<svg class="arr" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" stroke-width="1.7"/></svg>`;

/** Título que sobe de dentro da própria linha, palavra por palavra. */
const rise = (t: string) =>
  t
    .split(' ')
    .map((w, i) => `<span class="w"><span style="--i:${i}">${esc(w)}</span></span>`)
    .join(' ');

const out = 'target="_blank" rel="noopener noreferrer"';
const list = projects.map((p, i) => ({ p, i })).filter(({ p }) => p.id !== 'pontofacial');
const fairIndex = projects.findIndex((p) => p.id === 'pontofacial');

export function renderApp() {
  return `
<a class="skip" href="#projetos">Pular para os projetos</a>

<header class="head">
  <a class="brand" href="#inicio" data-go="inicio" aria-label="${profile.brand}, voltar ao início">${MARK}<span>${profile.brand}</span></a>
  <nav class="nav" aria-label="Seções">${MENU.map((m) => `<a href="#${m.id}" data-go="${m.id}">${esc(m.label)}</a>`).join('')}</nav>
</header>

<main>
  <section class="hero" id="inicio" aria-labelledby="hero-t">
    <div class="hero__text">
      <h1 class="hero__name" id="hero-t" aria-label="${profile.name}">${profile.name
        .split(' ')
        .map((w, i) => `<span class="w" aria-hidden="true"><span style="--i:${i}">${esc(w)}</span></span>`)
        .join('')}</h1>
      <p class="hero__lead">${esc(hero)}</p>
      <p class="hero__cta"><a class="btn" href="#projetos" data-go="projetos">Ver projetos ${ARROW}</a></p>
    </div>
    <div class="hero__pic">
      <span class="hero__panel" aria-hidden="true"></span>
      <span class="hero__cut"><img src="/paulo-recorte.webp" alt="Paulo Silva, de camiseta preta e mãos nos bolsos" width="640" height="1272" fetchpriority="high" /></span>
    </div>
  </section>

  <section class="sec story wrap" id="historia" aria-labelledby="historia-t">
    <h2 class="vh" id="historia-t">Minha história</h2>
    <p class="story__lead" data-in>${rise(about)}</p>
    <ol class="tl">
      <li class="tl__line" aria-hidden="true"><i></i></li>
      ${journey
        .map((j) => `<li class="tl__item"><p class="tl__when">${esc(j.when)}</p><h3>${esc(j.title)}</h3><p class="tl__text">${esc(j.text)}</p></li>`)
        .join('')}
    </ol>
  </section>

  <section class="fair" id="feira" aria-labelledby="feira-t">
    <div class="wrap fair__in">
      <div class="fair__text">
        <h2 class="h2" id="feira-t" data-in>${rise(fair.title)}</h2>
        <p class="fair__lead">${esc(fair.lead)}</p>
        <ol class="steps">${fair.steps.map(([t, d], i) => `<li data-step="${i}"><h3>${esc(t)}</h3><p>${esc(d)}</p></li>`).join('')}</ol>
        <button class="btn btn--line" type="button" data-open="${fairIndex}">Ver o sistema ${ARROW}</button>
      </div>
      <figure class="scan">
        <div class="scan__pic">
          <img src="/paulo-retrato.webp" alt="Retrato de Paulo Silva usado na demonstração do reconhecimento" width="630" height="787" loading="lazy" decoding="async" />
          <span class="scan__box" aria-hidden="true"><i></i><i></i><i></i><i></i><b></b></span>
          <p class="scan__tag" aria-live="polite"><strong>${profile.name}</strong><span></span></p>
        </div>
        <figcaption><span>Demonstração de como a leitura funciona.</span><button type="button" class="link" data-scan>Ler de novo</button></figcaption>
      </figure>
    </div>
  </section>

  <section class="sec work wrap" id="projetos" aria-labelledby="projetos-t">
    <h2 class="h2" id="projetos-t" data-in>${rise('Outros sistemas que eu fiz')}</h2>
    <div class="cases">${list
      .map(
        ({ p, i }) => `<article class="case" data-in>
        <button type="button" class="case__pic" data-open="${i}" aria-label="Ver detalhes de ${esc(p.name)}"><img src="${p.image.src}" alt="${esc(p.image.alt)}" width="1600" height="1000" loading="lazy" decoding="async" /></button>
        <div class="case__txt">
          <h3>${esc(p.name)}</h3>
          <p>${esc(p.summary)}</p>
          <button type="button" class="link" data-open="${i}">Ver detalhes ${ARROW}</button>
        </div>
      </article>`,
      )
      .join('')}</div>

    <h3 class="more__t">Também no GitHub</h3>
    <ul class="rows">${more
      .map(
        (m) => `<li><a class="row" href="${m.live ?? m.url}" ${out}${m.image ? ` data-preview="${m.image}"` : ''}><span class="row__name">${esc(m.name)}</span><span class="row__note">${esc(m.note)}</span>${ARROW}</a></li>`,
      )
      .join('')}</ul>
    <div class="preview" aria-hidden="true"><img alt="" /></div>
  </section>

  <section class="sec how wrap" aria-labelledby="como-t">
    <h2 class="h2" id="como-t" data-in>${rise('Como eu trabalho')}</h2>
    <div class="how__in">
      <dl>${principles.map((p) => `<div><dt>${esc(p.title)}</dt><dd>${esc(p.text)}</dd></div>`).join('')}</dl>
      <p class="how__tools">${esc(tools)}</p>
    </div>
  </section>
</main>

<footer class="contact" id="contato">
  <div class="wrap">
    <h2 class="contact__t" data-in>${rise('Me conta o que você precisa.')}</h2>
    <p class="contact__row"><a class="mail" href="mailto:${profile.email}">${profile.email}</a><button class="btn btn--dark" type="button" data-copy="${profile.email}"><span class="copy__t">Copiar e-mail</span><svg class="ok" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m3 8.5 3.2 3L13 4.5" stroke="currentColor" stroke-width="2" pathLength="1"/></svg></button></p>
    <p class="contact__foot"><span>© ${new Date().getFullYear()} ${profile.name}</span><a href="${profile.github}" ${out}>GitHub</a><a href="#inicio" data-go="inicio">Voltar ao topo</a></p>
  </div>
</footer>

<div class="drawer" role="dialog" aria-modal="true" aria-labelledby="drawer-t" hidden>
  <div class="drawer__veil" data-close></div>
  <div class="drawer__panel" data-lenis-prevent>
    <button class="drawer__x" type="button" data-close>Fechar</button>
    <div class="drawer__body"></div>
  </div>
</div>
<script type="application/json" id="data-projects">${JSON.stringify(projects).replace(/</g, '\\u003c')}</script>`;
}
