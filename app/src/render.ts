// Monta o HTML do site em tempo de build (vite.config.ts injeta no index.html).
// O conteúdo chega pronto: aparece sem esperar JavaScript e o Google lê tudo.
import { profile, hero, journey, projects, more, principles, tools, MENU } from './data/content';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const MARK = `<svg class="mark" viewBox="0 0 64 64" fill="none" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M33 18H19a7 7 0 0 0 0 14h8a7 7 0 0 1 0 14H11" stroke="currentColor"/><path d="M36 12h1a20 20 0 0 1 0 40h-1" stroke="var(--accent)"/></svg>`;
/** A seta sai por um lado e volta pelo outro no hover. */
const ARROW = `<span class="arr" aria-hidden="true">${'<svg viewBox="0 0 16 16" fill="none"><path d="M2 8h11M9 4l4 4-4 4" stroke="currentColor" stroke-width="1.7"/></svg>'.repeat(2)}</span>`;

/** Título que sobe de dentro da própria linha, palavra por palavra. */
const rise = (t: string) =>
  t
    .split(' ')
    .map((w, i) => `<span class="w"><span style="--i:${i}">${esc(w)}</span></span>`)
    .join(' ');

const out = 'target="_blank" rel="noopener noreferrer"';
const DEMO = {
  lock: `<span class="demo demo--lock" aria-hidden="true">${[...'R$ 48.210'].map((c, i) => `<i style="--i:${i}"><b>${c === ' ' ? '&nbsp;' : c}</b></i>`).join('')}</span>`,
  test: `<span class="demo demo--test" aria-hidden="true">${[0, 1, 2, 3, 4].map((i) => `<svg style="--i:${i}" viewBox="0 0 24 24" fill="none"><rect x="2" y="2" width="20" height="20" rx="3"/><path d="m7 12.5 3.4 3.4L17 8.5" pathLength="1"/></svg>`).join('')}</span>`,
  ship: `<span class="demo demo--ship" aria-hidden="true"><i></i><b>empresa.com.br</b></span>`,
};
const REC = ['Ponto Facial', 'Belaways', 'GreensManage', 'PUXA'];
const BARS = ['Início', 'Ponto Facial', 'Belaways', 'Greens', 'PUXA', 'Lista'];
const deck = [1, 0, 2, 3]; // ordem das telas no topo

