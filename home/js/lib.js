/* Small things every page uses: finding, escaping, icons, remembering, copying, and the coin beside a number. */
export const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const calm = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)') || { matches: false };
export const clock = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
export const url = p => new URL(p, import.meta.url).href;

/* Lucide shapes (ISC) */
const P = {
  eye: 'M2 12s3.600-7 10-7 10 7 10 7-3.600 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6', search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14M20.500 20.500 16 16', next: 'M5 12h14M13 6l6 6-6 6', back: 'M19 12H5M11 6l-6 6 6 6',
  up: 'm6 15 6-6 6 6', x: 'M6 6l12 12M18 6 6 18', check: 'm5 12.500 4.500 4.500L19 7.500', copy: 'M9 9h11v11H9zM5 15V4h11', out: 'M7 17 17 7M8 7h9v9', play: 'M7 4.500v15l12-7.500z', pause: 'M8 5v14M16 5v14',
  sound: 'M4 9.500v5h3.500L12 19V5L7.500 9.500zM16 9a4.500 4.500 0 0 1 0 6M18.500 6a9 9 0 0 1 0 12', mute: 'M4 9.500v5h3.500L12 19V5L7.500 9.500zM16.500 9.500l5 5M21.500 9.500l-5 5', wand: 'M4 20 15 9M17.500 3.500v5M15 6h5M6 4v4M4 6h4M19 14v4M17 16h4',
  plug: 'M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0zM12 17v4', cap: 'M2 9l10-5 10 5-10 5zM6 11.500V16c3 3 9 3 12 0v-4.500M22 9v6', hand: 'M5 21v-3a7 7 0 0 1 14 0v3M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8', mail: 'M3 5h18v14H3zM3 7l9 6 9-6', again: 'M4 12a8 8 0 1 0 2.500-5.800M4 4v5h5', box: 'M3 8l9-5 9 5v8l-9 5-9-5zM3 8l9 5 9-5M12 13v8'
};
export const icon = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${P[k]}"/></svg>`;
export const google = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M22.600 12.200c0-.8-.1-1.500-.2-2.200H12v4.300h5.900a5 5 0 0 1-2.200 3.300v2.800h3.600c2.100-1.900 3.300-4.800 3.300-8.200z"/><path fill="#34A853" d="M12 23c3 0 5.500-1 7.300-2.700l-3.600-2.800c-1 .7-2.200 1.100-3.700 1.100-2.900 0-5.300-1.900-6.200-4.500H2.200v2.800A11 11 0 0 0 12 23z"/><path fill="#FBBC05" d="M5.800 14.100a6.600 6.600 0 0 1 0-4.200V7.100H2.200a11 11 0 0 0 0 9.900z"/><path fill="#EA4335" d="M12 5.400c1.600 0 3.100.6 4.200 1.600l3.200-3.200A11 11 0 0 0 2.200 7.100l3.600 2.800C6.700 7.300 9.100 5.400 12 5.400z"/></svg>';

/* Every button is an icon and a verb. With href it is a link; a full address opens in a new tab. */
export function button(ic, text, { href, act, size = 'lg', variant = 'default', attrs = '', end = '' } = {}) {
  const a = `data-slot="button" data-variant="${variant}" data-size="${size}"${act ? ` data-act="${act}"` : ''} ${attrs}`, inside = `${ic.startsWith('<') ? ic : icon(ic)}<span>${text}</span>${end}`;
  return href ? `<a ${a} href="${esc(href)}"${/^(https?|cursor):/.test(href) ? ' target="_blank" rel="noopener"' : ''}>${inside}</a>` : `<button type="button" ${a}>${inside}</button>`;
}
export const round = (ic, label, act, attrs = '') => `<button type="button" data-slot="button" data-variant="secondary" data-size="icon" data-act="${act}" aria-label="${label}" ${attrs}>${icon(ic)}</button>`;

