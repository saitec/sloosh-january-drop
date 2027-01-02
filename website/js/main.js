/* Starts the site: which page shows, moving between pages and coming back to the same place, presses and keys. Pages load when they are needed. */
import { $, $$, still, store, idle, need, sheet, log, toast, leave, settled } from './lib.js';
import * as films from './films.js';
import * as home from './home.js';
import { DECK, find } from './spaces.js';
import * as S from '../app/state.js';
import MORE from '../app/routes.js';
import * as frame from '../app/frame.js';
import { apply as looks } from '../app/account/look.js';

const PAGES = { space: () => import('./space.js'), create: () => import('./create.js'), connect: () => import('./connect.js'), school: () => import('./people.js'), hire: () => import('./people.js'), ...Object.fromEntries(['drop', 'chat', 'skills', 'warehouse', 'coins', 'shell'].map(k => [k, () => Promise.all([import(`./${k}.js`), sheet('../drop.css')]).then(([m]) => m)])), system: () => Promise.all([import('./system.js'), sheet('../system.css')]).then(([m]) => m), ...MORE };
PAGES.plans = () => MORE.pricing().then(m => ({ render: (el, arg) => m.render(el, arg, 'pricing'), title: arg => m.title?.(arg, 'pricing') })); /* one page answers both */
/* addresses that need someone signed in: what shows behind the door, and where closing it goes */
const GATED = { door: 'home', settings: 'home', warehouse: 'home', welcome: 'home', hello: 'home', pay: 'pricing' };
/* which link in the header is lit */
const HOMES = { door: 'home', space: 'home', search: 'home', spaces: 'home', templates: 'home', models: 'home', contests: 'home', creator: 'home', events: 'home', school: 'home', hire: 'home', drop: 'home', studio: 'create', 'new-space': 'create', influencer: 'create', avatar: 'create', calypso: 'create', tools: 'create', plugins: 'create', projects: 'library', project: 'library', runs: 'library', run: 'library', settings: 'you', warehouse: 'you', connect: 'you', skills: 'you', chat: 'you', coins: 'you', docs: 'you' };
const homeEl = $('#home'), page = $('#page'), root = document.documentElement;
const START = root.dataset.start || 'home'; /* the page you get with no # */
let now = '', cleanup = null, clicked = null, turn = 0, drawnIn = null, visited = 1, entering = false, shownAt = null;

