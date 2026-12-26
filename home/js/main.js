/* Starts the site: which page shows, moving between pages, the header, search and keys. Pages load when they are needed. */
import { $, $$, calm, store, idle, need, sheet, log, credits, toast } from './lib.js';
import * as films from './films.js';
import * as home from './home.js';
import * as S from '../app/state.js';
import MORE from '../app/routes.js';
import * as frame from '../app/frame.js';
import { apply as looks } from '../app/account/look.js';

const PAGES = { space: () => import('./space.js'), create: () => import('./create.js'), connect: () => import('./connect.js'), door: () => import('./door.js'), school: () => import('./people.js'), hire: () => import('./people.js'), ...Object.fromEntries(['drop', 'chat', 'skills', 'warehouse', 'coins', 'shell'].map(k => [k, () => Promise.all([import(`./${k}.js`), sheet('../drop.css')]).then(([m]) => m)])), system: () => Promise.all([import('./system.js'), sheet('../system.css')]).then(([m]) => m), ...MORE };
PAGES.plans = () => MORE.pricing().then(m => ({ render: (el, arg) => m.render(el, arg, 'pricing'), title: arg => m.title?.(arg, 'pricing') })); /* one page answers both */
const homeEl = $('#home'), page = $('#page'), root = document.documentElement;
const START = root.dataset.start || 'home'; /* the page you get with no # */
let now = '', cleanup = null, homeY = 0, clicked = null, popped = false, turn = 0;

/* #name/arg?state */
const parse = () => { const [path, query = ''] = (location.hash.slice(1) || START).split('?'), [name, ...rest] = decodeURIComponent(path || START).split('/'); return { name: name === 'home' || name === 'find' || PAGES[name] ? name : 'lost', arg: rest.join('/'), query }; };
const HOMES = { space: 'home', find: 'home', spaces: 'home', templates: 'home', models: 'home', contests: 'home', school: 'home', hire: 'home', drop: 'home', search: 'home', creator: 'home', events: 'home', studio: 'create', 'new-space': 'create', influencer: 'create', avatar: 'create', calypso: 'create', tools: 'create', projects: 'library', project: 'library', runs: 'library', run: 'library', coins: 'library', warehouse: 'connect', skills: 'connect', chat: 'connect', plugins: 'connect', pricing: 'plans' };
const mark = name => $$('[data-nav]').forEach(a => a.dataset.nav === name || a.dataset.nav === HOMES[name] ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));

async function go() {
  const { name, arg, query } = parse(), key = name + '/' + arg + '?' + query, me = ++turn; if (key === now) return; S.enter(query);
  const was = now.split('/')[0], wasHome = was === 'home' || was === 'find', isHome = name === 'home' || name === 'find', from = clicked, back = popped; clicked = null; popped = false;
  const mod = isHome ? null : await PAGES[name]().catch(() => null); if (me !== turn) return;
  if (!isHome && !mod) { location.hash = 'broken'; return; }
  if (wasHome) homeY = scrollY;
  const lastPiece = was === 'space' ? now.slice(6).split('?')[0] : '';
  const first = !now;
  $$('dialog[open]').forEach(d => d.close());
  const swap = () => {
    const end = cleanup; cleanup = null; Promise.resolve(end).then(f => typeof f === 'function' && f()); films.sleep(!isHome);
    root.classList.remove('elsewhere'); if (!isHome) root.classList.remove('on-yellow'); homeEl.hidden = !isHome; page.hidden = isHome; root.dataset.page = name;
    if (isHome) { page.replaceChildren(); home.show(name, arg); scrollTo({ top: wasHome || !back && !lastPiece ? 0 : homeY, behavior: 'instant' }); }
    else { const ready = first && page.firstElementChild?.matches('.p-' + name), el = ready ? page.firstElementChild : document.createElement('div'); if (!ready) { el.className = 'p p-' + name; page.replaceChildren(el); } cleanup = mod.render(el, arg, name, ready) || null; scrollTo({ top: 0, behavior: 'instant' }); }
    mark(name); document.title = (isHome ? '' : (mod.title?.(arg, name) || '') + ' · ') + 'Sloosh';
  };
  now = key;
  /* the tile grows into its page, and shrinks back into its place */
  const grow = isHome ? null : name === 'space' && from?.querySelector('.pic'), shrink = isHome && lastPiece && $('.stage .pic', page);
  if (first || calm.matches || document.hidden || !document.startViewTransition || !(grow || shrink)) { swap(); }
  else {
    const a = grow || shrink; a.style.viewTransitionName = 'piece'; let b;
    const t = document.startViewTransition(() => { a.style.viewTransitionName = ''; swap(); b = grow ? $('.stage .pic', page) : home.tileOf(lastPiece); if (b) b.style.viewTransitionName = 'piece'; });
    t.finished.catch(() => {}).then(() => { if (b) b.style.viewTransitionName = ''; }); t.ready.catch(() => {}); await t.updateCallbackDone.catch(() => {});
  }
  if (!first) { if (isHome && lastPiece) home.tileOf(lastPiece)?.closest('a').focus({ preventScroll: true }); else if (!isHome) $('h1', page)?.focus({ preventScroll: true }); }
  if (isHome) window.AB?.once('exposure');
}
let linked = false; addEventListener('popstate', () => { popped = !linked; linked = false; });
addEventListener('hashchange', go);

