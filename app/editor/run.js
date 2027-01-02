/* Running a canvas. It lives here, not on the page, so it carries on while you are somewhere else.
   Each piece that costs is an open charge until it is done (app/state.js), so closing the page gives back what was not made.
   A piece is: '' | waiting | making | done | failed | skipped | yours (waiting for your yes) */
import { toast } from '../../js/lib.js';
import * as S from '../state.js';
import { KINDS, title } from './kinds.js';
import { by, into, plan, due, given, cut, order, below, trouble, save, cover, logRun, hold } from './doc.js';
import { make } from './make.js';

const RUNS = new Map(), subs = new Set(), spared = new Set();
export const on = f => { subs.add(f); return () => subs.delete(f); };
const tell = (d, n, what) => subs.forEach(f => f(d, n, what));
export const running = id => RUNS.get(id);
const LIB = { picture: 'image', film: 'video', sound: 'audio', solid: 'image' };

/* what reaches one port, for time i of many */
function reach(d, P, n, i) {
  const loops = P[n.id].loops, at = {}; let r = i; for (const l of [...loops].reverse()) { const c = Math.max(1, P[l].items); at[l] = r % c; r = r / c | 0; }
  const all = n.k === 'join' || n.k === 'result', got = {};
  for (const w of into(d, n.id).sort((x, y) => (by(d, x.a)?.y || 0) - (by(d, y.a)?.y || 0))) { const a = by(d, w.a), vs = a.out?.[w.ap] || (given(a) ? [given(a)] : []); let l = vs; if (!all && vs.length > 1) { let j = 0; for (const x of P[a.id].loops) j = j * Math.max(1, P[x].items) + (at[x] || 0); const count = P[a.id].times; l = vs.length > count && vs.length % count === 0 ? vs.slice(j * vs.length / count, (j + 1) * vs.length / count) : [vs[j % vs.length]]; } (got[w.bp] ||= []).push(...l); }
  return got;
}
async function outcome(d, P, n) {
  const p = P[n.id], k = n.k;
  if (k === 'loop') { const w = into(d, n.id)[0], a = w && by(d, w.a), v = a && (a.out?.[w.ap]?.[0] || given(a)); return { out: (w ? v?.list || cut(v?.v) : cut(n.set.text)).map(v => ({ t: 'words', v })) }; }
  const got = i => reach(d, P, n, i);
  if (k === 'split') { const l = cut(got(0).words?.[0]?.v, n.set.by); return { out: [{ t: 'words', v: l.join('\n'), list: l }] }; }
  if (k === 'result') return { out: got(0).any || [] };
  if (k === 'approve') { const out = []; for (let i = 0; i < p.times; i++) out.push(...(got(i).any || []).slice(0, 1)); return { out }; }
  if (k === 'join') { const g = got(0), f = g.film || []; if (!f.length) throw Error('No film came through.'); return { out: [{ ...f[0], clips: f.length > 1 ? f : undefined, secs: f.reduce((s, v) => s + (v.secs || 5), 0), sound: g.sound?.[0], music: g.music?.[0], cut: n.set.cut }] }; }
  const out = [], each = k === 'image' ? n.set.count : 1; for (let i = 0; i < p.times; i++) for (let c = 0; c < each; c++) { const v = await make(n, got(i), i * each + c, n.take); if (v) out.push(v); } if (!out.length) throw Error('Nothing came back.');
  return k === 'solid' ? { out, shot: out.map(v => ({ ...v, t: 'picture' })) } : { out };
}

