/* The device on the front page: one idea at a time, in a fixed order. This file moves through them. What a card shows and what its
   buttons do is mount() in js/idea.js. Moving never adds to history; the idea you were on is remembered instead. */
import { $, esc, button, store, still } from './lib.js';
import { DECK, find, title } from './spaces.js';
import * as S from '../app/state.js';
import { mount, mounted, small } from './idea.js';
import { held } from './go.js';

const LAST = DECK.length, EYES = '<svg class="device-eyes" viewBox="0 0 80 44" aria-hidden="true"><ellipse cx="21" cy="22" rx="19" ry="21" fill="#fff"/><ellipse cx="59" cy="22" rx="19" ry="21" fill="#fff"/><g fill="#0A0A0A"><ellipse cx="21" cy="22" rx="8" ry="9.5"/><ellipse cx="59" cy="22" rx="8" ry="9.5"/></g></svg>';
const arrow = button('next', '', { size: 'icon-lg', variant: 'secondary', attrs: 'data-do="next" aria-label="Next idea"' }).replace('<span></span>', '');
let el, body, live = null, at = -1, moving = false;
export const current = () => DECK[at] || '';
const ease = { easing: 'cubic-bezier(.23,1,.32,1)' }, go = (x, frames, o) => still() || !x ? Promise.resolve() : x.animate(frames, { ...ease, ...o }).finished.catch(() => {});

/* ---------- drawing ---------- */
function draw(i) {
  live?.off(); live = null; at = i; const k = DECK[i], s = find(k), n = $('.device-n', el);
  n.textContent = s ? `${i + 1} of ${LAST}` : ''; s ? n.setAttribute('aria-label', `Idea ${i + 1} of ${LAST}`) : n.removeAttribute('aria-label');
  if (s) live = mount(body, s, { at: 'device', next: arrow });
  else body.innerHTML = `<div class="device-card device-end"><h2 tabindex="-1">That’s all of them.</h2></div><div class="device-say"></div><div class="device-dock" data-state="end">${button('again', 'Start again', { variant: 'secondary', attrs: 'data-do="first"' })}${button('down', 'Keep looking', { attrs: 'data-do="feed"' })}</div>`;
  store.set('deck', { k: k || '' }); dispatchEvent(new Event('sloosh:deck')); upNext(); peek();
}
function upNext() {
  const box = $('#next'), l = DECK.slice(at + 1, at + 6).map(find); if (!box) return;
  box.innerHTML = l.length ? `<h2>Up next</h2>${l.map(s => `<button type="button" data-k="${s.k}"><img src="media/${s.done?.brand ? s.done.m : s.m}.webp" width="84" height="56" alt=""><span><b>${esc(title(s))}</b><small>${S.isFree(s) ? 'Free' : s.src ? '@' + esc(s.src.at) : esc(small(s))}</small></span></button>`).join('')}` : '';
}

/* ---------- moving ---------- */
async function slide(i, dir = 1) {
  if (moving || i < 0 || i > LAST || i === at) return; moving = true; const had = el.contains(document.activeElement);
  const card = $('.device-card', el), x = new DOMMatrix(getComputedStyle(card).transform).m41;
  await go(card, [{ transform: `translateX(${x}px) rotate(${x / 28}deg)` }, { transform: `translateX(${x - dir * 56}px) rotate(${-dir * 3}deg)`, opacity: 0 }], { duration: 170, easing: 'ease-in', fill: 'forwards' });
  draw(i); moving = false;
  go($('.device-card', el), [{ transform: 'translateY(8px) scale(.965)', opacity: .3 }, {}], { duration: 300 }); go($('.device-say', el), [{ opacity: 0, transform: 'translateY(8px)' }, {}], { duration: 340, delay: 90, fill: 'backwards' });
  const s = find(DECK[i]); $('#said').textContent = s ? `${title(s)}. Idea ${i + 1} of ${LAST}.` : 'That’s all of them.';
  if (had && !el.contains(document.activeElement)) ($('[data-do=next]', el) || $('.device-dock>:last-child', el))?.focus({ preventScroll: true });
  const after = find(DECK[i + 1]); if (after) new Image().src = `media/${after.m}.webp`;
}
export const next = () => slide(at + 1), back = () => slide(at - 1, -1), flip = () => live?.flip();
export const sleep = on => { napping = on; live?.sleep(on); };
export function show(k) { const i = DECK.indexOf(k); if (i < 0) return false; if (i !== at) draw(i); return true; }
/* the first free poster they have not made yet. Explore has no device, so there it goes to the posters' shelf */
export function showFree() {
  const k = DECK.find(k => find(k).free && !S.jobOf(k)) || DECK.find(k => find(k).free); show(k); const shelf = $('#explore:not([hidden]) #ex-free');
  if (shelf) shelf.scrollIntoView({ block: 'center', behavior: 'instant' }); else { scrollTo({ top: 0, behavior: 'instant' }); $('.device-dock [data-do=make]', el)?.focus({ preventScroll: true }); }
}

