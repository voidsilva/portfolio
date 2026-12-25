// Monta o HTML do site em tempo de build (vite.config.ts injeta no index.html).
// O conteúdo chega pronto: aparece sem esperar JavaScript e o Google lê tudo.
import { profile, hero, about, journey, projects, more, tools, MENU } from './data/content';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const icon = (d: string, cls = '') => `<svg class="ico ${cls}" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const OUT = icon('<path d="M6.500 13.500 13.500 6.500M7.500 6.500h6v6"/>', 'ico--out');
const DOWN = icon('<path d="M10 4.500v11M5.500 11l4.500 4.500 4.500-4.500"/>');
const UP = icon('<path d="M10 15.500v-11M5.500 9 10 4.500 14.500 9"/>');
/** Cada palavra sobe de dentro de uma máscara na abertura. */
const words = (s: string) => s.split(' ').map((w, i) => `<span class="w"><span style="--i:${i}">${esc(w)}</span></span>`).join(' ');
const MARK = `<svg class="mark" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path pathLength="1" d="M33 18H19a7 7 0 0 0 0 14h8a7 7 0 0 1 0 14H11"/><path pathLength="1" d="M36 12h1a20 20 0 0 1 0 40h-1" opacity=".4"/></svg>`;
const out = 'target="_blank" rel="noopener noreferrer"';

export function renderApp() {
  return `
<a class="skip" href="#projetos">Pular para os projetos</a>
<header class="head">
  <div class="wrap head__in">
    <a class="brand" href="#inicio" aria-label="${profile.brand}, voltar ao início">${MARK}<span>${profile.brand}</span></a>
    <nav class="nav" aria-label="Seções">${MENU.map((m) => `<a href="#${m.id}">${esc(m.label)}</a>`).join('')}<i class="glide" aria-hidden="true"></i></nav>
    <button class="theme" type="button" aria-label="Trocar entre tema claro e escuro">
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="10" cy="10" r="6.200"/><path d="M10 3.800a6.200 6.200 0 0 1 0 12.400Z" fill="currentColor"/></svg>
    </button>
  </div>
</header>

<main id="inicio">
  <section class="hero wrap" aria-labelledby="hero-t">
    <h1 id="hero-t">${words(hero.title)}</h1>
    <p class="hero__text">${esc(hero.text)}</p>
    <p class="actions"><a class="btn" href="#projetos">Ver projetos<span class="loop">${DOWN}${DOWN}</span></a><a class="btn btn--soft" href="#contato">Falar comigo</a></p>
  </section>

  <section class="wrap work" id="projetos" aria-labelledby="projetos-t">
    <h2 class="sr" id="projetos-t">Projetos</h2>
    <div class="grid">${projects
      .map(
        (p, i) => `<article class="card${i < 2 ? ' card--main' : ''}" data-in>
        <button class="card__open" type="button" data-open="${i}" aria-haspopup="dialog" aria-labelledby="p-${p.id}"></button>
        <div class="card__pic"><div class="card__rise"><img src="${p.image.src}" alt="${esc(p.image.alt)}" width="1600" height="1000" ${i ? 'loading="lazy"' : 'fetchpriority="high"'} decoding="async" /></div></div>
        <div class="card__txt"><h3 id="p-${p.id}">${esc(p.name)}</h3><p>${esc(i < 2 ? p.summary : p.kicker)}</p><span class="card__go" aria-hidden="true"><span><b>Ver projeto</b></span>${OUT}</span></div>
      </article>`,
      )
      .join('')}</div>
  </section>

  <section class="wrap sec" aria-labelledby="mais-t">
    <h2 id="mais-t" class="words" data-in>${words('Outros trabalhos')}</h2>
    <ul class="list">${more
      .map((m) => `<li data-in><a href="${m.live ?? m.url}" ${out}><span class="list__n">${esc(m.name)}</span><span class="list__t">${esc(m.note)}</span><span class="loop loop--out">${OUT}${OUT}</span></a></li>`)
      .join('')}<li class="glide" aria-hidden="true" role="presentation"></li></ul>
  </section>

  <section class="wrap sec about" id="sobre" aria-labelledby="sobre-t">
    <div class="about__l" data-in>
      <h2 id="sobre-t" class="words">${words('Sobre')}</h2>
      ${about.map((t) => `<p class="about__p">${esc(t)}</p>`).join('')}
      <dl class="tools">${tools.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>
    </div>
    <ol class="path">${journey.map((j) => `<li data-in><p class="path__w">${esc(j.when)}</p><div><h3>${esc(j.title)}</h3><p>${esc(j.text)}</p></div></li>`).join('')}</ol>
  </section>
</main>

<footer class="wrap" id="contato">
  <div class="contact" data-in>
    <h2 class="words">${words('Tem um processo preso na planilha?')}</h2>
    <p>Me conta como funciona hoje. Eu respondo por e-mail.</p>
    <p class="actions"><a class="btn" href="mailto:${profile.email}">${profile.email}</a><button class="btn btn--soft copy" type="button" data-copy="${profile.email}"><span class="copy__a">Copiar e-mail</span><span class="copy__b" aria-hidden="true">${icon('<path pathLength="1" d="m4.500 10.500 3.500 3.500 7.500-8"/>')}Copiado</span></button></p>
  </div>
  <p class="foot"><span>© ${new Date().getFullYear()} ${profile.name}</span><a class="under" href="${profile.github}" ${out}>GitHub</a><a class="top" href="#inicio">Voltar ao topo${UP}</a></p>
</footer>

<dialog class="sheet" aria-labelledby="sheet-t">
  <button class="sheet__x" type="button" aria-label="Fechar">${icon('<path d="m5.500 5.500 9 9M14.500 5.500l-9 9"/>')}</button>
  <div class="sheet__body"></div>
</dialog>
<p class="sr" role="status"></p>
<script type="application/json" id="data-projects">${JSON.stringify(projects).replace(/</g, '\\u003c')}</script>`;
}
