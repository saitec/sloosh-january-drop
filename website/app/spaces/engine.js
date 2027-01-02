/* Runs. Each one goes by the clock: it carries on while you move around, after a reload, and while you are signed out.
   What is stored decides. Every step that lands something or moves credits waits its turn and reads the store first, so two open tabs finish a run once.
   waiting -> making -> (asking -> making) -> done | partial | failed | stopped.   A run of many has rows instead of results. */
import * as S from '../state.js';
import { store, toast } from '../../js/lib.js';
import { find, price, results, stepsOf, example, stepPrice, thing } from './data.js';
const KEY = 'runs', subs = new Set(), LIVE = ['waiting', 'making'], DAY = 864e5; let list = null, timer = 0, full = false;
export const TRIES = 10;
export const on = f => { subs.add(f); return () => subs.delete(f); };
const tell = r => subs.forEach(f => f(r));
export const viewing = new Set();

const now$ = l => { l.forEach(r => { if (r.state === 'making') r.el = elapsed(r); }); return l; };
const all = () => list ??= now$(store.get(KEY, null) || seed());
const slim = o => JSON.parse(JSON.stringify(o, (k, v) => typeof v === 'string' && v.startsWith('data:') ? '' : v));
/* full: this browser could not write it down, so what is in memory is the newest there is */
function save() { const l = all().slice(0, 60); full = !store.set(KEY, l.map((r, i) => i < 8 ? r : slim(r))) && !store.set(KEY, l.map(slim)); }
/* what another tab wrote, put into the same objects the pages are already holding */
const into = (o, n) => { for (const k in o) if (!(k in n)) delete o[k]; for (const k in n) { const a = o[k], b = n[k]; if (/^(outs|rows)$/.test(k) && a?.length === b.length) b.forEach((x, i) => into(a[i], x)); else o[k] = b; } return o; };
function fresh() { if (full) return; const now = store.get(KEY, null), old = new Map((list || []).map(r => [r.id, r])); if (now) list = now$(now.map(r => old.has(r.id) ? into(old.get(r.id), r) : r)); }
export const runs = () => S.signedIn() ? all().filter(r => r.id !== 'demo') : [];
export const get = id => all().find(r => r.id === id);
export const live = r => LIVE.includes(r?.state);
export const open = r => live(r) || r?.state === 'asking';
export const lastOf = k => runs().find(r => r.k === k);

/* ---- begin ---- */
export function start({ k, vals, rows, first = true, sim = S.sim() }) {
  const s = find(k), one = rows ? price(s, { ...vals, count: 1 }) : price(s, vals), cost = rows && !first ? one * rows.length : one;
  if (!S.gate(cost, { why: 'This run' })) return null; fresh();
  const r = { id: S.uid('r'), k, at: Date.now(), state: 'waiting', el: 0, tries: 0, ok: [], cost, one, back: 0, vals, sim: ['failed', 'slow', 'waiting', 'partial'].includes(sim) ? sim : '', outs: [] };
  if (rows) Object.assign(r, { first, rows: rows.map((x, i) => ({ ...x, state: 'next', out: null, i })) }); else r.outs = results(s, vals).map(o => ({ ...o, state: 'next' }));
  all().unshift(r); save(); S.spend(cost, s.name); tell(r); wake(); return r;
}
const T = r => find(r.k).film ? 4 : 3;
export const total = r => r.rows ? r.rows.length * 2.6 : stepsOf(find(r.k)).length * T(r);
export const part = r => ['done', 'partial'].includes(r.state) ? 1 : Math.min(1, r.el / total(r));
export const stepAt = r => Math.min(stepsOf(find(r.k)).length - 1, Math.floor(r.el / T(r)));
/* sits a while longer than it should */
export const late = r => r.sim === 'slow' && part(r) > .12;