/* Credits are always the coin. */
const COIN = '<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path fill="#C97300" d="M15.3 1h2.3C25.4 1 31.4 7.7 31.4 16s-6 15-13.8 15h-2.3z"/><circle cx="15.3" cy="16" r="15" fill="#C97300"/><path stroke="#8A4A00" stroke-width=".9" d="M25.8 5.8h1.5M28 9.3h1.4M29.2 12.6h1.3M29.5 16h1.4M29.2 19.4h1.3M28 22.7h1.4M25.8 26.2h1.5"/><circle cx="15.1" cy="16" r="14.10" fill="#FECC15"/><circle cx="15.1" cy="16" r="12.2" stroke="#F0A800" stroke-width=".9"/><path stroke="#FFF3B8" stroke-width="1.4" stroke-linecap="round" d="M4.6 9.6A12.3 12.3 0 0 1 10.6 4.5"/><ellipse cx="15.1" cy="16" rx="8" ry="11" fill="#0A0A0A"/><ellipse cx="15.3" cy="16" rx="6.7" ry="9.7" fill="#fff"/><ellipse cx="16.6" cy="15.6" rx="4" ry="4.5" fill="#0A0A0A"/><path fill="#fff" d="M17.8 11.6q.3 2.1 2.4 2.4q-2.1 .3-2.4 2.4q-.3-2.1-2.4-2.4q2.1-.3 2.4-2.4z"/></svg>'; /* coin/coin.svg */
export const credits = (n, more = '') => `<span class="coins"><i>${COIN}</i>${n.toLocaleString?.('en-US') ?? n}<span class="vh"> credits${more}</span></span>`;

export const critter = (k, alt = '') => `<img class="critter" src="${url(`../kit/critters/${k}.webp`)}" alt="${alt}" draggable="false">`;
export const media = k => `media/${k}`;

const K = 'sloosh8-';
export const store = {
  get: (k, d) => { try { return JSON.parse(localStorage.getItem(K + k)) ?? d; } catch { return d; } },
  set: (k, v) => { try { localStorage.setItem(K + k, JSON.stringify(v)); } catch {} }
};
export const log = (name, more) => window.AB?.log(name, more);

let toastT;
export function toast(text, act) {
  const box = $('#toast'); box.innerHTML = `<div data-slot="toast"><span>${esc(text)}</span>${act ? `<button type="button" data-slot="button" data-variant="secondary" data-size="sm">${esc(act[0])}</button>` : ''}</div>`;
  if (act) $('button', box).onclick = () => { box.innerHTML = ''; act[1](); };
  clearTimeout(toastT); toastT = setTimeout(() => { box.innerHTML = ''; }, act ? 7000 : 2600);
}
export async function copy(text, said = 'Copied.') {
  try { await navigator.clipboard.writeText(text); } catch {
    const t = Object.assign(document.createElement('textarea'), { value: text }); t.style.cssText = 'position:fixed;opacity:0'; (document.querySelector('dialog[open]') || document.body).append(t); t.select(); document.execCommand?.('copy'); t.remove();
  }
  if (said) toast(said);
}
/* Loads a plain script once. Says false, quietly, when the file isn't there. */
const got = {};
export const need = src => got[src] ??= new Promise(ok => document.head.append(Object.assign(document.createElement('script'), { src: url(src), onload: () => ok(true), onerror: () => ok(false) })));
export const sheet = href => got[href] ??= new Promise((ok, no) => document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: url(href), onload: ok, onerror: no })));
export const idle = f => (window.requestIdleCallback || (g => setTimeout(g, 300)))(f, { timeout: 2500 });
/* the same dialog for everything that opens over the page */
export function dialog(html, { theme = 'yellow', kind = '', label, onclose } = {}) {
  const d = document.createElement('dialog'); d.dataset.slot = 'dialog-content'; d.dataset.theme = theme; d.className = 'sheet ' + kind; if (label) d.setAttribute('aria-label', label);
  d.innerHTML = html; document.body.append(d); d.showModal();
  d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-act="close"]')) d.close(); });
  d.addEventListener('close', () => { d.remove(); onclose?.(); }); return d;
}
