/* Runs. Each one is a small clock that carries on while you move around, and picks up again after a reload.
   waiting -> making -> (asking -> making) -> done | partial | failed | stopped.   A run of many has rows instead of results. */
import * as S from '../state.js';
import { store, toast } from '../../js/lib.js';
import { find, price, results, stepsOf, example, stepPrice, thing } from './data.js';
const KEY = 'runs', subs = new Set(), LIVE = ['waiting', 'making'], DAY = 864e5; let list = null, timer = 0, saved = 0;
export const TRIES = 10;
export const on = f => { subs.add(f); return () => subs.delete(f); };
const tell = r => subs.forEach(f => f(r));
export const viewing = new Set();

const all = () => list ??= store.get(KEY, null) || seed();
function save(force) { if (!force && Date.now() - saved < 1500) return; saved = Date.now(); const slim = o => JSON.parse(JSON.stringify(o, (k, v) => typeof v === 'string' && v.startsWith('data:') ? '' : v)); store.set(KEY, all().slice(0, 60).map((r, i) => i < 8 ? r : slim(r))); }
export const runs = () => S.signedIn() ? all().filter(r => r.id !== 'demo') : [];
export const get = id => all().find(r => r.id === id);
export const live = r => LIVE.includes(r?.state);
export const open = r => live(r) || r?.state === 'asking';
export const lastOf = k => runs().find(r => r.k === k);

/* ---- begin ---- */
export function start({ k, vals, rows, first = true, sim = S.sim() }) {
  const s = find(k), one = rows ? price(s, { ...vals, count: 1 }) : price(s, vals), cost = rows && !first ? one * rows.length : one;
  if (!S.gate(cost, { why: 'This run' })) return null;
  const r = { id: S.uid('r'), k, at: Date.now(), state: 'waiting', el: 0, q: 0, tries: 0, ok: [], cost, one, back: 0, vals, sim: ['failed', 'slow', 'waiting', 'partial'].includes(sim) ? sim : '', outs: [] };
  if (rows) Object.assign(r, { first, rows: rows.map((x, i) => ({ ...x, state: 'next', out: null, i })) }); else r.outs = results(s, vals).map(o => ({ ...o, state: 'next' }));
  S.spend(cost, s.name); all().unshift(r); save(1); tell(r); wake(); return r;
}
const T = r => find(r.k).film ? 4 : 3;
export const total = r => r.rows ? r.rows.length * 2.6 : stepsOf(find(r.k)).length * T(r);
export const part = r => ['done', 'partial'].includes(r.state) ? 1 : Math.min(1, r.el / total(r));
export const stepAt = r => Math.min(stepsOf(find(r.k)).length - 1, Math.floor(r.el / T(r)));
/* sits a while longer than it should */
export const late = r => r.sim === 'slow' && part(r) > .12;