/* ---- the clock ---- */
/* el is how far it is, in seconds. from: where it was at the moment t, so nothing has to be written while it moves */
const LINE = 1300, pace = r => r.sim === 'slow' ? 7 : 1;
const elapsed = r => (r.from ?? r.el) + (r.t ? Math.max(0, Date.now() - r.t) / 1000 / pace(r) : 0);
const go = (r, el, t = Date.now()) => { r.state = 'making'; r.el = r.from = el; r.t = t; };
/* is there something to write down? */
function due(r) {
  if (r.sim === 'waiting') return false; if (r.state === 'waiting') return Date.now() >= r.at + LINE; if (!r.t || r.sim === 'failed' && part(r) > .4 || r.el >= total(r)) return true; if (r.sim === 'failed') return false;
  if (r.rows) return r.rows.some((x, i) => i < Math.floor(r.el / 2.6) ? !/^(done|broke)$/.test(x.state) : i === Math.floor(r.el / 2.6) && x.state !== 'making');
  return asks(r) >= 0 || r.outs.some((o, n) => o.state === 'next' && share$(r) >= (n + 1) / r.outs.length);
}
const beat = () => { const l = S.signedIn() ? all().filter(live) : []; if (!l.length) { clearInterval(timer); timer = 0; return; } l.forEach(r => { if (r.state === 'making') r.el = elapsed(r); tell(r); }); if (l.some(due)) S.inTurn(settle, 'runs'); };
function wake() { if (timer || !S.signedIn() || !all().some(live)) return; timer = setInterval(beat, 200); beat(); }
/* three times, because a long time away can hold more than one step */
function settle() { if (!S.signedIn()) return; fresh(); for (const r of all().filter(live)) for (let n = 0; n < 3 && live(r) && due(r); n++) { step(r); tell(r); } }
const asks = r => stepsOf(find(r.k)).findIndex((x, n) => x.ask && !r.ok.includes(n) && r.el >= (n + 1) * T(r));
/* how much of the results part is done */
const share$ = r => { const from = (stepsOf(find(r.k)).length - (r.outs.length > 1 ? 2 : 1)) * T(r); return (r.el - from) / (total(r) - from); };
function step(r) {
  if (r.state === 'waiting') { go(r, 0, r.at + LINE); r.el = elapsed(r); return save(); } if (!r.t) { go(r, r.el); return save(); }
  const s = find(r.k); if (r.sim === 'failed') return fail(r);
  if (r.rows) return stepRows(r, s);
  const i = asks(r); if (i >= 0) { r.el = (i + 1) * T(r) - .01; r.state = 'asking'; r.askAt = i; r.look = r.look || 0; save(); say(r, `${s.name} needs a yes.`); return; }
  const q = share$(r); r.outs.forEach((o, n) => { if (o.state === 'next' && q >= (n + 1) / r.outs.length) land(r, o, n); });
  if (r.el >= total(r)) finish(r);
}
/* again: the same row, tried once more. The id comes from the run, so the same thing is never put in the library twice */
const keep = (r, o, name, i, again = 0) => { const s = find(r.k), id = `${r.id}-${i}${again ? '-' + again : ''}`; if (S.allItems().some(x => x.id === id)) return id; return S.add({ id, kind: o.film ? 'video' : 'image', src: o.src, film: o.film, r: o.r, title: name || (i && !r.rows ? `${s.name} ${i + 1}` : s.name), prompt: String(r.vals.headline || r.vals.change || r.vals.story || r.vals.who || r.vals.say || s.line), model: r.vals.model, from: r.k, cost: r.rows ? r.one : Math.round(r.cost / (r.outs.length || 1) * 100) / 100, run: r.id }).id; };
function land(r, o, n) { if (r.sim === 'partial' && n === r.outs.length - 1 && r.outs.length > 1) { o.state = 'broke'; return; } o.id = keep(r, o, '', n); o.state = 'done'; save(); }
/* a row gets its own product back, not somebody else's */
const PAIR = { 'w-jacket': ['w-rain', 'w-ridge-coffee'], 'w-turntable': ['w-ad-muddy', 'w-turntable'], 'tool-hat-0': ['tool-light', 'w-ad-hat'], 'w-pack': ['w-pack', 'w-launchpack'] };
const ofRow = (x, again = 0) => { const m = x.src.match(/^media\/(.+)\.webp$/)?.[1]; if (!m) return { m: '', src: x.src, film: null, r: x.r || 1 }; const l = PAIR[m] || [m]; return thing(l[again % l.length]); };
function stepRows(r, s) {
  const k = Math.floor(r.el / 2.6); r.rows.forEach((x, i) => {
    if (i < k && x.state !== 'done' && x.state !== 'broke') { if (r.sim === 'partial' && i === r.rows.length - 1) { x.state = 'broke'; return; } x.out = ofRow(x, x.again); x.id = keep(r, x.out, x.name, i, x.again); x.state = 'done'; } else if (i === k) x.state = 'making'; });
  if (r.first && !r.ok.length && k >= 1) { r.el = 2.6; if (r.rows[1]) r.rows[1].state = 'next'; if (r.rows.length > 1) { r.state = 'asking'; save(); say(r, 'Your first one needs a yes.'); return; } }
  r.el >= total(r) ? finish(r) : save();
}
function finish(r) {
  const l = r.rows || r.outs, bad = l.filter(o => o.state !== 'done').length, s = find(r.k); l.forEach(o => { if (o.state !== 'done') o.state = 'broke'; });
  r.state = bad ? 'partial' : 'done'; r.end = Date.now(); give(r, !bad ? 0 : r.rows ? bad * r.one : Math.round(r.cost * bad / l.length)); say(r, bad ? `${s.name} is ready, mostly.` : `${s.name} is ready.`);
}
/* Writes the run down with what came back, then gives it back. Nobody paid for the sample. */
function give(r, n) { n = Math.max(0, Math.min(n, r.cost - r.back)); r.back += n; save(); if (n && r.id !== 'demo') S.refund(n, find(r.k).name); }
function fail(r) { r.state = 'failed'; r.end = Date.now(); give(r, r.cost); say(r, `${find(r.k).name} broke. Your credits are back.`, 1); }
function say(r, text, bad) { const go = '#run/' + r.id, src = (r.rows?.find(x => x.out)?.out || r.outs.find(o => o.id))?.src; S.push({ id: [r.id, r.state, r.askAt ?? '', r.tries].join('-'), text, go, src, bad }); if (!viewing.has(r.id)) toast(text, ['See it', () => { location.hash = go; }]); }

