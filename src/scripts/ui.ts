// Small page behaviours: share buttons, the "see the section" scroll and the
// front/back toggle on designs.
import { SITE_URL } from '../data/site';

let toastTimer = 0;
function toast(msg: string) {
  const el = document.querySelector<HTMLElement>('.toast');
  if (!el) return;
  el.textContent = msg;
  el.dataset.show = '';
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => delete el.dataset.show, 2200);
}

const hashMode = () => document.documentElement.hasAttribute('data-hash-nav');

async function share(btn: HTMLElement) {
  // the preview has no real paths of its own, so share the live site's link
  const base = hashMode() ? SITE_URL : location.origin;
  const url = new URL(btn.dataset.share || location.pathname, base).href;
  const title = btn.dataset.shareTitle || document.title;
  const touch = window.matchMedia('(pointer: coarse)').matches;
  if (touch && navigator.share) {
    try {
      await navigator.share({ title, url });
      return;
    } catch (err) {
      if ((err as DOMException).name === 'AbortError') return;
    }
  }
  try {
    await navigator.clipboard.writeText(url);
    toast('Link copied');
  } catch {
    window.prompt('Copy this link', url);
  }
}

/** Bind once per element: the preview keeps every section in one page. */
function each<T extends HTMLElement>(sel: string, fn: (el: T) => void) {
  document.querySelectorAll<T>(`${sel}:not([data-ui])`).forEach((el) => {
    el.dataset.ui = '';
    fn(el);
  });
}

function syncThemeButtons() {
  const now = document.documentElement.dataset.theme || 'day';
  document.querySelectorAll<HTMLElement>('[data-theme-set]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.themeSet === now)));
}

function onPage() {
  each<HTMLButtonElement>('[data-theme-set]', (btn) =>
    btn.addEventListener('click', () => {
      document.dispatchEvent(new CustomEvent('studio-theme', { detail: btn.dataset.themeSet }));
      syncThemeButtons();
    }),
  );
  syncThemeButtons();

  each('[data-share]', (btn) => btn.addEventListener('click', () => share(btn)));

  each('[data-scroll-sheet]', (btn) =>
    btn.addEventListener('click', () => {
      const sheet = btn.closest('[data-view], main')?.querySelector<HTMLElement>('.sheet');
      if (!sheet) return;
      const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: sheet.getBoundingClientRect().top + window.scrollY - 64, behavior: smooth ? 'smooth' : 'auto' });
    }),
  );

  each<HTMLButtonElement>('[data-flip]', (btn) =>
    btn.addEventListener('click', () => {
      const card = btn.closest<HTMLElement>('.piece');
      if (!card) return;
      const showingBack = card.toggleAttribute('data-back');
      btn.setAttribute('aria-pressed', String(showingBack));
      btn.textContent = showingBack ? 'Show front' : 'Show back';
    }),
  );
}

document.addEventListener('astro:page-load', onPage);
document.addEventListener('studio-theme-applied', syncThemeButtons);

// Once the content covers the room, give the top bar a solid backing.
const markScrolled = () => document.documentElement.classList.toggle('scrolled', window.scrollY > window.innerHeight * 0.55);
window.addEventListener('scroll', markScrolled, { passive: true });
document.addEventListener('astro:after-swap', markScrolled);
markScrolled();
// without the router (the preview) astro:page-load never fires on its own
if (document.documentElement.hasAttribute('data-hash-nav')) {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', onPage);
  else onPage();
}
