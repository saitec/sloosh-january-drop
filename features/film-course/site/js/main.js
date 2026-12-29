/* Which page to show. Addresses are plain names: #lessons, #lesson-4, #prompts-4, #fix, #film, #shelf, #credits. */
import { $, $$, button, icon, copy, store, ready, calm } from './lib.js';
import { LESSONS, nextUp, done } from './data.js';
import * as films from './films.js';
import home from './home.js'; import lesson from './lesson.js'; import start from './start.js'; import words from './words.js'; import { prompts, fix, film, shelf, credits, found } from './tools.js';
const PAGES = { lessons: home, start, words, lesson, prompts, fix, film, shelf, credits }, page = $('#page'), q = $('#q'), root = document.documentElement;
history.scrollRestoration = 'manual'; let bye = null, was = null; const spots = {};
const where = () => { const [, p = 'lessons', n] = location.hash.match(/^#([a-z]+)(?:-(\d+))?$/) || []; return { p: PAGES[p] ? p : 'lessons', n: Math.min(24, +n || 0) }; };
export function goOn() { const l = nextUp(), any = done.all().length; $('[data-go-on]').innerHTML = button('next', any ? 'Carry on' : 'Start', { href: any ? `#lesson-${l.n}` : '#start', size: 'default', variant: 'secondary', attrs: `aria-label="${any ? `Carry on with lesson ${l.n}, ${l.t}` : 'Start your first shot'}"` }); }
function draw(fn, at) {
  films.forget(page); root.classList.remove('wait'); $('#toast').innerHTML = ''; bye?.(); bye = null; page.innerHTML = ''; bye = fn(page, at) || null; films.watch(page);
  const nav = { lesson: 'lessons' }[at.p] || at.p; root.classList.toggle('on-yellow', !['lesson', 'credits'].includes(at.p) && !at.q); document.body.dataset.page = at.p;
  $$('.top nav a,.tabs a').forEach(a => a.getAttribute('href') === '#' + nav && !at.q ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  $('.mark img').src = `kit/sloosh-wordmark${root.classList.contains('on-yellow') || document.body.dataset.theme === 'light' ? '-ink' : ''}.svg`;
  document.title = (at.p === 'lesson' ? LESSONS[(at.n || 1) - 1].t : { start: 'Your first shot', words: 'Film words', lessons: 'Sloosh film course', prompts: 'Prompts', fix: 'Fix it', film: 'Your film', shelf: 'Shelf', credits: 'Who made what' }[at.p]) + (at.p === 'lessons' ? '' : ', Sloosh film course'); goOn(); $('[data-go-on]').hidden = at.p === 'lessons' || at.p === 'start';
}
/* Between pages: the film you pressed grows into its lesson, and everything else changes under it. */
const tilePic = n => { const a = $(`a.t[href="#lesson-${n}"] .pic`, page), r = a?.getBoundingClientRect(); return r && r.bottom > 0 && r.top < innerHeight ? a : null; };
let live = null;
function route(e) {
  const at = where(), old = page.querySelector('.stage .pic'), from = old && was?.match(/^#lesson-(\d+)/)?.[1], pic = at.p === 'lesson' ? tilePic(at.n) : at.p === 'lessons' ? old : null;
  /* the first shot moves between its own questions, so the browser's Back does too */
  if (e && at.p === 'start' && document.body.dataset.page === 'start' && start.to && !q.value) { was = location.hash; return start.to(at.n); }
  if (!e || !document.startViewTransition || calm.matches || document.hidden) return go(e);
  live?.skipTransition(); if (pic) pic.style.viewTransitionName = 'film';
  const t = live = document.startViewTransition(() => { go(e); const a = from && $(`a.t[href="#lesson-${from}"]`, page); if (a?.closest('.row')) a.closest('.row').style.contentVisibility = 'visible'; const to = at.p === 'lesson' ? $('.stage .pic', page) : tilePic(from); if (pic && to) to.style.viewTransitionName = 'film'; });
  t.finished.finally(() => { $$('.pic', page).forEach(x => { x.style.viewTransitionName = ''; }); $$('.row', page).forEach(x => { x.style.contentVisibility = ''; }); if (live === t) live = null; }); t.ready.catch(() => {}); t.updateCallbackDone.catch(() => {});
}
function go(e) {
  const at = where(); if (was) spots[was] = scrollY; const key = location.hash || '#lessons';
  if (q.value) q.value = ''; root.classList.remove('finding'); draw(PAGES[at.p], at);
  scrollTo({ top: e?.type === 'hashchange' && at.p === 'lessons' ? spots[key] || 0 : 0, behavior: 'instant' }); was = key;
  if (e) { page.focus({ preventScroll: true }); }
}
let late; q.addEventListener('input', () => { clearTimeout(late); late = setTimeout(() => { const s = q.value.trim(); if (s) { if (was) { spots[was] = spots[was] ?? scrollY; } draw(found, { p: 'find', q: s }); scrollTo({ top: 0, behavior: 'instant' }); } else route(); }, 120); });
q.addEventListener('keydown', e => { if (e.key === 'Escape') { q.value = ''; root.classList.remove('finding'); route(); q.blur(); } });
document.addEventListener('keydown', e => { if (e.key === '/' && !e.target.closest('input,textarea,[contenteditable]')) { e.preventDefault(); root.classList.add('finding'); q.focus(); } });
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'), l = e.target.closest('a[href^="#"]'); if (l && l.getAttribute('href') === location.hash && q.value) { e.preventDefault(); route(); }
  if (b?.dataset.act === 'find') { root.classList.add('finding'); q.focus(); }
  if (b?.dataset.act === 'light') lights(document.body.dataset.theme === 'dark');
  if (b?.dataset.copy != null) copy(b.dataset.copy);
});
function lights(on, quiet) { document.body.dataset.theme = on ? 'light' : 'dark'; $('[data-act=light]').textContent = on ? 'Turn the lights off' : 'Turn the lights on'; if (!quiet) { store.set('light', on); draw(PAGES[where().p], where()); } }
$('.skip').addEventListener('click', e => { e.preventDefault(); page.focus(); });
$('.tabs').innerHTML = [['start', 'play', 'Start'], ['lessons', 'eye', 'Lessons'], ['prompts', 'pen', 'Prompts'], ['fix', 'wand', 'Fix it'], ['film', 'film', 'Your film']].map(([h, i, t]) => `<a href="#${h}">${icon(i)}<span>${t}</span></a>`).join('');
await ready;
if (store.get('light', false)) lights(true, true);
addEventListener('hashchange', route); route();
