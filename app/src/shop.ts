// O mini sistema da abertura: uma loja de exemplo que recebe pedidos.
// Funciona sozinho e também aceita o clique de quem visita.
const $ = <T extends Element = HTMLElement>(s: string, el: ParentNode = document) => el.querySelector(s) as T;
const $$ = <T extends Element = HTMLElement>(s: string, el: ParentNode = document) => [...el.querySelectorAll(s)] as T[];

const GOODS: [string, number][] = [
  ['Café torrado 500 g', 42],
  ['Caneca esmaltada', 58],
  ['Caderno pautado', 36],
  ['Garrafa térmica', 129],
  ['Camiseta básica', 79],
];
const money = (n: number) => `R$ ${n.toLocaleString('pt-BR')}`;

export function createShop() {
  const box = $('.demo');
  const list = $('.demo__list', box);
  const count = $('[data-d=count]', box);
  const total = $('[data-d=total]', box);
  const stock = $('.demo__stock', box);
  const note = $('[data-d=stock]', box);
  const chart = $('.demo__bars', box);
  let orders = 12;
  let shown = 846;
  let sum = 846;
  let left = 5;
  let turn = 0;
  let live = false;
  let rolling = 0;
  let last = 0;

  /** O total corre até o valor novo em vez de trocar de uma vez. */
  function roll() {
    cancelAnimationFrame(rolling);
    const from = shown;
    const t0 = performance.now();
    const step = (t: number) => {
      const k = Math.min(1, (t - t0) / 600);
      shown = Math.round(from + (sum - from) * (1 - Math.pow(1 - k, 3)));
      total.textContent = money(shown);
      if (k < 1) rolling = requestAnimationFrame(step);
    };
    rolling = requestAnimationFrame(step);
  }

  function add() {
    last = performance.now();
    const [name, price] = GOODS[turn++ % GOODS.length];
    orders++;
    sum += price;
    count.textContent = String(orders);
    count.classList.remove('is-new');
    void count.offsetWidth;
    count.classList.add('is-new');
    roll();

    const row = document.createElement('li');
    row.innerHTML = `<i aria-hidden="true"><svg viewBox="0 0 16 16" fill="none"><path d="m3.5 8.5 3 3 6-6.500" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" pathLength="1"/></svg></i><span>${name}</span><b>${money(price)}</b>`;
    const before = $$('li', list).map((el) => [el, el.offsetTop] as const);
    list.prepend(row);
    before.forEach(([el, y]) => {
      const d = y - el.offsetTop;
      if (el.isConnected) el.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.16,1,.3,1)' });
    });
    row.animate(
      [
        { opacity: 0, transform: 'translateY(-70%) scale(.94)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 520, easing: 'cubic-bezier(.16,1,.3,1)' },
    );
    setTimeout(() => row.classList.add('is-sent'), 900);
    while (list.children.length > 4) list.lastElementChild!.remove();

    // cada venda empurra a coluna de agora; cheia, ela passa a vez
    const bars = $$('i', chart);
    const now = bars[bars.length - 1];
    const h = parseFloat(now.style.getPropertyValue('--h')) + 14;
    if (h > 96) {
      const first = bars[0];
      const step = bars[1].offsetLeft - first.offsetLeft;
      first.style.setProperty('--h', '16');
      chart.append(first);
      $$('i', chart).forEach((b, i, all) => {
        if (i < all.length - 1) b.animate([{ transform: `translateX(${step}px)` }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.16,1,.3,1)' });
        else b.animate([{ transform: 'scaleY(0)' }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.16,1,.3,1)' });
      });
    } else now.style.setProperty('--h', String(h));

    left--;
    if (left <= 1) {
      note.textContent = 'Reposição pedida';
      stock.classList.add('is-low');
      setTimeout(() => {
        left = 5;
        stock.style.setProperty('--n', '5');
        stock.classList.remove('is-low');
        note.textContent = 'Estoque em dia';
      }, 1500);
    }
    stock.style.setProperty('--n', String(Math.max(1, left)));
  }

  $('.demo__add', box).addEventListener('click', add);
  setInterval(() => {
    if (live && !document.hidden && !box.matches(':hover') && performance.now() - last > 2300) add();
  }, 2500);

  return { live: (on: boolean) => (live = on) };
}
