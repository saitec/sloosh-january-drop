/* Search: everything at once, as you type. Arrows walk it, Enter opens it. */
import { $, $$, esc, icon, button, toast } from '../../js/lib.js';
import { open } from '../ui.js';
import * as S from '../state.js';
import { find, meant, recent, remember, forgetOne, TYPES } from './find.js';
import { empty, tile, rows, play, still, plain } from './bits.js';
const TRY = ['shoes', 'rain', 'jewellery', 'paper', 'red', 'words in the picture'];
export function render(el, arg) {
  let q = arg || '', only = '', T = 0; const sim = S.sim();
  el.innerHTML = `<div class="x-search"><h1 class="vh" tabindex="-1">Search</h1><label class="x-ask1">${icon('search')}<span class="vh">Search everything</span><input id="sq" type="search" autocomplete="off" spellcheck="false" enterkeyhint="search" placeholder="Looking for…" value="${esc(q)}" aria-controls="found">${`<button type="button" data-slot="button" data-variant="ghost" data-size="icon" data-act="x-empty" aria-label="Clear">${icon('x')}</button>`}</label><div class="x-kinds"></div><p class="vh" role="status"></p><div id="found"></div></div>`;
  const i = $('#sq', el), box = $('#found', el), kinds = $('.x-kinds', el), said = $('[role=status]', el);
  const line = x => `<a class="x-hit" href="${x.href}"${x.id ? ` data-mine="${x.id}"` : ''}>${x.img || x.m ? `<img src="${x.img || `media/${x.m}.webp`}" alt="" loading="lazy">` : ''}<b>${esc(x.title)}</b><small>${esc(x.note || '')}</small></a>`;
  const draw = () => {
    still(box); $('[data-act=x-empty]', el).hidden = !q; const l = sim === 'empty' && q ? [] : find(q);
    if (sim === 'loading') { kinds.innerHTML = ''; box.innerHTML = `<div class="x-looking" role="status"><i></i><i></i><p class="t-title">Looking.</p></div>`; return; }
    if (sim === 'failed') { kinds.innerHTML = ''; box.innerHTML = empty('mouse-wow', 'We lost our glasses.', button('again', 'Look again', { act: 'x-plain' })); return; }
    if (!q) {
      kinds.innerHTML = ''; const r = recent(); said.textContent = '';
      box.innerHTML = `<div class="x-start">${r.length ? `<section><h2 class="t-title">You looked for</h2>${r.map(x => `<div><button type="button" data-q="${esc(x)}">${esc(x)}</button><button type="button" data-slot="button" data-variant="ghost" data-size="icon" data-forget="${esc(x)}" aria-label="Forget ${esc(x)}">${icon('x')}</button></div>`).join('')}</section>` : ''}<section><h2 class="t-title">Try one</h2>${TRY.map(x => `<div><button type="button" data-q="${x}">${x[0].toUpperCase() + x.slice(1)}</button></div>`).join('')}</section>${r.length ? '' : `<section><h2 class="t-title">Or wander</h2>${[['The looks', 'templates'], ['The models', 'models'], ['The people', 'creator'], ['The contests', 'contests'], ['The docs', 'docs'], ['Your library', 'library']].map(([n, h]) => `<div><a href="#${h}">${n}</a></div>`).join('')}</section>`}</div>`; return;
    }
    const has = TYPES.map(([k, n]) => [k, n, l.filter(x => x.type === k)]).filter(x => x[2].length); if (only && !has.some(x => x[0] === only)) only = '';
    kinds.innerHTML = has.length > 1 ? `<div class="x-words" role="group" aria-label="Show">${[['', 'Everything', l], ...has].map(([k, n, g]) => `<button type="button" data-only="${k}" aria-pressed="${only === k}">${n} ${g.length}</button>`).join('')}</div>` : '';
    said.textContent = l.length ? `${l.length} found` : 'Nothing found';
    if (!l.length) { const m = meant(q); box.innerHTML = empty('squirrel', m ? `Did you mean <button type="button" class="x-meant" data-q="${esc(m)}">${esc(m)}</button>?` : 'Dug everywhere. Nothing.', m ? '' : button('wand', 'Make it instead', { href: '#studio/image?prompt=' + encodeURIComponent(q) })); return; }
    box.innerHTML = has.filter(x => !only || x[0] === only).map(([k, n, g]) => { const wide = k === 'space' || (k === 'look' && only), cap = only ? 60 : wide ? 8 : 6;
      return `<section><h2 class="t-title">${n}${g.length > cap && !only ? `<button type="button" data-slot="button" data-variant="ghost" data-size="sm" data-only="${k}">${icon('next')}<span>All ${g.length}</span></button>` : ''}</h2>${wide ? rows(g.slice(0, cap), x => tile(x)) : `<div class="x-hits">${g.slice(0, cap).map(line).join('')}</div>`}</section>`; }).join('');
    play(box);
  };
  const set = (v, keep) => { q = v; if (!keep) i.value = v; history.replaceState(null, '', '#search' + (v ? '/' + encodeURIComponent(v) : '')); draw(); clearTimeout(T); T = setTimeout(() => remember(v), 1500); };
  i.oninput = () => set(i.value.trim(), 1);
  const stops = () => $$('a,#found button:not([data-forget])', box).filter(x => x.offsetParent);
  el.addEventListener('keydown', e => {
    const at = document.activeElement, l = stops(), a = $("a", box);
    if (at === i) { if (e.key === 'ArrowDown' && l[0]) { e.preventDefault(); (a || l[0]).focus(); } if (e.key === 'Enter' && l[0]) { e.preventDefault(); remember(q); (a || l[0]).click(); } if (e.key === 'Escape' && q) { e.preventDefault(); set(''); } return; }
    const n = l.indexOf(at); if (n < 0) return; if (e.key === 'Escape') { i.focus(); return; } if (/^[a-z0-9]$/i.test(e.key) && !e.metaKey && !e.ctrlKey) { i.focus(); return; }
    if (/^Arrow(Right|Left)$/.test(e.key)) { e.preventDefault(); (l[n + (e.key === 'ArrowRight' ? 1 : -1)] || (n ? at : i)).focus(); }
    if (/^Arrow(Down|Up)$/.test(e.key)) { e.preventDefault(); const r = at.getBoundingClientRect(), x = r.left + r.width / 2, dn = e.key === 'ArrowDown'; let best = 1e9, to; for (const o of l) { const b = o.getBoundingClientRect(), gap = dn ? b.top - r.bottom : r.top - b.bottom; if (o === at || gap < -8) continue; const d = gap * 3 + Math.max(0, b.left - x, x - b.right); if (d < best) { best = d; to = o; } } (to || (dn ? at : i)).focus(); }
  });
  el.addEventListener('click', e => {
    const b = e.target.closest('button,a'); if (!b) return; const d = b.dataset;
    if (d.q) { set(d.q); i.focus(); } if (d.only != null) { only = d.only; draw(); scrollTo({ top: 0 }); } if (d.act === 'x-empty') { set(''); i.focus(); } if (d.act === 'x-plain') plain();
    if (d.forget) { forgetOne(d.forget); draw(); toast('Forgotten.', ['Undo', () => { remember(d.forget); if (!q) draw(); }]); }
    if (d.mine) { e.preventDefault(); e.stopPropagation(); open(d.mine).catch(() => { location.hash = 'library'; }); } if (b.matches('#found a')) remember(q);
  });
  draw(); setTimeout(() => i.focus({ preventScroll: true })); return () => { clearTimeout(T); still(box); };
}
