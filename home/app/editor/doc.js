/* A canvas as plain data: pieces, wires, groups. Changing it, undoing, working out what would run and what it costs, and keeping it. */
import { store } from '../../js/lib.js';
import * as S from '../state.js';
import { KINDS, fits, box, tall, wide, title } from './kinds.js';
import { hash } from './make.js';
import { READY, seeds } from './ready.js';

export const node = (k, x = 0, y = 0, set = {}, more = {}) => ({ id: S.uid('n'), k, x, y, name: '', set: { ...structuredClone(KINDS[k].set), ...set }, st: '', take: 0, ...more });
export const wire = (a, b, bp, ap = 'out') => ({ id: S.uid('w'), a, ap, b, bp });
export const blank = (name = 'Untitled') => ({ id: S.uid('c'), name, at: Date.now(), live: null, nodes: [], wires: [], groups: [], versions: [] });

/* ---- reading it ---- */
export const by = (d, id) => d.nodes.find(n => n.id === id);
export const into = (d, id, port) => d.wires.filter(w => w.b === id && (!port || w.bp === port));
export const from = (d, id) => d.wires.filter(w => w.a === id);
/* what a port gives: a piece that passes things on gives what it was given */
export function gives(d, n, port = 'out', deep = 0) { const p = KINDS[n.k].outs.find(o => o.k === port); if (!p || p.t !== 'any' || deep > 40) return p?.t || 'any'; const w = into(d, n.id).find(w => KINDS[n.k].ins[0].k === w.bp), a = w && by(d, w.a); return a ? gives(d, a, w.ap, deep + 1) : 'any'; }
export function order(d) { const got = new Set(), out = [], m = new Map(d.nodes.map(n => [n.id, n])), ins = new Map(); for (const w of d.wires) (ins.get(w.b) || ins.set(w.b, []).get(w.b)).push(w.a); const go = id => { if (got.has(id)) return; got.add(id); for (const a of ins.get(id) || []) go(a); m.get(id) && out.push(m.get(id)); }; [...d.nodes].sort((a, b) => a.x - b.x || a.y - b.y).forEach(n => go(n.id)); return out; }
export function above(d, id, got = new Set()) { for (const w of into(d, id)) if (!got.has(w.a)) { got.add(w.a); above(d, w.a, got); } return got; }
export function below(d, id, got = new Set()) { for (const w of from(d, id)) if (!got.has(w.b)) { got.add(w.b); below(d, w.b, got); } return got; }
/* can this wire be drawn. '' is yes, anything else is why not */
export function why(d, a, ap, b, bp) {
  const A = by(d, a), B = by(d, b), p = KINDS[B?.k]?.ins.find(x => x.k === bp); if (!A || !p) return 'Nothing to plug into there.'; if (a === b) return 'It can’t feed itself.'; if (below(d, b).has(a)) return 'That would go round in circles.';
  const t = gives(d, A, ap); if (!fits(t, p.t)) return `That’s ${SAY[t]}. This wants ${[].concat(p.t).map(x => SAY[x]).join(' or ')}.`; if (d.wires.some(w => w.a === a && w.ap === ap && w.b === b && w.bp === bp)) return 'Already wired.'; return '';
}
const SAY = { words: 'words', picture: 'a picture', film: 'a film', sound: 'a sound', number: 'a number', colour: 'a colour', solid: 'a 3D thing', any: 'anything' };
export function join(d, a, ap, b, bp) { const p = KINDS[by(d, b).k].ins.find(x => x.k === bp); if (!p.multi) d.wires = d.wires.filter(w => !(w.b === b && w.bp === bp)); const w = wire(a, b, bp, ap); d.wires.push(w); return w; }
export const drop = (d, ids) => { const s = new Set(ids); d.nodes = d.nodes.filter(n => !s.has(n.id)); d.wires = d.wires.filter(w => !s.has(w.a) && !s.has(w.b)); d.groups = d.groups.map(g => ({ ...g, ids: g.ids.filter(i => !s.has(i)) })).filter(g => g.ids.length); };

