/*
 * Headlines whose letters lean toward the pointer. Any element marked
 * data-wave, with its letters wrapped in .ch, takes part (see Home.astro).
 * A letter's --p runs from 0 (far) to 1 (under the pointer); the CSS does the rest.
 */
const REACH = 150; // px
const reduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let titles: HTMLElement[] = [];
let frame = 0;
let px = -999;
let py = -999;

function wire() {
  titles = [...document.querySelectorAll<HTMLElement>('[data-wave]')];
  for (const t of titles) {
    if (t.dataset.waveReady) continue;
    t.dataset.waveReady = '';
    t.querySelectorAll<HTMLElement>('.ch').forEach((c, i) => c.style.setProperty('--i', String(i)));
  }
}

function paint() {
  frame = 0;
  for (const t of titles) {
    const box = t.getBoundingClientRect();
    const near = px > box.left - REACH && px < box.right + REACH && py > box.top - REACH && py < box.bottom + REACH;
    for (const c of t.querySelectorAll<HTMLElement>('.ch')) {
      let p = 0;
      if (near) {
        const r = c.getBoundingClientRect();
        const d = Math.hypot(px - (r.left + r.width / 2), py - (r.top + r.height / 2));
        p = Math.max(0, 1 - d / REACH) ** 2;
      }
      c.style.setProperty('--p', p.toFixed(3));
    }
  }
}

function move(e: PointerEvent) {
  if (reduce()) return;
  px = e.clientX;
  py = e.clientY;
  if (!frame) frame = requestAnimationFrame(paint);
}
function leave() {
  px = py = -999;
  if (!frame) frame = requestAnimationFrame(paint);
}

window.addEventListener('pointermove', move, { passive: true });
window.addEventListener('pointerdown', move, { passive: true });
window.addEventListener('pointerup', (e) => e.pointerType !== 'mouse' && leave(), { passive: true });
document.documentElement.addEventListener('pointerleave', leave);
document.addEventListener('astro:page-load', wire);
wire();
