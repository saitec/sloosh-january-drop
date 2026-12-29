/* Small things every page uses: finding, escaping, icons, remembering, copying, and the coin beside a number. */
export const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const calm = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)') || { matches: false };
export const clock = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
export const url = p => new URL(p, import.meta.url).href;

/* Lucide shapes (ISC) */
const P = {
  wide: 'M4 12h16M8 8l-4 4 4 4M16 8l4 4-4 4', bell: 'M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4', plus: 'M12 5v14M5 12h14', minus: 'M5 12h14', more: 'M5 12h.01M12 12h.01M19 12h.01', down: 'm6 9 6 6 6-6', menu: 'M4 7h16M4 12h16M4 17h16', grid: 'M4 4h7v7H4zM14 4h6v7h-6zM4 14h7v6H4zM14 14h6v6h-6z', save: 'M12 4v11M7 11l5 5 5-5M4 20h16', add: 'M12 20V9M7 13l5-5 5 5M4 4h16', folder: 'M3 6h6l2 3h10v10H3z', bin: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5', heart: 'M12 20S3 14.500 3 8.500A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 9 1.500C21 14.500 12 20 12 20z', gear: 'M4 7h9M17 7h3M4 17h3M11 17h9M13 7a2 2 0 1 0 4 0 2 2 0 0 0-4 0M7 17a2 2 0 1 0 4 0 2 2 0 0 0-4 0', share: 'M12 15V4M8 7l4-4 4 4M5 12v8h14v-8', lock: 'M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3', pic: 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15.500 9h.01', film: 'M4 5h16v14H4zM10 9.500v5l4.500-2.500z', music: 'M9 18V6l11-2v12M9 18a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0M20 16a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0', mic: 'M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3M6 11a6 6 0 0 0 12 0M12 17v4', text: 'M5 6h14M12 6v13', crop: 'M7 2v15h15M2 7h15v15', swap: 'M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4', undo: 'M9 7 4 12l5 5M4 12h10a6 6 0 0 1 6 6', redo: 'm15 7 5 5-5 5M20 12H10a6 6 0 0 0-6 6', user: 'M5 21v-1a7 7 0 0 1 14 0v1M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8', team: 'M3 20v-1a5.500 5.500 0 0 1 11 0v1M8.500 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7M16 14a5 5 0 0 1 5 5v1M15.500 4.500a3.500 3.500 0 0 1 0 6.500', card: 'M3 6h18v12H3zM3 10h18M7 15h3', link: 'M10 14a4 4 0 0 0 5.700 0l3-3A4 4 0 0 0 13 5.300l-1 1M14 10a4 4 0 0 0-5.700 0l-3 3A4 4 0 0 0 11 18.700l1-1', sort: 'M4 7h16M7 12h10M10 17h4', big: 'M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7', stop: 'M6 6h12v12H6z', clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 7v5l3.500 2', pen: 'M4 20l1-5L16 4l4 4L9 19zM13.500 6.500l4 4', info: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 11v5M12 7.500h.01', flag: 'M5 21V4h13l-3 4.500 3 4.500H5', code: 'm8 7-5 5 5 5M16 7l5 5-5 5', history: 'M4 12a8 8 0 1 0 2.500-5.800M4 4v5h5M12 8v4l3 2',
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
const COIN = '<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path fill="#C97300" d="M15.3 1h2.3C25.4 1 31.4 7.7 31.4 16s-6 15-13.8 15h-2.3z"/><circle cx="15.3" cy="16" r="15" fill="#C97300"/><path stroke="#8A4A00" stroke-width=".9" d="M25.8 5.8h1.5M28 9.3h1.4M29.2 12.6h1.3M29.5 16h1.4M29.2 19.4h1.3M28 22.7h1.4M25.8 26.2h1.5"/><circle cx="15.1" cy="16" r="14.10" fill="#FECC15"/><circle cx="15.1" cy="16" r="12.2" stroke="#F0A800" stroke-width=".9"/><path stroke="#FFF3B8" stroke-width="1.4" stroke-linecap="round" d="M4.6 9.6A12.3 12.3 0 0 1 10.6 4.5"/><ellipse cx="15.1" cy="16" rx="8" ry="11" fill="#0A0A0A"/><ellipse cx="15.3" cy="16" rx="6.7" ry="9.7" fill="#fff"/><ellipse cx="16.6" cy="15.6" rx="4" ry="4.5" fill="#0A0A0A"/><path fill="#fff" d="M17.8 11.6q.3 2.1 2.4 2.4q-2.1 .3-2.4 2.4q-.3-2.1-2.4-2.4q2.1-.3 2.4-2.4z"/></svg>'; /* ../coin/coin.svg */
export const credits = (n, more = '') => `<span class="coins"><i>${COIN}</i>${n.toLocaleString?.('en-US') ?? n}<span class="vh"> credit${n === 1 ? '' : 's'}${more}</span></span>`;

/* The 3D coin, as a picture. Turning only while something paid is being made. The page's own sheet swaps it in on every Make it button. */
export const coin3d = turn => `<span class="coin3d" aria-hidden="true"${turn ? ' data-turn' : ''}></span>`;

export const critter = (k, alt = '') => `<img class="critter" src="${url(`../kit/critters/${k}.webp`)}" alt="${alt}" draggable="false">`;
export const media = k => `media/${k}`;

const K = 'sloosh-films-';
/* Kept in this browser, and also in memory, so nothing typed is lost when the page updates or the browser won't save. */
const mem = {}, hot = window.claude?.hot;
export const store = {
  get: (k, d) => { if (k in mem) return structuredClone(mem[k]); try { return JSON.parse(localStorage.getItem(K + k)) ?? d; } catch { return d; } },
  set: (k, v) => { mem[k] = structuredClone(v); try { localStorage.setItem(K + k, JSON.stringify(v)); } catch {} }
};
try { hot?.snapshot?.(() => ({ mem })); } catch {}
export const ready = new Promise(ok => { const go = d => { Object.assign(mem, d?.mem); ok(); }; setTimeout(ok, 1500); try { hot?.ready ? hot.ready(go) : go(hot?.data); } catch { ok(); } });
export const log = (name, more) => window.AB?.log(name, more);

/* it moves into an open dialog, which would otherwise cover it, and comes back out when that closes */
let toastT, toastBox;
export function toast(text, act) {
  const box = toastBox ??= $('#toast'), d = [...document.querySelectorAll('dialog[open]')].pop(), home = d || document.body;
  if (box.parentElement !== home) { home.append(box); d?.addEventListener('close', () => document.body.append(box), { once: true }); }
  box.innerHTML = `<div data-slot="toast"><span>${esc(text)}</span>${act ? `<button type="button" data-slot="button" data-variant="secondary" data-size="sm">${esc(act[0])}</button>` : ''}</div>`;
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
