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
/* Everything written down about an idea: its title, what is in the picture, its tags. Techniques are parts for makers, so search leaves them out. */
const QUIET = ['k', 'm', 'id', 'ask', 'type', 'drop'], flat = o => Object.entries(o).filter(([k, v]) => !QUIET.includes(k) && (typeof v === 'string' || Array.isArray(v))).flatMap(x => x[1]).join(' ');
const hay = new Map(), text = s => hay.get(s.k) ?? hay.set(s.k, `${flat(s)} ${s.done?.alt || ''} ${s.type === 'poster' ? 'poster' : ''}`.toLowerCase()).get(s.k), said = s => (s.src?.text || '').toLowerCase();
/* the start of a word counts, the middle of one doesn't: hat is not in that. shoes finds shoe and sneaker, hiking finds hike */
const SAME = { shoe: 'sneaker|boot|trainer', sneaker: 'shoe|trainer', boot: 'shoe|sneaker', trainer: 'shoe|sneaker', car: 'coupe', photo: 'picture', picture: 'photo', video: 'film', movie: 'film', ring: 'jewel', jewelry: 'jewel', jewelery: 'jewel', menu: 'food', food: 'menu', hat: 'beanie', beanie: 'hat', logo: 'mascot', mascot: 'logo', tent: 'camp', camp: 'tent', outdoor: 'camp|tent|trail|mountain', hik: 'trail|alpine|mountain|boot', hike: 'trail|alpine|mountain|boot', jacket: 'coat|parka', coat: 'jacket|parka', clothe: 'outfit|dress|jacket|hoodie', clothing: 'outfit|dress|jacket|hoodie', weather: 'rain|storm' };
const safe = x => x.replace(/[^\p{L}\p{N}]/gu, '.'), stem = v => { const one = v.replace(/s$/, ''), ing = v.length > 5 && v.replace(/ing$/, ''); return ing && ing !== v && /[aeiou]/.test(ing) ? ing : one; };
/* every way to say one word, as a pattern */
const WAYS = new Map(), ways = v => WAYS.get(v) ?? WAYS.set(v, new RegExp('(^|[^\\p{L}\\p{N}])(' + [safe(v), safe(stem(v)), SAME[v], SAME[stem(v)]].filter(Boolean).join('|') + ')', 'u')).get(v);
export const has = (h, v) => ways(v).test(h);
export const wordsOf = q => q.toLowerCase().trim().split(/\s+/).filter(Boolean);
/* The ideas on the front page come first, then a word in the title, then the rest. What you would get counts for more than what the post shows. */
export function search(q) {
  const w = wordsOf(q); if (!w.length) return [];
  const score = s => w.reduce((n, v) => n + (has(title(s).toLowerCase(), v) ? 6 : has(s.name.toLowerCase(), v) ? 5 : 0) + (s.kinds.join(' ').toLowerCase().includes(v) ? 2 : 0) + (DECK.includes(s.k) && has(text(s), v) ? 9 : 0) + (has((s.done?.alt || '').toLowerCase(), v) ? 3 : 0), (canMake(s) ? 1 : 0) - text(s).length / 1e5); /* two the same: the one with less else going on */
  /* a short word is a whole word when there is one: car is not carpet */
  const whole = (s, v) => new RegExp(`(^|[^\\p{L}])${safe(v)}s?(?!\\p{L})`, 'u').test(text(s)); let l = SPACES.filter(s => s.type !== 'tech' && w.every(v => has(text(s) + ' ' + said(s), v)));
  for (const v of w) if (v.length < 4 && l.some(s => whole(s, v))) l = l.filter(s => whole(s, v));
  return l.map(s => [score(s), s]).sort((a, b) => b[0] - a[0]).map(a => a[1]);
}
/* the words people can find ideas by, for guessing at a slip of the finger */
export const known = () => [...Object.keys(SAME), ...SPACES.filter(s => s.type !== 'tech').flatMap(s => text(s).match(/\p{L}{3,}/gu) || [])];
export function like(s) {
  return SPACES.filter(t => t !== s).map((t, i) => [t.kinds.filter(k => s.kinds.includes(k)).length * 3 + (!!t.film === !!s.film) + (t.drop === s.drop) - i / 99, t]).sort((a, b) => b[0] - a[0]).map(a => a[1]);
}