/* ---- the clock ---- */
function wake() { if (timer || !all().some(live)) return; let t = Date.now(); timer = setInterval(() => { const now = Date.now(), dt = Math.min(1, (now - t) / 1000); t = now; const l = all().filter(live); if (!l.length) { clearInterval(timer); timer = 0; return; } l.forEach(r => { step(r, dt); tell(r); }); save(); }, 200); }
function step(r, dt) {
  if (r.sim === 'waiting') return; if (r.state === 'waiting') { r.q += dt; if (r.q < 1.3) return; r.state = 'making'; save(1); return; }
  r.el += r.sim === 'slow' ? dt / 7 : dt; const s = find(r.k), p = part(r);
  if (r.sim === 'failed' && p > .4) return fail(r);
  if (r.rows) return stepRows(r, s);
  const t = T(r), steps = stepsOf(s), i = steps.findIndex((x, n) => x.ask && !r.ok.includes(n) && r.el >= (n + 1) * t);
  if (i >= 0) { r.el = (i + 1) * t - .01; r.state = 'asking'; r.askAt = i; r.look = r.look || 0; save(1); say(r, `${s.name} needs a yes.`); return; }
  const lastFrom = (steps.length - (r.outs.length > 1 ? 2 : 1)) * t, q = (r.el - lastFrom) / (total(r) - lastFrom); r.outs.forEach((o, n) => { if (o.state === 'next' && q >= (n + 1) / r.outs.length) land(r, o, n); });
  if (r.el >= total(r)) finish(r);
}
const keep = (r, o, name, i) => { const s = find(r.k); return S.add({ kind: o.film ? 'video' : 'image', src: o.src, film: o.film, r: o.r, title: name || (i ? `${s.name} ${i + 1}` : s.name), prompt: String(r.vals.headline || r.vals.change || r.vals.story || r.vals.who || r.vals.say || s.line), model: r.vals.model, from: r.k, cost: r.rows ? r.one : Math.round(r.cost / (r.outs.length || 1) * 100) / 100, run: r.id }).id; };
function land(r, o, n) { if (r.sim === 'partial' && n === r.outs.length - 1 && r.outs.length > 1) { o.state = 'broke'; return; } o.state = 'done'; o.id = keep(r, o, '', n); save(1); }
/* a row gets its own product back, not somebody else's */
const PAIR = { 'w-jacket': ['w-rain', 'w-ridge-coffee'], 'w-turntable': ['w-ad-muddy', 'w-turntable'], 'tool-hat-0': ['tool-light', 'w-ad-hat'], 'w-pack': ['w-pack', 'w-launchpack'] };
const ofRow = (x, again = 0) => { const m = x.src.match(/^media\/(.+)\.webp$/)?.[1]; if (!m) return { m: '', src: x.src, film: null, r: x.r || 1 }; const l = PAIR[m] || [m]; return thing(l[again % l.length]); };
function stepRows(r, s) {
  const k = Math.floor(r.el / 2.6); r.rows.forEach((x, i) => {
    if (i < k && x.state !== 'done' && x.state !== 'broke') { if (r.sim === 'partial' && i === r.rows.length - 1) { x.state = 'broke'; return; } x.out = ofRow(x, x.again); x.state = 'done'; x.id = keep(r, x.out, x.name); } else if (i === k) x.state = 'making'; });
  if (r.first && !r.ok.length && k >= 1) { r.el = 2.6; if (r.rows[1]) r.rows[1].state = 'next'; if (r.rows.length > 1) { r.state = 'asking'; save(1); say(r, 'Your first one needs a yes.'); return; } }
  if (r.el >= total(r)) finish(r);
}
function finish(r) {
  const l = r.rows || r.outs, bad = l.filter(o => o.state !== 'done').length, s = find(r.k); l.forEach(o => { if (o.state !== 'done') o.state = 'broke'; });
  r.state = bad ? 'partial' : 'done'; r.end = Date.now(); if (bad) give(r, r.rows ? bad * r.one : Math.round(r.cost * bad / l.length)); save(1); say(r, bad ? `${s.name} is ready, mostly.` : `${s.name} is ready.`);
}
function give(r, n) { n = Math.min(n, r.cost - r.back); if (n <= 0) return; r.back += n; S.refund(n, find(r.k).name); }
function fail(r) { r.state = 'failed'; r.end = Date.now(); give(r, r.cost); save(1); say(r, `${find(r.k).name} broke. Your credits are back.`, 1); }
function say(r, text, bad) { const go = '#run/' + r.id, src = (r.rows?.find(x => x.out)?.out || r.outs.find(o => o.id))?.src; S.push({ text, go, src, bad }); if (!viewing.has(r.id)) toast(text, ['See it', () => { location.hash = go; }]); }

/* ---- the buttons ---- */
export function stop(r) { if (!open(r)) return; const l = r.rows || r.outs, got = l.filter(o => o.state === 'done').length; r.state = 'stopped'; r.end = Date.now(); l.forEach(o => { if (o.state !== 'done') o.state = 'off'; }); give(r, r.rows ? r.cost - got * r.one : Math.round(r.cost * (1 - got / l.length))); save(1); tell(r); }
export function yes(r) {
  if (r.state !== 'asking') return; if (r.rows) { const rest = (r.rows.length - 1) * r.one; if (!S.gate(rest, { why: 'The rest' })) return; S.spend(rest, find(r.k).name); r.cost += rest; r.ok.push(0); } else r.ok.push(r.askAt);
  r.state = 'making'; r.el += .02; save(1); tell(r); wake();
}
/* the same step once more. The first look was paid for, each extra one is a picture. */
export function redo(r) {
  if (r.state !== 'asking' || r.tries >= TRIES) return; const c = r.rows ? r.one : stepPrice(); if (!S.gate(c, { why: 'One more try' })) return; S.spend(c, find(r.k).name); r.cost += c; r.tries++;
  if (r.rows) { r.rows[0].state = 'making'; r.rows[0].again = r.tries; r.el = 0; } else { r.look = (r.look || 0) + 1; r.el = r.askAt * T(r) + .01; } r.state = 'making'; save(1); tell(r); wake();
}
/* the picture you are asked about */
export const preview = r => { if (r.rows) return r.rows[0].out; const l = results(find(r.k), r.vals, 6); const o = l[(r.look || 0) % l.length]; return { ...o, film: null }; };
/* only the ones that broke */
export function mend(r) { const l = (r.rows || r.outs), bad = l.filter(o => o.state === 'broke'); if (!bad.length) return; const c = Math.max(1, r.back); if (!S.gate(c, { why: 'The missing ones' })) return; S.spend(c, find(r.k).name); r.back = 0; r.sim = ''; bad.forEach(o => { o.state = 'next'; }); r.state = 'making'; r.ok = [0, 1, 2, 3, 4]; r.el = r.rows ? r.rows.findIndex(x => x.state === 'next') * 2.6 : total(r) - 2.6; save(1); tell(r); wake(); }
export function again(r) { return r.rows ? start({ k: r.k, vals: r.vals, rows: r.rows.map(({ name, src, r, text }) => ({ name, src, r, text })), first: r.first, sim: '' }) : start({ k: r.k, vals: r.vals, sim: '' }); }
export function drop(id) { const l = all(), i = l.findIndex(r => r.id === id); if (i < 0) return; const [r] = l.splice(i, 1); save(1); tell(r); toast('Gone from your runs.', ['Undo', () => { l.splice(i, 0, r); save(1); tell(r); }]); }
/* results that are not in the library yet get put there the first time someone wants to use them */
export function idOf(r, o, name) { if (!o.id || !S.item(o.id)) { o.id = keep(r, o.out || o, name || o.name); save(1); } return o.id; }