/* ---------- pressing things ---------- */
const ACTS = {
  ...frame.ACTS,
  door: async b => { log('signup_click', { from: b.dataset.from || 'header' }); (await import('./door.js')).open(); },
  back: () => (visited > 1 ? history.back() : location.hash = 'home'),
  find: () => { root.classList.add('finding'); q.focus(); },
  preview: b => { S.signIn(b.dataset.v); $$('[data-act=preview]').forEach(x => x.setAttribute('aria-pressed', x === b)); home.member(); },
  version: b => { const u = new URL(location.href); u.searchParams.set('v', b.dataset.v); u.hash = 'home'; location.href = u; }
};
let visited = 1; addEventListener('hashchange', () => visited++);
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]');
  if (a && !e.metaKey && !e.ctrlKey && !e.shiftKey) {
    if (a.hash === '#main') { e.preventDefault(); (homeEl.hidden ? page : homeEl).focus(); return; }
    linked = true; clicked = a.dataset.k ? a : null; $('dialog[open]')?.close(); setTimeout(() => { linked = false; }, 400);
    if (a.hash.slice(1) === (location.hash.slice(1) || START)) { e.preventDefault(); linked = false; scrollTo({ top: 0, behavior: calm.matches ? 'instant' : 'smooth' }); }
    return;
  }
  const b = e.target.closest('[data-act]'); if (b && ACTS[b.dataset.act]) ACTS[b.dataset.act](b, e); else if (b && !homeEl.hidden) home.act(b);
});
/* the page a tile opens is fetched while the pointer is still on its way */
document.addEventListener('pointerover', e => { if (e.target.closest?.('a[data-k]')) PAGES.space(); }, { passive: true });

/* ---------- search: every letter answers ---------- */
const q = $('#q');
q.addEventListener('input', () => { const v = q.value.trim(); if (parse().name !== 'find' && v && now) homeY = homeEl.hidden ? homeY : scrollY; history[parse().name === 'find' ? 'replaceState' : 'pushState'](null, '', v ? '#find/' + encodeURIComponent(v) : '#home'); go(); });
q.addEventListener('keydown', e => { if (e.key === 'Escape') { if (q.value) { q.value = ''; q.dispatchEvent(new Event('input')); } else { q.blur(); root.classList.remove('finding'); } } if (e.key === 'Enter' || e.key === 'ArrowDown') { e.preventDefault(); $$('#feed a.t').find(x => x.offsetParent)?.focus(); } });
q.addEventListener('blur', () => { if (!q.value) root.classList.remove('finding'); });