/* ---- running it: how many times, what changed, what it costs ---- */
export const lines = n => String(n.set.text || '').split('\n').map(s => s.trim()).filter(Boolean);
const list = v => v?.list || String(v?.v ?? '').split('\n').map(s => s.trim()).filter(Boolean);
export function cut(text, how) { return String(text || '').split(how === 'Commas' ? ',' : how === 'Sentences' ? /(?<=[.!?])\s+/ : '\n').map(s => s.trim()).filter(Boolean); }
/* what a give piece hands over before anything runs */
export function given(n) { const s = n.set; if (n.k === 'words') return s.text.trim() ? { t: 'words', v: s.text } : null; if (n.k === 'choice') return s.list.length ? { t: 'words', v: s.list[s.pick] ?? s.list[0] } : null; if (n.k === 'number') return { t: 'number', v: s.n }; if (n.k === 'colour') return { t: 'colour', v: s.hex }; if (n.k === 'picture') return s.src ? { t: 'picture', src: s.src, r: s.r, title: s.title } : null; if (n.k === 'film') return s.src ? { t: 'film', src: s.src, film: s.film, r: s.r, title: s.title, secs: s.secs || 5 } : null; if (n.k === 'sound') return s.url ? { t: 'sound', url: s.url, title: s.title, secs: s.secs } : null; return null; }
const LOOK = new Set(['use', 'said', 'each']);
/* One pass over the whole canvas: { id: { sig, loops, times, items, cost, ready, stale } } */
export function plan(d) {
  const P = {}, all = order(d), m = new Map(d.nodes.map(n => [n.id, n]));
  for (const n of all) {
    const k = KINDS[n.k]; if (k.f === 'note') continue; const ws = into(d, n.id).sort((x, y) => (m.get(x.a)?.y || 0) - (m.get(y.a)?.y || 0)), up = ws.map(w => P[w.a]).filter(Boolean), gather = n.k === 'join' || n.k === 'result';
    const loops = gather ? [] : [...new Set(up.flatMap(p => p.loops))]; const self = {}; for (const [a, b] of Object.entries(n.set)) if (!LOOK.has(a)) self[a] = typeof b === 'string' && b.length > 999 ? b.length + b.slice(-60) : b;
    let items = 0; if (n.k === 'loop') { const w = ws[0], v = w && (m.get(w.a).out?.out?.[0] || given(m.get(w.a))); let l = w ? v && list(v) : lines(n); if (w && !l?.length && m.get(w.a).k === 'split') { const s = into(d, w.a)[0], t = s && given(m.get(s.a)); l = t && cut(t.v, m.get(w.a).set.by); } items = l?.length || (w ? 3 : 0); loops.push(n.id); P[n.id] = { items }; }
    const times = loops.reduce((t, l) => t * Math.max(1, P[l]?.items || 1), 1), sig = hash(n.k + JSON.stringify(self) + n.take + ws.map(w => w.bp + (P[w.a]?.sig || '') + w.ap).join());
    const miss = k.ins.filter(p => p.need && !ws.some(w => w.bp === p.k)), empty = k.f === 'give' ? !given(n) : n.k === 'loop' ? !items : k.ask ? !n.set.say?.trim() && !ws.length : false, stale = !n.out || n.sig !== sig, cost = k.cost ? k.cost(n.set, times) : 0;
    P[n.id] = { sig, loops, times, items, cost, miss, empty, stale: k.f === 'give' ? false : stale, ready: !miss.length && !empty };
  }
  return P;
}
/* the pieces a run would touch, and what it adds up to. ids: only these and what they need */
export function due(d, P = plan(d), only) { let l = order(d).filter(n => P[n.id] && KINDS[n.k].f !== 'give'); if (only) { const s = new Set(only); for (const id of only) above(d, id, s); l = l.filter(n => s.has(n.id)); } l = l.filter(n => P[n.id].stale || n.st === 'failed' || n.st === 'skipped'); return { list: l, cost: l.reduce((c, n) => c + P[n.id].cost, 0), times: Math.max(1, ...l.map(n => P[n.id].times)) }; }

