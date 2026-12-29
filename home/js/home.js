/* The front page: the yellow stage, the words, and the feed. It stays in the page while you look at other things, so Back is instant. */
import { $, $$, store, log, idle, button } from './lib.js';
import * as films from './films.js';
import * as feed from './feed.js';
import { search, WORDS } from './spaces.js';
import { wakeSigns, state } from './words.js';

const el = $('#home'), box = $('#feed'), front = $('#feed-front'), rest = $('#feed-rest'), found = $('#feed-found'), q = $('#q');
let filled = false, showing = '';
export function start() {
  member(); films.watch(el); $$('a[data-app]', el).forEach(a => a.addEventListener('click', () => log('app_open', { k: a.dataset.app })));
}
function fill() { if (filled) return; filled = true; feed.fillRest(rest, () => { films.watch(rest); idle(() => wakeSigns(rest)); }); }
/* someone who is already in doesn't need the card that lets them in */
export function member() { const inn = store.get('plan', 'new') !== 'new'; el.classList.toggle('is-in', inn); }

export function show(name, arg) {
  const key = name + arg; if (key === showing) return; showing = key;
  const all = name === 'home' && !arg; el.classList.toggle('is-found', name === 'find'); el.classList.toggle('is-word', name === 'home' && !!arg);
  front.hidden = rest.hidden = !all; found.hidden = all; films.forget(found); found.replaceChildren(); if (name !== 'find') q.value = ''; else if (q.value.trim() !== arg.trim()) q.value = arg;
  $$('.words a', el).forEach(a => { const on = name === 'home' && a.dataset.w === arg; a.toggleAttribute('data-on', on); on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); });
  if (all) { if (document.readyState === 'complete') fill(); else addEventListener('load', () => idle(fill), { once: true }); return; }
  const list = name === 'find' ? search(arg) : feed.listFor(arg);
  if (!list.length) { found.innerHTML = `<div class="nil" data-theme="yellow"><div class="sg-host"></div><p class="t-title">Not even a crumb.</p>${button('eye', 'See everything', { href: '#home' })}</div>`; state($('.sg-host', found), 'nothing', 'Nothing.'); }
  else { found.innerHTML = feed.rowsFor(list, { end: name === 'home' && list.length > 6 ? '!again' : '' }); films.watch(found); wakeSigns(found); }
  $('#said').textContent = name === 'find' ? `${list.length} found for ${arg}` : (WORDS.find(w => w[0] === arg) || [])[1] || '';
}
export const tileOf = k => { const a = $$(`a[data-k="${CSS.escape(k)}"]`, box).find(x => x.offsetParent); return a?.querySelector('.pic'); };

/* Arrow keys walk the work: left and right in order, up and down to the tile above or below. */
export function arrow(key) {
  const l = $$('a.t', box).filter(x => x.offsetParent), at = document.activeElement?.closest?.('#feed a.t'); if (!at) return false;
  let to; const i = l.indexOf(at);
  if (key === 'ArrowRight') to = l[i + 1]; else if (key === 'ArrowLeft') to = l[i - 1]; else {
    const r = at.getBoundingClientRect(), x = r.left + r.width / 2, down = key === 'ArrowDown'; let best = 1e9;
    for (const o of l) { if (o === at) continue; const b = o.getBoundingClientRect(), gap = down ? b.top - r.bottom : r.top - b.bottom; if (gap < -40) continue; const d = gap * 3 + Math.max(0, b.left - x, x - b.right); if (d < best) { best = d; to = o; } }
  }
  if (!to) return false; to.focus({ preventScroll: true }); to.scrollIntoView({ block: 'center', behavior: 'instant' }); return true;
}
export function act(b) {
  if (b.dataset.act === 'drop') { const root = b.closest('.drop'); films.forget(root); feed.drop(root, b.dataset.v); films.watch(root); wakeSigns(root); }
}
/* b, the front door that opens on what the models can do: point at a line and its film plays */
const can = $('.can', el);
if (can) { const pick = a => { if (a.hasAttribute('data-on')) return; $$('a', can).forEach(x => x.toggleAttribute('data-on', x === a)); const p = $('.can-p', can); films.forget(can); p.dataset.film = a.dataset.v + '-loop'; $('img', p).src = `media/${a.dataset.v}.webp`; films.watch(can); };
  can.addEventListener('pointerover', e => { const a = e.target.closest('a[data-v]'); if (a) pick(a); }); can.addEventListener('focusin', e => { const a = e.target.closest('a[data-v]'); if (a) pick(a); }); }
