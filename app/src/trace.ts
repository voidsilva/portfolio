/*
 * O rastro. Enquanto a pessoa rola a página, uma caneta na margem registra a velocidade
 * da rolagem e o tempo parado em cada parte. No meio do site esse mesmo traço se solta,
 * gira pela tela, vira o gráfico de um painel, e cada ponto de parada vira uma barra.
 * Os dados são da própria visita e não saem do navegador.
 *
 * A cena é uma função pura de t (0 a 1): voltar a rolagem desfaz tudo na mesma ordem.
 */
const BIN = 12;
const N = 280;
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** Progresso suavizado entre a e b. */
const span = (t: number, a: number, b: number) => {
  const k = clamp((t - a) / (b - a));
  return k * k * k * (k * (6 * k - 15) + 10);
};
type Box = { x: number; y: number; w: number; h: number };

export function createTrace() {
  const q = <T extends HTMLElement>(s: string) => document.querySelector(s) as T;
  const side = q<HTMLCanvasElement>('.trace');
  const scene = q('.scene');
  const stage = q('.scene__stage');
  const canvas = q<HTMLCanvasElement>('.scene__canvas');
  const dash = q('.dash');
  const plot = q('.dash__plot');
  const cols = [...document.querySelectorAll<HTMLElement>('.dash__col')];
  const recs = [...document.querySelectorAll<HTMLElement>('[data-rec]')];
  const say = { a: q('.scene__a'), b: q('.scene__b') };
  const out = { time: q('[data-m=time]'), dist: q('[data-m=dist]'), top: q('[data-m=top]') };
  const cs = side.getContext('2d')!;
  const cx = canvas.getContext('2d')!;

  let W = 0, H = 0, dpr = 1, sw = 0, mx = 0, amp = 0, wave = 9;
  let sceneTop = 0, sceneRun = 1;
  let color = { accent: '', on: '', ink: '' };
  let secs: { top: number; bottom: number }[] = [];
  let boxes = { dash: { x: 0, y: 0, w: 0, h: 0 }, plot: { x: 0, y: 0, w: 0, h: 0 }, cols: [] as Box[] };

  // registro
  let bins = new Float32Array(0);
  const dwell = recs.map(() => 0);
  const where = recs.map(() => 0);
  let dist = 0, speed = 0, lastY = scrollY, lastT = 0;
  // retrato congelado ao entrar na cena
  let pts: Float32Array | null = null;
  let peak = 1;
  let marks: { u: number; r: number }[] = [];
  let lastDrawn = -1;

  function colors() {
    const s = getComputedStyle(document.documentElement);
    const v = (n: string) => s.getPropertyValue(n).trim();
    color = { accent: v('--accent'), on: v('--on'), ink: v('--ink') };
    lastDrawn = -1;
  }

  function measure() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = document.documentElement.clientWidth;
    H = stage.clientHeight;
    const wide = W > 860;
    sw = wide ? 92 : 24;
    mx = wide ? 40 : 11;
    amp = wide ? 24 : 7;
    wave = wide ? 9 : 18;
    side.style.width = `${sw}px`;
    side.width = sw * dpr;
    side.height = innerHeight * dpr;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    const abs = (el: HTMLElement) => el.getBoundingClientRect().top + scrollY;
    sceneTop = abs(scene);
    sceneRun = scene.offsetHeight - H;
    secs = recs.map((el) => ({ top: abs(el), bottom: abs(el) + el.offsetHeight }));
    const st = stage.getBoundingClientRect();
    const box = (el: HTMLElement): Box => {
      const r = el.getBoundingClientRect();
      return { x: r.left - st.left, y: r.top - st.top, w: r.width, h: r.height };
    };
    boxes = { dash: box(dash), plot: box(plot), cols: cols.map((c) => box(c.querySelector('i')!)) };
    const n = Math.ceil((sceneTop + innerHeight) / BIN) + 2;
    if (n !== bins.length) {
      const old = bins;
      bins = new Float32Array(n);
      bins.set(old.subarray(0, Math.min(n, old.length)));
    }
    if (pts) freeze();
    lastDrawn = -1;
  }

  const penAt = () => scrollY + innerHeight * 0.5;

  function record(now: number) {
    const dt = Math.min(now - lastT, 100);
    lastT = now;
    const y = scrollY;
    const dy = y - lastY;
    if (dt <= 0 || document.hidden) return;
    speed += (Math.abs(dy) / dt - speed) * 0.22;
    const v = 1 - Math.exp(-speed / 3);
    const pen = penAt();
    const a = Math.floor((pen - dy) / BIN);
    const b = Math.floor(pen / BIN);
    for (let i = Math.max(0, Math.min(a, b)); i <= Math.min(bins.length - 1, Math.max(a, b)); i++) bins[i] = v;
    dist += Math.abs(dy);
    lastY = y;
    const s = secs.findIndex((r) => pen >= r.top && pen < r.bottom);
    if (s >= 0) {
      dwell[s] += dt;
      where[s] += (pen - where[s]) * (where[s] ? dt / dwell[s] : 1);
    }
  }

  const radius = (ms: number, max: number) => Math.min(max, 2 + Math.sqrt(ms / 1000) * 2.6);

  /** Desenha o trecho visível do rastro na margem. */
  function drawSide() {
    const vh = innerHeight;
    cs.setTransform(dpr, 0, 0, dpr, 0, 0);
    cs.clearRect(0, 0, sw, vh);
    // sobre o papel o traço é colorido; sobre a cena, já sai na cor de cima
    const edge = Math.min(vh, sceneTop - scrollY);
    if (edge > 0) strokeSide(0, edge, color.accent);
    if (edge < vh) strokeSide(edge, vh, color.on);
  }

  function strokeSide(from: number, to: number, ink: string) {
    const vh = innerHeight;
    cs.save();
    cs.globalAlpha = clamp((scrollY - 20) / 160);
    cs.beginPath();
    cs.rect(0, from, sw, to - from);
    cs.clip();
    cs.strokeStyle = cs.fillStyle = ink;
    cs.lineWidth = 2;
    cs.lineJoin = 'round';
    cs.beginPath();
    const pen = penAt();
    const x0 = sw - mx;
    for (let y = Math.max(vh * 0.5, scrollY - 12); y <= pen; y += 4) {
      const v = bins[Math.floor(y / BIN)] || 0;
      cs.lineTo(x0 + Math.sin(y / wave) * v * amp, y - scrollY);
    }
    cs.stroke();
    where.forEach((w, i) => {
      if (!w || w > pen + 1) return;
      cs.beginPath();
      cs.arc(x0, w - scrollY, radius(dwell[i], mx - 3), 0, 7);
      cs.fill();
    });
    cs.beginPath();
    cs.arc(x0, vh * 0.5, 3.5, 0, 7);
    cs.fill();
    cs.restore();
  }

  function freeze() {
    const y0 = innerHeight * 0.5;
    const y1 = sceneTop + innerHeight * 0.5;
    pts = new Float32Array(N + 1);
    for (let i = 0; i <= N; i++) {
      const a = Math.floor(lerp(y0, y1, i / N) / BIN);
      const b = Math.max(a + 1, Math.floor(lerp(y0, y1, (i + 1) / N) / BIN));
      let sum = 0;
      for (let k = a; k < b; k++) sum += bins[Math.min(k, bins.length - 1)] || 0;
      pts[i] = sum / (b - a);
    }
    // o fim do trecho ainda não foi percorrido: repete o último valor lido
    let last = N;
    while (last > 0 && !pts[last]) last--;
    for (let i = last + 1; i <= N; i++) pts[i] = pts[last];
    // normaliza: o ponto mais rápido da visita encosta no topo do gráfico
    peak = Math.max(0.05, ...pts);
    for (let i = 0; i <= N; i++) pts[i] /= peak;
    // duas passadas leves: o gráfico lê melhor sem serrilhado
    for (let pass = 0; pass < 2; pass++) for (let i = 1; i < N; i++) pts[i] = (pts[i - 1] + pts[i] * 2 + pts[i + 1]) / 4;
    marks = recs.map((_, i) => ({
      u: clamp(((where[i] || (secs[i].top + secs[i].bottom) / 2) - y0) / (y1 - y0)),
      r: radius(dwell[i], 20),
    }));
    const best = dwell.indexOf(Math.max(...dwell));
    out.top.textContent = recs[best].dataset.rec!;
    const max = Math.max(1000, ...dwell);
    cols.forEach((c, i) => {
      c.style.setProperty('--v', String(dwell[i] / max));
      c.querySelector('b')!.textContent = `${Math.round(dwell[i] / 1000)} s`;
      c.classList.toggle('is-top', i === best);
    });
  }

  const num = (v: number, d: number) => v.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });

  function drawScene(t: number) {
    if (!pts) return;
    const p = pts;
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cx.clearRect(0, 0, W, H);

    const reel = span(t, 0, 0.17);
    const set = span(t, 0.42, 0.6);
    const panel = span(t, 0.44, 0.6);
    const L = lerp(sceneTop, W * 0.86, reel);
    const px = lerp(W - mx, W * 0.93, reel);
    const py = lerp(H * 0.5, H * 0.66, reel);
    const a = lerp(amp * peak, Math.min(H * 0.26, W * 0.3), span(t, 0.12, 0.36));
    const wiggle = 1 - span(t, 0.2, 0.42);
    const r = boxes.plot;

    // painel que se abre a partir da altura do traço
    const d = boxes.dash;
    const sheet = new Path2D();
    if (panel > 0) {
      const base = r.y + r.h;
      const top = lerp(base, d.y, panel);
      const low = lerp(base, d.y + d.h, panel);
      const open = span(t, 0.44, 0.52);
      sheet.roundRect(lerp(d.x + d.w / 2, d.x, open), top, d.w * open, low - top, 6);
      cx.fillStyle = color.on;
      cx.fill(sheet);
    }

    const at = (u: number, v: number, y: number): [number, number] => {
      // cada pedaço gira um pouco depois do vizinho: o traço chicoteia pela tela
      const th = (Math.PI / 2) * span(t, 0.1 + (1 - u) * 0.12, 0.3 + (1 - u) * 0.12);
      const len = (1 - u) * L;
      const off = v * a * lerp(1, Math.sin(y / wave), wiggle);
      const X = px - Math.sin(th) * len + Math.cos(th) * off;
      const Y = py - Math.cos(th) * len - Math.sin(th) * off;
      return [lerp(X, r.x + u * r.w, set), lerp(Y, r.y + r.h - v * r.h * 0.92, set)];
    };
    const val = (u: number) => {
      const k = u * N;
      const i = Math.min(N - 1, Math.floor(k));
      return lerp(p[i], p[i + 1], k - i);
    };

    // traço
    const y1 = sceneTop + H * 0.5;
    const seg = wiggle > 0 ? 1400 : N;
    const line = () => {
      cx.beginPath();
      for (let i = 0; i <= seg; i++) {
        const u = i / seg;
        const [X, Y] = at(u, val(u), H * 0.5 + u * (y1 - H * 0.5));
        i ? cx.lineTo(X, Y) : cx.moveTo(X, Y);
      }
    };
    const fill = span(t, 0.58, 0.7);
    if (fill > 0) {
      line();
      cx.lineTo(r.x + r.w, r.y + r.h);
      cx.lineTo(r.x, r.y + r.h);
      cx.globalAlpha = 0.14 * fill;
      cx.fillStyle = color.accent;
      cx.fill();
      cx.globalAlpha = 1;
    }
    line();
    cx.lineJoin = cx.lineCap = 'round';
    cx.lineWidth = lerp(lerp(2, W > 860 ? 7 : 4, span(t, 0.08, 0.3)), 2.5, set);
    // branco sobre a cor, colorido onde o painel já abriu
    cx.strokeStyle = color.on;
    cx.stroke();
    if (panel > 0) {
      cx.save();
      cx.clip(sheet);
      line();
      cx.strokeStyle = color.accent;
      cx.stroke();
      cx.restore();
    }

    // pontos de parada viram barras
    marks.forEach((m, i) => {
      const [X, Y] = at(m.u, val(m.u), H * 0.5 + m.u * (y1 - H * 0.5));
      const k = span(t, 0.54 + i * 0.018, 0.72 + i * 0.018);
      const b = boxes.cols[i];
      const rad = m.r * lerp(1, 1.5, span(t, 0.1, 0.34));
      const h = Math.max(3, b.h * +cols[i].style.getPropertyValue('--v'));
      const w = lerp(rad * 2, b.w, k);
      const hh = lerp(rad * 2, h, k);
      const X2 = lerp(X, b.x + b.w / 2, k);
      const Y2 = lerp(Y, b.y + b.h - h / 2, k) - Math.sin(k * Math.PI) * H * 0.1;
      const shape = new Path2D();
      shape.roundRect(X2 - w / 2, Y2 - hh / 2, w, hh, lerp(Math.min(w, hh) / 2, 3, k));
      cx.fillStyle = color.on;
      cx.fill(shape);
      if (panel > 0) {
        cx.save();
        cx.clip(sheet);
        cx.fillStyle = cols[i].classList.contains('is-top') ? color.accent : color.ink;
        cx.fill(shape);
        cx.restore();
      }
    });

    // textos
    const show = span(t, 0.66, 0.78);
    dash.style.opacity = String(show);
    const oa = 1 - span(t, 0.21, 0.29);
    const ob = span(t, 0.62, 0.74);
    say.a.style.opacity = String(oa);
    say.a.style.transform = `translateY(${(oa - 1) * 40}px)`;
    say.b.style.opacity = String(ob);
    say.b.style.transform = `translateY(${(1 - ob) * 40}px)`;
    const total = (dwell.reduce((s, v) => s + v, 0) / 1000) * show;
    out.time.textContent = total >= 60 ? `${Math.floor(total / 60)} min ${Math.floor(total % 60)} s` : `${Math.floor(total)} s`;
    out.dist.textContent = `${num(((dist * 0.0254) / 96) * show, 1)} m`;
  }

  addEventListener('sd-palette', colors);
  colors();
  measure();

  return {
    measure,
    frame(now: number) {
      const t = (scrollY - sceneTop) / sceneRun;
      if (t <= 0) {
        if (pts) {
          pts = null;
          lastY = scrollY;
        }
        record(now);
        if (scrollY < sceneTop) drawSide();
        if (lastDrawn !== 0) {
          cx.setTransform(1, 0, 0, 1, 0, 0);
          cx.clearRect(0, 0, canvas.width, canvas.height);
          dash.style.opacity = say.b.style.opacity = '0';
          say.a.style.opacity = '1';
          say.a.style.transform = '';
          lastDrawn = 0;
        }
        return;
      }
      lastT = now;
      if (!pts) {
        record(now);
        freeze();
        cs.clearRect(0, 0, side.width, side.height);
      }
      const k = Math.min(1, t);
      if (k !== lastDrawn && scrollY < sceneTop + sceneRun + H) {
        drawScene(k);
        lastDrawn = k;
      }
    },
  };
}
