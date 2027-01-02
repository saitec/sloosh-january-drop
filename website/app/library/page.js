/* The library: everything you made, brought in, kept or threw out. Projects and the picture editor live beside it. */
import { $, $$, esc, icon, button, round, store, toast, critter } from '../../js/lib.js';
import { head, tabs, picks, press, empty, skeleton, select, sure, menu, hoverFilms } from '../ui.js';
import * as S from '../state.js';
import * as T from './things.js';
import { mount, tall } from './wall.js';
import SPACES from '../../data/spaces.js';
await T.css;
const TABS = [['everything', 'Everything', '#library'], ['projects', 'Projects', '#projects'], ['pictures', 'Pictures', '#library/pictures'], ['films', 'Films', '#library/films'], ['audio', 'Sounds', '#library/audio'], ['uploads', 'Uploads', '#library/uploads'], ['elements', 'Elements', '#library/elements'], ['saved', 'Saved Spaces', '#library/saved'], ['bin', 'Bin', '#library/bin']];
/* a small library has a small row of tabs: the rest are behind More */
const ALL = [...TABS, ['runs', 'Started', '#runs']], FEW = 12, small = () => S.items().length < FEW, tucked = now => small() ? ALL.filter(t => !['everything', 'projects', 'pictures', 'films', 'uploads', now].includes(t[0])) : [];
export const nav = now => tabs(ALL.filter(t => !tucked(now).includes(t)), now, 'Library').replace('</nav>', tucked(now).length ? `<button type="button" data-tabs-more="${now}" aria-haspopup="menu">More</button></nav>` : '</nav>');
document.addEventListener('click', e => { const b = e.target.closest?.('[data-tabs-more]'); if (b) menu(b, tucked(b.dataset.tabsMore).map(([, n, h]) => ['', n, () => { location.hash = h; }]), { label: 'More of the library' }); });
/* on a phone the row of tabs starts at the one you are on */
export const reach = el => { const n = $('.a-tabs', el), a = $('[aria-current]', n); if (a) n.scrollLeft = a.offsetLeft - n.offsetLeft - 16; };
const NAME = Object.fromEntries(TABS.map(([k, n]) => [k, n]));
export const title = (arg, name) => /^shared\//.test(arg) ? 'Shared with you' : name === 'projects' ? 'Projects' : name === 'project' ? T.project(arg)?.name || 'Project' : /^edit\//.test(arg) ? 'Edit' : NAME[arg] && arg !== 'everything' ? NAME[arg] : 'Library';
/* what you searched and sorted stays while you look at something and come back */
const F = { q: '', sort: 'new', model: '', project: '', space: '', status: '', tag: '', fav: false, open: false };
const FRESH = { ...F }; let last = '';