/* ---- links anyone can open ---- */
export const shareOf = id => store.get('shares', {})[id] || { on: false, until: 0 };
export const setShare = (id, more) => store.set('shares', { ...store.get('shares', {}), [id]: { ...shareOf(id), ...more } });

/* ---- the runs you find on the first day, and any state on purpose ---- */
const fake = (id, k, d, state, more = {}) => { const s = find(k), vals = example(s), cost = price(s, vals), done = state === 'done' || state === 'partial'; const r = { id, k, at: Date.now() - d * DAY, state, el: done ? 99 : 0, q: 9, tries: 0, ok: [], cost, one: price(s, { ...vals, count: 1 }), back: state === 'failed' || state === 'stopped' ? cost : 0, vals, sim: '', outs: results(s, vals).map(o => ({ ...o, state: done ? 'done' : 'off' })), ...more }; if (state === 'partial') { r.outs.at(-1).state = 'broke'; r.back = Math.round(cost / r.outs.length); } return r; };
const PRODUCTS = [['Ridge jacket', 'w-jacket'], ['Orange bottle', 'w-bottle'], ['Canvas pack', 'w-pack'], ['Trail shoe', 'w-turntable'], ['Wool beanie', 'tool-hat-0'], ['Plum jug', 'w-jug']];
export const sampleRows = () => PRODUCTS.map(([name, m]) => ({ name, text: '', src: thing(m).src, r: thing(m).r }));
const manyOf = (id, d, state) => { const r = fake(id, 'gradient-studio', d, state, { first: true, outs: [] }); r.cost = r.one * (state === 'asking' ? 1 : 6); r.rows = sampleRows().map((x, i) => ({ ...x, i, state: state === 'done' || (state === 'asking' && !i) ? 'done' : 'next', out: state === 'done' || (state === 'asking' && !i) ? ofRow(x) : null })); if (state === 'asking') r.el = 2.6; return r; };
const seed = () => [fake('s1', 'ad-set', .15, 'done'), fake('s2', 'packshot', .2, 'done'), fake('s3', 'jewel-worn', .4, 'failed'), fake('s4', 'scene-outfit', 1.1, 'done'), manyOf('s5', 1.3, 'done'), fake('s6', 'room-stylist', 1.4, 'partial'), fake('s7', 'moodboard-shoot', 3, 'done'), fake('s8', 'ugc-ad', 3.2, 'stopped'), fake('s9', 'festive', 5, 'done'), fake('s10', 'flash-food', 8, 'done'), fake('s11', 'three-clips', 8.3, 'done')];
export function demo(sim) {
  const F = { waiting: () => fake('demo', 'ugc-ad', 0, 'waiting', { sim: 'waiting', q: 0 }), making: () => fake('demo', 'scene-outfit', 0, 'making', { el: 5, ok: [1] }), landing: () => fake('demo', 'ad-set', 0, 'making', { el: 8.6, ok: [1], sim: 'slow' }), slow: () => fake('demo', 'ugc-ad', 0, 'making', { el: 5, ok: [1], sim: 'slow' }), asking: () => fake('demo', 'scene-outfit', 0, 'asking', { el: 5.99, askAt: 1 }), tries: () => fake('demo', 'scene-outfit', 0, 'asking', { el: 5.99, askAt: 1, tries: TRIES, look: 3 }), done: () => fake('demo', 'ad-set', 0, 'done'), one: () => fake('demo', 'packshot', 0, 'done'), film: () => fake('demo', 'ugc-ad', 0, 'done'), partial: () => fake('demo', 'moodboard-shoot', 0, 'partial'), failed: () => fake('demo', 'jewel-worn', 0, 'failed'), stopped: () => fake('demo', 'room-stylist', 0, 'stopped'), kept: () => { const r = fake('demo', 'room-stylist', 0, 'stopped'); r.outs[0].state = 'done'; r.back = Math.round(r.cost * 2 / 3); return r; }, first: () => manyOf('demo', 0, 'asking'), many: () => manyOf('demo', 0, 'done'), rows: () => { const r = manyOf('demo', 0, 'asking'); r.state = 'making'; r.ok = [0]; r.el = 7; r.sim = 'slow'; r.cost = r.one * 6; return r; } };
  if (!F[sim]) return get('demo'); const l = all(), i = l.findIndex(r => r.id === 'demo'); if (i >= 0) l.splice(i, 1); const r = F[sim](); r.outs.forEach(o => { if (o.state === 'off' && open(r)) o.state = 'next'; }); l.unshift(r); save(1); wake(); return r;
}
S.on('user', () => { if (!store.get(KEY, null)) list = null; }); S.on('account', () => { list = null; }); /* somebody else's runs now */ setTimeout(wake, 0);
