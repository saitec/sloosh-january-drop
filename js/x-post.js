/* A post from X, drawn the way X draws it, in X's own light and dark. The words, counts and names are quoted: never corrected or rounded
   in the data, only shortened on screen the way X does. Nothing of ours goes on top of it. */
import { esc, icon, $ } from './lib.js';

const F = (d, c = 'currentColor') => `<svg viewBox="0 0 24 24" fill="${c}" aria-hidden="true"><path d="${d}"/></svg>`;
const X = 'M18.244 2.250h3.308l-7.227 8.260 8.502 11.240H16.170l-5.214-6.817L4.990 21.750H1.680l7.730-8.835L1.254 2.250H8.080l4.713 6.231zm-1.161 17.520h1.833L7.084 4.126H5.117z', OK = 'M22.250 12c0-1.430-.88-2.670-2.190-3.340.46-1.390.2-2.900-.81-3.910s-2.520-1.270-3.910-.81c-.66-1.310-1.910-2.190-3.340-2.190s-2.670.88-3.330 2.190c-1.400-.46-2.910-.2-3.920.81s-1.260 2.520-.8 3.910c-1.310.67-2.200 1.910-2.200 3.340s.89 2.670 2.200 3.340c-.46 1.390-.21 2.900.8 3.910s2.520 1.260 3.910.81c.67 1.310 1.910 2.190 3.340 2.190s2.680-.88 3.340-2.190c1.390.45 2.900.2 3.910-.81s1.270-2.520.81-3.910c1.310-.67 2.190-1.910 2.190-3.340zm-11.710 4.200L6.800 12.460l1.410-1.420 2.260 2.260 4.800-5.230 1.470 1.360-6.200 6.770z';
const REPLY = 'M1.751 10c0-4.420 3.584-8 8.005-8h4.366c4.490 0 8.129 3.640 8.129 8.130 0 2.960-1.607 5.680-4.196 7.110l-8.054 4.460v-3.690h-.067c-4.490.1-8.183-3.510-8.183-8.010zm8.005-6c-3.317 0-6.005 2.690-6.005 6 0 3.370 2.770 6.080 6.138 6.010l.351-.010h1.761v2.300l5.087-2.810c1.951-1.080 3.163-3.130 3.163-5.360 0-3.390-2.744-6.130-6.129-6.130H9.756z', REPOST = 'M4.500 3.880l4.432 4.140-1.364 1.460L5.500 7.550V16c0 1.100.896 2 2 2H13v2H7.500c-2.209 0-4-1.790-4-4V7.550L1.432 9.480.068 8.020 4.500 3.880zM16.500 6H11V4h5.500c2.209 0 4 1.790 4 4v8.450l2.068-1.930 1.364 1.460-4.432 4.140-4.432-4.140 1.364-1.460 2.068 1.930V8c0-1.100-.896-2-2-2z', LIKE = 'M16.697 5.500c-1.222-.060-2.679.510-3.890 2.160l-.805 1.090-.806-1.090C9.984 6.010 8.526 5.440 7.304 5.500c-1.243.070-2.349.780-2.910 1.910-.552 1.120-.633 2.780.479 4.820 1.074 1.970 3.257 4.270 7.129 6.610 3.870-2.340 6.052-4.640 7.126-6.610 1.111-2.040 1.030-3.700.477-4.820-.561-1.130-1.666-1.840-2.908-1.910zm4.187 7.690c-1.351 2.480-4.001 5.120-8.379 7.670l-.503.300-.504-.300c-4.379-2.550-7.029-5.190-8.382-7.670-1.360-2.500-1.410-4.860-.514-6.670.887-1.790 2.647-2.910 4.601-3.010 1.651-.090 3.368.560 4.798 2.010 1.429-1.450 3.146-2.100 4.796-2.010 1.954.100 3.714 1.220 4.601 3.010.896 1.810.846 4.170-.514 6.670z';

