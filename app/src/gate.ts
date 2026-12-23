// O portão de enrolar. A chapa vem da foto do Paulo (public/portao.webp) e é
// desenhada ripa por ripa, para enrolar no eixo, balançar e receber luz.
/** Quantas ripas cabem num portão. */
export const SLATS = 16;
const PERIOD = 93 / 1402; // altura de uma ripa na textura
const START = 28 / 1402;
const RAIL = 16;

export interface Face {
  /** o que estava pintado antes (só no portão da abertura) */
  before?: HTMLCanvasElement;
  /** o verso das ripas da abertura */
  back?: HTMLCanvasElement;
  painted: HTMLCanvasElement;
}
export interface Pose {
  /** 0 = fechado, 1 = todo enrolado */
  lift: number;
  /** 0 = letreiro de antes, 1 = o novo (as ripas viram uma a uma) */
  paint?: number;
  /** giro de cada ripa para o verso, de 0 a 1 */
  flips?: Float32Array;
  /** força do balanço, em px */
  shake?: number;
  time?: number;
  light?: { x: number; y: number; k: number };
}

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/** Pinta o letreiro de ponta a ponta, esticado para cima como em portão de loja. */
function letter(x: CanvasRenderingContext2D, w: number, h: number, sign: string) {
  const text = sign.toUpperCase();
  const lines = w < h * 1.05 ? text.split(' ') : [text];
  x.font = '800 100px "Barlow Condensed", sans-serif';
  x.textAlign = 'center';
  const widest = Math.max(...lines.map((l) => x.measureText(l).width));
  // letra de portão: larga de ponta a ponta e esticada para cima
  const size = Math.min(((w * 0.88) / widest) * 100, (h * 0.8) / lines.length);
  const tall = Math.min(1.45, (h * 0.66) / lines.length / (size * 0.72));
  const step = size * tall * 0.84;
  x.font = `800 ${size}px "Barlow Condensed", sans-serif`;
  x.fillStyle = '#fff';
  lines.forEach((l, i) => {
    x.save();
    x.translate(w / 2, h / 2 + (i - (lines.length - 1) / 2) * step + size * tall * 0.35);
    x.scale(1, tall);
    x.fillText(l, 0, 0);
    x.restore();
  });
}

function sheet(w: number, h: number, dpr: number, paint: string, tex: HTMLImageElement, sign?: string) {
  const c = document.createElement('canvas');
  c.width = Math.round(w * dpr);
  c.height = Math.round(h * dpr);
  const x = c.getContext('2d')!;
  x.scale(dpr, dpr);
  x.fillStyle = paint;
  x.fillRect(0, 0, w, h);
  if (sign) letter(x, w, h, sign);
  // a chapa sombreia a tinta e o letreiro juntos
  x.globalCompositeOperation = 'multiply';
  x.drawImage(tex, 0, 0, w, h);
  x.globalCompositeOperation = 'screen';
  x.globalAlpha = 0.1;
  x.drawImage(tex, 0, 0, w, h);
  if (sign) {
    // segunda demão: o branco continua branco dentro das ripas
    x.globalCompositeOperation = 'source-over';
    x.globalAlpha = 0.5;
    letter(x, w, h, sign);
  }
  return c;
}

export function makeFace(w: number, h: number, dpr: number, paint: string, tex: HTMLImageElement, sign: string, before?: [string, string]): Face {
  const make = (s?: string) => (s === undefined ? undefined : sheet(w, h, dpr, paint, tex, s));
  return { before: make(before?.[0]), back: make(before?.[1]), painted: make(sign)! };
}

export function drawGate(c: CanvasRenderingContext2D, face: Face, w: number, h: number, pose: Pose) {
  const { lift, paint = 1, shake = 0, time = 0, light, flips } = pose;
  if (lift >= 1) return;
  const d = face.painted.height / h;
  const up = lift * (h + RAIL);
  const roll = Math.max(1, clamp(lift * 7) * Math.min(90, h * 0.1));
  // perto do topo a ripa gira em volta do eixo: fica mais baixa e mais escura
  const turn = (y: number) => clamp((roll - y) / roll, 0, Math.PI / 2);
  const at = (y: number) => (y >= roll ? y : roll * (1 - Math.sin(turn(y))));
  const slat = PERIOD * h;
  const count = Math.ceil((1 - START) / PERIOD) + 1;
  for (let i = 0; i < count; i++) {
    const a = i === 0 ? 0 : START * h + (i - 1) * slat;
    const b = Math.min(h, START * h + i * slat);
    const sway = shake ? Math.sin(i * 0.9 - time * 0.022) * shake : 0;
    const y0 = at(a - up + (i ? sway : 0));
    const y1 = at(b - up + sway);
    if (y1 - y0 < 0.4) continue;
    const flip = clamp(paint * (count + 3) - i, 0, 1);
    const own = flips?.[i] ?? 0;
    const side = own > 0.5 && face.back ? face.back : face.before;
    const src = flip > 0.5 || !side ? face.painted : side;
    const edge = (v: number) => (v > 0 && v < 1 ? Math.abs(Math.cos(v * Math.PI)) : 1);
    const thin = Math.min(edge(flip), edge(own));
    const mid = (y0 + y1) / 2;
    const hh = (y1 - y0) * thin;
    if (thin < 1) {
      c.fillStyle = '#0a141d';
      c.fillRect(0, y0, w, y1 - y0 + 0.5);
    }
    c.drawImage(src, 0, a * d, src.width, Math.max(1, (b - a) * d), 0, mid - hh / 2, w, hh + 0.7);
    const ang = turn(a - up);
    if (ang > 0) {
      c.fillStyle = `rgba(4,10,16,${((1 - Math.cos(ang)) * 0.85).toFixed(3)})`;
      c.fillRect(0, y0, w, y1 - y0 + 0.7);
    }
  }
  const foot = at(h - up);
  if (light && light.k > 0.01) {
    c.save();
    c.beginPath();
    c.rect(0, 0, w, foot);
    c.clip();
    c.globalCompositeOperation = 'soft-light';
    const g = c.createRadialGradient(light.x, light.y, 0, light.x, light.y, Math.max(w, h) * 0.42);
    g.addColorStop(0, `rgba(255,255,255,${0.75 * light.k})`);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, w, foot);
    c.restore();
  }
  if (lift > 0) {
    // soleira, puxador e a sombra que ela joga para dentro da loja
    const end = at(h - up + RAIL);
    c.fillStyle = '#0a141d';
    c.fillRect(0, foot, w, end - foot);
    c.fillStyle = 'rgba(255,255,255,.35)';
    c.fillRect(0, foot, w, 1.5);
    c.fillStyle = '#c9d4dc';
    c.beginPath();
    c.roundRect(w / 2 - 44, foot + (end - foot) * 0.28, 88, (end - foot) * 0.4, 4);
    c.fill();
    const g = c.createLinearGradient(0, end, 0, end + 70);
    g.addColorStop(0, 'rgba(4,10,16,.6)');
    g.addColorStop(1, 'rgba(4,10,16,0)');
    c.fillStyle = g;
    c.fillRect(0, end, w, 70);
  }
}