/* ---- what stops it: { id, say, hard } for running and for publishing ---- */
export function trouble(d, P = plan(d), publish) {
  const out = [], put = (id, say) => out.push({ id, say }); const work = d.nodes.filter(n => P[n.id]);
  if (!work.length) return [{ id: '', say: 'There’s nothing here yet.' }];
  for (const n of work) { const p = P[n.id], k = KINDS[n.k], t = title(n); if (p.miss?.length && (from(d, n.id).length || into(d, n.id).length || k.f === 'end')) put(n.id, `${t} needs ${p.miss.map(x => x.k === 'any' ? 'something plugged in' : [].concat(x.t).map(z => SAY[z]).join(' or ')).join(' and ')}.`); else if (p.empty && from(d, n.id).length && !(publish && k.f === 'give' && n.k !== 'choice')) put(n.id, n.k === 'choice' ? `${t} has nothing to choose from.` : k.f === 'give' ? `${t} is empty.` : `${t} doesn’t know what to make.`); if (p.times > 64) put(n.id, `${t} would run ${p.times} times. 64 is the most.`); }
  if (publish) { if (!work.some(n => KINDS[n.k].f === 'give' && from(d, n.id).length)) put('', 'There’s nothing for people to fill in.'); if (!work.some(n => KINDS[n.k].f === 'make' || KINDS[n.k].cost)) put('', 'It doesn’t make anything yet.'); if (!work.some(n => n.k === 'result' && into(d, n.id).length)) put(work.find(n => n.k === 'result')?.id || '', 'Nothing ends in a Result.'); else if (!work.some(n => n.k === 'result' && n.out)) put(work.find(n => n.k === 'result').id, 'Run it once, so people see what they get.'); }
  return out.filter((x, i) => out.findIndex(y => y.id === x.id && y.say === x.say) === i);
}

/* ---- undo ---- */
export const snap = d => ({ name: d.name, nodes: d.nodes.map(n => ({ ...n, set: { ...n.set } })), wires: d.wires.map(w => ({ ...w })), groups: d.groups.map(g => ({ ...g, ids: [...g.ids] })) });
export function back(d, s) { const now = new Map(d.nodes.map(n => [n.id, n])), c = snap(s); d.name = c.name; d.wires = c.wires; d.groups = c.groups; d.nodes = c.nodes.map(n => { const o = now.get(n.id); return o ? { ...n, out: o.out || n.out, sig: o.out ? o.sig : n.sig, st: o.st, past: o.past } : { ...n, st: n.st === 'done' ? 'done' : '' }; }); }

/* ---- tidy: columns by how far along they are ---- */
export function tidy(d, ids) {
  const l = order(d).filter(n => n.k !== 'note' && (!ids || ids.has(n.id))); if (!l.length) return; const s = new Set(l.map(n => n.id)), lv = {}; for (const n of l) lv[n.id] = Math.max(0, ...into(d, n.id).filter(w => s.has(w.a)).map(w => lv[w.a] + 1));
  /* a give piece sits right before the first thing that uses it */
  for (const n of l) if (KINDS[n.k].f === 'give' || !into(d, n.id).some(w => s.has(w.a))) { const f = from(d, n.id).filter(w => s.has(w.b)).map(w => lv[w.b]); if (f.length) lv[n.id] = Math.min(...f) - 1; }
  const X = Math.min(...l.map(n => n.x)), Y = Math.min(...l.map(n => n.y)), cols = []; for (const n of l) (cols[lv[n.id]] ||= []).push(n); let x = X; const H = c => c.reduce((h, n) => h + tall(n) + 36, -36), most = Math.max(...cols.filter(Boolean).map(H));
  for (const c of cols) { if (!c) continue; c.sort((a, b) => mid(d, a) - mid(d, b)); let y = Y + (most - H(c)) / 2; for (const n of c) { n.x = Math.round(x / 8) * 8; n.y = Math.round(y / 8) * 8; y += tall(n) + 36; } x += Math.max(...c.map(wide)) + 96; }
}
const mid = (d, n) => { const l = into(d, n.id).map(w => by(d, w.a)).filter(Boolean); return l.length ? l.reduce((s, a) => s + a.y, 0) / l.length : n.y; };
export const bounds = l => { if (!l.length) return { x: 0, y: 0, w: 1, h: 1 }; let a = 1e9, b = 1e9, c = -1e9, e = -1e9; for (const n of l) { const q = n.w && n.h && !n.k ? n : box(n); a = Math.min(a, q.x); b = Math.min(b, q.y); c = Math.max(c, q.x + q.w); e = Math.max(e, q.y + q.h); } return { x: a, y: b, w: c - a, h: e - b }; };

