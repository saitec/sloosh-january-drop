/* The feed. Up to three across, full width: every tile in a row takes width in proportion to its shape, so a row is one height,
   nothing is cropped and nothing has to be measured. CSS does the layout. Phones get rows of up to two. */
import { esc, button, critter } from './lib.js';
import { FEED, WORDS, find, ofKind, title } from './spaces.js';
import * as S from '../app/state.js';

/* lit: ideas found by what their finished example shows. They are drawn with that picture */
let lit = new Set(); const JOIN = '!join', JOIN_R = .8, ratio = k => k === JOIN ? JOIN_R : lit.has(k) ? find(k).done.r : find(k).r;
export const phone = () => innerWidth <= 860;
/* the first rows are chosen by hand. Row three holds the way in, for people who are not in yet */
const FIRST = [['sax', 'rings', 'toy'], ['fisheye', 'paparazzi', 'dancer'], ['pool', JOIN, 'coupe'], ['horse', 'rainy', 'vlog'], ['street', 'moto', 'flash-food']];

/* ---------- drawing ---------- */
const badge = k => { const j = S.jobOf(k), t = j ? S.say(j).badge : ''; return t && `<span class="t-badge">${esc(t)}</span>`; };
export function tile(s, first) {
  const d = lit.has(s.k) ? s.done : s, w = Math.round(620 * Math.max(1, d.r)), h = Math.round(w / d.r);
  return `<a class="t" href="#space/${s.k}" data-k="${s.k}"${d.film ? ` data-film="${d.m}${d.one ? '' : '-loop'}"` : ''} style="--r:${d.r}"><span class="pic"><img src="media/${d.m}.webp" width="${w}" height="${h}" alt="${esc(d.alt || title(s))}"${first ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"'}>${badge(s.k)}</span><b>${esc(title(s))}</b>${s.type === 'post' ? `<small>By ${esc(s.src?.who || s.who)}, on X</small>` : ''}</a>`;
}
const join = () => `<div class="home-join" style="--r:${JOIN_R}"><h3>Three posters are free.</h3>${critter('squirrel-coin')}${button('', 'Get my three', { act: 'free-three', variant: 'ink', attrs: 'data-from="tile"' })}</div>`;
export function row(l, first = false) { const sum = l.reduce((n, k) => n + ratio(k), 0); return `<div class="row${l.length === 1 ? ' solo' : ''}" style="--sum:${sum.toFixed(3)}">${l.map(k => k === JOIN ? join() : tile(find(k), first)).join('')}</div>`; }
/* a job started, moved on or ended: only the words on its tile change */
export function badges(root) { root.querySelectorAll('a.t[data-k]').forEach(a => { const was = a.querySelector('.t-badge'), html = badge(a.dataset.k); if ((was?.outerHTML || '') === html) return; was?.remove(); a.querySelector('.pic').insertAdjacentHTML('beforeend', html); }); }

/* ---------- dealing any list into rows ---------- */
/* Big, busy, calm, busy. Of the next dozen pieces, the three that come closest to the height this row should have. */
function wide(keys) {
  const goal = [3.5, 2.6, 3.9, 3].map(g => Math.max(g, innerWidth / 620)), rows = []; let pool = [...keys];
  while (pool.length > 2) {
    const a = pool[0], near = pool.slice(1, 13), g = goal[rows.length % 4]; let best, least = 1e9;
    /* if what is left can't make full rows, two wide ones share a row */
    const pair = pool.length % 3 && ratio(a) > 1.3 && near.find(k => ratio(a) + ratio(k) > 2.9);
    if (pair) best = [a, pair]; else for (let i = 0; i < near.length; i++) for (let j = i + 1; j < near.length; j++) { const d = Math.abs(ratio(a) + ratio(near[i]) + ratio(near[j]) - g) + (i + j) * .02; if (d < least) { least = d; best = [a, near[i], near[j]]; } }
    pool = pool.filter(k => !best.includes(k)); rows.push(turnAbout(best, rows.length));
  }
  if (pool.length) rows.push(pool); return rows;
}
/* the widest piece goes left, then right, so rows don't line up */
const turnAbout = (l, i) => { const w = l.reduce((a, b) => ratio(b) > ratio(a) ? b : a), rest = l.filter(k => k !== w); return ratio(w) < 1.3 ? l : i % 2 ? [w, ...rest] : [...rest, w]; };
/* phones: wide pieces alone, tall ones in twos of about the same shape */
function narrow(keys) {
  const pool = [...keys], rows = [], alone = [];
  while (pool.length) { const a = pool.shift(); if (ratio(a) >= 1.25) { rows.push([a]); continue; } const i = pool.findIndex(k => ratio(k) < 1.25 && Math.min(ratio(a), ratio(k)) / (ratio(a) + ratio(k)) >= .36); i < 0 ? alone.push(a) : rows.push([a, pool.splice(i, 1)[0]]); }
  /* whoever is left over: two together when there are two, else one */
  while (alone.length) rows.push(alone.splice(0, 2)); return rows;
}
const compose = keys => phone() ? narrow(keys) : wide(keys);
const draw = (rows, first) => rows.map((r, i) => row(r, first && !i)).join('');

/* ---------- what each page asks for ---------- */
export const listFor = w => w ? ofKind(w) : FEED;
export const isWord = w => WORDS.some(x => x[0] === w);
/* in order: the best match stays first, so a row takes the next ones until it is full */
function lined(keys) { const rows = []; let r = [], sum = 0; for (const k of keys) { r.push(k); sum += ratio(k); if (r.length === 3 || sum > 3.4) { rows.push(r); r = []; sum = 0; } } if (r.length) rows.push(r); return rows; }
export const rowsFor = (list, { inOrder = false, done = () => false } = {}) => { const l = list.map(s => s.k); lit = new Set(list.filter(s => s.done && done(s)).map(s => s.k)); const html = draw(inOrder && !phone() ? lined(l) : compose(l), true); lit = new Set(); return html; };
/* The plain front page, in two parts: the first two rows are in index.html already, the rest waits until the page is quiet. */
export function front(signedIn) {
  const keys = FEED.map(s => s.k), have = k => k === JOIN ? !signedIn : keys.includes(k);
  const opening = FIRST.map(r => r.filter(have)).filter(r => r.length === 3), used = new Set(opening.flat()), rest = keys.filter(k => !used.has(k));
  const rows = phone() ? narrow([...opening.flat(), ...rest]) : [...opening, ...wide(rest)];
  return [draw(rows.slice(0, 2), true), draw(rows.slice(2))];
}
