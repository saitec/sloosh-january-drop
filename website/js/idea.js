/* One idea, wherever it is shown large: the card with its two sides, the title row, and the buttons for what is happening to it.
   Everything here is a string, except mount(), which keeps one of them alive on the page. The device and the idea's own page both use it. */
import { $, esc, icon, button, still, guard, COIN3D, spinCoin } from './lib.js';
import { title, example, canMake } from './spaces.js';
import { runOf } from '../data/plans.js';
import { agentBy, mark } from './agent.js';
import { xPost, fitText, official } from './x-post.js';
import * as S from '../app/state.js';
import * as films from './films.js';
/* go.js reads mounted() from here, so it is only used inside functions */
import { go, act } from './go.js';

const own = s => !!s.done && s.done.m === s.m, isPost = s => s.type === 'post' && !!s.src; /* own: a poster is its own example */
export function small(s) { const r = runOf(s); return !r ? s.line || '' : s.type === 'poster' ? 'One poster.' : r.secs ? `A ${r.secs} second film.` : 'One picture.'; }

/* ---------- the two sides ---------- */
/* the line under a picture: whose it is, then what yours will be. Nothing of ours is ever put on the picture itself */
function under(s, x) {
  const runs = x.film && !s.done && runOf(s)?.secs, len = Math.round(s.len || 0), tag = t => `<b class="device-tag">${t}</b> `;
  if (S.jobOf(s.k)?.state === 'done') return tag('This is a preview.') + 'Yours will use your own products.';
  return tag(x.brand ? 'Made for Northwind.' : 'An example.') + (s.type === 'tech' ? '' : len > runs ? `This one is ${len} seconds. Yours is ${runs}.` : 'Yours uses your own products.');
}
const play = '<div class="x-ctl"><button type="button" data-do="play" aria-label="Play">' + icon('play') + '</button></div>';
function shot(s) {
  const x = example(s) || { m: s.m, r: s.r, film: s.film, alt: s.alt || title(s) };
  const pic = x.film ? `<video src="media/${x.m}${x.one || s.one ? '' : '-loop'}.mp4" poster="media/${x.m}.webp" muted loop playsinline preload="metadata" aria-label="${esc(x.alt)}"></video>${play}` : `<img src="media/${x.m}.webp" alt="${esc(x.alt)}">`;
  return `<figure class="device-pic" style="--r:${x.r}"><div class="device-shot">${pic}</div><figcaption>${under(s, x)}</figcaption></figure>`;
}
/* side: 'post' is the front, whatever the idea is. 'done' is the finished example. */
export const face = (s, { side = 'post', size = 'device' } = {}) => side === 'post' && isPost(s) ? xPost(s.src, { fit: size === 'device', m: s.m, r: s.r, film: s.film, alt: s.alt }) : shot(s);
/* the button that turns it over, with a small picture of the other side */
export const turn = (s, side = 'post') => !isPost(s) || !s.done || own(s) ? '' : `<button type="button" class="device-turn" data-do="turn"><img src="media/${side === 'done' ? s.m + '-av' : s.done.m}.webp" alt=""><span>${side === 'done' ? 'See the post' : 'See it done'}</span></button>`;

/* ---------- the buttons ---------- */
const FILE = { 'doc-film': 'Add your document', 'retro-video': 'Add your clip' };
/* One coin to a button, and it is the one that turns: beside the price once there is one, before that at the front. Also used by js/home-explore.js and js/space.js */
export const costTag = n => `<span class="device-cost">${COIN3D}${n}<span class="vh"> credit${n === 1 ? '' : 's'}</span></span>`;
export const price = s => S.isFree(s) ? '<span class="device-free">Free</span>' : S.signedIn() ? costTag(S.costOf(s)) : '';
export const coinFor = s => S.signedIn() && !S.isFree(s) ? '' : COIN3D;
/* nobody is really in the chat yet, so the yes is ours. Said wherever a sent idea is shown */
export const YES = 'This is a preview, so we say yes for you.';
export const asks = j => j?.state === 'sent' && j.note !== 'short';
const press = (ic, text, name, { variant = 'secondary', size = 'default', end = '' } = {}) => button(ic, text, { variant, size, end, attrs: `data-do="${name}"` });
/* the way round that isn't theirs: made here, or in their chat */
function other(s) { const here = S.place() === 'here', a = agentBy(S.agent()); return press(here ? mark(a.k) : 'wand', here ? `Make it in ${a.name}` : 'Make it here', here ? 'chat' : 'here', { variant: 'ghost', size: 'lg' }); }
export function dock(s, { at = 'device', next = '' } = {}) {
  const page = at === 'page', j = S.jobOf(s.k), wrap = (state, html) => `<div class="device-dock" data-state="${state}">${next}${html}</div>`;
  if (!j && !canMake(s)) return wrap('idle', s.form ? button('next', FILE[s.k] || 'Add your photo', { href: '#spaces/open/' + s.k }) : button('eye', 'See everything', { href: '#home' }));
  if (!j) return wrap('idle', press(coinFor(s), 'Make it for me', 'make', { variant: 'default', size: 'lg', end: price(s) }) + (page ? other(s) : ''));
  const w = S.say(j), acts = w.acts.filter(a => page || a.act !== 'another');
  if (j.state === 'done') return wrap('done', acts.map(a => press(a.main ? 'eye' : 'again', a.text, a.act, { variant: a.main ? 'default' : 'secondary', size: 'lg', end: a.act === 'another' ? price(s) : '' })).join(''));
  /* the sentence, and on its right what can be done about it. In the device the rest of it is under the title, see line() */
  const bar = w.bar == null ? '' : `<span data-slot="progress" role="progressbar" aria-label="${esc(w.line)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(w.bar * 100)}"><span data-slot="progress-indicator" style="transform:translateX(${w.bar * 100 - 100}%)"></span></span>`;
  return wrap(j.state, `<p class="device-state"><b>${esc(w.line)}</b>${w.sub && (page || j.state === 'sent') ? `<small>${esc(w.sub)}${page && asks(j) ? ' ' + YES : ''}</small>` : ''}${bar}</p>${acts.map(a => press('', a.text, a.act, { variant: a.main ? 'default' : 'secondary' })).join('')}`);
}
const line = (s, at) => { const j = S.jobOf(s.k); if (at === 'device' && asks(j)) return YES; return at === 'device' && j && /waiting|making|done/.test(j.state) && S.say(j).sub || small(s); };
const say = (s, side, at) => `<div class="device-say">${at === 'page' ? `<h1 tabindex="-1">${esc(title(s))}</h1>` : `<h2>${esc(title(s))}</h2>`}<small>${esc(line(s, at))}</small>${turn(s, side)}</div>`;