/* ---- the buttons ---- each reads the store first: another tab may have pressed it already */
export function stop(r) { fresh(); if (!open(r)) return; const l = r.rows || r.outs, got = l.filter(o => o.state === 'done').length; r.state = 'stopped'; r.end = Date.now(); l.forEach(o => { if (o.state !== 'done') o.state = 'off'; }); give(r, r.rows ? r.cost - got * r.one : Math.round(r.cost * (1 - got / l.length))); tell(r); }
export function yes(r) {
  fresh(); if (r.state !== 'asking') return tell(r); const rest = r.rows ? (r.rows.length - 1) * r.one : 0; if (rest && !S.gate(rest, { why: 'The rest' })) return; r.cost += rest; r.ok.push(r.rows ? 0 : r.askAt);
  go(r, r.el + .02); save(); if (rest) S.spend(rest, find(r.k).name); tell(r); wake();
}
/* the same step once more. The first look was paid for, each extra one is a picture. */
export function redo(r) {
  fresh(); if (r.state !== 'asking' || r.tries >= TRIES) return tell(r); const c = r.rows ? r.one : stepPrice(); if (!S.gate(c, { why: 'One more try' })) return; r.cost += c; r.tries++;
  if (r.rows) { r.rows[0].state = 'making'; r.rows[0].again = r.tries; go(r, 0); } else { r.look = (r.look || 0) + 1; go(r, r.askAt * T(r) + .01); } save(); S.spend(c, find(r.k).name); tell(r); wake();
}
/* the picture you are asked about */
export const preview = r => { if (r.rows) return r.rows[0].out; const l = results(find(r.k), r.vals, 6); const o = l[(r.look || 0) % l.length]; return { ...o, film: null }; };
/* only the ones that broke */
export function mend(r) { fresh(); if (open(r)) return tell(r); const l = (r.rows || r.outs), bad = l.filter(o => o.state === 'broke'); if (!bad.length) return; const c = Math.max(1, r.back); if (!S.gate(c, { why: 'The missing ones' })) return; r.back = 0; r.sim = ''; bad.forEach(o => { o.state = 'next'; }); r.ok = [0, 1, 2, 3, 4]; go(r, r.rows ? r.rows.findIndex(x => x.state === 'next') * 2.6 : total(r) - 2.6); save(); S.spend(c, find(r.k).name); tell(r); wake(); }
export function again(r) { return r.rows ? start({ k: r.k, vals: r.vals, rows: r.rows.map(({ name, src, r, text }) => ({ name, src, r, text })), first: r.first, sim: '' }) : start({ k: r.k, vals: r.vals, sim: '' }); }
export function drop(id) { fresh(); const l = all(), i = l.findIndex(r => r.id === id); if (i < 0) return; const [r] = l.splice(i, 1); save(); tell(r); toast('Gone from your runs.', ['Undo', () => { fresh(); if (get(id)) return; all().splice(i, 0, r); save(); tell(r); }]); }
/* results that are not in the library yet get put there the first time someone wants to use them */
export function idOf(r, o, name) { if (!o.id || !S.item(o.id)) { o.id = keep(r, o.out || o, name || o.name, (r.rows || r.outs).indexOf(o), o.again); save(); } return o.id; }

/* ---- links anyone can open ---- */
export const shareOf = id => store.get('shares', {})[id] || { on: false, until: 0 };
export const setShare = (id, more) => store.set('shares', { ...store.get('shares', {}), [id]: { ...shareOf(id), ...more } });

