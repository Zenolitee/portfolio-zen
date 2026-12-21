// Projects page. One tall bonsai runs down the left: a branch reaches for each project's title and its leaves
// bloom when the project scrolls into view; the pot is at the bottom of the page. Hidden on small screens.
// Galleries: pressing a small screenshot swaps it into the big spot. Without JS all screenshots still show.
import { bonsai, MAPLE } from './bonsai.js';

const UNIT = 800; // px per scene unit, so the characters are the same size as on the home page

// Tree for a rail `w` x `h` px whose projects' titles sit at heights `ys`; ids[i] names the leaves at ys[i].
export function groveTree(w, h, ys, ids) {
  const X = px => (px - w / 2) / UNIT, Y = px => px / UNIT;
  const cx = w * 0.4, top = ys[0] + 20, potY = h - 110;
  const lean = y => cx + Math.sin((y - top) / 170) * w * 0.1;
  const radius = y => 7 + 19 * ((y - top) / (potY - top)) ** 0.8;
  const trunk = [], n = Math.max(3, Math.round((potY - top) / 150));
  for (let i = 0; i <= n; i++) { const y = top + (potY + 12 - top) * i / n; trunk.push([X(lean(y)), Y(y), radius(y) / UNIT]); }
  const limbs = [{ t: [0, 1], p: trunk }], pads = [];
  const grow = (id, x, y, rx, drop) => {
    const root = Math.min(y + drop, potY - 40), from = lean(root);
    limbs.push({ t: [0, 1], p: [[X(from), Y(root), radius(root) * 0.6 / UNIT], [X((from + x) / 2), Y(y + drop * 0.45), 6 / UNIT], [X(x), Y(y + 8), 4 / UNIT]] });
    pads.push({ id, x: X(x), y: Y(y), rx: rx / UNIT, ry: rx * 0.6 / UNIT, seen: 0 });
  };
  ys.forEach((y, i) => {
    grow(ids[i], w * 0.68, y, w * 0.24, 90);
    if (i === 0) grow('crown', w * 0.3, y - 6, w * 0.23, 80);
    const next = ys[i + 1] ?? potY - 60;
    if (next - y > 420) grow(`${ids[i]}-side`, w * 0.19, (y + next) / 2, w * 0.15, 70);   // a small one on the other side
  });
  return { w: w / UNIT, h: h / UNIT, pot: { x: X(lean(potY)), y: Y(potY), w: w * 0.72 / UNIT, h: 78 / UNIT }, limbs, pads };
}

if (typeof document !== 'undefined') {
  const grove = document.querySelector('.grove'), canvas = grove.querySelector('.grove-tree');
  const titles = [...grove.querySelectorAll('.project-title')], ids = titles.map(t => t.closest('.project').id);
  const seen = new Map(), spec = { pal: MAPLE };

  const measure = () => {
    const box = canvas.getBoundingClientRect();
    if (!box.width) return false;
    const ys = titles.map(t => { const r = t.getBoundingClientRect(); return r.top + r.height / 2 - box.top; });
    Object.assign(spec, groveTree(box.width, box.height, ys, ids));
    for (const p of spec.pads) p.seen = seen.get(p.id) ?? 0;
    return true;
  };
  const bloom = () => {
    const top = canvas.getBoundingClientRect().top, now = performance.now();
    for (const p of spec.pads ?? []) if (!p.seen && top + p.y * UNIT < innerHeight * 0.9) seen.set(p.id, p.seen = now);
  };
  let relayout;
  new ResizeObserver(() => {
    if (!measure()) return;
    if (relayout) relayout(); else relayout = bonsai(canvas, spec, { grown: true });
    bloom();
  }).observe(grove);
  addEventListener('scroll', bloom, { passive: true });

  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  for (const gallery of document.querySelectorAll('.gallery')) {
    const figures = [...gallery.children];
    if (figures.length < 2) continue;
    const mark = () => figures.forEach(f => { f.firstChild.tabIndex = f.classList.contains('is-main') ? -1 : 0; });
    figures.forEach((figure, i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('aria-label', `Enlarge: ${figure.querySelector('figcaption').textContent}`);
      const img = figure.querySelector('img');
      img.replaceWith(button); button.append(img);
      button.addEventListener('click', () => {
        const swap = () => { figures.forEach(f => f.classList.toggle('is-main', f === figure)); mark(); };
        if (still || !document.startViewTransition) return swap();
        figures.forEach((f, j) => { f.style.viewTransitionName = `shot-${j}`; });
        const move = document.startViewTransition(swap);
        move.ready.catch(() => {});   // skipped when the tab is hidden; the swap itself still happens
        move.finished.catch(() => {}).then(() => figures.forEach(f => { f.style.viewTransitionName = ''; }));
      });
    });
    mark();
  }
}