/* #name/arg?state */
const plain = t => { try { return decodeURIComponent(t); } catch { return t; } }; /* a stray % is only a stray % */
const parse = () => { const [path, query = ''] = (location.hash.slice(1) || START).split('?'), [name, ...rest] = plain(path || START).split('/'); return { name: name === 'home' || name === 'door' || PAGES[name] ? name : 'lost', arg: rest.join('/'), query, was: name }; };
const mark = name => { const at = /^(pricing|plans)$/.test(name) ? S.signedIn() ? 'you' : 'plans' : HOMES[name] || name; $$('[data-nav]').forEach(a => a.dataset.nav === at ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')); };
const openDoor = o => import('./door.js').then(m => m.openDoor(o)), device = () => import('./device.js');

/* ---------- where you were ---------- */
/* Every step of history keeps how far down the page was and the tile that was pressed. Written while the page is showing, never as it changes. */
function keepPlace(k) { if (location.hash === shownAt && !root.hasAttribute('data-moving')) history.replaceState({ ...history.state, in: 1, y: Math.round(scrollY), k: k ?? history.state?.k }, ''); }
let stop; addEventListener('scroll', () => { root.toggleAttribute('data-stuck', scrollY > 8); clearTimeout(stop); stop = setTimeout(keepPlace, 150); }, { passive: true });
const pressed = e => { if (!homeEl.hidden && homeEl.contains(e.target)) keepPlace(e.target.closest?.('[data-k]')?.dataset.k); };
document.addEventListener('pointerdown', pressed, { capture: true, passive: true }); document.addEventListener('keydown', e => { if (e.key === 'Enter') pressed(e); }, true);
const jump = y => scrollTo({ top: y, behavior: 'instant' });
/* the page may still be growing: try again until it is tall enough, or the person scrolls */
function restore(y) {
  jump(y); if (scrollY >= y - 4) return;
  const grow = new ResizeObserver(() => { jump(y); if (scrollY >= y - 4) end(); }), end = () => { grow.disconnect(); ['wheel', 'touchstart', 'keydown'].forEach(t => removeEventListener(t, end)); };
  grow.observe(document.body); ['wheel', 'touchstart', 'keydown'].forEach(t => addEventListener(t, end, { passive: true })); setTimeout(end, 2000);
}
/* where the feed starts just under the header, or under the words where they stick */
const sticks = () => getComputedStyle($('.words')).position === 'sticky', feedY = () => Math.max(0, $('#feed').getBoundingClientRect().top + scrollY - $('.top').offsetHeight - (sticks() ? $('.words').offsetHeight : 0));

/* ---------- moving between pages ---------- */
async function route({ keep = false } = {}) {
  let { name, arg, query, was: asked } = parse(); const key = name + '/' + arg + '?' + query, me = ++turn; if (key === now) return;
  if (asked === 'find') { location.replace('#search/' + encodeURIComponent(arg)); return; }
  entering = true; S.enter(query); entering = false; const q = new URLSearchParams(query);
  if (name === 'door' && S.signedIn() && !q.get('at')) { location.replace('#home'); return; }
  const gate = name === 'door' || !S.signedIn() && GATED[name] ? GATED[name] : '', show = gate || name; if (gate) arg = '';
  const first = !now, before = now.split('/')[0], lastPiece = before === 'space' ? now.slice(6).split('?')[0] : '', isHome = show === 'home';
  const from = clicked, back = !first && !!history.state?.in, place = history.state, stood = scrollY; clicked = null;
  const mod = isHome ? null : await PAGES[show]().catch(e => { console.error(e); return null; }); if (me !== turn) return;
  if (!isHome && !mod) {
    /* no way to fetch it: stay on the page that is showing. Broken is for a page that came and fell over */
    const off = !navigator.onLine || root.hasAttribute('data-offline'); if (!off && show !== 'broken' && await PAGES.broken().catch(() => null)) { location.hash = 'broken'; return; }
    if (me !== turn) return; toast(off ? 'You’re offline. Try again when you’re back.' : 'That page didn’t load. Try again.'); if (now) return history.replaceState(history.state, '', shownAt); location.replace('#home'); return;
  }
  root.toggleAttribute('data-moving', true); if (!first) delete root.dataset.fresh;
  if (!keep) $$('dialog[open]').forEach(d => d.close('left'));
  const swap = () => {
    const end = cleanup; cleanup = null; Promise.resolve(end).then(f => typeof f === 'function' && f()); films.sleep(!isHome);
    root.classList.remove('elsewhere'); homeEl.hidden = !isHome; page.hidden = isHome; root.dataset.page = show; drawnIn = S.signedIn(); shownAt = location.hash; mark(name === 'door' ? 'home' : show); frame.header();
    if (isHome) {
      page.replaceChildren(); home.show('home', arg);
      if (back && place.y != null) restore(place.y); else if (from?.dataset.w != null) { const y = feedY(); jump(sticks() ? Math.min(stood, y) : y); } /* where the words scroll away, what they show comes up under the header */ else jump(arg ? feedY() : 0);
    } else { const el = document.createElement('div'); el.className = 'p p-' + show; page.replaceChildren(el); cleanup = mod.render(el, arg, show) || null; back && place.y ? restore(place.y) : jump(0); }
    document.title = isHome ? 'Sloosh. Great ideas done for you.' : (mod.title?.(arg, show) || '') + ' · Sloosh'; root.toggleAttribute('data-stuck', scrollY > 8);
  };
  now = key;
  /* the tile grows into its page, and shrinks back into its place */
  const grow = isHome ? null : show === 'space' && from?.querySelector('.pic'), big = () => $('.device-shot,.x-film', page), shrink = isHome && lastPiece && big();
  if (first || still() || document.hidden || !document.startViewTransition || !(grow || shrink)) swap();
  else {
    const a = grow || shrink; a.style.viewTransitionName = 'piece'; let b;
    const t = document.startViewTransition(() => { a.style.viewTransitionName = ''; swap(); b = grow ? big() : home.tileOf(lastPiece); if (b) b.style.viewTransitionName = 'piece'; });
    t.finished.catch(() => {}).then(() => { if (b) b.style.viewTransitionName = ''; }); t.ready.catch(() => {}); await t.updateCallbackDone.catch(() => {});
  }
  if (me !== turn) return;
  root.toggleAttribute('data-moving', false); if (!history.state?.in) history.replaceState({ ...history.state, in: 1 }, '');
  if (!first && !keep) { if (isHome && lastPiece) home.tileOf(back && place.k || lastPiece)?.closest('a')?.focus({ preventScroll: true }); else if (!isHome) $('h1', page)?.focus({ preventScroll: true }); }
  if (isHome) window.AB?.once('exposure');
  /* a reload brings back the door it left, and otherwise forgets the sheet's step */
  if (first) { if (store.get('door', null) && await import('./door.js').then(m => m.resumeDoor()).catch(() => false)) return; if (history.state?.sheet) { const { sheet, ...rest } = history.state; history.replaceState(rest, ''); } }
  if (gate && !(keep && $('dialog[open]'))) {
    const at = q.get('at') || undefined, idea = /^(site|send)$/.test(at) || q.get('k') ? find(q.get('k') || DECK[0]) : undefined;
    openDoor({ out: gate, at, idea, email: q.get('email') || undefined, agent: q.get('agent') || undefined, then: idea ? undefined : name === 'door' ? () => settled(() => location.replace('#home')) : () => { if (drawnIn !== S.signedIn()) redraw(); } });
  }
}
function redraw() { now = now && ' '; route({ keep: true }); }
/* Pages that are somebody's own draw again when that somebody comes or goes, here or in another tab. */
const flipped = () => { if (!entering && !root.hasAttribute('data-moving') && drawnIn !== null && drawnIn !== S.signedIn()) { const { name } = parse(); mark(name === 'door' ? 'home' : name); if (name !== 'door' && (GATED[name] || HOMES[name] === 'library' || name === 'library')) redraw(); else drawnIn = S.signedIn(); } };
S.on('user', flipped); S.on('plan', flipped);
/* Open it is the next press, so the Library is here before it is asked for, even if the connection goes */
/* what was just made is fetched once, so it opens offline too */
const kept = new Set(); S.on('jobs', j => { if (j?.state !== 'done') return; for (const i of S.items().slice(0, 3)) for (const f of [i.src, i.film]) if (f && !/^(data|blob):/.test(f) && !kept.has(f)) { kept.add(f); fetch(f).catch(() => kept.delete(f)); } });
let shelf = null; S.on('jobs', () => { if (!shelf && S.jobs().some(S.isLive)) shelf = Promise.all([PAGES.library(), import('../app/library/viewer.js'), import('../app/library/up.js')]).catch(() => { shelf = null; }); });
addEventListener('hashchange', () => { visited++; route(); });

/* ---------- pressing things ---------- */
const search = () => import('../app/explore/palette.js').then(p => p.openPalette());
/* Get my three: in, it goes to the first free poster; out, the door lands there */
const three = async () => { if (!S.signedIn()) return openDoor({ land: 'free' }); if (homeEl.hidden) { leave('home'); await new Promise(r => addEventListener('hashchange', () => setTimeout(r, 60), { once: true })); } (await device()).showFree(); };
const ACTS = {
  ...frame.ACTS,
  door: b => { log('signup_click', { from: b.dataset.from || 'header' }); openDoor(); },
  'free-three': three,
  back: () => root.dataset.page === 'space' || visited > 1 ? history.back() : location.hash = 'home',
  find: search,
  preview: b => { b.dataset.v === 'new' ? S.signOut() : S.signIn(b.dataset.v); seenAs(); }
};
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]');
  if (a && !e.metaKey && !e.ctrlKey && !e.shiftKey) {
    if (a.hash === '#main') { e.preventDefault(); (homeEl.hidden ? page : homeEl).focus(); return; }
    const to = a.hash.slice(1), same = to === (location.hash.slice(1) || START), d = a.closest('dialog');
    clicked = a.dataset.k || a.dataset.w != null ? a : null;
    /* out of a sheet that has its own step of history */
    if (d && history.state?.sheet) { e.preventDefault(); leave(to); return; }
    if (d) d.close(); else $('dialog[open]')?.close();
    if (same) { e.preventDefault(); clicked = null; scrollTo({ top: 0, behavior: still() ? 'instant' : 'smooth' }); return; }
    /* one word to another is the same step. Everything goes back to where you were before the first word. */
    if (a.dataset.w != null && /^home\/./.test(location.hash.slice(1))) { e.preventDefault(); if (!a.dataset.w && history.state?.word) return history.back(); history.replaceState({ in: undefined, word: history.state?.word }, '', a.hash); route(); }
    else if (a.dataset.w) addEventListener('hashchange', () => history.replaceState({ ...history.state, word: 1 }, ''), { once: true });
    return;
  }
  const b = e.target.closest('[data-act]'); if (b && ACTS[b.dataset.act]) ACTS[b.dataset.act](b, e);
});
/* the page a tile opens is fetched while the pointer is still on its way */
document.addEventListener('pointerover', e => { if (e.target.closest?.('a[data-k]')) PAGES.space(); }, { passive: true });

