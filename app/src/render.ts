// Monta o HTML do site em tempo de build (vite.config.ts injeta no index.html).
// O conteúdo chega pronto: aparece sem esperar JavaScript e o Google lê tudo.
import { profile, builds, intro, journey, projects, more, principles, stack, codeCard, MENU, type Project } from './data/content';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const MARK = `<svg class="mark" viewBox="0 0 64 64" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M33 18H19a7 7 0 0 0 0 14h8a7 7 0 0 1 0 14H11" stroke="currentColor" stroke-width="8"/><path d="M36 12h1a20 20 0 0 1 0 40h-1" stroke="var(--purple)" stroke-width="8"/><circle cx="27" cy="7.5" r="3.4" fill="var(--cyan)"/></svg>`;
const ARROW = `<svg class="ic ic--arr" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4 12 12 4M5.5 4H12v6.5" stroke="currentColor" stroke-width="1.6"/></svg>`;
const DOWN = `<svg class="ic" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 2v12M3 9l5 5 5-5" stroke="currentColor" stroke-width="1.6"/></svg>`;
const GH = `<svg class="ic" viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M8 0C3.58 0 0 3.58 0 8a8 8 0 0 0 5.47 7.59c.4.07.55-.17.55-.38v-1.33c-2.23.48-2.7-1.07-2.7-1.07-.36-.92-.89-1.17-.89-1.17-.73-.5.06-.49.06-.49.8.06 1.23.83 1.23.83.71 1.22 1.87.87 2.33.66.07-.52.28-.87.5-1.07-1.78-.2-3.65-.89-3.65-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.66 3.95.29.25.54.73.54 1.48v2.2c0 .21.15.46.55.38A8 8 0 0 0 16 8c0-4.42-3.58-8-8-8Z"/></svg>`;
const COPY = `<svg class="ic ic--copy" viewBox="0 0 16 16" fill="none" aria-hidden="true"><rect x="5" y="5" width="9" height="9" rx="2" stroke="currentColor" stroke-width="1.5"/><path d="M11 3.5V3a1 1 0 0 0-1-1H3a1 1 0 0 0-1 1v7a1 1 0 0 0 1 1h.5" stroke="currentColor" stroke-width="1.5"/></svg><svg class="ic ic--ok" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m3 8.5 3.2 3L13 4.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const TROPHY = `<svg class="ic" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M5 2h6v4a3 3 0 0 1-6 0V2ZM5 3H2.5v1A2.5 2.5 0 0 0 5 6.5M11 3h2.5v1A2.5 2.5 0 0 1 11 6.5M8 9v3M5.5 14h5M6.5 12h3" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>`;
const SUN = `<svg class="ic ic--sun" viewBox="0 0 16 16" fill="none" aria-hidden="true"><circle cx="8" cy="8" r="3" stroke="currentColor" stroke-width="1.5"/><path d="M8 1v1.6M8 13.4V15M1 8h1.6M13.4 8H15M3 3l1.1 1.1M11.9 11.9 13 13M3 13l1.1-1.1M11.9 4.1 13 3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg><svg class="ic ic--moon" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M13.5 9.6A5.6 5.6 0 0 1 6.4 2.5a5.6 5.6 0 1 0 7.1 7.1Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>`;

/** Texto que rola no hover: a cópia de baixo sobe no lugar da de cima. */
const roll = (t: string) => `<span class="roll"><span class="roll__a">${esc(t)}</span><span class="roll__b" aria-hidden="true">${esc(t)}</span></span>`;

/** Quebra em letras (para entradas com atraso em cascata). */
const chars = (t: string, from = 0) =>
  [...t].map((c, i) => `<span class="ch" style="--i:${from + i}">${c === ' ' ? '&nbsp;' : esc(c)}</span>`).join('');

/** Quebra em palavras, cada uma num "trilho" que esconde a subida. *Trechos assim* viram destaque. */
const words = (t: string) => {
  let em = false;
  return t
    .split(' ')
    .map((w, i) => {
      const html = w
        .split('*')
        .map((part, k) => {
          if (k > 0) em = !em;
          return part && em ? `<em>${esc(part)}</em>` : esc(part);
        })
        .join('');
      return `<span class="wd"><span style="--i:${i}">${html}</span></span>`;
    })
    .join(' ');
};