/* ---- keeping it: one place per canvas and one list ---- */
const KEY = 'sloosh8-cv-', live = new Map();
const index = () => store.get('canvases', null) || seeds().map(row);
const row = d => ({ id: d.id, name: d.name, at: d.at, live: d.live, pic: cover(d), n: d.nodes.length, guest: d.guest });
export const cover = d => { for (const n of [...d.nodes].reverse()) if (n.k === 'result') for (const v of n.out?.out || []) if (v.src) return { src: v.src, film: v.film, r: v.r }; for (const n of [...d.nodes].reverse()) for (const v of n.out?.out || []) if (v.src) return { src: v.src, film: v.film, r: v.r }; const p = d.nodes.find(n => n.set.src); return p ? { src: p.set.src, r: p.set.r } : null; };
export const mine = () => S.flag('items') === '0' || S.sim() === 'empty' ? [] : index().filter(x => S.signedIn() ? true : x.guest).sort((a, b) => b.at - a.at);
export function get(id) {
  if (live.has(id)) return live.get(id); let d = null; try { d = JSON.parse(localStorage.getItem(KEY + id)); } catch {} d ||= seeds().find(x => x.id === id && !(store.get('canvases', null) && !index().some(r => r.id === id))) || null;
  if (d) { for (const n of d.nodes) { n.st = n.st === 'making' || n.st === 'waiting' || n.st === 'yours' ? '' : n.st; /* files from an earlier visit are gone from the browser */ for (const k of ['src', 'film', 'url']) if (/^blob:/.test(n.set[k] || '')) { n.set.src = n.set.film = n.set.url = ''; n.lost = 1; } } live.set(id, d); } return d;
}
export const ready = id => { const r = READY.find(x => x.k === id); return r ? r.build() : null; };
/* true when it is really written down */
export function save(d) {
  if (S.sim() === 'unsaved' && !d.forced) return false; d.at = Date.now(); live.set(d.id, d);
  try { localStorage.setItem(KEY + d.id, JSON.stringify({ ...d, forced: undefined })); const l = index().filter(x => x.id !== d.id); localStorage.setItem('sloosh8-canvases', JSON.stringify([row(d), ...l])); return true; } catch { return false; }
}
export const keepAll = l => store.set('canvases', l);
export function away(id) { const l = index(), was = l.find(x => x.id === id); keepAll(l.filter(x => x.id !== id)); return () => keepAll([was, ...index()]); }
export const hold = d => live.set(d.id, d);
/* a second canvas with new names for everything */
export function twin(d, name) { const m = {}, c = structuredClone({ ...d, versions: [], live: null, forced: undefined, guest: undefined }); for (const n of c.nodes) { m[n.id] = S.uid('n'); n.id = m[n.id]; } for (const w of c.wires) { w.id = S.uid('w'); w.a = m[w.a]; w.b = m[w.b]; } for (const g of c.groups) { g.id = S.uid('g'); g.ids = g.ids.map(i => m[i]); } const P = plan(c); for (const n of c.nodes) if (n.out) n.sig = P[n.id]?.sig; c.id = S.uid('c'); c.name = name || d.name; c.at = Date.now(); return c; }

