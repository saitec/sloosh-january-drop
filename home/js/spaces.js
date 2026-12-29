/* Finding Spaces: by address, by word, by kind. */
import SPACES from '../data/spaces.js';
export { SPACES };
const by = new Map(SPACES.map(s => [s.k, s]));
export const find = k => by.get(k);
/* The words over the feed. Each is a kind, said the way a person would. */
export const WORDS = [['', 'Everything'], ['motion', 'Motion'], ['ads', 'Ads'], ['food', 'Food'], ['fashion', 'Fashion'], ['photo', 'Photos'], ['handmade', 'Handmade'], ['3d', '3D'], ['tricks', 'Tricks'], ['x', 'From X']];
const KIND = { motion: 'Motion', ads: 'Ads', food: 'Food', fashion: 'Fashion', photo: 'Photo', handmade: 'Handmade', '3d': '3D', tricks: 'Techniques', x: 'From X' };
export const ofKind = w => SPACES.filter(s => s.kinds.includes(KIND[w]) || (w === '3d' && s.drop === '3d'));
export const dropOf = t => SPACES.filter(s => s.drop === t);
const hay = new Map(); const text = s => hay.get(s.k) ?? hay.set(s.k, [s.name, s.title, s.line, s.by, s.at, s.who, s.model, s.tags, ...s.kinds].join(' ').toLowerCase()).get(s.k);
/* the start of a word counts, the middle of one doesn't: hat is not in that. shoes finds shoe and sneaker */
const SAME = { shoe: 'sneaker', sneaker: 'shoe', car: 'coupe', photo: 'picture', picture: 'photo', video: 'film', movie: 'film', ring: 'jewel', jewelry: 'jewel' };
const starts = (h, v) => { const one = v.replace(/s$/, ''), l = [v, one, SAME[one]].filter(Boolean).map(x => x.replace(/[^\p{L}\p{N}]/gu, '.')); return new RegExp('(^|[^\\p{L}\\p{N}])(' + l.join('|') + ')', 'u').test(h); };
export function search(q) {
  const w = q.toLowerCase().trim().split(/\s+/).filter(Boolean); if (!w.length) return [];
  const score = s => w.reduce((n, v) => n + (starts(s.name.toLowerCase(), v) ? 5 : 0) + (s.kinds.join(' ').toLowerCase().includes(v) ? 2 : 0), 0);
  return SPACES.filter(s => w.every(v => starts(text(s), v))).sort((a, b) => score(b) - score(a));
}
export function like(s) {
  return SPACES.filter(t => t !== s).map((t, i) => [t.kinds.filter(k => s.kinds.includes(k)).length * 3 + (!!t.film === !!s.film) + (t.drop === s.drop) - i / 99, t]).sort((a, b) => b[0] - a[0]).map(a => a[1]);
}
