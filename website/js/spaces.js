/* Finding ideas: by address, by word, by kind. And the few facts about one that every page must agree on. */
import SPACES from '../data/spaces.js';
import { runOf } from '../data/plans.js';
export { SPACES };
const by = new Map(SPACES.map(s => [s.k, s]));
export const find = k => by.get(k);
export const title = s => s.offer || s.name;
/* the finished thing we can show. A post has one only when somebody has made it: the author's own film is never passed off as yours */
export const example = s => s.done || (s.type === 'post' ? null : { m: s.m, r: s.r, film: s.film, one: s.one, brand: 0, alt: s.alt || title(s) });
export const canMake = s => !!runOf(s) && !!example(s);
/* the ideas in the device, in order */
export const DECK = ['x-702153', 'free-rain', 'free-hat', 'free-muddy', 'x-108343', 'x-437338', 'x-333553', 'x-626022'].filter(k => by.has(k) && canMake(find(k)));
export const FEED = SPACES.filter(s => canMake(s) && !DECK.includes(s.k));
/* The words over the feed. Each is a kind, said the way a person would. A word with fewer than three ideas is left out. */
const KIND = { motion: 'Motion', ads: 'Ads', food: 'Food', fashion: 'Fashion', photo: 'Photo', handmade: 'Handmade', x: 'From X' };
export const ofKind = w => SPACES.filter(s => canMake(s) && s.kinds.includes(KIND[w]));
export const WORDS = [['', 'Everything'], ['motion', 'Motion'], ['ads', 'Ads'], ['food', 'Food'], ['fashion', 'Fashion'], ['photo', 'Photos'], ['handmade', 'Handmade'], ['x', 'From X']].filter(([w]) => !w || ofKind(w).length > 2);
const hay = new Map(); const text = s => hay.get(s.k) ?? hay.set(s.k, [s.name, s.offer, s.title, s.line, s.alt, s.done?.alt, s.by, s.at, s.who, s.src?.text, s.model, s.tags, ...s.kinds].join(' ').toLowerCase()).get(s.k);
/* the start of a word counts, the middle of one doesn't: hat is not in that. shoes finds shoe and sneaker */
const SAME = { shoe: 'sneaker|boot|trainer', sneaker: 'shoe|trainer', boot: 'shoe|sneaker', trainer: 'shoe|sneaker', car: 'coupe', photo: 'picture', picture: 'photo', video: 'film', movie: 'film', ring: 'jewel', jewelry: 'jewel', menu: 'food', food: 'menu', hat: 'beanie', beanie: 'hat', logo: 'mascot', mascot: 'logo' };
const safe = x => x.replace(/[^\p{L}\p{N}]/gu, '.'), starts = (h, v) => { const one = v.replace(/s$/, ''), l = [v, one].filter(Boolean).map(safe); if (SAME[one]) l.push(SAME[one]); return new RegExp('(^|[^\\p{L}\\p{N}])(' + l.join('|') + ')', 'u').test(h); };
export function search(q) {
  const w = q.toLowerCase().trim().split(/\s+/).filter(Boolean); if (!w.length) return [];
  const score = s => w.reduce((n, v) => n + (starts(title(s).toLowerCase(), v) ? 6 : starts(s.name.toLowerCase(), v) ? 5 : 0) + (s.kinds.join(' ').toLowerCase().includes(v) ? 2 : 0), canMake(s) ? 1 : 0);
  return SPACES.filter(s => w.every(v => starts(text(s), v))).sort((a, b) => score(b) - score(a));
}
export function like(s) {
  return SPACES.filter(t => t !== s).map((t, i) => [t.kinds.filter(k => s.kinds.includes(k)).length * 3 + (!!t.film === !!s.film) + (t.drop === s.drop) - i / 99, t]).sort((a, b) => b[0] - a[0]).map(a => a[1]);
}