/* ---------- keys ---------- */
document.addEventListener('keydown', e => {
  if (e.defaultPrevented) return;
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); search(); return; }
  if (e.metaKey || e.ctrlKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable || $('dialog[open],:popover-open')) return;
  if (e.key === '/') { e.preventDefault(); search(); }
  if (/^Arrow/.test(e.key) && !homeEl.hidden && home.arrow(e.key)) e.preventDefault();
  if (e.key === 'Escape' && root.dataset.page === 'space') ACTS.back();
});

/* The small logo wakes up once everything else is done, and watches the film that is playing. */
const loaded = document.readyState === 'complete' ? Promise.resolve() : new Promise(r => addEventListener('load', r, { once: true }));
loaded.then(() => idle(async () => {
  await need('../logo/sloosh-logo-mini.js'); const tone = () => window.THEME?.now === 'light' ? 'ink' : 'yellow', mini = window.SlooshLogo?.mini?.($('[data-mini]'), { tone: tone() }); if (!mini) return;
  addEventListener('sloosh:theme', () => mini.tone?.(tone()));
  /* no layout reads while the page moves: the film's place is measured once, when it starts */
  films.looking(t => { if (!t || !mini.look) return; const r = t.getBoundingClientRect(); mini.look(r.left + r.width / 2, r.top + r.height / 2); });
  const net = navigator.connection; if (!still() && !net?.saveData && !/2g|3g/.test(net?.effectiveType || '')) setTimeout(() => import('./alive.js').catch(() => {}), 500);
}));

