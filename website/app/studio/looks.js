/* Looks to start from: finished work, with its words and settings, put straight into the composer. */
import { $, $$, esc, icon, dialog, toast } from '../../js/lib.js';
import { tile, picks, press, hoverFilms } from '../ui.js';
import SPACES from '../../data/spaces.js';
import { MODELS, SHAPES, ratio } from './models.js';
const SAME = { 'Seedream 5.0 Pro': 'Seedream 5 Pro', 'Wan 3.0': 'Wan 3 Prime', 'Muse Image 1.0': 'Muse Image 2', 'GPT Image 2.5 Sunburst': 'GPT Image 2.5 Sunburst' };
export const looksOf = kind => SPACES.filter(s => (!s.type || s.type === 'space' && kind === 'image' && !s.film) && !!s.film === (kind === 'video'));
export async function fillFrom(k) {
  const s = SPACES.find(x => x.k === k); if (!s) return null; const kind = s.film ? 'video' : 'image', r = (await import('../../data/recipes.js')).default[k] || {}, name = SAME[s.model] || s.model;
  const tidy = t => t.replace(/@?Image 1/g, 'the first picture'), long = r.prompt?.length > 1600 || !r.prompt, text = long ? [s.line, ...(r.keys || []).slice(0, 3), ...(r.shots || []).map(x => x[1] + '.')].join(' ') : tidy(r.prompt);
  const m = MODELS[kind].find(x => x.n === name) || MODELS[kind][0], shape = SHAPES[kind].reduce((a, b) => Math.abs(Math.log(ratio(b) / s.r)) < Math.abs(Math.log(ratio(a) / s.r)) ? b : a);
  return { kind, name: s.name, text, shape, mode: kind === 'video' ? 'words' : '', model: { [kind === 'video' ? 'words' : '']: m.n }, secs: 5, n: 1, size: m.res[0], from: k };
}
export function open(kind, ok) {
  const l = looksOf(kind), words = ['All', ...new Set(l.flatMap(s => s.kinds))]; let now = 'All', q = '';
  const d = dialog(`<div class="st-looks"><header><h2 class="t-head">Pick a look.</h2><button type="button" data-slot="button" data-variant="ghost" data-size="icon" data-act="close" aria-label="Close">${icon('x')}</button></header><div class="st-looks-b">${picks(words.map(w => [w, w]), now, 'w', 'Kind')}<input data-slot="input" type="search" placeholder="Search" aria-label="Search looks"></div><div class="st-looks-l"></div></div>`, { theme: 'dark', kind: 'st-side', label: 'Pick a look' });
  const show = () => { const hit = l.filter(s => (now === 'All' || s.kinds.includes(now)) && `${s.name} ${s.line} ${s.tags}`.toLowerCase().includes(q)); $('.st-looks-l', d).innerHTML = hit.length ? `<div class="a-wall">${hit.map(s => tile({ id: s.k, r: s.r, title: s.name, src: `media/${s.m}.webp`, film: s.film ? `media/${s.m}.mp4` : null })).join('')}</div>` : '<p class="t-title">Nothing looks like that.</p>'; };
  d.addEventListener('click', async e => { const w = e.target.closest('[data-w]'), t = e.target.closest('.a-tile'); if (w) { now = w.dataset.w; press(d, 'w', now); show(); } if (t) { const f = await fillFrom(t.dataset.id); d.close(); ok(f); } });
  d.addEventListener('input', e => { q = e.target.value.trim().toLowerCase(); show(); }); hoverFilms(d); show(); $('input', d).blur();
}