const ext = (href: string, inner: string, cls = 'btn btn--ghost') =>
  `<a class="${cls}" href="${href}" target="_blank" rel="noopener noreferrer" data-magnetic>${inner}</a>`;

function caseBlock(p: Project, i: number) {
  return `<article class="case" data-reveal style="--accent:${p.accent}">
    <button type="button" class="case__media" data-open="${i}" data-cursor="Ver o case" aria-label="Ver detalhes de ${esc(p.name)}">
      <span class="case__frame"><img src="${p.image.src}" alt="${esc(p.image.alt)}" width="1600" height="1000" loading="lazy" decoding="async" data-parallax /></span>
      <span class="case__glow" aria-hidden="true"></span>
    </button>
    <div class="case__meta">
      <p class="case__top"><span class="case__n">${String(i + 1).padStart(2, '0')}</span><span>${esc(p.kicker)}</span><span class="case__year">${p.year}</span></p>
      <h3 class="case__name">${esc(p.name)}</h3>
      <p class="case__sum">${esc(p.summary)}</p>
      <ul class="chips">${p.highlights.map((h) => `<li>${esc(h)}</li>`).join('')}</ul>
      <div class="case__links">
        <button type="button" class="btn btn--solid" data-open="${i}" data-magnetic>${roll('Ver o case')} ${ARROW}</button>
        ${p.demo ? ext(p.demo.url, `${roll(p.demo.label)} ${ARROW}`) : ''}
        ${p.repo ? ext(p.repo, `${GH} ${roll('Código')}`, 'btn btn--text') : ''}
      </div>
    </div>
  </article>`;
}

