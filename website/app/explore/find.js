/* Everything that is not an idea, for the search page and the palette: your library, models, people, contests, help, places. Ideas are found by js/spaces.js. */
import { SPACES, search, known, has, wordsOf } from '../../js/spaces.js';
import { SPACES as RUNS } from '../spaces/data.js';
import { store } from '../../js/lib.js';
import * as S from '../state.js';
import { MODELS, DEMO, MAKERS, madeBy, CONTESTS, EVENTS } from './data.js';
/* the docs keep their own list; without it, one page still answers */
const DOCS = await import('../docs/data/nav.js').then(m => m.PAGES.map(p => [p.name, '#docs/' + p.path, `${p.words || ''} ${p.line || ''}`, p.line || 'Help'])).catch(() => [['Get help', '#docs/support', 'support contact', 'Help']]);
export const PLACES = [['Make a picture', '#studio/image', 'pic', 'image create generate studio photo'], ['Make a film', '#studio/video', 'film', 'video create generate studio clip'], ['Make a sound', '#studio/audio', 'music', 'audio voice music create studio speech'], ['New space', '#new-space', 'plus', 'canvas build wire'], ['Library', '#library', 'copy', 'my things files made'], ['Projects', '#projects', 'folder', 'folders'], ['Runs', '#runs', 'clock', 'jobs cooking progress'], ['Templates', '#templates', 'grid', 'looks'], ['Models', '#models', 'eye', 'compare'], ['Contests', '#contests', 'flag', 'win prize enter'], ['Events', '#events', 'mic', 'live zoom'], ['Quick tools', '#tools', 'crop', 'crop squash convert resize'], ['Calypso', '#calypso', 'film', 'long film idea'], ['Influencer', '#influencer', 'user', 'person made up'], ['Avatar', '#avatar', 'mic', 'talking face script'], ['Your brand', '#warehouse', 'box', 'brand memory rules'], ['Connect your agent', '#connect', 'plug', 'claude chatgpt cursor mcp'], ['Skills', '#skills', 'cap', 'taste'], ['Plans', '#pricing', 'card', 'price money upgrade'], ['Usage', '#settings/usage', 'clock', 'credits spent'], ['Settings', '#settings', 'gear', 'account profile'], ['January drop', '#drop', 'bell', 'new']];
const row = (type, title, href, more = {}) => ({ type, title, href, ...more, hay: `${title} ${more.also || ''}`.toLowerCase() });
let fixed; const steady = () => fixed ??= [
  ...RUNS.filter(s => !SPACES.some(x => x.k === s.k)).map(s => row('space', s.name, '#spaces/open/' + s.k, { m: s.m, also: `${s.line || ''} ${s.tags || ''}` })),
  ...MODELS.map(m => row('model', m.name, '#models/' + m.k, { note: m.good, m: m.work[0]?.m, also: `${m.maker} ${m.good} ${{ image: 'picture', video: 'film', audio: 'sound audio' }[m.kind]}` })),
  ...Object.keys(DEMO).map(n => row('person', n, '#creator/' + n, { note: DEMO[n].line, img: `media/${DEMO[n].work[0].m}.webp` })), ...MAKERS.map(n => row('person', n, '#creator/' + n, { note: madeBy(n)[0].name, img: `media/${madeBy(n)[0].m}.webp` })),
  ...CONTESTS.map(c => row('contest', c.name, '#contests/' + c.k, { note: c.when, also: c.brief })), ...EVENTS.map(c => row('contest', c.name, '#events/' + c.k, { note: c.when, also: c.line + ' event live zoom' })),
  ...DOCS.map(d => row('doc', d[0], d[1], { note: d[3], also: d[2] }))];
export const TYPE = { mine: 'Yours', space: 'Space', model: 'Model', person: 'Person', contest: 'Contest', doc: 'Help' };
const mine = () => S.items().map(i => row('mine', i.title, '#library', { id: i.id, img: i.src, r: i.r, note: { image: 'Picture', video: 'Film', audio: 'Sound', element: 'Kept', upload: 'Uploaded' }[i.kind] || '', also: `${i.prompt || ''} ${i.model || ''}` }));
/* best first, and never more than three of a kind */
export function find(q) {
  const w = wordsOf(q), n = {}; if (!w.length) return [];
  return [...mine(), ...steady()].filter(x => w.every(v => has(x.hay, v))).map(x => { const t = x.title.toLowerCase(); return [w.reduce((n, v) => n + (t.startsWith(v) ? 9 : 0) + (has(t, v) ? 5 : 0), t === w.join(' ') ? 20 : 0), x]; }).sort((a, b) => b[0] - a[0]).map(a => a[1]).filter(x => (n[x.type] = (n[x.type] || 0) + 1) < 4);
}
/* One slip of the finger: two letters swapped, one missing or one too many, or one wrong in a long word. tent is not a slip for text. */
function slip(a, b) {
  if (a[0] !== b[0] || a === b) return false; let i = 0; while (i < a.length && a[i] === b[i]) i++;
  if (a.length === b.length) return a.length > 3 && a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2) || a.length > 6 && a.slice(i + 1) === b.slice(i + 1);
  const [s, l] = a.length < b.length ? [a, b] : [b, a]; return a.length > 4 && l.length - s.length === 1 && s.slice(i) === l.slice(i + 1);
}
let all; export function meant(q) {
  all ??= [...new Set([...known(), ...steady().flatMap(x => x.title.toLowerCase().match(/\p{L}{3,}/gu) || [])])];
  const w = wordsOf(q), out = w.map(v => search(v).length || find(v).length ? v : all.find(k => slip(v, k))), t = out.join(' ');
  return out.includes(undefined) || t === w.join(' ') || !(search(t).length || find(t).length) ? '' : t;
}
export const recent = () => store.get('looked', []);
export const remember = q => { q = q.trim(); if (q.length > 1) store.set('looked', [q, ...recent().filter(x => x.toLowerCase() !== q.toLowerCase())].slice(0, 6)); };