export function renderApp() {
  return `
<a class="skip" href="#projetos">Pular para os projetos</a>
<canvas class="trace" aria-hidden="true"></canvas>

<header class="head">
  <a class="brand" href="#inicio" data-go="inicio" aria-label="${profile.brand}, voltar ao início">${MARK}<span>${profile.brand}</span></a>
  <nav class="nav" aria-label="Seções">${MENU.map((m) => `<a href="#${m.id}" data-go="${m.id}">${esc(m.label)}</a>`).join('')}</nav>
</header>

<main>
  <section class="hero" id="inicio" data-rec="Início" aria-labelledby="hero-t">
    <div class="hero__text">
      <h1 class="hero__t" id="hero-t">${rise(hero.title)}</h1>
      <p class="hero__lead">${esc(hero.text)}</p>
      <p class="hero__cta"><a class="btn" href="#projetos" data-go="projetos"><span>Ver projetos</span>${ARROW}</a></p>
    </div>
    <div class="hero__pic">
      <span class="hero__cut"><img src="/paulo-recorte.webp" alt="Paulo Silva atrás da tela de um dos sistemas que fez" width="640" height="1272" fetchpriority="high" /></span>
      <button class="hero__screen" type="button" data-open="${deck[0]}" aria-label="Ver detalhes do sistema na tela">${deck
        .map((k, i) => `<img${i === 0 ? ' class="is-on"' : ' loading="lazy"'} data-k="${k}" src="${projects[k].image.src}" alt="" width="1600" height="1000" decoding="async" />`)
        .join('')}</button>
      <p class="hero__cap" aria-hidden="true">${deck.map((k, i) => `<span${i === 0 ? ' class="is-on"' : ''}>${esc(projects[k].name)}</span>`).join('')}</p>
    </div>
  </section>

  <section class="work wrap" id="projetos" aria-labelledby="projetos-t">
    <h2 class="h2" id="projetos-t" data-in>${rise('Projetos')}</h2>
    <div class="cases">${projects
      .map(
        (p, i) => `<article class="case" data-in data-rec="${REC[i]}">
        <div class="case__box">
          <button type="button" class="case__pic" data-open="${i}" aria-label="Ver detalhes de ${esc(p.name)}"><img src="${p.image.src}" alt="${esc(p.image.alt)}" width="1600" height="1000" loading="lazy" decoding="async" /></button>
          ${
            p.id === 'pontofacial'
              ? `<button type="button" class="scan" aria-label="Repetir a demonstração do reconhecimento"><img src="/paulo-retrato.webp" alt="Demonstração: o sistema encontra um rosto" width="630" height="787" loading="lazy" decoding="async" /><span class="scan__box" aria-hidden="true"><i></i><i></i><i></i><i></i><b></b></span><span class="scan__tag"></span></button>`
              : ''
          }
        </div>
        <div class="case__txt">
          <h3>${esc(p.name)}</h3>
          <p>${esc(p.summary)}</p>
          <button type="button" class="link" data-open="${i}"><span>Ver detalhes</span>${ARROW}</button>
        </div>
      </article>`,
      )
      .join('')}</div>

    <div class="more" data-rec="Lista">
      <h3 class="more__t">Também no GitHub</h3>
      <ul class="rows">${more
        .map(
          (m) => `<li><a class="row" href="${m.live ?? m.url}" ${out}${m.image ? ` data-preview="${m.image}"` : ''}><span class="row__name">${esc(m.name)}</span><span class="row__note">${esc(m.note)}</span>${ARROW}</a></li>`,
        )
        .join('')}</ul>
    </div>
    <div class="preview" aria-hidden="true"><img alt="" /></div>
  </section>

  <section class="scene" aria-labelledby="cena-t">
    <div class="scene__stage">
      <canvas class="scene__canvas" aria-hidden="true"></canvas>
      <div class="scene__say">
        <p class="scene__a">Essa linha na margem é a sua rolagem.</p>
        <h2 class="scene__b" id="cena-t">Agora ela é um sistema.</h2>
      </div>
      <div class="dash">
        <div class="dash__line"><p>Velocidade da sua rolagem</p><div class="dash__plot"></div></div>
        <div class="dash__bars"><p>Tempo em cada parte</p><div class="dash__cols">${BARS.map((b) => `<div class="dash__col"><b>0 s</b><i></i><span>${b}</span></div>`).join('')}</div></div>
        <dl class="dash__nums">
          <div><dt>Tempo de visita</dt><dd data-m="time">0 s</dd></div>
          <div><dt>Distância rolada</dt><dd data-m="dist">0 m</dd></div>
          <div><dt>Onde você ficou mais</dt><dd data-m="top">Início</dd></div>
        </dl>
        <p class="dash__note">Faço o mesmo com os dados da sua empresa. Os desta visita ficam só no seu navegador.</p>
      </div>
    </div>
  </section>

  <section class="how wrap" aria-labelledby="como-t">
    <h2 class="h2" id="como-t" data-in>${rise('Como eu trabalho')}</h2>
    <ul class="how__list">${principles.map((p) => `<li data-in>${DEMO[p.id]}<h3>${esc(p.title)}</h3><p>${esc(p.text)}</p></li>`).join('')}</ul>
    <p class="how__tools">${esc(tools)}</p>
  </section>

  <section class="about wrap" id="sobre" aria-labelledby="sobre-t">
    <h2 class="more__t" id="sobre-t">Minha trajetória</h2>
    <ol class="trail" data-in><li class="trail__run" aria-hidden="true"><i></i></li>${journey
      .map((j) => `<li class="trail__item"><p>${esc(j.when)}</p><h3>${esc(j.title)}</h3><p>${esc(j.text)}</p></li>`)
      .join('')}</ol>
  </section>
</main>

<footer class="contact" id="contato">
  <div class="wrap">
    <h2 class="contact__t" data-in>${rise('Me conta o que você precisa.')}</h2>
    <p class="contact__row"><a class="mail" href="mailto:${profile.email}" aria-label="${profile.email}">${[...profile.email].map((c, i) => `<span aria-hidden="true" style="--i:${i}">${c}</span>`).join('')}</a><button class="btn btn--on" type="button" data-copy="${profile.email}"><span class="copy__t">Copiar e-mail</span><svg class="ok" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m3 8.5 3.2 3L13 4.5" stroke="currentColor" stroke-width="2" pathLength="1"/></svg></button></p>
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