/* -> false when it can't start: nothing to do, a door, or something missing. say(list) hears what is missing */
export function start(d, { only, again, say } = {}) {
  if (RUNS.has(d.id)) return false; if (again) { const n = by(d, again); n.take++; }
  const P = plan(d), bad = trouble(d, P).filter(t => !only || t.id === only[0] || !t.id || [...only].some(id => id === t.id)), { list, cost, times } = due(d, P, only);
  const stop = bad.filter(t => !t.id || list.some(n => n.id === t.id) || KINDS[by(d, t.id)?.k]?.f === 'give' && [...below(d, t.id)].some(x => list.some(n => n.id === x))); if (stop.length || bad.length && !list.length) { say?.(stop.length ? stop : bad); return false; }
  if (!list.length) { toast(d.nodes.some(n => ['make', 'fix'].includes(KINDS[n.k]?.f)) ? 'Nothing changed since last time.' : 'Add something that makes first.'); return false; } if (!S.gate(cost, { why: only ? title(by(d, only[0])) : 'This run' })) { if (again) by(d, again).take--; return false; }
  const R = { id: S.uid('r'), doc: d.id, d, P, list, at: Date.now(), cost, spent: 0, times, left: new Set(list.map(n => n.id)), state: 'making', again, timers: new Set(), off: false }; RUNS.set(d.id, R); hold(d);
  for (const n of list) { n.st = 'waiting'; n.p = n.paid = 0; n.why = ''; } tell(d, null, 'start'); step(R); return R;
}
function step(R) {
  if (R.off) return; const { d } = R; if (S.sim() === 'waiting') return;
  const going = R.list.filter(n => n.st === 'making').length, next = R.list.filter(n => n.st === 'waiting' && !into(d, n.id).some(w => R.left.has(w.a))).slice(0, Math.max(0, 5 - going));
  if (!next.length && !going) { if (!R.list.some(n => n.st === 'yours')) finish(R); else tell(d, null, 'yours'); return; }
  next.forEach(n => one(R, n));
}
async function one(R, n) {
  const { d, P } = R, p = P[n.id], k = KINDS[n.k], mode = S.sim(); n.st = 'making'; n.p = 0; tell(d, n, 'state'); const T = (k.secs || .3) * 1000 * (1 + (p.times * (n.set.count || 1) - 1) * .22) * (mode === 'slow' ? 6 : 1);
  if (p.cost) { if (!S.charge(R.id + n.id, p.cost, title(n), T / 1000)) return void setTimeout(() => R.off || lost(R, n, 'That needs more credits.')); R.spent += p.cost; n.paid = p.cost; }
  const t0 = Date.now(), gone = Promise.resolve().then(() => outcome(d, P, n)).then(v => [v], e => [null, e]);
  const failing = mode === 'failed' && !spared.has(d.id) && (n.k === 'image' || n.k === 'clip' || n.k === 'relight');
  await new Promise(ok => { const t = setInterval(() => { n.p = Math.min(1, (Date.now() - t0) / T); n.late = mode === 'slow' && n.p > .15; if (R.off || n.p >= 1 || failing && n.p > .45) { clearInterval(t); R.timers.delete(t); ok(); } else tell(d, n, 'p'); }, 120); R.timers.add(t); });
  if (R.off) return; const [v, err] = failing ? [null, Error('The model gave up halfway.')] : await gone; if (R.off) return;
  if (!v) { if (failing) spared.add(d.id); return lost(R, n, err?.message && err.message.length < 60 ? err.message : 'That broke.'); }
  if (n.k === 'approve' && n.yes !== p.sig) { n.out = v; n.st = 'yours'; tell(d, n, 'state'); S.push({ text: `${d.name} wants your yes.`, go: `#new-space/edit/${d.id}` }); return step(R); }
  done(R, n, v);
}
function lost(R, n, why) {
  const { d } = R; n.st = 'failed'; n.why = why; if (n.paid) { S.undo(R.id + n.id); R.spent -= n.paid; n.paid = 0; } R.left.delete(n.id); for (const id of below(d, n.id)) if (R.left.has(id)) { by(d, id).st = 'skipped'; R.left.delete(id); } R.broke ||= n; tell(d, n, 'state'); return step(R);
}
function done(R, n, v) {
  const { d, P } = R; if (n.paid) { n.paid = 0; if (!S.close(R.id + n.id)) return drop(R); } /* it was given back already */
  if (n.out && n.out.out?.length && n.k !== 'result' && n.k !== 'approve' && KINDS[n.k].cost) n.past = [n.out, ...(n.past || [])].slice(0, 6);
  n.out = v; n.sig = P[n.id].sig; n.st = 'done'; R.left.delete(n.id);
  /* a list that turned out longer or shorter changes how often the rest runs */
  if (n.k === 'loop' && v.out.length !== P[n.id].items) { const Q = plan(d); let more = 0; for (const m of R.list) if (R.left.has(m.id)) { more += Q[m.id].cost - P[m.id].cost; P[m.id] = Q[m.id]; } P[n.id] = { ...Q[n.id] }; R.cost += more; if (more > 0 && S.credits() < R.cost - R.spent) { n.st = 'failed'; n.why = 'That list needs more credits.'; for (const id of below(d, n.id)) if (R.left.delete(id)) by(d, id).st = 'skipped'; R.broke = n; tell(d, n, 'state'); return step(R); } }
  if (KINDS[n.k].cost && n.k !== 'write') for (const x of v.out) S.add({ kind: LIB[x.t], src: x.src || null, film: x.film || null, r: x.r || 1, title: `${d.name}, ${title(n)}`, prompt: n.set.say || '', model: n.set.model || '', cost: Math.round(P[n.id].cost / v.out.length * 100) / 100, from: 'canvas', canvas: d.id, ...(x.t === 'sound' ? { say: x.say, tune: x.tune, mood: x.mood, voice: x.voice, secs: x.secs } : {}) });
  tell(d, n, 'state'); step(R);
}
/* your yes, or your no */
export function answer(d, id, yes) {
  const R = RUNS.get(d.id), n = by(d, id); if (n.st !== 'yours') return; const P = R?.P || plan(d);
  if (yes) { n.yes = P[id].sig; if (!R) { n.st = 'done'; n.sig = P[id].sig; tell(d, n, 'state'); return start(d, {}); } return done(R, n, n.out); }
  n.st = ''; n.out = null; n.sig = ''; if (R) { R.left.delete(id); for (const b of below(d, id)) if (R.left.delete(b)) by(d, b).st = 'skipped'; R.said = 'no'; tell(d, n, 'state'); step(R); } else { for (const b of below(d, id)) by(d, b).st = ''; tell(d, n, 'state'); }
}
export function stop(id) {
  const R = RUNS.get(id); if (!R) return; R.off = true; R.timers.forEach(clearInterval); let b = 0; for (const n of R.list) { if (n.st === 'making' && n.paid) { b += S.undo(R.id + n.id)?.cost || 0; n.paid = 0; } if (['making', 'waiting', 'yours'].includes(n.st)) { n.st = ''; n.p = 0; } } if (R.again && by(R.d, R.again).st !== 'done') by(R.d, R.again).take--; const Q = plan(R.d); for (const n of R.list) if (!n.st && n.out && n.sig === Q[n.id]?.sig) n.st = 'done'; R.spent -= b;
  end(R, 'stopped'); toast(b ? `Stopped. ${b} credits are back.` : 'Stopped.');
}
/* they signed out, here or in another tab. What was open was given back then, so this only lets go */
function drop(R) { R.off = true; R.timers.forEach(clearInterval); RUNS.delete(R.d.id); for (const n of R.list) { n.paid = 0; if (['making', 'waiting', 'yours'].includes(n.st)) { n.st = ''; n.p = 0; } } tell(R.d, null, 'stopped'); }
S.on('account', () => { for (const R of [...RUNS.values()]) drop(R); });
function finish(R) { end(R, R.broke ? 'failed' : R.said === 'no' ? 'stopped' : 'done'); }
function end(R, state) {
  const { d } = R; RUNS.delete(d.id); R.state = state; const last = d.nodes.filter(n => n.k === 'result').flatMap(n => R.list.includes(n) && n.st === 'done' ? n.out?.out || [] : []), any = last.length ? last : R.list.filter(n => n.st === 'done' && KINDS[n.k].cost).at(-1)?.out?.out || [];
  logRun({ id: R.id, doc: d.id, name: d.name, at: R.at, state, cost: R.spent, secs: Math.round((Date.now() - R.at) / 1000), why: R.broke ? `${title(R.broke)} broke. Credits are back.` : '', out: any.slice(0, 8).map(v => v.src?.length > 9e4 ? { ...v, src: cover(d)?.src?.length < 9e4 ? cover(d).src : null } : v) });
  if (!d.guest) save(d); tell(d, null, state); if (!R.seen && !subs.size) S.push({ text: state === 'done' ? `${d.name} is done.` : `${d.name} stopped halfway.`, go: `#new-space/edit/${d.id}`, src: any[0]?.src?.length < 9e4 ? any[0].src : undefined, bad: state === 'failed' || undefined });
}
