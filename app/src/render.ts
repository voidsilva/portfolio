// Monta o HTML do site em tempo de build (vite.config.ts injeta no index.html).
// O conteúdo chega pronto: aparece sem esperar JavaScript e o Google lê tudo.
import { profile, hero, journey, projects, more, tools, MENU } from './data/content';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const MARK = `<svg class="mark" viewBox="0 0 64 64" fill="none" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M33 18H19a7 7 0 0 0 0 14h8a7 7 0 0 1 0 14H11" stroke="currentColor"/><path d="M36 12h1a20 20 0 0 1 0 40h-1" stroke="currentColor" opacity=".55"/></svg>`;
/** A seta sai por um lado e volta pelo outro no hover. */
const ARROW = `<span class="arr" aria-hidden="true">${'<svg viewBox="0 0 16 16" fill="none"><path d="M2 8h11M9 4l4 4-4 4" stroke="currentColor" stroke-width="1.7"/></svg>'.repeat(2)}</span>`;

/** Título que sobe de dentro da própria linha, palavra por palavra. */
const rise = (t: string) =>
  t
    .split(' ')
    .map((w, i) => `<span class="w"><span style="--i:${i}">${esc(w)}</span></span>`)
    .join(' ');

const out = 'target="_blank" rel="noopener noreferrer"';
const GITHUB = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 1.8a10.2 10.2 0 0 0-3.2 19.9c.5.1.7-.2.7-.5v-1.8c-2.9.6-3.5-1.3-3.5-1.3-.4-1.2-1.1-1.5-1.1-1.5-1-.6 0-.6 0-.6 1 .1 1.6 1.1 1.6 1.1.9 1.6 2.4 1.1 3 .9.1-.7.4-1.1.6-1.4-2.2-.3-4.6-1.2-4.6-5.1 0-1.1.4-2 1-2.8 0-.2-.4-1.2.2-2.6 0 0 .8-.3 2.7 1a9.500 9.500 0 0 1 5 0c1.900-1.300 2.700-1 2.700-1 .6 1.400.2 2.400.1 2.600.7.8 1 1.700 1 2.800 0 3.900-2.300 4.800-4.600 5.100.4.3.700.9.700 1.900v2.800c0 .3.200.6.700.500A10.200 10.200 0 0 0 12 1.800Z"/></svg>';
const COPY = `<button class="btn btn--line" type="button" data-copy="${profile.email}"><span class="copy"><span>Copiar e-mail</span><span aria-hidden="true">E-mail copiado</span></span></button>`;

/** Leitura de rosto: um rosto genérico desenhado em linha, sem foto de ninguém. */
const SCAN = `<button type="button" class="scan" aria-label="Repetir a demonstração do reconhecimento"><svg class="scan__face" viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path pathLength="1" d="M36 50c0-18 10-28 24-28s24 10 24 28v12c0 17-11 30-24 30S36 79 36 62Z"/><path pathLength="1" d="M36 50c12 0 20-5 24-13 5 8 12 12 24 13"/><path pathLength="1" d="M49 60v3M71 60v3"/><path pathLength="1" d="M52 77c5 4 11 4 16 0"/></svg><span class="scan__box" aria-hidden="true"><i></i><i></i><i></i><i></i><b></b></span><span class="scan__tag"></span></button>`;

/** Mini sistema da abertura (shop.ts dá vida a ele). */
const TICK = '<i aria-hidden="true"><svg viewBox="0 0 16 16" fill="none"><path d="m3.500 8.500 3 3 6-6.500" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" pathLength="1"/></svg></i>';
const DEMO = `<div class="demo" role="group" aria-label="Demonstração: sistema de uma loja de exemplo">
        <div class="demo__in">
          <p class="demo__top"><b>Loja de exemplo</b><button type="button" class="demo__add">Novo pedido</button></p>
          <div class="demo__card demo__card--sum"><p>Vendas de hoje</p><strong data-d="total">R$ 846</strong><p><b data-d="count">12</b> pedidos</p></div>
          <div class="demo__card demo__card--bars"><div class="demo__bars" aria-hidden="true">${[34, 58, 46, 72, 54, 82, 40].map((h) => `<i style="--h:${h}"></i>`).join('')}</div></div>
          <ul class="demo__list">${[['Camiseta básica', 79], ['Garrafa térmica', 129], ['Caderno pautado', 36], ['Caneca esmaltada', 58]].map(([n, v]) => `<li class="is-sent">${TICK}<span>${n}</span><b>R$ ${v}</b></li>`).join('')}</ul>
          <div class="demo__stock" style="--n:5"><p data-d="stock">Estoque em dia</p><span aria-hidden="true"><i></i></span></div>
        </div>
      </div>`;

