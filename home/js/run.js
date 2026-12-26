/* Making something on Sloosh in one press. One job per Space, and it survives moving around the site.
     idle -> ask -> queued -> making -> done | failed        (ask -> idle on cancel, failed -> ask to try again)
   Everything that touches Sloosh is in `backend`: quote, start and watch. This one is a preview: it starts nothing, spends nothing
   and hands back the Space's own finished film. Call use({ quote, start, watch }) with the real ones and nothing else changes.
   ?fail in the address makes the preview break, to see that state. */
import { PLANS, planOf, price } from '../data/plans.js';
import { store } from './lib.js';
import SPACES from '../data/spaces.js';
import * as S from '../app/state.js';
const NEXT = { idle: ['ask'], ask: ['idle', 'queued'], queued: ['making', 'failed'], making: ['done', 'failed'], done: ['ask', 'idle'], failed: ['ask', 'idle'] };
const pause = ms => new Promise(r => setTimeout(r, ms));
export const backend = {
  preview: true,
  quote: async what => price(what),
  start: async job => ({ id: 'preview-' + job.k }),
  watch: async (id, on) => {
    await pause(900); on({ state: 'making', p: 0 }); const T = 7000, t0 = performance.now(), breaks = new URLSearchParams(location.search).has('fail');
    for (;;) { const p = Math.min(1, (performance.now() - t0) / T); if (breaks && p > .3) throw 0; on({ state: 'making', p }); if (p === 1) break; await pause(200); }
    on({ state: 'done' });
  }
};
export const use = b => Object.assign(backend, b);
const jobs = new Map(), subs = new Set();
export const get = k => jobs.get(k) || { k, state: 'idle' };
export const on = f => { subs.add(f); return () => subs.delete(f); };
function put(k, more) { const was = get(k), now = { ...was, ...more }; if (more.state && more.state !== was.state && !NEXT[was.state].includes(more.state)) return false; jobs.set(k, now); subs.forEach(f => f(now, was)); return true; }
export async function ask(k, what) { if (!put(k, { state: 'ask', what, cost: null })) return; const cost = await backend.quote(what); if (get(k).state === 'ask') put(k, { cost }); }
export const cancel = k => get(k).state === 'ask' && put(k, { state: 'idle' });
/* a second press finds the job already queued and does nothing, so nobody pays twice */
export async function start(k) { const j = get(k); if (j.state !== 'ask' || j.cost == null || !put(k, { state: 'queued', p: 0 })) return; try { S.spend(j.cost, j.what?.title || k); const { id } = await backend.start(j); await backend.watch(id, u => { if (u.state === 'done') keep(k, j); put(k, u); }); } catch { S.refund(j.cost, j.what?.title || k); put(k, { state: 'failed' }); } }
/* what came out goes to the library, like everything else */
function keep(k, j) { const s = SPACES.find(x => x.k === k); if (!s) return; S.add({ kind: s.film ? 'video' : 'image', src: `media/${s.m || k}.webp`, film: s.film ? `media/${s.m}.mp4` : null, r: s.r, title: s.name, prompt: s.line || '', model: j.what?.model || s.model, cost: j.cost, from: k }); S.push({ text: `${s.name} is ready.`, go: '#library', src: `media/${s.m || k}.webp` }); }
/* who is asking */
export const member = () => store.get('plan', 'new') !== 'new';
export const have = () => S.credits();
/* the run someone wanted before they had to sign up */
export const waiting = () => store.get('wait', ''), wait = k => store.set('wait', k);