/* ---------- one of them, alive ---------- */
const here = new Map(), playing = new Set();
/* is this idea's card on the page right now? go() stays put when it is, and opens the idea's page when it isn't */
export const mounted = k => [...here].some(([el, s]) => s.k === k && el.isConnected && !!$('.device-card', el)?.getClientRects().length)
  || !!$(`#explore:not([hidden]) .ex-card:not([inert]) [data-now="${k}"]`)?.getClientRects().length; /* Explore's big card says how it is going too */
const swap = (el, html) => { const t = document.createElement('template'); t.innerHTML = html; el.replaceWith(t.content); };

export function mount(el, s, { at = 'device', next = '', side } = {}) {
  let job = S.jobOf(s.k), seen = job && job.id + job.state + job.note, busy = false, held = '', napping = false, touched = 0, pressed = 0, offCoin = () => {}, shown = '', had0 = '';
  side ||= job?.state === 'done' && s.done && !own(s) ? 'done' : 'post'; const size = at, off = [];
  const q = x => $(x, el), card = () => q('.device-card'), video = () => $('video', card());
  el.dataset.at = at; here.set(el, s);

  /* ---- drawing ---- */
  const first = card()?.dataset.k === s.k && card().dataset.side === side && q('.device-say') && q('.device-dock'); /* already in the page, written there before any script ran */
  if (!first) el.innerHTML = `<div class="device-card" data-k="${s.k}" data-side="${side}">${face(s, { side, size })}</div>${say(s, side, at)}<div class="device-dock"></div>`;
  function buttons() {
    /* the bar moves without a redraw, so nothing under a finger is replaced */
    const html = dock(s, { at, next }), still_ = html.replace(/aria-valuenow="\d+"|translateX\([^)]*\)/g, ''); if (still_ === shown) return bar(); shown = still_;
    const had = q('.device-dock').contains(document.activeElement) && document.activeElement.dataset.do;
    offCoin(); swap(q('.device-dock'), html);
    /* Other buttons stand here now. A press on its way to the old ones must not land on one of these: Stop is where Make another will be. */
    const set = [...q('.device-dock').querySelectorAll('[data-do]')].map(b => b.dataset.do).join(); if (had0 && set !== had0) guard(el, 500, '.device-dock'); had0 = set;
    const c = q('[data-slot=coin]'); offCoin = c ? spinCoin(c) : () => {};
    if (had) ($(`.device-dock [data-do=${had}]`, el) || q('.device-dock>:last-child'))?.focus({ preventScroll: true });
    const sm = q('.device-say small'), t = line(s, at); if (sm.textContent !== t) sm.textContent = t;
  }
  function bar() { const j = S.jobOf(s.k), p = q('.device-dock [data-slot=progress]'); if (!p || !j) return; const v = S.progress(j) * 100; p.setAttribute('aria-valuenow', Math.round(v)); p.firstElementChild.style.transform = `translateX(${v - 100}%)`; }
  function settle() {
    fitText(card()); official(card(), side === 'post' && s.src); frame(); const v = video(); if (v) { v.onplay = v.onpause = v.onvolumechange = marks; marks(); } roll();
  }
  /* A picture close to the card's own shape fills it. Any other is shown whole. */
  function frame() { const p = q('.device-pic'); if (!p) return; const b = p.getBoundingClientRect(), r = +p.style.getPropertyValue('--r'), cap = $('figcaption', p).offsetHeight; p.toggleAttribute('data-fill', at === 'device' && Math.abs(Math.log(b.width / (b.height - cap) / r)) < .13); }

  /* ---- the film ---- */
  let near = false; const seeing = new IntersectionObserver(e => { near = e.at(-1).isIntersecting; roll(); }, { threshold: .35 });
  /* held: 'on' or 'off' once the person has pressed play or pause themselves. Until then it plays when films may. */
  function roll() { const v = video(); if (v && !q('[data-real]')) near && !napping && (held === 'on' ? !films.covered() : !held && films.may()) ? v.play().catch(() => {}) : v.pause(); count(); }
  function count() { const v = video(); v && !v.paused ? playing.add(el) : playing.delete(el); films.lead(playing.size); }
  function marks() {
    const v = video(); count(); if (!v) return; const p = q('[data-do=play]'), x = q('[data-do=sound]');
    if (p) { p.innerHTML = icon(v.paused ? 'play' : 'pause'); p.setAttribute('aria-label', v.paused ? 'Play' : 'Pause'); } if (x) { x.innerHTML = icon(v.muted ? 'mute' : 'sound'); x.setAttribute('aria-label', v.muted ? 'Turn sound on' : 'Turn sound off'); }
  }
  /* the short copy in the device has no sound, so asking for sound brings in the whole film, from the same place */
  function sound(b) { const v = video(); if (b.dataset.full && v.getAttribute('src') !== b.dataset.full) { const at = v.currentTime; v.src = b.dataset.full; v.addEventListener('loadedmetadata', () => { v.currentTime = at; }, { once: true }); } v.muted = !v.muted; held = 'on'; v.play().catch(() => {}); marks(); }

  /* ---- turning over ---- */
  async function flip(to = side === 'done' ? 'post' : 'done', quiet) {
    if (busy || to === side || to === 'done' && !example(s) || !turn(s)) return; busy = true; const c = card(), had = document.activeElement === q('.device-turn');
    if (!still()) await c.animate([{ transform: 'none' }, { transform: 'rotateY(88deg)' }], { duration: 190, easing: 'ease-in', fill: 'forwards' }).finished.catch(() => {});
    if (!here.has(el)) return; side = to; held = ''; c.dataset.side = side; c.innerHTML = face(s, { side, size }); swap(q('.device-turn'), turn(s, side)); if (had) q('.device-turn').focus({ preventScroll: true }); settle();
    c.getAnimations().forEach(a => a.cancel()); if (!still()) c.animate([{ transform: 'rotateY(-88deg)' }, { transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.23,1,.32,1)' });
    busy = false; if (!quiet) $('#said').textContent = side === 'done' ? (s.done.brand ? 'Made for Northwind.' : 'An example.') : 'The post.';
  }

  /* ---- what happens to it ---- */
  function jobs() {
    const was = job; job = S.jobOf(s.k); const now = job && job.id + job.state + job.note; if (now === seen) return bar(); seen = now; buttons();
    if (job) $('#said').textContent = job.state === 'done' ? `${title(s)} is ready.` : S.say(job).line;
    if (job?.state !== 'done') return; if (was?.state === 'making' && Date.now() - touched > 2000 && !still() && mounted(s.k) && !document.querySelector('dialog[open]')) flip('done', true);
    const cap = q('figcaption'); if (cap && !busy) cap.innerHTML = under(s, {});
  }
  off.push(S.on('jobs', jobs), ...['credits', 'user', 'place'].map(k => S.on(k, () => { jobs(); buttons(); })), films.each(roll));

  const DO = { make: () => go({ k: s.k }), chat: () => go({ k: s.k, how: 'chat', agent: S.agent() }), turn: () => flip(), play: () => { held = video().paused ? 'on' : 'off'; roll(); }, sound };
  const click = e => {
    pressed = Date.now(); const b = e.target.closest('[data-do]'); if (!b && e.target.matches('video') && !e.target.closest('a')) return DO.play(); if (!b || !el.contains(b) || b.dataset.do === 'next') return;
    const f = DO[b.dataset.do]; if (f) return f(b); const j = S.jobOf(s.k); j ? act(b.dataset.do, j) : b.dataset.do === 'here' && go({ k: s.k, how: 'here' });
  };
  const touch = () => { touched = Date.now(); };
  el.addEventListener('click', click); ['pointerdown', 'keydown'].forEach(t => el.addEventListener(t, touch, true));
  off.push(() => { el.removeEventListener('click', click); ['pointerdown', 'keydown'].forEach(t => el.removeEventListener(t, touch, true)); });
  let size0 = ''; const ro = new ResizeObserver(() => { const c = card(), now = c.clientWidth + 'x' + c.clientHeight; if (now !== size0 && c.clientHeight) { size0 = now; fitText(c); frame(); } });
  buttons(); settle(); ro.observe(card()); seeing.observe(card());
  return {
    flip, sleep: on => { napping = on; roll(); }, get side() { return side; },
    off() { off.forEach(f => f()); offCoin(); ro.disconnect(); seeing.disconnect(); here.delete(el); playing.delete(el); video()?.pause(); films.lead(playing.size); }
  };
}
