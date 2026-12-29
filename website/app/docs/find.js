/* Search across the docs. A word in the name counts most, then a heading, then the text. Small typing slips still land. */
import { esc } from '../../js/lib.js';
import { PAGES, file } from './data/nav.js';
import { heads, words, slug } from './text.js';
let ready = null;
const load = () => ready ??= (async () => { const names = [...new Set(PAGES.map(p => p.file))], got = Object.fromEntries(await Promise.all(names.map(async n => [n, await file(n)]))); return PAGES.map(p => { const b = got[p.file][p.path] || []; let at = ''; const lines = []; for (const x of b) { if (x[0] === 'h') at = x[1]; for (const w of words([x])) lines.push([w, at]); } return { ...p, heads: heads(b), lines }; }); })();
const same = { price: 'credits', cost: 'credits', money: 'credits', photo: 'picture', image: 'picture', movie: 'film', video: 'film', clip: 'film', delete: 'remove', login: 'sign', error: 'failed', broken: 'failed', payment: 'billing', refund: 'credits' };
/* how many letters apart, up to 2 */
export function far(a, b) { if (Math.abs(a.length - b.length) > 2) return 3; let row = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { let last = row[0]; row[0] = i; for (let j = 1; j <= b.length; j++) { const was = row[j]; row[j] = Math.min(row[j] + 1, row[j - 1] + 1, last + (a[i - 1] !== b[j - 1])); last = was; } } return row[b.length]; }
const hit = (text, w) => { const t = ' ' + text.toLowerCase(), i = t.search(new RegExp('[^a-z0-9]' + w.replace(/[^a-z0-9@]/g, '\\$&'))); return i > -1 ? 1 : w.length > 3 && t.includes(w) ? .25 : 0; };
export const mark = (text, ws) => { const l = ws.filter(w => w.length > 1).map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')); if (!l.length) return esc(text); return esc(text).replace(new RegExp(`\\b(${l.join('|')})`, 'gi'), '<mark>$1</mark>'); };
const STOP = new Set('a an the to how do does i my is it of in on for with and what can why want you me when where'.split(' '));
export async function find(q) {
  const all = await load(), raw = q.toLowerCase().split(/[^a-z0-9@.]+/).filter(Boolean), ws = raw.filter(w => !STOP.has(w)); if (!ws.length) return { ws: raw, list: [] };
  const names = new Set(all.flatMap(p => `${p.name} ${p.words}`.toLowerCase().split(/\W+/)));
  const forms = ws.map(w => { const f = [[w, 1]]; if (same[w]) f.push([same[w], .5]); if (w.length > 3 && ![...names].some(n => n.startsWith(w))) for (const n of names) if (n.length > 3 && far(w, n) <= (w.length > 6 ? 2 : 1)) f.push([n, .6]); return f; });
  const list = all.map(p => {
    let score = 0, all = true, best = null;
    for (const f of forms) { let top = 0; for (const [w, k] of f) { top = Math.max(top, k * (hit(p.name, w) * 12 + hit(p.words, w) * 7 * (p.words.startsWith(w) ? 2.4 : 1) + hit(p.line, w) * 5)); for (const h of p.heads) top = Math.max(top, k * hit(h, w) * 6); for (const [t, at] of p.lines) { const s = k * hit(t, w) * 3; if (s) { top = Math.max(top, s); if (!best || s > best.s) best = { s, t, at }; } } } if (!top) all = false; score += top; }
    return { ...p, score: all ? score * (p.lesson ? .82 : 1) : 0, text: best?.t || p.line, at: best?.at ? slug(best.at) : '', where: best?.at || '' };
  }).filter(p => p.score).sort((a, b) => b.score - a.score).slice(0, 12);
  return { ws: [...new Set(forms.flatMap(f => f.map(x => x[0])))], list };
}
export const near = p => { const last = p.split('/').at(-1).toLowerCase(); return PAGES.map(x => [x, Math.min(...`${x.path.split('/').at(-1)} ${x.name} ${x.words}`.toLowerCase().split(/[\s/-]+/).concat(x.path.split('/').at(-1)).filter(w => w.length > 2).map(w => w.includes(last) || last.includes(w) ? 0 : far(w, last)))]).sort((a, b) => a[1] - b[1]).slice(0, 4).map(x => x[0]); };
