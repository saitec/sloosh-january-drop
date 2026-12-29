/* The feed. Rows are composed by hand from each piece's true shape: every tile in a row takes width in proportion to its ratio,
   so all of them come out the same height with nothing cropped and nothing to measure. CSS does the layout, on every screen.
   In a row: a Space's name, '!word' for a word tile, or [a, b] for two stacked in one column. */
import { esc, url, $, $$ } from './lib.js';
import { SPACES, find, ofKind, dropOf } from './spaces.js';
import { WORD_TILES } from './words.js';

export const FRONT = [
  ['sax', 'rings', 'toy'],
  ['fisheye', '!join', 'paparazzi', 'pool'],
  ['coupe']
];
const REST = [
  ['horse', '!late', 'dancer', 'vlog'],
  ['street', ['t-circle', 't-loud'], 'flash-food', 'jewel-close'],
  '>drop',
  ['ribbon', 'portal', 'ferry'],
  ['orbit', '!deep', 'stairs', 'ugc-ad'],
  ['staff'],
  ['hands-at-the-table', '!lunch', 'pixelfood', 'balm'],
  ['moto', 'retro-video', 'alpine', 'serum'],
  ['family', 'dish', 'doc-film'],
  ['jewel-worn', 't-dots', 'x-702153', 'sequin'],
  ['rainy', '!eyes'],
  ['three-clips', 'teal', 'moodboard-shoot', '!mine', 'ginger'],
  ['park', 'jewel-studio', 'flash-night'],
  ['library', 't-type']
];
const ratio = x => Array.isArray(x) ? 1 / x.reduce((n, y) => n + 1 / ratio(y), 0) : x[0] === '!' ? +WORD_TILES[x.slice(1)]().match(/--r:([\d.]+)/)[1] : find(x).r;

export function tile(s, first) {
  const w = Math.round(620 * Math.max(1, s.r)), h = Math.round(w / s.r);
  return `<a class="t" href="#space/${s.k}" data-k="${s.k}"${s.film ? ` data-film="${s.m}${s.one ? '' : '-loop'}"` : ''} style="--r:${s.r}"><span class="pic"><img src="media/${s.m}.webp" width="${w}" height="${h}" alt=""${first ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"'}></span><b>${esc(s.name)}</b>${s.type === 'post' ? `<small>By ${esc(s.who)}, on X</small>` : ''}</a>`;
}
const cell = (x, first) => Array.isArray(x) ? `<div class="two" style="--r:${ratio(x).toFixed(4)}">${x.map(y => cell(y)).join('')}</div>` : x[0] === '!' ? WORD_TILES[x.slice(1)]() : tile(find(x), first);
export function row(l, first = false) { const sum = l.reduce((n, x) => n + ratio(x), 0); return `<div class="row${l.length === 1 ? ' solo' : ''}" style="--sum:${sum.toFixed(3)}">${l.map(x => cell(x, first)).join('')}</div>`; }

/* For filters, search and shuffles: the same rhythm, dealt from any list. Big, busy, calm, busy. */
export function compose(list, { end = '' } = {}) {
  const goal = [3.1, 2.3, 3.9, 2.6], rows = []; let now = [], sum = 0;
  for (const s of list) { now.push(s.k); sum += s.r; if (sum >= goal[rows.length % 4] - .35) { rows.push(now); now = []; sum = 0; } }
  if (end) { now.push(end); sum += ratio(end); }
  if (now.length) { if (sum < 1.7 && rows.length) rows[rows.length - 1].push(...now); else rows.push(now); }
  return rows;
}
const dropHead = () => `<header class="drop-h" data-theme="yellow"><h2 aria-label="The December drop."><span aria-hidden="true">December<br>dr<i>o</i>p.</span></h2><img class="critter" src="${url('../kit/critters/dog-down.webp')}" alt="">
  <div class="drop-p"><div data-slot="toggle-group" data-variant="outline" data-size="lg" role="group" aria-label="December drop">${[['3d', '3D'], ['animation', 'Animation']].map(([k, n]) => `<button type="button" data-slot="toggle-group-item" data-variant="outline" data-size="lg" data-act="drop" data-v="${k}" aria-pressed="${k === '3d'}" data-state="${k === '3d' ? 'on' : 'off'}">${n}</button>`).join('')}</div><p class="t-body" data-drop-line></p></div></header><div data-drop></div>`;
const LINE = { '3d': 'Built in code. Needs ChatGPT.', animation: 'One click, made with Kling.' };
const DROP_ROWS = { '3d': [['d-ball', '!seen'], ['x-140325', 'x-565862', 'x-333553'], ['x-626022', 'x-108343'], ['d-coin', 'x-482393', 'x-437338']], animation: [['race', 'clay'], ['jazz', 'anime', 'puppets'], ['popup', 'noodle', 'freeze'], ['chalk', 'lamp'], ['granny', '!again']] };
export function drop(root, k) {
  const box = $('[data-drop]', root); if (!box) return;
  box.innerHTML = DROP_ROWS[k].filter(r => r.some(x => x[0] !== '!')).map(r => row(r)).join(''); $('[data-drop-line]', root).textContent = LINE[k];
  $$('[data-act=drop]', root).forEach(b => { const on = b.dataset.v === k; b.setAttribute('aria-pressed', on); b.dataset.state = on ? 'on' : 'off'; });
}
/* The rest of the front page, a few rows at a time, so nothing ever waits on it. */
export function fillRest(el, done) {
  let i = 0; const step = () => {
    const box = document.createElement('div'); box.innerHTML = REST.slice(i, i += 3).map(r => r === '>drop' ? `<section class="drop" id="drop">${dropHead()}</section>` : row(r)).join('');
    const d = $('.drop', box); if (d) { drop(d, '3d'); const io = new IntersectionObserver(e => { if (e.at(-1).isIntersecting) { io.disconnect(); d.classList.add('go'); } }, { threshold: .15 }); io.observe(d); } el.append(...box.childNodes); i < REST.length ? setTimeout(step, 30) : done?.();
  }; step();
}
const mix = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
export const listFor = w => w === 'again' ? mix(SPACES) : ofKind(w);
export const rowsFor = (list, opt) => compose(list, opt).map((r, i) => row(r, !i)).join('');
export const inFront = FRONT.flat(2), dropped = dropOf;