export function renderApp() {
  return `
<a class="skip" href="#sobre">Pular para o conteúdo</a>

<header class="head">
  <a class="brand" href="#inicio" data-go="inicio" aria-label="${profile.brand}, voltar ao início">${MARK}<span>${profile.brand}</span></a>
  <nav class="nav" aria-label="Seções"><span class="nav__on" aria-hidden="true"></span>${MENU.map((m) => `<a href="#${m.id}" data-go="${m.id}">${esc(m.label)}</a>`).join('')}</nav>
</header>

<main>
  <section class="street" id="inicio">
    <div class="street__stage">
      <div class="shops" id="projetos">${projects
        .map(
          (p, i) => `<article class="shop" style="--paint:${p.sign.paint}" aria-labelledby="p-${p.id}">
        <div class="shop__pic">
          <button type="button" class="shop__shot" data-open="${i}" aria-label="Ver detalhes de ${esc(p.name)}"><img src="${p.image.src}" alt="${esc(p.image.alt)}" width="1600" height="1000" decoding="async" /></button>
          ${p.id === 'pontofacial' ? SCAN : ''}
        </div>
        <div class="shop__txt">
          <h2 id="p-${p.id}">${rise(p.name)}</h2>
          <p>${esc(p.summary)}</p>
          <p class="shop__cta"><button type="button" class="btn" data-open="${i}"><span>Ver por dentro</span>${ARROW}</button></p>
        </div>
      </article>`,
        )
        .join('')}</div>
      ${DEMO}
      <canvas class="street__gate" aria-hidden="true"></canvas>
      <div class="hero">
        <div class="hero__text">
          <p class="hero__hello">${esc(hero.hello)}</p>
          <h1 class="hero__t">${rise(hero.title)}</h1>
          <p class="hero__lead">${esc(hero.text)}</p>
          <p class="hero__cta"><a class="btn" href="#projetos" data-go="projetos"><span>Ver projetos</span>${ARROW}</a><a class="btn btn--line" href="${profile.github}" ${out}>${GITHUB}<span>GitHub</span></a></p>
        </div>
        <div class="hero__spot"></div>
      </div>
      <nav class="index" aria-label="Projetos">${projects.map((p, i) => `<button type="button" data-shop="${i}">${esc(p.sign.name.replace('Greens Manage', 'GreensManage').replace('Puxa', 'PUXA'))}</button>`).join('')}</nav>
    </div>
  </section>

  <section class="more wrap" id="mais" aria-labelledby="mais-t">
    <h2 class="h2" id="mais-t" data-in>${rise('Também no GitHub')}</h2>
    <ul class="rows">${more
      .map(
        (m) => `<li data-in><a class="row" href="${m.live ?? m.url}" ${out}${m.image ? ` data-preview="${m.image}"` : ''}><span class="row__name">${esc(m.name)}</span><span class="row__note">${esc(m.note)}</span>${ARROW}</a></li>`,
      )
      .join('')}</ul>
    <div class="preview" aria-hidden="true"><img alt="" /></div>
  </section>

  <div class="end">
    <section class="about" id="sobre" aria-labelledby="sobre-t">
      <div class="wrap">
        <h2 class="h2" id="sobre-t" data-in>${rise('Como cheguei aqui')}</h2>
        <ol class="trail" data-in><li class="trail__run" aria-hidden="true"><i></i></li>${journey
          .map((j) => `<li class="trail__item"><p>${esc(j.when)}</p><h3>${esc(j.title)}</h3><p>${esc(j.text)}</p></li>`)
          .join('')}</ol>
        <p class="about__tools">${esc(tools)}</p>
      </div>
    </section>
    <footer class="contact" id="contato">
      <div class="contact__stage">
        <canvas class="contact__gate" aria-hidden="true"></canvas>
        <div class="contact__in">
          <h2 class="contact__t">${rise('Vamos abrir o seu?')}</h2>
          <p class="contact__lead">Me conta o que a sua empresa ainda faz na mão.</p>
          <p class="contact__row"><a class="mail" href="mailto:${profile.email}" aria-label="${profile.email}">${[...profile.email].map((ch, i) => `<span aria-hidden="true" style="--i:${i}">${ch}</span>`).join('')}</a>${COPY}</p>
          <p class="contact__foot"><span>© ${new Date().getFullYear()} ${profile.name}</span><a href="${profile.github}" ${out}>GitHub</a><a href="#inicio" data-go="inicio">Voltar ao topo</a></p>
        </div>
      </div>
    </footer>
  </div>
</main>

<div class="drawer" role="dialog" aria-modal="true" aria-labelledby="drawer-t" hidden>
  <div class="drawer__veil" data-close></div>
  <div class="drawer__panel" data-lenis-prevent>
    <button class="drawer__x" type="button" data-close>Fechar</button>
    <div class="drawer__body"></div>
  </div>
</div>
<script type="application/json" id="data-projects">${JSON.stringify(projects).replace(/</g, '\\u003c')}</script>`;
}