/* ---- runs, newest first ---- */
const OLD = () => { const D = 864e5, t = Date.now(); return [{ id: 'r1', doc: 'hat', name: 'Bring the hat', at: t - .1 * D, state: 'done', cost: 2, secs: 9, out: [{ t: 'picture', src: 'media/w-ad-hat.webp', r: .8 }] }, { id: 'r2', doc: 'places', name: 'One serum, four places', at: t - 1.2 * D, state: 'done', cost: 4, secs: 14, out: [1, 2, 3, 4].map(i => ({ t: 'picture', src: `media/c-shot-${i}.webp`, r: 1.81 })) }, { id: 'r3', doc: 'serum', name: 'Serum, said out loud', at: t - 2.1 * D, state: 'failed', cost: 0, secs: 4, out: [], why: 'Make a film broke. Credits are back.' }, { id: 'r4', doc: 'serum', name: 'Serum, said out loud', at: t - 2.2 * D, state: 'stopped', cost: 0, secs: 3, out: [] }]; };
export const runs = () => S.flag('items') === '0' || S.sim() === 'empty' ? [] : store.get('canvas-runs', null) || OLD();
export const logRun = r => { const l = runs().filter(x => x.id !== r.id); store.set('canvas-runs', [r, ...l].slice(0, 40)); S.on && runsub.forEach(f => f()); };
const runsub = new Set(); export const onRuns = f => { runsub.add(f); return () => runsub.delete(f); };

/* ---- as a file ---- */
export const file = d => JSON.stringify({ sloosh: 'canvas', v: 1, name: d.name, nodes: d.nodes.map(n => ({ id: n.id, k: n.k, name: n.name, x: n.x, y: n.y, set: Object.fromEntries(Object.entries(n.set).filter(([, v]) => !/^blob:/.test(v))), ask: n.ask, must: n.must })), wires: d.wires.map(({ a, ap, b, bp }) => ({ a, ap, b, bp })), groups: d.groups }, null, 1);
/* throws a plain sentence when it can't be read */
export function read(text) {
  let j; try { j = JSON.parse(text); } catch { throw Error('That file isn’t a canvas.'); } if (j?.sloosh !== 'canvas' || !Array.isArray(j.nodes)) throw Error('That file isn’t a canvas.'); const odd = j.nodes.find(n => !KINDS[n.k]); if (odd) throw Error(`It has a piece we don’t know: ${String(odd.k).slice(0, 20)}.`);
  const d = blank(String(j.name || 'Untitled').slice(0, 60)), m = {}; for (const n of j.nodes) { const c = node(n.k, +n.x || 0, +n.y || 0, pick(n.set, KINDS[n.k].set), { name: String(n.name || '').slice(0, 60), ask: n.ask, must: n.must }); m[n.id] = c.id; d.nodes.push(c); }
  for (const w of j.wires || []) if (m[w.a] && m[w.b] && !why(d, m[w.a], w.ap || 'out', m[w.b], w.bp)) join(d, m[w.a], w.ap || 'out', m[w.b], w.bp); for (const g of j.groups || []) if (Array.isArray(g.ids)) d.groups.push({ id: S.uid('g'), name: String(g.name || 'Group').slice(0, 40), ids: g.ids.map(i => m[i]).filter(Boolean) }); return d;
}
/* only settings the piece has, of the kind it expects, and no addresses that lead elsewhere */
const pick = (s, base) => Object.fromEntries(Object.entries(s || {}).filter(([k, v]) => (k in base || LOOK.has(k)) && (!(k in base) || typeof v === typeof base[k]) && !(['src', 'film', 'url'].includes(k) && v && !/^(data:(image|audio|video)\/|media\/[\w-]+\.\w+$)/.test(v))));
