/* The search page: what was looked for, then the ideas, three across like the front page, then everything else that fits.
   The field is the one in the header, which opens app/explore/palette.js. */
import { $, $$, esc, button } from '../../js/lib.js';
import { search, FEED, has, wordsOf, title } from '../../js/spaces.js';
import { rowsFor, phone } from '../../js/feed.js';
import { open, empty } from '../ui.js';
import * as S from '../state.js';
import { find, meant, remember, TYPE } from './find.js';
import { play, still, plain } from './bits.js';
const TRY = ['shoes', 'rain', 'jewellery', 'paper', 'food', 'red'], to = q => '#search/' + encodeURIComponent(q);
const line = x => `<a class="x-hit" href="${x.href}"${x.id ? ` data-mine="${x.id}"` : ''}>${x.img || x.m ? `<img src="${esc(x.img || `media/${x.m}.webp`)}" alt="" loading="lazy">` : ''}<b>${esc(x.title)}</b><small>${TYPE[x.type]}</small></a>`;
export function render(el, q) {
  const sim = S.sim(), ideas = sim === 'empty' ? [] : q ? search(q) : FEED, more = (q && sim !== 'empty' ? find(q) : []).filter(x => !ideas.length || x.type === 'mine' || wordsOf(q).every(v => has(x.title.toLowerCase(), v))), none = q && !ideas.length && !more.length; let narrow = phone();
  const state = sim === 'loading' ? '<div class="x-looking" role="status"><i></i><i></i><p class="t-title">Looking.</p></div>' : sim === 'failed' ? empty('mouse-wow', 'We lost our glasses.', button('again', 'Look again', { act: 'x-plain' })) : '';
  const nothing = () => { const m = meant(q); return empty('squirrel', `Nothing for “${esc(q)}” yet.`, button('', 'See everything', { href: '#home' }), m ? `Did you mean <a class="x-meant" href="${to(m)}">${esc(m)}</a>?` : ''); };
  const words = q ? '' : `<nav class="x-first" aria-label="Try one">${TRY.map(x => `<a href="${to(x)}">${x[0].toUpperCase() + x.slice(1)}</a>`).join('')}</nav>`;
  const others = more.length ? `<section><h2 class="t-title">${ideas.length ? 'Also found' : 'Found'}</h2><div class="x-hits">${more.map(line).join('')}</div></section>` : '';
  /* the words are said once: here, or in the sentence that says there is nothing */
  el.innerHTML = `<div class="x-search"><h1 class="${none && !state ? 'vh' : 't-head'}" tabindex="-1">${q ? esc(q) : 'Search'}</h1>${words}<p class="vh" role="status">${none ? 'Nothing found' : q ? `${ideas.length + more.length} found` : ''}</p><div id="found">${state || (none ? nothing() : `<div class="x-rows"></div>${others}`)}</div></div>`;
  const rows = $('.x-rows', el), draw = () => { still(rows); rows.innerHTML = rowsFor(ideas, { inOrder: !!q, done: s => q && wordsOf(q).every(v => has(s.done.alt.toLowerCase(), v) && !has(`${s.alt || ''} ${title(s)}`.toLowerCase(), v)) }); play(rows); }, size = () => { if (narrow !== phone()) { narrow = phone(); draw(); } };
  if (rows) { draw(); addEventListener('resize', size); }
  if (q && !none) remember(q);
  el.addEventListener('click', e => {
    if (e.target.closest('[data-act=x-plain]')) return plain();
    const a = e.target.closest('[data-mine]'); if (!a) return;
    e.preventDefault(); e.stopPropagation(); open(a.dataset.mine).catch(() => { location.hash = 'library'; });
  });
  /* the arrows walk what was found, as they do on the front page */
  el.addEventListener('keydown', e => {
    const at = document.activeElement, l = $$('#found a', el), n = l.indexOf(at); if (n < 0 || !/^Arrow/.test(e.key)) return;
    e.preventDefault(); let next = e.key === 'ArrowRight' ? l[n + 1] : e.key === 'ArrowLeft' ? l[n - 1] : null;
    if (/Up|Down/.test(e.key)) {
      const r = at.getBoundingClientRect(), x = r.left + r.width / 2, down = e.key === 'ArrowDown'; let best = 1e9;
      for (const o of l) { const b = o.getBoundingClientRect(), gap = down ? b.top - r.bottom : r.top - b.bottom; if (o === at || gap < -40) continue; const d = gap * 3 + Math.max(0, b.left - x, x - b.right); if (d < best) { best = d; next = o; } }
    }
    next?.focus({ preventScroll: true }); next?.scrollIntoView({ block: 'center', behavior: 'instant' });
  });
  return () => { removeEventListener('resize', size); if (rows) still(rows); };
}
