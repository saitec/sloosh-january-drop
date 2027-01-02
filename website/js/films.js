/* Films in the feed. At most three play, one on a phone: the one you point at, then the nearest to the middle. A large film on the page
   (the device, an opened idea) counts as one of them, see lead(). There are only ever three <video> elements; they move from tile to
   tile, so the page stays light. Nothing plays behind a dialog. */
import { calm, media, still } from './lib.js';
const seen = new Set(), on = new Map(), spare = [], also = new Set(); let hover = null, t = 0, asleep = false, leading = 0, onlook = () => {};
const light = () => navigator.connection?.saveData || still();
/* behind a dialog, or in a tab nobody is looking at */
export const covered = () => document.hidden || !!document.querySelector('dialog[open]');
const most = () => asleep || light() || covered() ? 0 : Math.max(0, (innerWidth < 760 ? 1 : 3) - leading);
/* may a film start by itself right now? */
export const may = () => !light() && !covered();

const io = 'IntersectionObserver' in globalThis && new IntersectionObserver(es => { for (const e of es) e.isIntersecting ? seen.add(e.target) : (seen.delete(e.target), drop(e.target)); soon(); }, { threshold: .3 });
function make() { const v = document.createElement('video'); v.muted = v.loop = v.playsInline = true; v.preload = 'auto'; v.tabIndex = -1; v.setAttribute('aria-hidden', 'true'); v.addEventListener('playing', () => v.classList.add('on')); return v; }
function drop(tile) { const v = on.get(tile); if (!v) return; on.delete(tile); v.classList.remove('on'); v.pause(); v.removeAttribute('src'); v.load(); v.remove(); spare.push(v); }
function start(tile) { const v = spare.pop() || make(); on.set(tile, v); tile.firstElementChild.append(v); v.src = media(tile.dataset.film + '.mp4'); v.play().catch(() => {}); }
function settle() {
  t = 0; also.forEach(f => f()); const n = most(), my = innerHeight / 2, mx = innerWidth / 2;
  const best = n ? [...seen].filter(x => x.isConnected && x.offsetParent).map(x => { const r = x.getBoundingClientRect(); return [x === hover ? -1 : Math.hypot((r.left + r.width / 2 - mx) * .4, r.top + r.height / 2 - my), x]; }).sort((a, b) => a[0] - b[0]).slice(0, n).map(a => a[1]) : [];
  for (const x of [...on.keys()]) if (!best.includes(x)) drop(x);
  best.forEach(x => on.has(x) || start(x)); onlook(best[0] || null);
}
function soon(ms = 140) { clearTimeout(t); t = setTimeout(settle, ms); }
export const watch = root => root.querySelectorAll('[data-film]').forEach(x => io.observe(x));
export const forget = root => root.querySelectorAll('[data-film]').forEach(x => { io.unobserve(x); seen.delete(x); drop(x); if (hover === x) hover = null; });
export const sleep = v => { asleep = v; v ? settle() : soon(60); };
/* how many places the page's own large films take */
export const lead = n => { if (n !== leading) { leading = n; soon(0); } };
/* f runs whenever it may have changed what should be playing. Returns off. */
export const each = f => { also.add(f); return () => also.delete(f); };
export const looking = f => { onlook = f; };
export const playing = () => on.size;
if (globalThis.addEventListener) {
  addEventListener('scroll', () => soon(), { passive: true }); addEventListener('resize', () => soon(300), { passive: true });
  document.addEventListener('visibilitychange', () => soon(0)); calm.addEventListener?.('change', () => soon(0));
  const point = e => { const x = e.target.closest?.('[data-film]'); if (x === hover || (!x && !hover)) return; hover = x; soon(x ? 60 : 400); };
  document.addEventListener('pointerover', e => { if (e.pointerType === 'mouse') point(e); }, { passive: true }); document.addEventListener('focusin', point);
  /* a dialog opened or closed. They all hang on <body> */
  let was = false; new MutationObserver(() => { const now = covered(); if (now !== was) { was = now; settle(); } }).observe(document.body, { childList: true, attributes: true, attributeFilter: ['open'], subtree: true });
}