/* ---- the runs you find on the first day, and any state on purpose ---- */
const fake = (id, k, d, state, more = {}) => { const s = find(k), vals = example(s), cost = price(s, vals), done = state === 'done' || state === 'partial'; const r = { id, k, at: Date.now() - d * DAY, state, el: done ? 99 : 0, tries: 0, ok: [], cost, one: price(s, { ...vals, count: 1 }), back: state === 'failed' || state === 'stopped' ? cost : 0, vals, sim: '', outs: results(s, vals).map(o => ({ ...o, state: done ? 'done' : 'off' })), ...more }; if (state === 'partial') { r.outs.at(-1).state = 'broke'; r.back = Math.round(cost / r.outs.length); } return r; };
const PRODUCTS = [['Ridge jacket', 'w-jacket'], ['Orange bottle', 'w-bottle'], ['Canvas pack', 'w-pack'], ['Trail shoe', 'w-turntable'], ['Wool beanie', 'tool-hat-0'], ['Plum jug', 'w-jug']];
export const sampleRows = () => PRODUCTS.map(([name, m]) => ({ name, text: '', src: thing(m).src, r: thing(m).r }));
const manyOf = (id, d, state) => { const r = fake(id, 'gradient-studio', d, state, { first: true, outs: [] }); r.cost = r.one * (state === 'asking' ? 1 : 6); r.rows = sampleRows().map((x, i) => ({ ...x, i, state: state === 'done' || (state === 'asking' && !i) ? 'done' : 'next', out: state === 'done' || (state === 'asking' && !i) ? ofRow(x) : null })); if (state === 'asking') r.el = 2.6; return r; };
const seed = () => [fake('s1', 'ad-set', .15, 'done'), fake('s2', 'packshot', .2, 'done'), fake('s3', 'jewel-worn', .4, 'failed'), fake('s4', 'scene-outfit', 1.1, 'done'), manyOf('s5', 1.3, 'done'), fake('s6', 'room-stylist', 1.4, 'partial'), fake('s7', 'moodboard-shoot', 3, 'done'), fake('s8', 'ugc-ad', 3.2, 'stopped'), fake('s9', 'festive', 5, 'done'), fake('s10', 'flash-food', 8, 'done'), fake('s11', 'three-clips', 8.3, 'done')];
export function demo(sim) {
  const F = { waiting: () => fake('demo', 'ugc-ad', 0, 'waiting', { sim: 'waiting' }), making: () => fake('demo', 'scene-outfit', 0, 'making', { el: 5, ok: [1] }), landing: () => fake('demo', 'ad-set', 0, 'making', { el: 8.6, ok: [1], sim: 'slow' }), slow: () => fake('demo', 'ugc-ad', 0, 'making', { el: 5, ok: [1], sim: 'slow' }), asking: () => fake('demo', 'scene-outfit', 0, 'asking', { el: 5.99, askAt: 1 }), tries: () => fake('demo', 'scene-outfit', 0, 'asking', { el: 5.99, askAt: 1, tries: TRIES, look: 3 }), done: () => fake('demo', 'ad-set', 0, 'done'), one: () => fake('demo', 'packshot', 0, 'done'), film: () => fake('demo', 'ugc-ad', 0, 'done'), partial: () => fake('demo', 'moodboard-shoot', 0, 'partial'), failed: () => fake('demo', 'jewel-worn', 0, 'failed'), stopped: () => fake('demo', 'room-stylist', 0, 'stopped'), kept: () => { const r = fake('demo', 'room-stylist', 0, 'stopped'); r.outs[0].state = 'done'; r.back = Math.round(r.cost * 2 / 3); return r; }, first: () => manyOf('demo', 0, 'asking'), many: () => manyOf('demo', 0, 'done'), rows: () => { const r = manyOf('demo', 0, 'asking'); r.state = 'making'; r.ok = [0]; r.el = 7; r.sim = 'slow'; r.cost = r.one * 6; return r; } };
  if (!F[sim]) return get('demo'); const l = all(), i = l.findIndex(r => r.id === 'demo'); if (i >= 0) l.splice(i, 1); const r = F[sim](); r.outs.forEach(o => { if (o.state === 'off' && open(r)) o.state = 'next'; }); l.unshift(r); save(); wake(); return r;
}
S.on('user', () => { if (!store.get(KEY, null)) list = null; wake(); });
S.on('account', () => { list = null; full = false; wake(); }); /* somebody else's runs now, and the ones they left behind go on */
globalThis.addEventListener?.('storage', e => { if (store.held || e.key !== null && e.key !== 'sloosh8-' + KEY) return; if (e.key === null || !e.newValue) { list = null; full = false; return; } fresh(); (list || []).forEach(tell); wake(); });
setTimeout(wake, 0);
