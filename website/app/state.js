/* The pretend back end. Every page reads and changes the same account, credits, library, projects and jobs through this file,
   so a picture made in the studio is in the library, and what it cost is on the usage page. It lives in this browser only.
   Any state has an address:  #studio/image?as=free&credits=3&sim=failed */
import { store, toast } from '../js/lib.js';
import { PLANS, planOf } from '../data/plans.js';
import SPACES from '../data/spaces.js';

const subs = new Map();
/* on('user'|'credits'|'items'|'jobs'|'projects'|'notes'|'favs'|'*', f) -> stop listening */
export const on = (what, f) => { (subs.get(what) || subs.set(what, new Set()).get(what)).add(f); return () => subs.get(what).delete(f); };
const tell = (what, more) => { for (const k of [what, '*']) subs.get(k)?.forEach(f => f(more, what)); };
let n = 0; export const uid = p => `${p}${Date.now().toString(36)}${(n++).toString(36)}`;
const DAY = 864e5, ago = d => Date.now() - d * DAY;

/* ---- who is here ---- */
/* plan: new (signed out) | free | lite | creator | pro | max */
export const plan = () => store.get('plan', 'new');
export const signedIn = () => plan() !== 'new';
const ME = { name: 'Jules', email: 'jules@northwind.co', space: 'Northwind' };
export const user = () => signedIn() ? { ...ME, ...store.get('me', {}), plan: plan(), team: ['pro', 'max'].includes(plan()) } : null;
export const setUser = more => { store.set('me', { ...store.get('me', {}), ...more }); tell('user'); };
export function signIn(p = 'free', me) { if (me) store.set('me', { ...store.get('me', {}), ...me }); store.set('plan', p); store.set('credits', null); tell('user'); tell('credits'); dispatchEvent(new Event('sloosh:in')); }
export function signOut() { store.set('plan', 'new'); store.set('credits', null); tell('user'); tell('credits'); dispatchEvent(new Event('sloosh:in')); }
export const setPlan = p => { const was = credits(), old = full(plan()); store.set('plan', p); store.set('credits', Math.max(0, was - old) + full(p)); tell('user'); tell('credits'); dispatchEvent(new Event('sloosh:in')); };

/* ---- credits ---- */
const full = p => p === 'new' ? 0 : p === 'free' ? PLANS.free : planOf(p)?.credits ?? 0;
export const credits = () => signedIn() ? store.get('credits', null) ?? full(plan()) : 0;
export const level = () => { const c = credits(); return c <= 0 ? 'empty' : c <= 25 ? 'critical' : c <= 100 ? 'low' : 'ok'; };
export const setCredits = c => { store.set('credits', Math.max(0, Math.round(c * 100) / 100)); tell('credits'); };
export const ledger = () => store.get('ledger', null) || [{ at: ago(1), what: 'Red carpet exit', n: -19 }, { at: ago(2), what: 'Vinyl art toy', n: -1 }, { at: ago(4), what: 'Downhill drift', n: -19 }, { at: ago(9), what: 'Monthly credits', n: full(plan()) }];
const note$ = (what, n) => store.set('ledger', [{ at: Date.now(), what, n }, ...ledger()].slice(0, 60));
export const spend = (c, what) => { setCredits(credits() - c); note$(what, -c); };
export const refund = (c, what) => { setCredits(credits() + c); note$(`${what}, given back`, c); };
export const topUp = c => { setCredits(credits() + c); note$('Top up', c); };
/* Ask before anything that costs. false: a door or a sheet has opened instead, and the press should stop. */
export function gate(cost, { why = '' } = {}) {
  if (!signedIn()) { import('../js/door.js').then(d => d.open()); return false; }
  if (credits() < cost) { import('./frame.js').then(f => f.shortOf(cost, why)); return false; }
  return true;
}
/* Something only a bigger plan has. need: 'creator' | 'pro' | 'max' */
const RANK = ['new', 'free', 'lite', 'creator', 'pro', 'max'];
export const has = need => RANK.indexOf(plan()) >= RANK.indexOf(need);
export function allow(need, what) { if (has(need)) return true; if (!signedIn()) import('../js/door.js').then(d => d.open()); else import('./frame.js').then(f => f.bigger(need, what)); return false; }