/* ---------- keys ---------- */
document.addEventListener('keydown', e => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); if (!$('dialog[open]')) import('../app/explore/palette.js').then(p => p.openPalette()); return; }
  if (e.metaKey || e.ctrlKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || $('dialog[open]')) return;
  if (e.key === '/') { e.preventDefault(); ACTS.find(); }
  if (/^Arrow/.test(e.key) && !homeEl.hidden && home.arrow(e.key)) e.preventDefault();
  if (e.key === 'Escape' && root.dataset.page === 'space') ACTS.back();
});

/* ---------- the header ---------- */
export const credit = () => {};
addEventListener('sloosh:in', () => { credit(); home.member(); });
const stage = $('.hero'); if (window.IntersectionObserver) new IntersectionObserver(e => { if (!homeEl.hidden) root.classList.toggle('on-yellow', e.at(-1).isIntersecting); }, { rootMargin: '-64px 0px 0px 0px' }).observe(stage);

/* The logos wake up once everything else is done. The big one plays, the small one watches the film that is playing. */
const settled = document.readyState === 'complete' ? Promise.resolve() : new Promise(r => addEventListener('load', r, { once: true }));
settled.then(() => idle(async () => {
  await need('../logo/sloosh-logo-mini.js'); const mini = window.SlooshLogo?.mini?.($('[data-mini]'), { tone: 'yellow' }), big = $('[data-logo]'); if (!mini) return;
  const tone = () => mini.tone?.(root.classList.contains('on-yellow') || root.dataset.theme === 'light' ? 'ink' : document.body.dataset.theme === 'light' ? 'ink' : 'yellow'); tone(); new MutationObserver(tone).observe(root, { attributes: true, attributeFilter: ['class', 'data-theme'] });
  /* no layout reads while the page moves: the film's place is measured once, when it starts */
  films.looking(t => { if (!t || !mini.look) return; const r = t.getBoundingClientRect(); mini.look(r.left + r.width / 2, r.top + r.height / 2); });
  if (calm.matches) return;
  /* The 3D one is the heaviest thing here: a slow line gets it only when the logo is touched, and it holds still while the page scrolls. */
  const net = navigator.connection, light = net?.saveData || /2g|3g/.test(net?.effectiveType || ''); let started = false;
  if (!light) setTimeout(() => import('./alive.js'), 500);
  const wake = async () => {
    if (started || homeEl.hidden) return; started = true; await need('../logo/sloosh-logo.js'); let L, seen = true, still = 0; try { L = window.SlooshLogo(big, { tone: 'ink' }); } catch { return; }
    new IntersectionObserver(e => { seen = e.at(-1).isIntersecting; seen ? L?.play?.() : L?.pause?.(); }).observe(big);
    addEventListener('scroll', () => { if (!seen && !still) return; if (!still) L?.pause?.(); clearTimeout(still); still = setTimeout(() => { still = 0; if (seen) L?.play?.(); }, 260); }, { passive: true });
  };
  light ? big.addEventListener('pointerdown', wake, { once: true }) : wake(); addEventListener('hashchange', () => light || setTimeout(wake, 600));
}));

const pre = store.get('plan', 'new'); $$('[data-act=preview]').forEach(x => x.setAttribute('aria-pressed', x.dataset.v === pre)); $$('[data-act=version]').forEach(x => x.setAttribute('aria-pressed', x.dataset.v === window.AB?.version));
/* inside a Claude page the browser won't save files by itself, so the page's own save is asked. Anywhere else this does nothing. */
if (window.claude?.use) {
  const plain = HTMLAnchorElement.prototype.click, asked = window.claude.use('downloads').catch(() => null);
  HTMLAnchorElement.prototype.click = function () {
    if (!this.download) return plain.call(this); const { href, download: filename } = this, got = fetch(href).then(r => r.blob());
    Promise.all([asked, got]).then(([d, data]) => d ? d.save({ filename, data }) : plain.call(Object.assign(document.createElement('a'), { href, download: filename }))).catch(() => toast('Not saved this time.'));
  };
}
history.scrollRestoration = 'manual'; looks(); home.start(); frame.start(); go(); root.classList.add('up');