export function render(el, arg, name) {
  if (/^edit\//.test(arg)) return later(el, () => import('./edit.js').then(m => m.render(el, arg.slice(5))));
  if (/^shared\//.test(arg)) return shared(el, arg.slice(7));
  if (!S.signedIn()) { el.innerHTML = `<div class="a-nil">${critter('squirrel')}<h1 class="t-head" tabindex="-1">Your pictures live here.</h1>${button('', 'Sign in', { act: 'door' })}</div>`; const off = S.on('user', () => S.signedIn() && render2()); const render2 = () => { off(); el.replaceChildren(); stop = render(el, arg, name); }; let stop; return () => { off(); stop?.(); }; }
  if (name === 'projects' || name === 'project') return later(el, () => import('./projects.js').then(m => m.render(el, arg, name)));
  return library(el, NAME[arg] ? arg : 'everything');
}
/* a page whose code comes a moment later, and may have been left by then */
function later(el, f) { let stop, gone = false; f().then(s => { stop = s; if (gone) s?.(); }); return () => { gone = true; stop?.(); }; }

function library(el, tab) {
  const sim = S.sim(), offs = []; if (sim || (last && last !== tab)) { Object.assign(F, FRESH, { sort: F.sort }); import('./up.js').then(m => m.close()); } last = tab; if (S.flag('q') != null) Object.assign(F, FRESH, { q: S.flag('q') }); if (S.flag('fav')) Object.assign(F, FRESH, { fav: true, open: true }); pretend(sim);
  const act = tab === 'elements' ? button('plus', 'New element', { act: 'new-el' }) : tab === 'saved' ? button('eye', 'Find more', { href: '#spaces', variant: 'secondary' }) : tab === 'bin' ? button('bin', 'Empty the bin', { act: 'empty', variant: 'secondary' }) : button('add', 'Upload', { act: 'up', variant: 'secondary' });
  el.innerHTML = `<div class="a-page l-page">${head(tab === 'everything' ? 'Library' : NAME[tab], { act })}${nav(tab)}${sim === 'full' ? `<div class="l-full" role="status"><div data-slot="progress" role="progressbar" aria-valuenow="97" aria-label="Room used" style="--h:14px"><div data-slot="progress-indicator" style="width:97%;transform:none"></div></div><b>Nearly full.</b>${button('bin', 'Empty the bin', { href: '#library/bin', size: 'default', variant: 'secondary' })}${button('film', 'Show films', { href: '#library/films', size: 'default', variant: 'ghost' })}</div>` : ''}<div class="l-body"></div></div>`;
  reach(el); const body = $('.l-body', el); let view = null;
  if (sim === 'loading') body.innerHTML = skeleton(14); else if (tab === 'elements') view = elements(body); else if (tab === 'saved') view = saved(body); else view = things(body, tab, el);
  const onclick = e => { const a = e.target.closest('[data-act]')?.dataset.act; if (a === 'up') import('./up.js').then(m => m.ask()); if (a === 'new-el') T.element([]); if (a === 'empty') clearBin(); }; el.addEventListener('click', onclick);
  if (!['saved', 'bin'].includes(tab)) import('./up.js').then(m => { if (el.isConnected) offs.push(m.dropZone(el, () => ({}))); });
  const o = S.flag('open'); if (o) setTimeout(() => el.isConnected && (o === 'picker' ? import('./picker.js').then(m => m.choose({ max: 6 })) : import('./viewer.js').then(m => m.open(o, null, { address: true }))), 60);
  return () => { view?.stop(); offs.forEach(f => f()); };
}
async function clearBin() { const l = S.items({ bin: true }); if (!l.length) return toast('It’s empty already.'); if (await sure(l.length > 1 ? `Delete ${l.length} things for good?` : 'Delete it for good?', { line: 'There is no way back.', yes: 'Empty it', ic: 'bin' })) { S.erase(l.map(i => i.id)); toast('Empty. Feels good.'); } }

const inTab = (tab, i) => ({ everything: i.kind !== 'element', pictures: i.kind === 'image', films: i.kind === 'video', audio: i.kind === 'audio', uploads: i.kind === 'upload' })[tab];
function things(box, tab, page) {
  const bin = tab === 'bin', base = () => S.items({ bin }).filter(i => bin || inTab(tab, i)), uniq = f => [...new Set(base().map(f).filter(Boolean))].sort();
  const match = i => (!F.q || `${i.title} ${i.prompt || ''} ${i.model || ''} ${(i.tags || []).join(' ')}`.toLowerCase().includes(F.q.toLowerCase())) && (!F.model || i.model === F.model) && (!F.project || (F.project === '-' ? !i.project : i.project === F.project)) && (!F.space || i.from === F.space) && (!F.status || i.status === F.status) && (!F.tag || i.tags?.includes(F.tag)) && (!F.fav || i.fav);
  const SORT = { new: ['Newest', (a, b) => b.at - a.at], old: ['Oldest', (a, b) => a.at - b.at], name: ['Name', (a, b) => a.title.localeCompare(b.title)], cost: ['Most credits', (a, b) => (b.cost || 0) - (a.cost || 0)] };
  const on = () => ['model', 'project', 'space', 'status', 'tag', 'fav'].filter(k => F[k]).length;
  box.innerHTML = `<div class="a-bar l-tools"><label class="l-find">${icon('search')}<span class="vh">Search your library</span><input type="search" placeholder="Search" value="${esc(F.q)}"></label>${button('gear', 'Filter', { act: 'filter', size: 'default', variant: 'secondary', attrs: 'aria-expanded="false"' })}${button('sort', SORT[F.sort][0], { act: 'sort', size: 'default', variant: 'ghost', attrs: 'aria-haspopup="menu"' })}<span class="end"><label class="l-size">${icon('grid')}<span data-slot="slider"><span data-slot="slider-track"><span data-slot="slider-range"></span></span><span data-slot="slider-thumb"></span><input type="range" min="90" max="460" step="10" value="${tall()}" aria-label="Size"></span></label>${round('grid', 'Change size', 'size')}${button('check', 'Pick', { act: 'pick', size: 'default', variant: 'secondary' })}</span><div class="l-filter" hidden></div></div><div class="l-in"></div>`;
  const nothing = () => base().length ? `<div class="l-nothing"><p class="t-head">${F.q ? `No “${esc(F.q)}” here.` : 'Nothing fits that.'}</p><div class="duo">${button('x', 'Show everything', { act: 'reset' })}</div></div>` : bin ? stage('mouse', 'Spotless.', '') : ({
    everything: stage('hen', 'Nothing yet.', button('', 'See the free posters', { act: 'free-three' })), pictures: stage('cat-up', 'No pictures yet.', button('pic', 'Make a picture', { href: '#studio/image' })), films: stage('dog-go', 'No films yet.', button('film', 'Make a film', { href: '#studio/video' })), audio: stage('bird', 'Quiet in here.', button('music', 'Make a sound', { href: '#studio/audio' })), uploads: stage('mouse-go', 'Bring something in.', button('add', 'Choose files', { act: 'up' }))
  })[tab];
  const typ = { pictures: 'image', films: 'video', audio: 'audio' }[tab];
  const v = mount($('.l-in', box), { mode: bin ? 'bin' : '', list: () => base().filter(match).sort(SORT[F.sort][1]), jobs: bin || tab === 'uploads' ? null : () => F.q || on() ? [] : S.jobs().filter(j => !typ || [].concat(j.make)[0]?.kind === typ), days: () => ['new', 'old'].includes(F.sort), none: () => { queueMicrotask(tidy); return nothing(); }, onpick: p => { const b = $('[data-act=pick] span', box); if (b) b.textContent = p ? 'Done' : 'Pick'; tidy(); } });
  function tidy() { const has = base().length > 0; const few = base().length < FEW; $('.l-tools', box).hidden = few && !F.q && !on(); $('.l-in', box).classList.toggle('is-few', few); const e = $('[data-act=empty]', page); if (e) e.hidden = !has;  const n = on(), f = $('[data-act=filter] span', box); f.textContent = n ? `Filter (${n})` : 'Filter'; }
  const filters = () => { const f = $('.l-filter', box), b = $('[data-act=filter]', box); f.hidden = !F.open; b.setAttribute('aria-expanded', F.open); if (!F.open) return; const row = (k, l, list) => list.length ? `<label><span>${l}</span>${select('f-' + k, [['', 'Any'], ...list], F[k], `data-f="${k}"`)}</label>` : '';
    f.innerHTML = `${row('model', 'Model', uniq(i => i.model))}${row('project', 'Project', [...S.projects().filter(p => !p.gone).map(p => [p.id, p.name]), ['-', 'In none']])}${row('space', 'From', uniq(i => SPACES.some(s => s.k === i.from) && i.from).map(k => [k, SPACES.find(s => s.k === k).name]))}${row('status', 'Status', T.STATUS)}${row('tag', 'Tag', [...new Set(base().flatMap(i => i.tags || []))].sort())}<button type="button" data-slot="toggle" data-act="only-fav" aria-pressed="${F.fav}" data-state="${F.fav ? 'on' : 'off'}">${icon('heart')}Favourites</button>${on() ? button('x', 'Clear', { act: 'reset', size: 'default', variant: 'ghost' }) : ''}`; };
  filters(); tidy(); const rng = $('.l-size input', box); T.slid(rng); rng.oninput = () => { store.set('lib-tall', +rng.value); T.slid(rng); v.size(); };
  let t; $('.l-find input', box).addEventListener('input', e => { clearTimeout(t); t = setTimeout(() => { F.q = e.target.value.trim(); v.draw(); }, 90); });
  box.addEventListener('change', e => { const k = e.target.dataset?.f; if (k) { F[k] = e.target.value; filters(); v.draw(); tidy(); $(`#f-${k}`, box)?.focus(); } });
  box.addEventListener('click', e => { const b = e.target.closest('[data-act]'), a = b?.dataset.act; if (a === 'filter') { F.open = !F.open; filters(); } if (a === 'only-fav') { F.fav = !F.fav; filters(); v.draw(); tidy(); $('[data-act=only-fav]', box).focus(); } if (a === 'reset') { const open = F.open; Object.assign(F, FRESH, { open, sort: F.sort }); $('.l-find input', box).value = ''; filters(); v.draw(); tidy(); }
    if (a === 'sort') menu(b, Object.entries(SORT).map(([k, [n]]) => ['', n, () => { F.sort = k; $('span', b).textContent = n; v.draw(); }, k === F.sort ? 'on' : '']), { label: 'Sort' }); if (a === 'pick') v.on ? v.clear() : v.pick(); if (a === 'size') { const s = [96, 150, 240], n = s[(s.findIndex(x => x >= tall()) + 1) % 3]; store.set('lib-tall', n); v.size(); } });
  return { stop: () => { v.stop(); clearTimeout(t); } };
}
export const stage = (who, line, acts) => `<div class="l-stage0"><h2 class="t-head">${line}</h2>${acts ? `<div class="duo">${acts}</div>` : ''}${critter(who)}</div>`;
export const cap = (i, name, line, more = '', href = '') => `<figure class="l-capt" style="--r:${i.r || 1}" data-id="${i.id || i.k}">${href ? `<a href="${href}"` : '<button type="button"'} class="pic" aria-label="${esc(name)}"><img src="${esc(i.src)}" alt="" loading="lazy">${i.film ? `<video data-hover="${esc(i.film)}" muted loop playsinline preload="none"></video>` : ''}</${href ? 'a' : 'button'}><figcaption><b>${esc(name)}</b><small>${line}</small>${more}</figcaption></figure>`;

function elements(box) {
  let of = 'all', q = ''; const m = import('./elements.js');
  box.innerHTML = `<div class="a-bar l-tools"><label class="l-find">${icon('search')}<span class="vh">Search elements</span><input type="search" placeholder="Search"></label>${picks([['all', 'All'], ['person', 'People'], ['product', 'Products'], ['style', 'Styles'], ['place', 'Places']], of, 'of', 'Kind')}</div><div class="l-in"></div>`; const w = $('.l-in', box); hoverFilms(w);
  const draw = async () => { const { pics, usedIn } = await m, all = S.items({ kind: 'element' }), l = all.filter(i => (of === 'all' || i.of === of) && `${i.title} ${i.line || ''} ${T.tagOf(i)}`.toLowerCase().includes(q)); $('.l-tools', box).hidden = !all.length;
    w.innerHTML = l.length ? `<div class="l-caps is-big">${l.map(i => { const n = usedIn(i).length, p = pics(i).length; return cap(i, '@' + T.tagOf(i), i.line ? esc(i.line) : `${p > 1 ? `${p} pictures, ` : ''}${n ? `${p > 1 ? 'used' : 'Used'} ${n === 1 ? 'once' : n + ' times'}` : p > 1 ? 'not used yet' : 'Not used yet'}`); }).join('')}${of === 'all' && !q ? `<button type="button" class="l-newel" data-act="new-el">${icon('plus')}<b>New element</b></button>` : ''}</div>` : all.length ? `<div class="l-nothing"><p class="t-head">${q ? `No @${esc(q)} here.` : 'None of those yet.'}</p><div class="duo">${button('plus', 'Make one', { act: 'mk-of' })}</div></div>` : stage('fish-up', 'Name it once. Use it forever.', button('plus', 'New element', { act: 'new-el' })); };
  box.addEventListener('click', e => { const o = e.target.closest('[data-of]'), c = e.target.closest('.l-capt'); if (o) { of = o.dataset.of; press(box, 'of', of); draw(); } if (c) T.openElement(c.dataset.id); if (e.target.closest('[data-act=mk-of]')) T.element([], { of: of === 'all' ? 'person' : of }); });
  $('.l-find input', box).oninput = e => { q = e.target.value.trim().toLowerCase().replace(/^@/, ''); draw(); }; const off = S.on('items', draw); draw(); return { stop: off };
}
function saved(box) {
  const draw = () => { const l = S.favs().map(k => SPACES.find(s => s.k === k)).filter(Boolean); box.innerHTML = l.length ? `<div class="l-caps is-big">${l.map(s => cap({ k: s.k, r: s.r, src: `media/${s.m}.webp`, film: s.film ? `media/${s.m}.mp4` : '' }, s.name, esc(s.line), round('heart', `Let go of ${esc(s.name)}`, 'unsave', 'aria-pressed="true"'), `#space/${s.k}`)).join('')}</div>` : stage('dog', 'Nothing buried here.', button('eye', 'Find a Space', { href: '#spaces' })); };
  hoverFilms(box); box.addEventListener('click', e => { if (!e.target.closest('[data-act=unsave]')) return; const k = e.target.closest('.l-capt').dataset.id; S.fav(k); toast('Let go.', ['Undo', () => S.fav(k)]); }); const off = S.on('favs', draw); draw(); return { stop: off };
}

/* what someone sees when they open your link. The owner may be signed out in this browser, so it reads the shelf itself. */
function shared(el, id) {
  pretendShare(id);
  const i = (store.get('items', null) || S.allItems()).find(x => x.id === id), sh = i?.share, shut = (who, line, more = '') => { el.innerHTML = `<div class="a-stage">${empty(who, line, button('eye', 'See the work', { href: '#home' }), more)}</div>`; };
  if (!i || i.bin) return shut('squirrel', 'Nothing buried here.'); if (!sh?.on) return shut('cat-shy', 'This one’s private.'); if (sh.who === 'team' && !S.user()?.team) return shut('dog-shy', 'Only their team can see this.', 'Sign in with your work email.');
  const t = T.typeOf(i), again = `#studio/${t}?again=${i.id}`; el.innerHTML = `<div class="l-shared"><div class="l-shared-p">${t === 'video' ? `<video src="${esc(i.film || '')}" poster="${esc(i.src)}" controls muted loop playsinline></video>` : t === 'audio' ? `<div class="l-hear">${T.wave(i.id, 90)}</div><audio src="${esc(T.soundOf(i))}" controls></audio>` : `<img src="${esc(i.src)}" alt="${esc(i.title)}">`}</div><div class="l-shared-t"><h1 class="t-head" tabindex="-1">${esc(i.title)}</h1>${sh.prompt !== false && i.prompt ? `<p class="t-body">${esc(i.prompt)}</p>` : ''}<div class="duo">${S.signedIn() ? button('again', 'Make my own', { href: again }) : button('', 'Make my own', { act: 's-own' })}${button('save', 'Download', { act: 's-save', variant: 'secondary' })}</div></div></div>`;
  $('[data-act=s-save]', el).onclick = () => T.downloadOne(i);
  $('[data-act=s-own]', el)?.addEventListener('click', () => S.gate(0, { then: () => { location.hash = again; } }));
}

/* ---- the states an address can ask for ---- */
export function pretendShare(id) { if (S.sim() === 'shared' && S.item(id)) S.change(id, { share: { on: true, who: S.flag('who') || 'link' } }); if (S.sim() === 'private' && S.item(id)) S.change(id, { share: { on: false } }); }
function pretend(sim) {
  if (sim !== 'long') { const l = S.allItems().filter(i => i.long).map(i => i.id); if (l.length) S.erase(l); }
  if (sim === 'long' && !S.allItems().some(i => i.long)) { const l = SPACES.filter(s => s.m); for (let n = 0; n < 160; n++) { const s = l[n * 7 % l.length]; S.add({ kind: s.film ? 'video' : 'image', src: `media/${s.m}.webp`, film: s.film ? `media/${s.m}.mp4` : null, r: s.r, title: s.name, prompt: s.line, model: s.model || 'Nano Banana 3', cost: 1, from: s.k, at: Date.now() - n * 9e6, long: 1 }); } }
  if (sim === 'making') S.start({ where: 'library', title: 'Sequins at midnight', cost: 0, secs: 9, make: { kind: 'image', src: 'media/sequin.webp', r: .75, prompt: 'Sequins at midnight, one hard flash.', model: 'Nano Banana 3' } });
  if (sim === 'making' && S.flag('then') === 'stop') { const j = S.jobs('library')[0]; setTimeout(() => j && S.stop(j.id), 1200); }
  const F2 = (n, t, more) => Object.assign(new File(['x'], n, { type: t }), more), up = (l, o) => setTimeout(() => import('./up.js').then(m => m.upload(l, o)), 300);
  if (sim === 'badfile') up([F2('brief.pdf', 'application/pdf'), F2('holiday.mov', 'video/quicktime', { big: 1 }), F2('torn.png', 'image/png')]); if (sim === 'failed') up([F2('poster.png', 'image/png')], { bad: 'The line dropped.' });
  if (sim === 'binned' && !S.items({ bin: true }).length) S.change(S.items().filter(i => i.kind !== 'element').slice(3, 7).map(i => i.id), { bin: Date.now() });
}