const seenAs = () => $$('[data-act=preview]').forEach(x => x.setAttribute('aria-pressed', x.dataset.v === S.plan())); S.on('user', seenAs);
/* inside a Claude page the browser won't save files by itself, so the page's own save is asked. Anywhere else this does nothing. */
if (window.claude?.use) {
  const plain = HTMLAnchorElement.prototype.click, asked = window.claude.use('downloads').catch(() => null);
  HTMLAnchorElement.prototype.click = function () {
    if (!this.download) return plain.call(this); const { href, download: filename } = this, got = fetch(href).then(r => r.blob());
    Promise.all([asked, got]).then(([d, data]) => d ? d.save({ filename, data }) : plain.call(Object.assign(document.createElement('a'), { href, download: filename }))).catch(() => toast('Not saved this time.'));
  };
}
history.scrollRestoration = 'manual';
/* An idea opened as the very first page gets the front page under it, so Back closes the idea and never leaves the site. */
if (parse().name === 'space' && !history.state) { const h = location.hash; history.replaceState({ in: 1 }, '', '#home'); history.pushState({ in: 1 }, '', h); }
/* The address #home is also the id of the page, and the browser would start Tab there. Start it at the very top, where the way past the header is. */
loaded.then(() => setTimeout(() => { if (homeEl.hidden || ![document.body, homeEl].includes(document.activeElement)) return; const top = document.createElement('i'); top.tabIndex = -1; document.body.prepend(top); top.focus({ preventScroll: true }); top.remove(); }));
/* A press from before this file was here, kept by the small script in index.html, happens now. Once, and only if they are still on that page. */
function catchUp() {
  const h = window.HELD; window.HELD = null; $$('[data-held]').forEach(b => b.removeAttribute('data-held')); if (!h || h.at !== location.hash || $('dialog[open]')) return;
  if (h.what === '[data-do="make"]' && h.k) import('./go.js').then(g => g.go({ k: h.k, late: true })); else $$((h.in ? '#device ' : '') + h.what).find(b => b.checkVisibility())?.click();
}
looks(); home.start(); frame.start(); seenAs(); route().then(catchUp); root.classList.add('up');
