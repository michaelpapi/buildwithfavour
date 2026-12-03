/*
 * The front door. A visitor lands on a closed double door, drawn from plain
 * images and CSS so it is on screen from the first paint, while the studio
 * finishes loading behind it. Clicking the doors swings them open and walks
 * the visitor in. Only runs on a full load of the home page (see the inline
 * script in Base.astro).
 */
const root = document.documentElement;
const gate = document.getElementById('gate');

function leave() {
  document.dispatchEvent(new Event('gate-opening'));
  root.classList.remove('has-gate', 'gate-open');
  gate?.remove();
  window.scrollTo(0, 0);
}

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function run() {
  if (!gate || !root.classList.contains('has-gate')) return gate?.remove();
  (window as unknown as { __gateRun?: boolean }).__gateRun = true;

  // whatever restored the old scroll position, the page starts at the top
  const top = () => window.scrollTo(0, 0);
  top();
  window.addEventListener('load', top, { once: true });
  document.addEventListener('astro:page-load', top, { once: true });
  requestAnimationFrame(top);

  const enter = gate.querySelector<HTMLButtonElement>('.gate-enter')!;
  const label = gate.querySelector<HTMLElement>('.gate-enter-label')!;
  const door = gate.querySelector<HTMLElement>('.gate-door')!;

  let ready = !!(window as unknown as { __studioReady?: boolean }).__studioReady || root.classList.contains('studio-ready');
  let opening = false;

  /** Tell the studio the door is on screen, so it can start its own downloads. */
  const doorShown = () => {
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        (window as unknown as { __doorShown?: boolean }).__doorShown = true;
        document.dispatchEvent(new Event('door-shown'));
      }),
    );
  };
  const imgs = [...gate.querySelectorAll<HTMLImageElement>('.gate-door img')];
  Promise.race([
    Promise.all(imgs.map((i) => (i.complete ? Promise.resolve() : i.decode().catch(() => {})))),
    new Promise((res) => setTimeout(res, 1500)),
  ]).then(doorShown);

  // ----- the door stays shut while the studio sets up; a knock before then waits its turn
  const words = { go: 'Click the door to come in', wait: 'Setting up the studio', soon: 'Nearly there' };
  const pct = gate.querySelector<HTMLElement>('.gate-pct')!;
  let wanted = false;
  let walking = false;
  let clickedAt = 0;

  // a steady count, so the wait reads as moving even when loading comes in bursts
  let target = (window as unknown as { __studioProgress?: number }).__studioProgress ?? 0;
  let shown = 0;
  let counting = !ready;
  const count = () => {
    if (!counting) return;
    shown += (target - shown) * 0.12 + 0.002;
    shown = Math.min(shown, target);
    pct.textContent = `${Math.round(shown * 100)}%`;
    requestAnimationFrame(count);
  };
  document.addEventListener('studio-progress', (e) => {
    target = Math.max(target, (e as CustomEvent<number>).detail);
  });
  if (!ready) requestAnimationFrame(count);

  function prompt() {
    gate!.classList.toggle('gate-ready', ready);
    if (ready) {
      counting = false;
      label.textContent = words.go;
    } else {
      label.textContent = wanted ? words.soon : words.wait;
    }
  }
  prompt();
  document.addEventListener('studio-ready', () => {
    ready = true;
    prompt();
    if (wanted) open();
  });

  // ----- opening: the doors swing, we step through, the light fills the screen
  function open(at?: number) {
    if (opening) return;
    if (!ready) {
      wanted = true;
      prompt();
      return;
    }
    opening = true;
    clickedAt = typeof at === 'number' ? at : performance.now();
    gate!.classList.remove('gate-hover');
    gate!.classList.add('gate-swing');
    root.classList.add('gate-open');
    enter.disabled = true;
    walk();
  }

  function walk() {
    if (walking) return;
    walking = true;
    // let the doors start to move before we do
    const lead = reduce ? 0 : 420;
    window.setTimeout(() => {
      gate!.classList.add('gate-going');
      // the studio behind the door starts drawing again
      document.dispatchEvent(new Event('gate-opening'));
      // the light fills the screen, then the studio is there
      window.setTimeout(() => gate!.classList.add('gate-flash'), reduce ? 10 : 1130);
      window.setTimeout(finish, reduce ? 300 : 1630);
    }, lead);
  }
  enter.addEventListener('click', () => open());
  door.addEventListener('click', () => open());
  door.addEventListener('pointerenter', (e) => {
    if (e.pointerType === 'mouse' && !opening) gate!.classList.add('gate-hover');
  });
  door.addEventListener('pointerleave', () => gate!.classList.remove('gate-hover'));

  // they knocked before this script arrived
  if (typeof (window as unknown as { __gateClicked?: number }).__gateClicked === 'number') open();

  function finish() {
    window.scrollTo(0, 0);
    root.classList.remove('has-gate');
    root.classList.add('gate-entering');
    gate!.classList.add('gate-gone');
    window.setTimeout(() => {
      gate!.remove();
      root.classList.remove('gate-open');
    }, 900);
    window.setTimeout(() => root.classList.remove('gate-entering'), 1600);
  }
}

if (gate) {
  if (!root.classList.contains('has-gate')) gate.remove();
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
}
