// A rua: o Paulo na frente do portão, e um portão por projeto. Tudo é função da
// rolagem (t), então voltar a página desfaz exatamente o que foi feito.
import { drawGate, makeFace, type Face } from './gate';

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const span = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const soft = (t: number) => t * t * (3 - 2 * t);
const outQ = (t: number) => 1 - Math.pow(1 - t, 4);
const $ = <T extends Element = HTMLElement>(s: string, el: ParentNode = document) => el.querySelector(s) as T;
const $$ = <T extends Element = HTMLElement>(s: string, el: ParentNode = document) => [...el.querySelectorAll(s)] as T[];

/** Começo de cada projeto e fim da cena, em unidades de t. */
const FIRST = 1.75;
const EACH = 2;
const start = (i: number) => FIRST + i * EACH;

export function createStreet(signs: { name: string; paint: string }[], tex: HTMLImageElement, man: HTMLImageElement) {
  const street = $('.street');
  const stage = $('.street__stage');
  const canvas = $<HTMLCanvasElement>('.street__gate');
  const c = canvas.getContext('2d')!;
  const spot = $('.hero__spot');
  const hero = $('.hero');
  const shops = $$('.shop');
  const index = $('.index');
  const tabs = $$('.index button');
  const END = start(signs.length - 1) + 1.3;

  const end = $('.end');
  const about = $('.about');
  const last = $<HTMLCanvasElement>('.contact__gate');
  const lc = last.getContext('2d')!;
  const contact = $('.contact__stage');

  let W = 0, H = 0, LH = 0, dpr = 1, unit = 1, top = 0, endTop = 0, endRun = 1;
  let faces: Face[] = [];
  let lastFace: Face;
  let disc = { x: 0, y: 0, r: 0 };
  let born = -1;
  let shake = 0;
  let seen = '';
  let shownShop = -2;
  let wasShut = true;
  const light = { x: 0, y: 0, tx: 0, ty: 0, k: 0, tk: 0 };

  function measure() {
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    const lh = contact.clientHeight;
    if (w !== W || h !== H || lh !== LH) {
      W = w;
      H = h;
      LH = lh;
      dpr = Math.min(devicePixelRatio || 1, W < 700 ? 2 : 1.5);
      for (const cv of [canvas, last]) {
        cv.width = Math.round(W * dpr);
        cv.height = Math.round((cv === last ? LH : H) * dpr);
      }
      faces = signs.map((s) => makeFace(W, H, dpr, s.paint, tex, s.name));
      lastFace = makeFace(W, LH, dpr, signs[0].paint, tex, '');
      light.x = light.tx = W * 0.8;
      light.y = light.ty = H * 0.25;
    }
    const s = spot.getBoundingClientRect();
    const b = stage.getBoundingClientRect();
    disc = { x: s.left - b.left + s.width / 2, y: s.top - b.top + s.height / 2, r: s.width / 2 };
    top = street.offsetTop;
    unit = (street.offsetHeight - H) / END;
    about.style.top = `${LH - about.offsetHeight}px`;
    endTop = end.offsetTop + about.offsetHeight - LH;
    endRun = Math.max(1, end.offsetHeight - about.offsetHeight);
    seen = '';
  }

  /** Posição da página em que o projeto i está aberto. */
  const stop = (i: number) => top + (start(i) + 1) * unit;

  function drawHero(t: number, now: number) {
    const e = born < 0 ? 0 : clamp((now - born) / 1500);
    const grow = soft(span(t, 0.08, 0.95));
    const far = Math.hypot(W, H) * 0.62;
    const r = lerp(disc.r * outQ(clamp(e * 1.6)), far, grow);
    const x = lerp(disc.x, W / 2, grow);
    const y = lerp(disc.y, H / 2, grow);
    c.save();
    if (grow < 1) {
      c.beginPath();
      c.arc(x, y, Math.max(0, r), 0, Math.PI * 2);
      c.clip();
    }
    drawGate(c, faces[0], W, H, { lift: 0, paint: span(t, 1.12, 1.6), shake, time: now, light });
    c.restore();

    // ele: a cabeça sai do círculo, o corpo é cortado pela curva de baixo
    const sink = soft(span(t, 1, 1.5));
    if (sink >= 1 || e <= 0) return;
    const tall = disc.r * 2 * lerp(1.21, 1.32, grow);
    const wide = (tall * man.naturalWidth) / man.naturalHeight;
    const low = Math.max(lerp(disc.y + disc.r, H, grow), Math.min(y + r, H));
    const rise = (1 - outQ(clamp((e - 0.12) / 0.88))) * tall * 1.05;
    c.save();
    c.beginPath();
    c.moveTo(-10, -10);
    c.lineTo(W + 10, -10);
    c.lineTo(W + 10, y);
    c.lineTo(x + r, y);
    c.arc(x, y, Math.max(0, r), 0, Math.PI);
    c.lineTo(-10, y);
    c.closePath();
    c.clip();
    const lean = ((light.x - W / 2) / W) * -14 * (1 - grow);
    c.imageSmoothingQuality = 'high';
    c.drawImage(man, x - wide / 2 + lean, low - tall + rise + sink * tall * 1.1, wide, tall);
    c.restore();
  }

  function frame(now: number, y: number, speed: number) {
    if (!W || !faces.length) return;
    light.x += (light.tx - light.x) * 0.09;
    light.y += (light.ty - light.y) * 0.09;
    light.k += (light.tk - light.k) * 0.06;
    shake = Math.max(shake * 0.93, Math.min(3, Math.abs(speed) * 0.045));
    if (shake < 0.05) shake = 0;

    const t = (y - top) / unit;
    const alive = shake > 0 || Math.abs(light.tx - light.x) > 0.3 || Math.abs(light.tk - light.k) > 0.01 || (born > 0 && now - born < 1700);
    const key = y.toFixed(1);
    if (key === seen && !alive) return;
    seen = key;

    if (y < top + street.offsetHeight) {
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, W, H);
      const i = Math.floor((t - FIRST) / EACH);
      const local = t - start(clamp(i, 0, signs.length - 1));
      let shop = -1;
      if (t < FIRST) {
        drawHero(t, now);
        wasShut = true;
      } else {
        const n = clamp(i, 0, signs.length - 1);
        shop = n;
        const open = soft(span(local, 0, 0.8));
        const shut = n < signs.length - 1 ? Math.pow(span(local, 1.4, 1.88), 1.7) : 0;
        if (shut > 0) drawGate(c, faces[n + 1], W, H, { lift: 1 - shut, shake: Math.max(shake, shut < 1 ? 0.6 : 0), time: now, light });
        else drawGate(c, faces[n], W, H, { lift: open, shake, time: now, light });
        // a pancada quando a soleira encosta no chão
        if (shut >= 1 && !wasShut) shake = 5;
        wasShut = shut >= 1 || open <= 0;
        shops[n].style.setProperty('--o', open.toFixed(3));
        shops[n].classList.toggle('is-open', open > 0.45);
      }
      if (shop !== shownShop) {
        shownShop = shop;
        shops.forEach((s, k) => s.classList.toggle('is-on', k === shop));
      }
      const away = soft(span(t, 0.02, 0.45));
      hero.style.opacity = String(1 - away);
      hero.style.transform = `translate3d(${(-away * 70).toFixed(1)}px,0,0)`;
      hero.style.visibility = away >= 1 ? 'hidden' : '';
      index.classList.toggle('is-on', t > FIRST - 0.3);
      tabs.forEach((b, k) => {
        b.style.setProperty('--p', span(t, start(k), start(k) + (k < signs.length - 1 ? 1.9 : 1.3)).toFixed(3));
        b.setAttribute('aria-current', String(k === shop));
      });
    }
    if (y > endTop - LH) {
      const p = clamp((y - endTop) / endRun);
      const shut = Math.pow(span(p, 0.04, 0.8), 1.25);
      lc.setTransform(dpr, 0, 0, dpr, 0, 0);
      lc.clearRect(0, 0, W, LH);
      drawGate(lc, lastFace, W, LH, { lift: 1 - shut, shake: Math.max(shake, shut > 0 && shut < 1 ? 0.6 : 0), time: now, light });
      const done = shut >= 0.97;
      if (done && !contact.classList.contains('is-shut')) shake = 5;
      contact.classList.toggle('is-shut', done);
      contact.classList.toggle('is-coming', shut > 0.04);
    }
  }

  return {
    measure,
    frame,
    stop,
    enter: () => (born = performance.now()),
    knock: () => (shake = 6),
    light: (x: number, y: number) => ((light.tx = x), (light.ty = y), (light.tk = 1)),
    dark: () => (light.tk = 0),
    contactAt: () => endTop + endRun,
  };
}