/* Each finished example shows itself once: the card turns over after a while, and turns back when the film has played. Any touch ends that. */
let timer, napping = false; const peeked = new Set(), hush = () => { clearTimeout(timer); if (current()) peeked.add(current()); };
function peek() {
  clearTimeout(timer); const k = current(), ok = () => current() === k && !napping && mounted(k) && !S.jobOf(k) && !document.hidden && !document.querySelector('dialog[open]') && el.getBoundingClientRect().bottom > innerHeight * .5;
  if (!k || still() || peeked.has(k)) return;
  timer = setTimeout(() => { if (!ok() || live.side === 'done' || peeked.has(k)) return; peeked.add(k); live.flip('done', true); timer = setTimeout(() => { if (ok() && live.side === 'done') live.flip('post', true); }, 1000 * Math.min(12, Math.max(5, ($('video', body)?.duration || 6) + .6))); }, 6500);
}

/* ---------- starting ---------- */
export function start(box) {
  el = box; body = $('.device-body', el);
  if (!body) { el.innerHTML = `<div class="device-bar">${EYES}<span class="device-n"></span></div><div class="device-body"></div>`; body = $('.device-body', el); }
  /* an idea they wanted but could not start yet comes first, then the one they were on */
  const want = held()?.k, was = store.get('deck', null)?.k, i = DECK.indexOf(DECK.includes(want) ? want : was); draw(Math.max(0, i));
  /* a made-up person (?as=) always starts at the first idea */
  S.on('account', () => { if (store.held) draw(0); }); ['credits', 'user'].forEach(w => S.on(w, upNext));

  el.addEventListener('click', e => { const b = e.target.closest('[data-do]')?.dataset.do; if (b === 'next') next(); if (b === 'first') slide(0, -1); if (b === 'feed') feed(); });
  $('#next').addEventListener('click', e => { const k = e.target.closest('[data-k]')?.dataset.k; if (k) slide(DECK.indexOf(k)); });
  ['pointerdown', 'keydown'].forEach(t => el.addEventListener(t, hush, true));
  addEventListener('pointermove', look, { passive: true });
  swipe();
}
export const feed = () => { const w = $('.words'); scrollTo({ top: w.getBoundingClientRect().top + scrollY - $('.top').offsetHeight + (getComputedStyle(w).position === 'sticky' ? 0 : w.offsetHeight), behavior: still() ? 'instant' : 'smooth' }); };
/* the eyes watch the pointer */
let px = 0, py = 0, tick = 0; function look(e) {
  px = e.clientX; py = e.clientY; if (tick || e.pointerType !== 'mouse') return;
  tick = requestAnimationFrame(() => { tick = 0; const g = $('.device-eyes g', el), b = g?.parentNode.getBoundingClientRect(); if (!b?.width || b.bottom < 0) return; const a = Math.atan2(py - b.top - b.height / 2, px - b.left - b.width / 2); g.style.transform = `translate(${Math.cos(a) * 7}px,${Math.sin(a) * 8}px)`; });
}
/* a thumb flicks the card away. Mostly sideways only; up and down still scrolls the page (touch-action in home.css) */
function swipe() {
  let d = null;
  el.addEventListener('pointerdown', e => { const c = e.target.closest('.device-card'); d = e.pointerType === 'mouse' || !c || moving ? null : { x: e.clientX, y: e.clientY, t: e.timeStamp, c, on: false }; });
  el.addEventListener('pointermove', e => {
    if (!d) return; const x = e.clientX - d.x;
    if (!d.on && Math.abs(x) > 10 && Math.abs(x) > Math.abs(e.clientY - d.y) * 1.2) { d.on = true; try { el.setPointerCapture(e.pointerId); } catch {} }
    if (d.on) d.c.style.transform = `translateX(${x}px) rotate(${x / 28}deg)`;
  });
  const drop = e => {
    if (!d) return; const o = d, x = e.clientX - o.x; d = null; if (!o.on) return;
    /* the press that ends a flick is not a press on what was under it */
    const no = k => { k.stopPropagation(); k.preventDefault(); }; addEventListener('click', no, { capture: true, once: true }); setTimeout(() => removeEventListener('click', no, true), 60);
    const far = Math.abs(x) >= 48 || Math.abs(x) / Math.max(1, e.timeStamp - o.t) > .5, to = at + (x < 0 ? 1 : -1);
    if (e.type === 'pointerup' && far && to >= 0 && to <= LAST) return void slide(to, x < 0 ? 1 : -1);
    const from = o.c.style.transform; o.c.style.transform = ''; go(o.c, [{ transform: from }, { transform: 'none' }], { duration: 240 });
  };
  el.addEventListener('pointerup', drop); el.addEventListener('pointercancel', drop);
}
