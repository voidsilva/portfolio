// A rua: o portão com o nome na abertura e depois um portão por projeto. Tudo é função da
// rolagem (t), então voltar a página desfaz exatamente o que foi feito.
import { drawGate, makeFace, SLATS, type Face } from './gate';

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const span = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const soft = (t: number) => t * t * (3 - 2 * t);
/** Cai, encosta e quica de leve. */
const drop = (t: number) => (t < 0.72 ? Math.pow(t / 0.72, 2) : 1 - Math.sin(((t - 0.72) / 0.28) * Math.PI) * 0.045);
const $ = <T extends Element = HTMLElement>(s: string, el: ParentNode = document) => el.querySelector(s) as T;
const $$ = <T extends Element = HTMLElement>(s: string, el: ParentNode = document) => [...el.querySelectorAll(s)] as T[];

/** Começo de cada projeto e fim da cena, em unidades de t. */
const FIRST = 1.15;
const EACH = 2;
const start = (i: number) => FIRST + i * EACH;

export function createStreet(signs: { name: string; paint: string }[], front: [string, string], tex: HTMLImageElement) {
  const street = $('.street');
  const stage = $('.street__stage');
  const canvas = $<HTMLCanvasElement>('.street__gate');
  const c = canvas.getContext('2d')!;
  const spot = $('.hero__spot');
  const hero = $('.hero');
  const words = $('.hero__text');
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
  /** janela da abertura e moldura final (os portões têm canto arredondado) */
  let win = { x: 0, y: 0, w: 0, h: 0, r: 0 };
  let m = 0;
  let R = 0;
  let landed = false;
  let posed = '';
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
      const css = getComputedStyle(stage);
      m = parseFloat(css.getPropertyValue('--m'));
      R = parseFloat(css.getPropertyValue('--r'));
      faces = signs.map((s, i) => makeFace(W - m * 2, H - m * 2, dpr, s.paint, tex, s.name, i === 0 ? front : undefined));
      lastFace = makeFace(W - m * 2, LH - m * 2, dpr, signs[0].paint, tex, '');
      light.x = light.tx = W * 0.8;
      light.y = light.ty = H * 0.25;
    }
    const s = spot.getBoundingClientRect();
    const b = stage.getBoundingClientRect();
    win = { x: s.left - b.left, y: s.top - b.top, w: s.width, h: s.height, r: R };
    top = street.offsetTop;
    unit = (street.offsetHeight - H) / END;
    about.style.top = `${LH - about.offsetHeight}px`;
    endTop = end.offsetTop + about.offsetHeight - LH;
    endRun = Math.max(1, end.offsetHeight - about.offsetHeight);
    seen = '';
  }

  /** Posição da página em que o projeto i está aberto. */
  const stop = (i: number) => top + (start(i) + 1) * unit;

  type Box = typeof win;
  /** Desenha um portão dentro de uma moldura de cantos arredondados. */
  function hang(k: CanvasRenderingContext2D, face: Face, b: Box, pose: Parameters<typeof drawGate>[4]) {
    if (pose.lift >= 1) return;
    k.save();
    k.beginPath();
    k.roundRect(b.x, b.y, b.w, b.h, b.r);
    k.clip();
    k.translate(b.x, b.y);
    drawGate(k, face, b.w, b.h, { ...pose, light: { x: light.x - b.x, y: light.y - b.y, k: light.k } });
    k.restore();
  }
  const full = (h = H): Box => ({ x: m, y: m, w: W - m * 2, h: h - m * 2, r: R });

  /* As ripas da abertura viram sob o mouse e, de tempos em tempos, em onda. */
  const flips = new Float32Array(SLATS);
  const from = new Float64Array(SLATS);
  const until = new Float64Array(SLATS);
  let nextWave = Infinity;
  let turning = false;
  function wave(now: number, at = 0) {
    for (let i = 0; i < SLATS; i++) {
      from[i] = now + Math.abs(i - at) * 65;
      until[i] = from[i] + 2400;
    }
    nextWave = now + 7500;
  }
  function turn(now: number, idle: boolean) {
    if (idle && now > nextWave) wave(now);
    turning = false;
    for (let i = 0; i < SLATS; i++) {
      const to = idle && now >= from[i] && now < until[i] ? 1 : 0;
      const d = to - flips[i];
      if (d) flips[i] = Math.abs(d) < 0.085 ? to : flips[i] + Math.sign(d) * 0.085;
      if (flips[i] !== to || now < from[i]) turning = true;
    }
  }
  function touch(x: number, y: number) {
    const b = canvas.getBoundingClientRect();
    const py = (y - b.top - win.y) / win.h;
    if (py < 0 || py > 1 || x < win.x || x > win.x + win.w) return;
    const at = Math.floor(py * (SLATS - 0.7));
    const now = performance.now();
    for (let i = Math.max(0, at - 1); i <= Math.min(SLATS - 1, at + 1); i++) {
      if (until[i] < now) from[i] = now;
      until[i] = Math.max(until[i], now + 1100);
    }
    nextWave = Math.max(nextWave, now + 5000);
  }

  function drawHero(t: number, now: number) {
    // o portão desce com o nome; ao rolar, cresce e troca de letreiro
    const e = born < 0 ? 0 : clamp((now - born) / 1050);
    const grow = soft(span(t, 0.03, 0.6));
    const to = full();
    const b = { x: lerp(win.x, to.x, grow), y: lerp(win.y, to.y, grow), w: lerp(win.w, to.w, grow), h: lerp(win.h, to.h, grow), r: R };
    turn(now, t < 0.05 && e >= 1);
    hang(c, faces[0], b, { lift: 1 - drop(e), paint: span(t, 0.5, 1.05), flips, shake, time: now });
    if (e > 0.72 && !landed) {
      landed = true;
      shake = 6;
      nextWave = now + 2600;
    }
  }

  function frame(now: number, y: number, speed: number) {
    if (!W || !faces.length) return;
    light.x += (light.tx - light.x) * 0.09;
    light.y += (light.ty - light.y) * 0.09;
    light.k += (light.tk - light.k) * 0.06;
    shake = Math.max(shake * 0.93, Math.min(3, Math.abs(speed) * 0.045));
    if (shake < 0.05) shake = 0;

    const t = (y - top) / unit;
    const alive = shake > 0 || Math.abs(light.tx - light.x) > 0.3 || Math.abs(light.tk - light.k) > 0.01 || (born > 0 && now - born < 1400) || (t < 0.6 && (turning || now > nextWave));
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
        const shut = n < signs.length - 1 ? drop(span(local, 1.36, 1.9)) : 0;
        if (shut > 0) hang(c, faces[n + 1], full(), { lift: 1 - shut, shake: Math.max(shake, shut < 1 ? 0.6 : 0), time: now });
        else hang(c, faces[n], full(), { lift: open, shake, time: now });
        // a pancada quando a soleira encosta no chão
        const down = local > 1.75 || open <= 0;
        if (down && !wasShut) shake = 5;
        wasShut = down;
        // com a loja aberta e parada nada muda: não mexe no estilo à toa
        const pose = `${open.toFixed(3)} ${shut.toFixed(3)}`;
        if (pose !== posed || n !== shownShop) {
          posed = pose;
          shops[n].style.setProperty('--o', open.toFixed(3));
          shops[n].style.setProperty('--s', shut.toFixed(3));
        }
        if (n === 0) shops[0].style.setProperty('--v', span(local, 0.95, 1.55).toFixed(3));
        shops[n].classList.toggle('is-open', open > 0.45);
      }
      if (shop !== shownShop) {
        shownShop = shop;
        shops.forEach((s, k) => s.classList.toggle('is-on', k === shop));
      }
      const away = soft(span(t, 0.02, 0.32));
      words.style.opacity = String(1 - away);
      words.style.transform = `translate3d(0,${(away * 60).toFixed(1)}px,0)`;
      hero.style.visibility = away >= 1 ? 'hidden' : '';
      index.classList.toggle('is-on', t > FIRST - 0.3);
      tabs.forEach((b, k) => {
        b.style.setProperty('--p', span(t, start(k), start(k) + (k < signs.length - 1 ? 1.9 : 1.3)).toFixed(3));
        b.setAttribute('aria-current', String(k === shop));
      });
    }
    if (y > endTop - LH) {
      const p = clamp((y - endTop) / endRun);
      const shut = drop(span(p, 0.04, 0.85));
      lc.setTransform(dpr, 0, 0, dpr, 0, 0);
      lc.clearRect(0, 0, W, LH);
      hang(lc, lastFace, full(LH), { lift: 1 - shut, shake: Math.max(shake, shut > 0 && shut < 1 ? 0.6 : 0), time: now });
      const done = p >= 0.63;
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
    touch,
    knock: (y?: number) => {
      shake = 6;
      if (y !== undefined) wave(performance.now(), clamp((y - win.y) / win.h) * SLATS);
    },
    light: (x: number, y: number) => ((light.tx = x), (light.ty = y), (light.tk = 1)),
    dark: () => (light.tk = 0),
    contactAt: () => endTop + endRun,
  };
}