/* ---- things people made: { id, kind: image|video|audio|element|upload, src, film, r, title, prompt, model, cost, from, at, project, bin } ---- */
const pic = (k, d, more = {}) => { const s = SPACES.find(x => x.k === k); return { id: 'i-' + k, kind: s?.film ? 'video' : 'image', src: `media/${s?.m || k}.webp`, film: s?.film ? `media/${s.m}.mp4` : null, r: s?.r || 1, title: s?.name || k, prompt: s?.line || '', model: s?.model || 'Nano Banana 3', cost: s?.film ? 19 : 1, from: k, at: ago(d), project: null, ...more }; };
const SEED = () => [pic('toy', .1, { project: 'p-launch' }), pic('paparazzi', .3), pic('rings', .6, { project: 'p-launch' }), pic('pool', 1), pic('coupe', 1.2), pic('fisheye', 2, { project: 'p-insta' }), pic('puppets', 2.4), pic('jazz', 3), pic('noodle', 4), pic('dancer', 5, { project: 'p-insta' }), pic('granny', 6), pic('popup', 8), pic('clay', 9), pic('lamb', 12), pic('sapphire', 14),
  { id: 'i-hat', kind: 'upload', src: 'media/tool-hat-0.webp', r: 1.14, title: 'hat.jpg', at: ago(1), project: 'p-launch' }, { id: 'i-bottle', kind: 'upload', src: 'media/w-bottle.webp', r: 1, title: 'bottle.png', at: ago(3), project: null },
  { id: 'e-leo', kind: 'element', of: 'person', src: 'media/photog1.webp', r: .8, title: 'Leo', at: ago(5), project: null }, { id: 'e-jug', kind: 'element', of: 'product', src: 'media/w-jug.webp', r: 1, title: 'Blue jug', at: ago(6), project: null }];
export const allItems = () => signedIn() ? store.get('items', null) || SEED() : [];
const putItems = l => { store.set('items', l); if (store.get('items', null)?.length !== l.length) toast('This browser is full. Bin a few big ones.'); tell('items'); };
export const items = ({ kind, project, bin = false, q = '' } = {}) => allItems().filter(i => !!i.bin === bin && (!kind || [].concat(kind).includes(i.kind)) && (project === undefined || i.project === project) && (!q || `${i.title} ${i.prompt || ''}`.toLowerCase().includes(q.toLowerCase()))).sort((a, b) => b.at - a.at);
/* someone with nothing of their own yet still gets our samples to try the tools on */
export const item = id => { const l = allItems(); return l.find(i => i.id === id) || (l.length ? undefined : SEED().find(i => i.id === id)); };
export function add(i) { const it = { id: uid('i-'), at: Date.now(), r: 1, project: flags.project || null, kind: 'image', ...i }; putItems([it, ...allItems()]); return it; }
export const change = (ids, more) => { ids = [].concat(ids); putItems(allItems().map(i => ids.includes(i.id) ? { ...i, ...more } : i)); };
/* goes to the bin, with a way back */
export function bin(ids) { ids = [].concat(ids); change(ids, { bin: Date.now() }); toast(ids.length > 1 ? `${ids.length} moved to the bin.` : 'Moved to the bin.', ['Undo', () => change(ids, { bin: 0 })]); }
export const erase = ids => { ids = [].concat(ids); putItems(allItems().filter(i => !ids.includes(i.id))); };

/* ---- projects ---- */
export const projects = () => signedIn() ? store.get('projects', null) || [{ id: 'p-launch', name: 'Winter launch', at: ago(.1) }, { id: 'p-insta', name: 'Instagram', at: ago(2) }] : [];
export const saveProjects = l => { store.set('projects', l); tell('projects'); };
export const addProject = name => { const p = { id: uid('p-'), name, at: Date.now() }; saveProjects([p, ...projects()]); return p; };

/* ---- Spaces someone kept ---- */
export const favs = () => store.get('favs', ['toy', 'coupe']);
export const fav = k => { const l = favs(), was = l.includes(k); store.set('favs', was ? l.filter(x => x !== k) : [k, ...l]); tell('favs'); return !was; };

/* ---- jobs: waiting -> making -> done | failed | stopped. They carry on while you move around. ---- */
const JOBS = new Map();
export const jobs = f => [...JOBS.values()].filter(j => !f || j.where === f).sort((a, b) => b.at - a.at);
export const job = id => JOBS.get(id);
/* start({ where:'studio/image', title, cost, secs, make:{ kind, src, film, r, prompt, model, from }, count }) -> job. Spends now, gives back if it fails.
   `make` may be one thing or a list. Each finished job adds its things to the library as job.made. */
