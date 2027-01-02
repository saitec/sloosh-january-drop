/* The front page: the device, the words, the feed, and its two quiet invitations to sign in. It stays in the page while you look at
   other things, so Back is instant. Half of visitors get Explore instead of the device and the feed (ab.js picks, js/home-explore.js draws). */
import { $, $$, button, idle, still } from './lib.js';
import * as films from './films.js';
import * as feed from './feed.js';
import * as device from './device.js';
import { WORDS } from './spaces.js';
import * as S from '../app/state.js';

const el = $('#home'), root = document.documentElement, words = $('.words', el), front = $('#feed-front'), rest = $('#feed-rest'), found = $('#feed-found'), end = $('#feed-end'), line = $('.home-say p', el);
let drawn = null, word = '', laid = null, full = false; /* drawn: who the page was drawn for. laid: for a phone or not */

export function start() {
  words.innerHTML = WORDS.map(([w, t]) => `<a href="#home${w && '/' + w}" data-w="${w}">${t}</a>`).join('');
  device.start($('#device')); account();
  /* Signing in on this page moves nothing (data-fresh, set by the door): the page is drawn again on the next visit. Every other change shows at once. */
  S.on('user', () => { if (!root.hasAttribute('data-fresh') && !el.hidden && drawn !== S.signedIn()) account(); });
  S.on('credits', offer); S.on('user', offer);
  S.on('jobs', j => { if (!j || j.state !== last.get(j.id)) { j && last.set(j.id, j.state); feed.badges($('#feed')); } });
  addEventListener('resize', () => { if (laid !== feed.phone()) { rows(); filter(); } });
  addEventListener('scroll', stick, { passive: true }); end.addEventListener('click', e => { if (e.target.closest('[data-up]')) scrollTo({ top: 0, behavior: still() ? 'instant' : 'smooth' }); });
  /* the preview switch: the other version, without loading the page again */
  addEventListener('sloosh:ab', e => { e.preventDefault(); scrollTo({ top: 0, behavior: 'instant' }); version(); });
}
const last = new Map();

/* ---------- what depends on who is here ---------- */
/* The offer goes the moment the first free poster is used. For someone who came in just now it leaves its room behind, so nothing moves. */
const offer = () => { const o = $('[data-offer]', line), on = S.freeLeft() === 3, fresh = root.hasAttribute('data-fresh'); o.hidden = !on && !fresh; o.style.visibility = !on && fresh ? 'hidden' : ''; };
function account() {
  drawn = S.signedIn(); offer(); rows();
  end.innerHTML = drawn ? `<h2>That’s all for now.</h2>${button('up', 'Back to my ideas', { variant: 'outline', attrs: 'data-up' })}` : `<h2>Want three made for you?</h2>${button('', 'Get my three', { act: 'free-three', variant: 'ink', attrs: 'data-from="end"' })}`;
}
function rows() {
  laid = feed.phone(); const [top, more] = feed.front(drawn); films.forget(front); films.forget(rest);
  if (front.innerHTML !== top) front.innerHTML = top; rest.replaceChildren();
  /* the rest waits until the first screen is done, and then never again */
  const put = () => { rest.innerHTML = more; films.watch(front); films.watch(rest); }; if (full) put(); else { films.watch(front); const go = () => idle(() => { full = true; rows(); }); document.readyState === 'complete' ? go() : addEventListener('load', go, { once: true }); }
}

/* ---------- which words ---------- */
function filter() {
  const all = !word; front.hidden = rest.hidden = !all; found.hidden = all; films.forget(found); found.innerHTML = all ? '' : feed.rowsFor(feed.listFor(word)); films.watch(found);
  $$('a', words).forEach(a => a.dataset.w === word ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  const on = $('[aria-current]', words); if (words.scrollWidth > words.clientWidth) words.scrollTo({ left: on.offsetLeft - words.clientWidth / 2 + on.offsetWidth / 2, behavior: 'instant' });
}
/* js/main.js calls this every time the front page is shown, before it puts the scroll back */
export function show(name, arg = '') {
  const w = feed.isWord(arg) ? arg : ''; if (drawn !== S.signedIn()) account(); else offer();
  if (w !== word || !$('[aria-current]', words)) { const first = !$('[aria-current]', words); word = w; filter(); if (!first) $('#said').textContent = WORDS.find(x => x[0] === w)[1]; }
  version(); requestAnimationFrame(stick);
}
/* One line under the header, and it belongs to the words while they are stuck there. */
function stick() { root.toggleAttribute('data-words-stuck', !el.hidden && !words.hidden && feed.phone() === false && words.getBoundingClientRect().top <= $('.top').offsetHeight + 1); }

/* ---------- Explore ---------- */
let stop = null, turn = 0;
async function version() {
  const want = window.AB?.version === 'b' && !word, me = ++turn, parts = ['.home-top', '.words', '#feed', '#feed-end'].map(x => $(x, el)); let box = $('#explore', el);
  $('a[data-w=""]', words).textContent = window.AB?.version === 'b' ? 'Explore' : 'Everything'; /* it leads back to whichever front page is theirs */
  const see = on => { parts.forEach(p => { p.hidden = on; }); if (box) box.hidden = !on; device.sleep(on); delete root.dataset.abWait; };
  if (!want) { stop?.(); stop = null; return see(false); }
  if (stop) return see(true);
  if (!box) { box = document.createElement('div'); box.id = 'explore'; el.prepend(box); }
  try { const m = await import('./home-explore.js'); if (me !== turn) return; box.hidden = false; stop = m.mount(box) || (() => {}); see(true); window.AB.once('exposure'); } catch (e) { console.error(e); if (me === turn) see(false); }
}

/* ---------- used by js/main.js ---------- */
export const tileOf = k => { const a = $$(`a[data-k="${CSS.escape(k)}"]`, el).find(x => x.offsetParent && $('.pic', x)); return a && $('.pic', a); };
/* Arrow keys: in the device they move the ideas. In the feed they walk the tiles, left and right in order, up and down to the one above or below. */
export function arrow(key) {
  const now = document.activeElement;
  if ($('#device').contains(now) || (now === document.body || now === el) && scrollY < innerHeight / 2 && !$('.home-top').hidden) { if (!/Left|Right/.test(key)) return false; key === 'ArrowRight' ? device.next() : device.back(); return true; }
  const at = now?.closest?.('#feed a.t'), l = $$('#feed a.t').filter(x => x.offsetParent); if (!at) return false;
  let to; const i = l.indexOf(at);
  if (key === 'ArrowRight') to = l[i + 1]; else if (key === 'ArrowLeft') to = l[i - 1]; else {
    const r = at.getBoundingClientRect(), x = r.left + r.width / 2, down = key === 'ArrowDown'; let best = 1e9;
    for (const o of l) { if (o === at) continue; const b = o.getBoundingClientRect(), gap = down ? b.top - r.bottom : r.top - b.bottom; if (gap < -40) continue; const d = gap * 3 + Math.max(0, b.left - x, x - b.right); if (d < best) { best = d; to = o; } }
  }
  if (!to) return false; to.focus({ preventScroll: true }); to.scrollIntoView({ block: 'center', behavior: 'instant' }); return true;
}
