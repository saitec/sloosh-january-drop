/* One index of everything, for the search page and the palette: Spaces, looks, models, people, contests, docs, places, your library. */
import SPACES from '../../data/spaces.js';
import { SPACES as RUNS } from '../spaces/data.js';
import { store } from '../../js/lib.js';
import * as S from '../state.js';
import { MODELS, LOOKS, DEMO, MAKERS, madeBy, CONTESTS, EVENTS } from './data.js';
/* the docs keep their own list; without it, one page still answers */
const DOCS = await import('../docs/data/nav.js').then(m => m.PAGES.map(p => [p.name, '#docs/' + p.path, `${p.words || ''} ${p.line || ''}`, p.line || 'Help'])).catch(() => [['Get help', '#docs/support', 'support contact', 'Help']]);
export const PLACES = [['Make a picture', '#studio/image', 'pic', 'image create generate studio photo'], ['Make a film', '#studio/video', 'film', 'video create generate studio clip'], ['Make a sound', '#studio/audio', 'music', 'audio voice music create studio speech'], ['New space', '#new-space', 'plus', 'canvas build wire'], ['Library', '#library', 'copy', 'my things files made'], ['Projects', '#projects', 'folder', 'folders'], ['Runs', '#runs', 'clock', 'jobs cooking progress'], ['Templates', '#templates', 'grid', 'looks'], ['Models', '#models', 'eye', 'compare'], ['Contests', '#contests', 'flag', 'win prize enter'], ['Events', '#events', 'mic', 'live zoom'], ['Quick tools', '#tools', 'crop', 'crop squash convert resize'], ['Calypso', '#calypso', 'film', 'long film idea'], ['Influencer', '#influencer', 'user', 'person made up'], ['Avatar', '#avatar', 'mic', 'talking face script'], ['Warehouse', '#warehouse', 'box', 'brand memory rules'], ['Connect your agent', '#connect', 'plug', 'claude chatgpt cursor mcp'], ['Skills', '#skills', 'cap', 'taste'], ['Plans', '#pricing', 'card', 'price money upgrade'], ['Usage', '#settings/usage', 'clock', 'credits spent'], ['Settings', '#settings', 'gear', 'account profile'], ['January drop', '#drop', 'bell', 'new']];
const SAME = { photo: 'picture', photos: 'picture', image: 'picture', images: 'picture', video: 'film', videos: 'film', movie: 'film', car: 'coupe vintage car', shoes: 'sneaker shoe', sneaker: 'shoe', ring: 'rings ring', jewelry: 'jewellery jewel', jewelery: 'jewellery', perfume: 'fragrance', animation: 'animation', cartoon: 'anime animation', voice: 'voice reading languages', speech: 'reading voice', price: 'plans', cheap: 'quick' };
const row = (type, title, href, more = {}) => ({ type, title, href, ...more, hay: `${title} ${more.also || ''}`.toLowerCase() });
let fixed; const steady = () => fixed ??= [
  ...SPACES.map(s => row('space', s.name, '#space/' + s.k, { m: s.m, r: s.r, film: s.film && s.m, note: s.type === 'post' ? s.who : s.model || '', also: `${s.title || ''} ${s.line} ${s.tags} ${s.kinds} ${s.by} ${s.model || ''} ${s.film ? 'film' : 'picture'}` })),
  ...RUNS.filter(s => !SPACES.some(x => x.k === s.k)).map(s => row('space', s.name, '#spaces/open/' + s.k, { m: s.m, r: s.r, note: s.model || '', also: `${s.line || ''} ${s.tags || ''} ${s.cat || ''} ${s.cats || ''}` })),
  ...LOOKS.map(s => row('look', s.name, '#templates/' + s.k, { m: s.m, r: s.r, film: s.film && s.m, note: s.film ? 'Film' : 'Picture', also: `${s.line} ${s.tags} ${s.kinds}` })),
  ...MODELS.map(m => row('model', m.name, '#models/' + m.k, { note: m.good, m: m.work[0]?.m, also: `${m.maker} ${m.good} ${{ image: 'picture', video: 'film', audio: 'sound audio' }[m.kind]}` })),
  ...Object.keys(DEMO).map(n => row('person', n, '#creator/' + n, { note: DEMO[n].line, img: `media/${DEMO[n].work[0].m}.webp`, also: DEMO[n].work.map(w => w.title).join(' ') })), ...MAKERS.map(n => row('person', n, '#creator/' + n, { note: madeBy(n)[0].name, img: `media/${madeBy(n)[0].m}.webp`, also: '' })),
  ...CONTESTS.map(c => row('contest', c.name, '#contests/' + c.k, { note: c.when, also: c.brief })), ...EVENTS.map(c => row('contest', c.name, '#events/' + c.k, { note: c.when, also: c.line + ' event live zoom' })),
  ...DOCS.map(d => row('doc', d[0], d[1], { note: d[3], also: d[2] }))];