export function start(o) {
  if (!gate(o.cost || 0)) return null;
  o = Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));
  const j = { id: uid('j-'), state: 'waiting', p: 0, at: Date.now(), secs: 6, cost: 0, project: flags.project || null, ...o }; JOBS.set(j.id, j); if (j.cost) spend(j.cost, j.title); tell('jobs', j);
  const mode = sim(); if (mode === 'waiting') return j;
  const T = j.secs * 1000 * (mode === 'slow' ? 6 : 1); let t0 = 0;
  j.timer = setTimeout(function tick() {
    if (!t0) { t0 = Date.now(); j.state = 'making'; } j.p = Math.min(1, (Date.now() - t0) / T); j.late = mode === 'slow' && j.p > .2;
    if (mode === 'failed' && j.p > .35) { j.state = 'failed'; if (j.cost) refund(j.cost, j.title); push({ text: `${j.title} did not work. Credits are back.`, go: '#' + (j.where || 'library'), bad: 1 }); return tell('jobs', j); }
    if (j.p === 1) { j.state = 'done'; const l = [].concat(j.make || []); j.made = (mode === 'partial' ? l.slice(0, Math.max(1, l.length - 1)) : l).map(m => add({ title: j.title, cost: Math.round(j.cost / l.length * 100) / 100, project: j.project || null, ...m })); push({ text: `${j.title} is ready.`, go: '#' + (j.where || 'library'), src: j.made[0]?.src }); return tell('jobs', j); }
    tell('jobs', j); j.timer = setTimeout(tick, 200);
  }, 700);
  return j;
}
export function stop(id) { const j = JOBS.get(id); if (!j || !['waiting', 'making'].includes(j.state)) return; clearTimeout(j.timer); j.state = 'stopped'; if (j.cost) refund(j.cost, j.title); tell('jobs', j); }
export const forget = id => { const j = JOBS.get(id); clearTimeout(j?.timer); JOBS.delete(id); tell('jobs'); };

/* ---- the bell ---- */
export const notes = () => signedIn() ? store.get('notes', null) || [{ id: 'n1', at: ago(.2), text: 'Vinyl art toy is ready.', go: '#library', src: 'media/toy.webp' }, { id: 'n2', at: ago(1), text: 'Nina remixed your Space.', go: '#coins', src: 'media/rings.webp', read: 1 }, { id: 'n3', at: ago(3), text: 'The January drop is here.', go: '#drop', read: 1 }] : [];
export const push = o => { store.set('notes', [{ id: uid('n-'), at: Date.now(), ...o }, ...notes()].slice(0, 30)); tell('notes'); };
export const readAll = () => { store.set('notes', notes().map(x => ({ ...x, read: 1 }))); tell('notes'); };

/* ---- being any state on purpose ---- */
let flags = {};
/* sim() is the state the address asked for ('failed', 'empty', 'loading'...), or ''. Pages read it when they draw. */
export const sim = () => flags.sim || '';
export const flag = k => flags[k];
export function enter(query) {
  flags = Object.fromEntries(new URLSearchParams(query || ''));
  if (flags.as && flags.as !== plan()) { store.set('plan', flags.as); store.set('credits', null); tell('user'); dispatchEvent(new Event('sloosh:in')); }
  if (flags.credits != null) { setCredits(+flags.credits); store.set('credits-set', 1); } else if (flags.as && store.get('credits-set', 0)) { store.set('credits-set', 0); store.set('credits', null); tell('credits'); }
  if (flags.items === '0') store.set('items', []); else if (flags.items) store.set('items', null);
  document.documentElement.toggleAttribute('data-offline', flags.sim === 'offline'); tell('sim');
}
export function reset() { for (const k of Object.keys(localStorage)) if (k.startsWith('sloosh8-')) localStorage.removeItem(k); for (const j of JOBS.values()) clearTimeout(j.timer); JOBS.clear(); location.hash = 'home'; location.reload(); }
/* "3 min", "2 days" */
export const since = at => { const m = (Date.now() - at) / 6e4; return m < 1 ? 'Now' : m < 60 ? `${m | 0} min` : m < 1440 ? `${m / 60 | 0} h` : m < 2880 ? 'Yesterday' : `${m / 1440 | 0} days`; };
