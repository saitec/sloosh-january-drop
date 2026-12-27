/* All the Spaces. The address carries the kind, the words and the filters, so Back brings you to the same place. */
import { $, $$, esc, icon, button, round, credits, critter, toast } from '../../js/lib.js';
import * as films from '../../js/films.js';
import { empty, skeleton, menu, S } from '../ui.js';
import { SPACES, CATS } from './data.js';
import * as R from './engine.js';
const SORTS = [['', 'Our picks'], ['new', 'Newest'], ['name', 'A to Z'], ['less', 'Fewest credits'], ['more', 'Most credits']];
const PRICE = [['', 'Any price'], ['5', 'Up to 5'], ['20', 'Up to 20'], ['99', 'Over 20']], KINDS = [['', 'Pictures and films'], ['pic', 'Pictures'], ['film', 'Films']];
const MODELS = [['', 'Any model'], ...[...new Set(SPACES.flatMap(s => s.models))].map(m => [m, m])];
const text = new Map(SPACES.map(s => [s.k, [s.name, s.line, s.by, ...s.models, ...s.cats.map(c => CATS.find(x => x[0] === c)?.[1])].join(' ').toLowerCase()]));
export function render(el, cat) {
  const f = { q: S.flag('q') || '', sort: S.flag('sort') || '', kind: S.flag('kind') || '', model: S.flag('model') || '', price: S.flag('price') || '', kept: S.flag('kept') ? '1' : '' }, sim = S.sim();
  if (cat && !CATS.some(c => c[0] === cat)) { el.innerHTML = `<div class="a-stage" data-theme="yellow">${empty('squirrel', 'No such shelf.', button('eye', 'See all Spaces', { href: '#spaces' }))}</div>`; return; }
  const query = (more = {}) => { const p = new URLSearchParams(Object.entries({ ...f, ...more }).filter(([, v]) => v)); return p.size ? '?' + p : ''; }, addr = (c, more) => '#spaces' + (c ? '/' + c : '') + query(more);
  const find = (c = cat) => { const w = f.q.toLowerCase().split(/\s+/).filter(Boolean), favs = S.favs(); let l = SPACES.filter(s => (!c || s.cats.includes(c)) && w.every(x => text.get(s.k).includes(x)) && (!f.kind || (f.kind === 'film') === s.film) && (!f.model || s.models.includes(f.model)) && (!f.price || (f.price === '99' ? s.from > 20 : s.from <= +f.price)) && (!f.kept || favs.includes(s.k))); const by = { new: (a, b) => b.i - a.i, name: (a, b) => a.name.localeCompare(b.name), less: (a, b) => a.from - b.from, more: (a, b) => b.from - a.from }[f.sort]; return by ? l.sort(by) : l; };
  el.innerHTML = `<div class="a-page sp-list"><header class="sp-hd"><h1 class="t-shout" tabindex="-1">${cat ? CATS.find(c => c[0] === cat)[1] : 'Pick one.<br>Fill it in.'}</h1><label class="sp-find">${icon('search')}<input type="search" value="${esc(f.q)}" placeholder="Jackets, sofas, ninjas" aria-label="Search Spaces" autocomplete="off"></label></header><div class="sp-now"></div>
    <nav class="a-tabs" aria-label="Kinds"></nav><div class="a-bar sp-fil"></div><div class="sp-res" aria-live="polite"></div></div>`;
  const res = $('.sp-res', el), i = $('.sp-find input', el);
  const now = () => { const l = R.runs().filter(R.open).slice(0, 3), b = $('.sp-now', el), h = l.map(r => `<a href="#run/${r.id}"><i style="--p:${Math.round(R.part(r) * 100)}%"></i><b>${esc(SPACES.find(s => s.k === r.k).name)}</b><span>${r.state === 'asking' ? 'Needs a yes' : r.state === 'waiting' ? 'In line' : Math.round(R.part(r) * 100) + '%'}</span></a>`).join(''); if (b && b._h !== h) { b._h = h; b.innerHTML = h; } };
  const filt = () => { $('.sp-fil', el).innerHTML = [['kind', KINDS], ['model', MODELS], ['price', PRICE]].map(([k, l]) => { const n = l.find(x => x[0] === f[k]) || l[0]; return `<button type="button" data-slot="button" data-variant="${f[k] ? 'default' : 'secondary'}" data-size="default" data-fil="${k}" aria-haspopup="menu">${n[1]}${icon('down')}</button>`; }).join('') + `<button type="button" data-slot="button" data-variant="${f.kept ? 'default' : 'secondary'}" data-size="default" data-kept aria-pressed="${!!f.kept}">${icon('heart')}<span>Kept</span></button><span class="end"><button type="button" data-slot="button" data-variant="ghost" data-size="default" data-fil="sort" aria-haspopup="menu">${icon('sort')}<span>${SORTS.find(x => x[0] === f.sort)[1]}</span></button></span>`; $('.a-tabs', el).innerHTML = CATS.map(([k, n]) => `<a href="${addr(k)}"${k === cat ? ' aria-current="page"' : ''}>${n}</a>`).join(''); };
  const card = s => `<article class="sp-c" style="--r:${s.r}"><a href="#spaces/open/${s.k}" class="t"${s.film ? ` data-film="${s.m}"` : ''}><span class="pic"><img src="media/${s.m}.webp" alt="" loading="lazy" decoding="async"></span><b>${esc(s.name)}</b></a><div class="sp-c-f">${credits(s.from)}<small>${esc(s.line)}</small><button type="button" data-fav="${s.k}" aria-pressed="${S.favs().includes(s.k)}" aria-label="Keep ${esc(s.name)}">${icon('heart')}</button></div></article>`;
  const draw = () => {
    films.forget(res); if (sim === 'loading') { res.innerHTML = skeleton(12); return; }
    const l = sim === 'empty' ? [] : find();
    if (!l.length) { const any = Object.values(f).some(Boolean); res.innerHTML = `<div class="a-stage" data-theme="yellow">${f.kept && !f.q ? empty('cat-shy', 'Nothing kept yet.', button('eye', 'See all Spaces', { act: 'l-clear' }), 'Press the heart on one.') : empty('squirrel', f.q ? `Nobody made “${esc(f.q.slice(0, 24))}” yet.` : 'Nothing here.', `<div class="duo">${button('plus', 'Make it yourself', { href: '#new-space' })}${any || cat ? button('x', 'Clear everything', { act: 'l-clear', variant: 'outline' }) : ''}</div>`)}</div>`; return; }
    const own = `<a class="sp-c sp-own" data-theme="yellow" style="--r:1.15" href="#new-space"><b>Make<br>your own.</b>${critter('dog-up')}</a>`, h = l.map(card); if (!f.q && !f.kept && l.length > 7) h.splice(6, 0, own); res.innerHTML = `<div class="sp-wall">${h.join('')}</div>`; films.watch(res);
  };
  const set = more => { Object.assign(f, more); history.replaceState(null, '', addr(cat)); filt(); draw(); };
  const again = $('.sp-fil', el);
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const k = b.dataset.fil;
    if (k) return void menu(b, ({ kind: KINDS, model: MODELS, price: PRICE, sort: SORTS })[k].map(([v, n]) => ['', n, () => { set({ [k]: v }); $(`[data-fil=${k}]`, again)?.focus(); }, f[k] === v ? 'on' : '']), { label: 'Pick one' });
    if ('kept' in b.dataset) { set({ kept: f.kept ? '' : '1' }); $('[data-kept]', again).focus(); }
    if (b.dataset.fav) { const on = S.fav(b.dataset.fav); b.setAttribute('aria-pressed', on); if (!on) toast('Let go.', ['Undo', () => { S.fav(b.dataset.fav); el.isConnected && draw(); }]); if (f.kept) draw(); }
    if (b.dataset.act === 'l-clear') { if (cat) location.hash = 'spaces'; else { i.value = ''; set({ q: '', sort: '', kind: '', model: '', price: '', kept: '' }); i.focus(); } }
  });
  i.addEventListener('input', () => set({ q: i.value.trim() })); i.addEventListener('keydown', e => { if (e.key === 'Escape' && i.value) { i.value = ''; set({ q: '' }); } if (e.key === 'Enter') $('.sp-c a,.sp-c', res)?.focus(); });
  filt(); draw(); now(); films.sleep(false); const off = R.on(now); return () => { off(); films.forget(el); films.sleep(true); };
}