export function renderApp() {
  const nav = MENU.map((m) => `<a href="#${m.id}" data-go="${m.id}">${roll(m.label)}</a>`).join('');
  const marquee = stack.flatMap((g) => g.items);
  const marqueeRow = marquee.map((t) => `<span>${esc(t)}</span><i aria-hidden="true">✦</i>`).join('');

  const code = codeCard
    .map(([k, v], i) => {
      if (k === 'const') return `<span class="ln" style="--l:${i}"><b class="t-k">const</b><span class="t-p">${esc(v)}</span></span>`;
      if (k === 'end') return `<span class="ln" style="--l:${i}"><span class="t-p">${esc(v)}</span></span>`;
      const key = k.slice(2);
      const val = esc(v).replace(/&quot;([^&]*)&quot;/g, '<span class="t-s">"$1"</span>');
      return `<span class="ln" style="--l:${i}">  <span class="t-n">${key}</span><span class="t-p">: </span>${val}<span class="t-p">,</span></span>`;
    })
    .join('');

  const timeline = journey
    .map(
      (j, i) => `<li class="tl__item" data-reveal style="--d:${i}">
      <span class="tl__dot" aria-hidden="true"></span>
      <p class="tl__when">${esc(j.when)}</p>
      <div class="tl__body">
        <h3 class="tl__title">${esc(j.title)}</h3>
        <p>${esc(j.text)}</p>
        ${j.tag ? `<p class="tl__tag">${j.title.startsWith('Campeão') ? TROPHY : ''}${esc(j.tag)}</p>` : ''}
      </div>
    </li>`,
    )
    .join('');

  const moreRows = more
    .map(
      (m, i) => `<li><a class="row" href="${m.live ?? m.url}" target="_blank" rel="noopener noreferrer" data-row="${i}"${m.image ? ` data-preview="${m.image}"` : ''} data-cursor="${m.live ? 'Abrir' : 'Código'}">
        <span class="row__n">${String(i + 1).padStart(2, '0')}</span>
        <span class="row__name">${esc(m.name)}</span>
        <span class="row__note">${esc(m.note)}</span>
        <span class="row__tags">${m.tags.map(esc).join(' · ')}</span>
        <span class="row__go">${ARROW}</span>
      </a></li>`,
    )
    .join('');

  return `
<a class="skip" href="#projetos">Pular para os projetos</a>

<div class="loader" aria-hidden="true">
  <div class="loader__name"><span class="loader__line">${chars(profile.first)}</span><span class="loader__line">${chars(profile.last, profile.first.length)}<b></b></span></div>
  <div class="loader__foot"><span>${esc(profile.role)}</span><span class="loader__n">000</span></div>
  <div class="loader__bar"><i></i></div>
</div>

<div class="cursor" aria-hidden="true"><span class="cursor__dot"></span><span class="cursor__label"></span></div>
<div class="progress" aria-hidden="true"><i></i></div>

<header class="head">
  <a class="brand" href="#inicio" data-go="inicio" aria-label="Paulo Silva, voltar ao início">${MARK}<span class="brand__name">${roll(profile.name)}</span></a>
  <nav class="nav" aria-label="Seções"><span class="nav__pill" aria-hidden="true"></span>${nav}</nav>
  <div class="head__end">
    <button class="theme" type="button" data-theme-toggle aria-label="Trocar tema claro ou escuro">${SUN}</button>
    <a class="btn btn--solid btn--sm" href="#contato" data-go="contato" data-magnetic>${roll('Fale comigo')}</a>
  </div>
</header>
<nav class="tabbar" aria-label="Seções">${MENU.map((m) => `<a href="#${m.id}" data-go="${m.id}">${esc(m.label)}</a>`).join('')}</nav>

<main id="inicio">
  <section class="hero" aria-labelledby="hero-t">
    <div class="hero__bg" aria-hidden="true"><span class="hero__glow"></span><span class="hero__grid"></span></div>
    <div class="wrap hero__in">
      <div class="hero__text">
        <p class="eyebrow hero__eye"><span class="eyebrow__bar"></span>${esc(profile.role)} · Brasil</p>
        <h1 class="hero__name" id="hero-t" aria-label="${profile.name}"><span class="hero__line">${chars(profile.first)}</span><span class="hero__line">${chars(profile.last, profile.first.length)}<b class="hero__dot" aria-hidden="true"></b></span></h1>
        <p class="hero__lead">Eu construo <span class="rot" aria-live="off">${builds.map((b, i) => `<span class="rot__w${i === 0 ? ' is-on' : ''}">${esc(b)}</span>`).join('')}</span><br />para empresas que cresceram mais rápido que as próprias <em>planilhas</em>.</p>
        <div class="hero__cta">
          <a class="btn btn--solid" href="#projetos" data-go="projetos" data-magnetic>${roll('Ver projetos')} ${DOWN}</a>
          ${ext(profile.github, `${GH} ${roll('@' + profile.handle)}`)}
        </div>
      </div>
      <figure class="portrait" data-tilt>
        <div class="portrait__card">
          <img src="${profile.photo}" alt="Foto de Paulo Silva" width="460" height="460" fetchpriority="high" />
          <span class="portrait__shine" aria-hidden="true"></span>
        </div>
        <figcaption class="portrait__cap"><span>${esc(profile.name)}</span><span>@${profile.handle}</span></figcaption>
        <p class="tagchip tagchip--a">${TROPHY} Campeão da feira de tecnologia</p>
        <p class="tagchip tagchip--b"><span class="tagchip__k">do banco</span> ao deploy</p>
      </figure>
    </div>
    <div class="wrap hero__foot">
      <dl class="facts">
        <div><dt><span data-count="1">1</span>º lugar</dt><dd>Feira de tecnologia</dd></div>
        <div><dt><span data-count="21">21</span></dt><dd>Repositórios públicos</dd></div>
        <div><dt><span data-count="3">3</span></dt><dd>Empresas com sistema meu</dd></div>
      </dl>
      <a class="scrollcue" href="#sobre" data-go="sobre"><span>Role</span><i aria-hidden="true"></i></a>
    </div>
  </section>

  <div class="marquee" aria-hidden="true"><div class="marquee__track">${marqueeRow}${marqueeRow}</div></div>

  <section class="sec about" id="sobre" aria-labelledby="sobre-t">
    <div class="wrap">
      <p class="eyebrow" data-reveal><span class="eyebrow__bar"></span>Sobre mim</p>
      <h2 class="vh" id="sobre-t">Sobre mim</h2>
      <p class="bigtext" data-scrub>${intro
        .split(' ')
        .map((w) => `<span>${esc(w)}</span>`)
        .join(' ')}</p>
      <div class="about__grid">
        <div class="code" data-reveal data-type>
          <div class="code__bar"><i></i><i></i><i></i><span>paulo.ts</span></div>
          <pre><code>${code}</code></pre>
        </div>
        <ul class="principles">${principles
          .map(
            (p, i) => `<li class="pcard" data-reveal data-spot style="--d:${i}"><span class="pcard__n">0${i + 1}</span><h3>${esc(p.title)}</h3><p>${esc(p.text)}</p></li>`,
          )
          .join('')}</ul>
      </div>
    </div>
  </section>

  <section class="sec journey" id="trajetoria" aria-labelledby="trajetoria-t">
    <div class="wrap journey__in">
      <div class="journey__head">
        <p class="eyebrow" data-reveal><span class="eyebrow__bar"></span>Trajetória</p>
        <h2 class="h2" id="trajetoria-t" data-split>${words('De curioso por hardware a *campeão* da feira.')}</h2>
        <p class="journey__sub" data-reveal>Comecei querendo saber o que tinha dentro do computador. Hoje eu construo o que roda nele.</p>
      </div>
      <ol class="tl"><li class="tl__rail" aria-hidden="true"><i></i></li>${timeline}</ol>
    </div>
  </section>

  <section class="sec work" id="projetos" aria-labelledby="projetos-t">
    <div class="wrap">
      <div class="sec__head">
        <p class="eyebrow" data-reveal><span class="eyebrow__bar"></span>Projetos selecionados</p>
        <h2 class="h2" id="projetos-t" data-split>${words('Sistemas que estão no *ar*, não só no papel.')}</h2>
      </div>
      <div class="cases">${projects.map(caseBlock).join('')}</div>
      <div class="more">
        <h3 class="more__t" data-reveal>Mais projetos <span>${more.length}</span></h3>
        <ul class="rows">${moreRows}</ul>
      </div>
    </div>
    <div class="preview" aria-hidden="true"><img alt="" /></div>
  </section>

  <section class="sec stack" id="stack" aria-labelledby="stack-t">
    <div class="wrap">
      <p class="eyebrow" data-reveal><span class="eyebrow__bar"></span>Ferramentas</p>
      <h2 class="h2" id="stack-t" data-split>${words('O que eu uso no *dia a dia*.')}</h2>
      <div class="stack__grid">${stack
        .map(
          (g, gi) => `<div class="stack__col" data-reveal style="--d:${gi}"><p class="stack__g">${esc(g.group)}</p><ul>${g.items.map((t) => `<li data-spot>${esc(t)}</li>`).join('')}</ul></div>`,
        )
        .join('')}</div>
    </div>
  </section>

  <section class="sec contact" id="contato" aria-labelledby="contato-t">
    <div class="wrap">
      <p class="eyebrow" data-reveal><span class="eyebrow__bar"></span>Contato</p>
      <h2 class="contact__t" id="contato-t" data-split>${words('Tem um processo manual que devia ser *sistema?*')}</h2>
      <div class="contact__row" data-reveal>
        <a class="mail" href="mailto:${profile.email}" data-cursor="Escrever">${roll(profile.email)}</a>
        <button class="copy" type="button" data-copy="${profile.email}" aria-label="Copiar e-mail" data-magnetic>${COPY}<span class="copy__t">Copiar</span></button>
      </div>
      <div class="contact__links" data-reveal>
        <a class="btn btn--solid" href="mailto:${profile.email}" data-magnetic>${roll('Me chama')} ${ARROW}</a>
        ${ext(profile.github, `${GH} ${roll('GitHub')}`)}
      </div>
    </div>
    <footer class="foot wrap">
      <p class="foot__motto">“${esc(profile.motto)}”</p>
      <div class="foot__row">
        <span>© ${new Date().getFullYear()} ${esc(profile.name)} · ${esc(profile.brand)}</span>
        <span>Feito à mão, do zero, sem template.</span>
        <a href="#inicio" data-go="inicio" class="totop">${roll('Voltar ao topo')}</a>
      </div>
    </footer>
  </section>
</main>

<div class="drawer" role="dialog" aria-modal="true" aria-labelledby="drawer-t" hidden>
  <div class="drawer__veil" data-close></div>
  <div class="drawer__panel" data-lenis-prevent>
    <button class="drawer__x" type="button" data-close aria-label="Fechar"><span></span><span></span></button>
    <div class="drawer__body"></div>
  </div>
</div>
<div class="toast" role="status" aria-live="polite"></div>
<script type="application/json" id="data-projects">${JSON.stringify(projects).replace(/</g, '\\u003c')}</script>`;
}