/* 2455 is 2.5K, as X writes it */
export const num = n => { const k = (v, u) => (v < 100 ? v.toFixed(1).replace('.0', '') : Math.round(v)) + u; return n < 1000 ? String(n) : n < 1e6 ? k(n / 1000, 'K') : k(n / 1e6, 'M'); };
/* 9:45 PM · Dec 22, 2026, in the reader's own time */
export const when = s => { const d = new Date(s); return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) + ' · ' + d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); };
/* posts whose film has no sound */
const SILENT = ['x-565862'];
const out = (u, html, more = '') => `<a href="${esc(u)}" target="_blank" rel="noopener" ${more}>${html}</a>`;
/* links, names and tags inside the words. A long address is cut, as X cuts it */
export const linkify = t => esc(t).replace(/https?:\/\/[^\s]+/g, u => { const s = u.replace(/^https?:\/\//, ''); return `<a href="${u}" target="_blank" rel="noopener">${s.slice(0, 34)}${s.length > 34 ? '…' : ''}</a>`; })
  .replace(/(^|\s)([@#]\w+)/g, (_, a, b) => `${a}<a href="https://x.com/${b[0] === '#' ? 'hashtag/' : ''}${b.slice(1)}" target="_blank" rel="noopener">${b}</a>`);

/* fit: cut the words to the room there is (fitText does it), with Show more going to the idea's page. Without it the whole post is there, with its full film. */
export function xPost(src, { fit = false, m, film, alt = '' } = {}) {
  const me = `https://x.com/${src.at}`, url = `${me}/status/${src.id}`, date = when(src.date), file = fit ? `media/${m}-loop.mp4` : `media/${m}.mp4`;
  const pic = film ? `<video src="${file}" poster="media/${m}.webp" muted loop playsinline preload="${fit ? 'metadata' : 'none'}" aria-label="${esc(alt)}"></video><div class="x-ctl"><button type="button" data-do="play" aria-label="Play">${icon('play')}</button>${SILENT.includes(m) ? '' : `<button type="button" data-do="sound" data-full="media/${m}.mp4" aria-label="Turn sound on">${icon('mute')}</button>`}</div>` : `<img src="media/${m}.webp" alt="${esc(alt)}">`;
  return `<article data-slot="x-post"${fit ? ` data-fit data-text="${esc(src.text)}"` : ''} data-id="${esc(src.id)}" aria-label="Post on X by ${esc(src.who)}">
<header class="x-who">${out(me, `<img src="media/${m}-av.webp" width="44" height="44" alt="">`, 'tabindex="-1" aria-hidden="true"')}${out(me, `<b><span>${esc(src.who)}</span>${src.ok ? F(OK, 'var(--x-ok)') + '<span class="vh">Verified</span>' : ''}</b><small>@${esc(src.at)}<span class="x-day"> · ${date.split(' · ')[1].split(',')[0]}</span></small>`, 'class="x-name"')}${out(url, F(X), 'class="x-mark" tabindex="-1" aria-hidden="true"')}</header>
<p class="x-text" lang="${src.lang}"><span data-words>${linkify(src.text)}</span>${fit ? `<a class="x-more" href="#space/${m}" data-k="${m}" hidden>Show more</a>` : ''}</p>
<div class="x-film">${pic}</div>${src.q ? out(url, `<b>${esc(src.q.who)}</b> <i>@${esc(src.q.at)}</i><span>${esc(src.q.text)}</span>`, 'class="x-quote"') : ''}
<footer><p class="x-date">${date}</p><div class="x-acts"><ul aria-label="Replies, reposts and likes"><li>${F(REPLY)}${num(src.re)}<span class="vh"> replies</span></li><li>${F(REPOST)}${num(src.rt)}<span class="vh"> reposts</span></li><li>${F(LIKE)}${num(src.li)}<span class="vh"> likes</span></li></ul>${out(url, F(X) + 'View on X', 'class="x-open"')}</div></footer></article>`;
}

/* As many words as there is room for. What gives way, in order: the quoted post, the words, the date, then a little of the film's height. */
export function fitText(el) {
  const p = el?.matches?.('[data-slot=x-post]') ? el : $('[data-slot=x-post][data-fit]', el), raw = p?.dataset.text; if (!raw || !p.clientHeight) return;
  const t = $('[data-words]', p), more = $('.x-more', p), over = () => p.scrollHeight > p.clientHeight + 1, steps = ['noquote', 'nodate', 'tight', 'tiny'];
  steps.forEach(s => p.removeAttribute('data-' + s)); t.innerHTML = linkify(raw); more.hidden = true; if (!over()) return;
  p.setAttribute('data-noquote', ''); if (!over()) return;
  /* words, or single signs where a language has no spaces */
  let bits; const cut = t => { bits = t.split(/(?<=\s)|(?<=[、。])/); }; cut(raw); more.hidden = false;
  const at = n => { t.innerHTML = linkify(bits.slice(0, n).join('').replace(/\s*https?:\S*\s*$/, '').replace(/[\s.,:;…]+$/, '')) + '… '; };
  const most = () => { let a = 1, b = bits.length - 1; while (a < b) { const c = (a + b + 1) >> 1; at(c); over() ? b = c - 1 : a = c; } at(a); return over() ? 0 : a; };
  for (const [s, few] of [['', 18], ['nodate', 12], ['tight', 5], ['tiny', 1]]) { if (s) p.setAttribute('data-' + s, ''); if (s === 'tight') cut(raw.replace(/\n\s*\n/g, '\n')); /* empty lines go too */ if (most() >= Math.min(few, bits.length - 1)) return; }
}

/* X's own embed, laid over our copy. Only when the address asks (?post=official), because it loads X's script. If that can't load, our copy is still there. */
const ASKED = /[?&]post=official/.test(globalThis.location?.search || ''); let script;
const load = () => script ||= new Promise((ok, no) => document.head.append(Object.assign(document.createElement('script'), { src: 'https://platform.twitter.com/widgets.js', onload: () => window.twttr ? window.twttr.ready(ok) : no(), onerror: no })));
export function official(el, src) {
  const p = $('[data-slot=x-post]', el); if (!ASKED || !p || !src) return; const box = document.createElement('div'); box.className = 'x-real'; p.append(box);
  load().then(t => t.widgets.createTweet(src.id, box, { dnt: true, conversation: 'none', theme: window.THEME?.now || 'dark' })).then(ok => { if (!ok || !box.isConnected) return box.remove(); p.setAttribute('data-real', ''); $('video', p)?.pause(); }).catch(() => box.remove());
}
