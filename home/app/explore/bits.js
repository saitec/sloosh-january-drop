/* Small things every explore page shares: tiles with their name underneath, rows that keep every shape whole, a share, a lost page. */
import { $, $$, esc, icon, button, toast, copy } from '../../js/lib.js';
import * as films from '../../js/films.js';
import { empty as plainNil, open } from '../ui.js';
import * as S from '../state.js';
/* nothing here: the critter always sits on yellow */
export const empty = (...a) => `<div class="x-nil" data-theme="yellow">${plainNil(...a)}</div>`;
/* one picture or film, its name below, never on top. x: { m, r, title, film, href, k } */
export const tile = (x, small = '') => `<a class="t" href="${x.href}"${x.film ? ` data-film="${filmOf(x)}"` : ''} style="--r:${x.r}"><span class="pic"><img src="media/${x.m}.webp" alt="" loading="lazy" decoding="async"></span><b>${esc(x.title)}</b>${small ? `<small>${small}</small>` : ''}</a>`;
const LOOPS = new Set('anime cans chalk clay collar coupe dancer ferry freeze granny jazz lamb lamp moto noodle paparazzi pool popup portal puppets race rainy sapphire sax staff vhsskate vlog'.split(' '));
export const filmOf = x => LOOPS.has(x.film) ? x.film + '-loop' : x.film;
/* rows by true shape: big, busy, calm, busy. A short last row keeps its size and leaves room. */
export function rows(list, draw, goal = [3.4, 2.7, 4.2, 3]) {
  const out = []; let now = [], sum = 0; const end = more => { out.push(`<div class="row" style="--sum:${(sum + more).toFixed(3)}">${now.map(draw).join('')}${more ? `<i class="x-gap" style="--r:${more.toFixed(3)}"></i>` : ''}</div>`); now = []; sum = 0; };
  /* on a phone: wide ones alone, the others in pairs */
  if (innerWidth < 860) { const l = [...list]; while (l.length) { const a = l.shift(); now = [a]; sum = a.r; if (a.r < 1.2) { const i = l.findIndex(x => x.r < 1.2); if (i >= 0) { const b = l.splice(i, 1)[0]; now.push(b); sum += b.r; } } end(a.r < 1.2 && now.length < 2 ? Math.max(.2, 1.4 - sum) : 0); } return out.join(''); }
  for (const x of list) { now.push(x); sum += x.r; if (sum >= goal[out.length % goal.length] - .4) end(0); }
  if (now.length) end(Math.max(0, goal[out.length % goal.length] - .4 - sum)); return out.join('');
}
export const play = el => { films.sleep(false); films.watch(el); };
export const still = el => films.forget(el);
export const words = (list, now, name, label) => `<div class="x-words" role="group" aria-label="${label}">${list.map(([k, n]) => `<button type="button" data-${name}="${k}" aria-pressed="${k === now}">${n}</button>`).join('')}</div>`;
export const share = () => copy(location.href.replace(/\?.*$|(#[^?]*)\?.*$/, '$1') || location.href, 'Link copied.');
export const lost = (line, to, verb) => `<div class="a-stage" data-theme="yellow"><h1 class="vh" tabindex="-1">Not here</h1>${empty('squirrel', line, button('back', verb, { href: to }))}</div>`;
export const see = (id, ids) => open(id, ids).catch(() => { location.hash = 'library'; });
/* the same address without the state that was asked for */
export const plain = () => { location.hash = location.hash.slice(1).split('?')[0]; };
export const search = (id, hint, v = '') => `<label class="x-find" for="${id}">${icon('search')}<span class="vh">${hint}</span><input id="${id}" type="search" autocomplete="off" spellcheck="false" placeholder="${hint}" value="${esc(v)}"></label>`;
export const slider = (id, name, min, max, step, v) => `<label class="sl" for="${id}"><span>${name}</span><output for="${id}"></output><span data-slot="slider"><span data-slot="slider-track"><span data-slot="slider-range"></span></span><span data-slot="slider-thumb"></span><input type="range" class="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${v}"></span></label>`;
export const slide = (i, text) => { const v = (i.value - i.min) / (i.max - i.min); i.closest('.sl').style.setProperty('--v', v); $('output', i.closest('.sl')).innerHTML = text; };
/* a picture from someone’s computer, small enough to remember */
export async function keep(src, max = 700) { try { const i = new Image(); i.src = src; await i.decode(); const q = Math.min(1, max / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement('canvas'); c.width = i.naturalWidth * q; c.height = i.naturalHeight * q; c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); return c.toDataURL('image/webp', .82); } catch { return src; } }
export { S, toast, $, $$, esc, icon, button };