export const TYPES = [['mine', 'Yours'], ['space', 'Spaces'], ['look', 'Looks'], ['model', 'Models'], ['person', 'People'], ['contest', 'Contests and events'], ['doc', 'Help']];
const mine = () => S.items().map(i => row('mine', i.title, '#library', { id: i.id, img: i.src, r: i.r, note: { image: 'Picture', video: 'Film', audio: 'Sound', element: 'Kept', upload: 'Uploaded' }[i.kind] || '', also: `${i.prompt || ''} ${i.model || ''}` }));
const split = q => q.toLowerCase().trim().split(/\s+/).filter(Boolean);
export function find(q) {
  const w = split(q); if (!w.length) return [];
  const at = (h, x) => new RegExp('(^|[^\\p{L}\\p{N}])' + x.replace(/[^\p{L}\p{N}]/gu, '.'), 'u').test(h), hit = (h, v) => { const one = v.replace(/s$/, ''); return at(h, v) || one.length > 2 && at(h, one) || `${SAME[v] || ''} ${SAME[one] || ''}`.split(' ').some(x => x && at(h, x)); };
  return [...mine(), ...steady()].filter(x => w.every(v => hit(x.hay, v))).map(x => { const t = x.title.toLowerCase(); return [w.reduce((n, v) => n + (t.startsWith(v) ? 9 : 0) + (new RegExp('\\b' + v.replace(/[^\w]/g, '.')).test(t) ? 5 : t.includes(v) ? 3 : 0), t === q.toLowerCase().trim() ? 20 : 0), x]; }).sort((a, b) => b[0] - a[0]).map(a => a[1]);
}
/* one or two letters out: say what they probably meant */
const far = (a, b) => { if (a.length === b.length && [...a].filter((c, i) => c !== b[i]).length === 2) { const i = [...a].findIndex((c, i) => c !== b[i]); if (a[i] === b[i + 1] && a[i + 1] === b[i]) return 1; } if (Math.abs(a.length - b.length) > 2) return 9; let p = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = c; } return p.at(-1); };
let known; export function meant(q) {
  known ??= [...new Set([...Object.keys(SAME), ...steady().flatMap(x => `${x.title} ${x.also || ''}`.toLowerCase().match(/[a-z0-9.-]{3,}/g) || [])])];
  const w = split(q), out = w.map(v => known.includes(v) || v.length < 3 ? v : known.map(k => [far(v, k), k]).sort((a, b) => a[0] - b[0] || Math.abs(a[1].length - v.length) - Math.abs(b[1].length - v.length))[0]).map(x => Array.isArray(x) ? x[0] <= (x[1].length > 5 ? 2 : 1) ? x[1] : null : x);
  const t = out.join(' '); return out.includes(null) || t === w.join(' ') || !find(t).length ? '' : t;
}
export const recent = () => store.get('looked', []);
export const remember = q => { q = q.trim(); if (q.length > 1) store.set('looked', [q, ...recent().filter(x => x.toLowerCase() !== q.toLowerCase())].slice(0, 6)); };
export const forgetOne = q => store.set('looked', q == null ? [] : recent().filter(x => x !== q));
