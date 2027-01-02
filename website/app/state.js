/* The pretend back end. Every page reads and changes the same account, credits, library, projects and jobs through this file,
   so a picture made in the studio is in the library, and what it cost is on the usage page. It lives in this browser only.
   Ideas made with one press (jobs with a `key`) are saved and go by the clock: they carry on after a reload, and two open tabs agree.
   Everything else lives in the page that started it. Its price stays written down as an open charge until the thing is there, so a closed page never keeps anyone's credits.
   Any state has an address:  #studio/image?as=free&credits=3&sim=failed   Looking at one never touches the person's own things. */
import { store, toast, log } from '../js/lib.js';
import { PLANS, planOf, runOf, price } from '../data/plans.js';
import { isEmail, isWork } from '../data/emails.js';
import { AGENTS } from '../data/agents.js';
import { SPACES, find, title } from '../js/spaces.js';

const subs = new Map();
/* on('account'|'user'|'plan'|'place'|'credits'|'items'|'jobs'|'projects'|'notes'|'favs'|'*', f) -> stop listening. account: someone else is here now, drop what you remember */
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
const moved = () => { tell('plan'); tell('user'); tell('credits'); dispatchEvent(new Event('sloosh:in')); };
/* Being a made-up person, for the map and "See it as". Samples fill whatever is empty. Real people come in through comeIn. */
export function signIn(p = 'free', me) { if (p === 'new') return signOut(); if (me) store.set('me', { ...store.get('me', {}), ...me }); store.set('plan', p); store.set('credits', null); store.set('bought', null); moved(); }
/* the plan's own credits start again, the ones they bought all stay */
export const setPlan = p => { const b = bag(); store.set('plan', p); store.set('bought', b); store.set('credits', cents(b.n + full(p))); moved(); };

/* What belongs to one account. Signing out puts it away under the account's id, signing in the same way brings it back. */
const OWN = { me: {}, plan: 'free', credits: 0, bought: null, owed: [], free3: 0, items: [], projects: [], notes: [], ledger: [], jobs: [], runs: [], favs: [], desk: {}, site: '', siteAsked: false, place: 'here', agents: [] };
const NOBODY = { ...Object.fromEntries(Object.keys(OWN).map(k => [k, null])), plan: 'new', id: null, want: null, door: null };
const putAll = o => { for (const k in o) store.set(k, o[k]); };
const isChat = k => AGENTS.some(a => a.k === k);
const chat = k => ({ k, name: AGENTS.find(a => a.k === k)?.name || k, at: Date.now(), may: ['look', 'make', 'spend'] });
const idOf = (way, email) => way === 'google' ? 'google' : way === 'email' ? email.trim().toLowerCase() : 'chat:' + way;
/* a brand new account. The free credits are given here, once, and a work email really gets more */
function fresh(way, email) {
  const n = Math.floor(PLANS.free * (way === 'email' && isWork(email) ? PLANS.work : 1)), name = way === 'email' ? email.split('@')[0].slice(0, 24) : 'You';
  return { ...OWN, me: { name, email, space: 'Your brand' }, credits: n, ledger: [{ at: Date.now(), what: 'Free credits', n }], favs: store.get('favs', []), place: isChat(way) ? way : 'here', agents: isChat(way) ? [chat(way)] : [] };
}
/* someone, or somewhere, else is here now: every page looks again */
export const arrived = () => { tell('account'); moved(); for (const k of ['place', 'items', 'projects', 'notes', 'favs', 'jobs']) tell(k); wake(); };
/* come in with 'google', 'email' or a chat's key. null: an email sign-in without an email is nobody, and nothing of theirs could be kept */
export function comeIn({ way, email = '' }) {
  if (way === 'email' && !isEmail(email.trim())) return null;
  const id = idOf(way, email); if (store.get('id', null) === id && signedIn()) return { id, isNew: false };
  if (signedIn()) putAway(); const was = store.get('acct:' + id, null);
  putAll({ ...OWN, ...(was || fresh(way, email)), id, last: { way, email } }); store.set('acct:' + id, null);
  if (isChat(way)) store.set('agent', way); arrived(); return { id, isNew: !was };
}
/* Saves the account, unless told to forget it, and leaves the browser as a visitor would find it. */
export function signOut({ forget = false } = {}) { if (!signedIn()) return; putAway(forget); arrived(); }
function putAway(lose) {
  halt();
  const id = store.get('id', null), kept = Object.fromEntries(Object.keys(OWN).map(k => [k, store.get(k, OWN[k])])); kept.credits = credits(); putAll(NOBODY);
  if (!id) return; const k = 'acct:' + id; store.set(k, lose ? null : kept); if (lose || store.get(k, null)) return;
  store.set(k, { ...kept, items: kept.items.filter(i => !/^data:/.test(i.src || '')) }); /* a full browser: keep everything but pasted pictures */
}
export const last = () => { const l = store.get('last', null); return l?.way ? l : null; };

/* ---- their website, their chats, and where things are made ---- */
export const site = () => store.get('site', '');
export const siteAsked = () => !!store.get('siteAsked', false);
export const setSiteAsked = () => store.set('siteAsked', true);
export const setSite = v => { store.set('site', v); setSiteAsked(); tell('user'); };
/* the chat last picked. One per browser, and only used for labels */
export const agent = () => { const k = store.get('agent', 'claude'); return isChat(k) ? k : 'claude'; };
export const setAgent = k => { store.set('agent', k); tell('place'); };
/* 'here', or the chat their ideas go to */
export const place = () => signedIn() ? store.get('place', 'here') : 'here';
export const setPlace = v => { store.set('place', v); if (isChat(v)) store.set('agent', v); tell('place'); };
/* the chats that have Sloosh: [{ k, name, at, may }] */
export const plugs = () => signedIn() ? store.get('agents', []) : [];
export const setPlugs = l => { store.set('agents', l); if (place() !== 'here' && !l.some(a => a.k === place())) store.set('place', 'here'); tell('place'); };
export const plugged = k => plugs().some(a => a.k === k);
export const plug = k => { if (!plugged(k)) setPlugs([chat(k), ...plugs()]); };
/* someone who came in with this chat before can skip adding it again */
export const knows = way => !!store.get('acct:chat:' + way, null)?.agents?.some(a => a.k === way);

/* ---- credits ---- */
const full = p => p === 'new' ? 0 : p === 'free' ? PLANS.free : planOf(p)?.credits ?? 0;
export const credits = () => signedIn() ? store.get('credits', null) ?? full(plan()) : 0;
export const level = () => { const c = credits(); return c <= 0 ? 'empty' : c <= 25 ? 'critical' : c <= 100 ? 'low' : 'ok'; };
export const setCredits = c => { store.set('credits', Math.max(0, Math.round(c * 100) / 100)); tell('credits'); };
export const ledger = () => store.get('ledger', null) || [{ at: ago(1), what: 'Red carpet exit', n: -19 }, { at: ago(2), what: 'Vinyl art toy', n: -1 }, { at: ago(4), what: 'Downhill drift', n: -19 }, { at: ago(9), what: 'Monthly credits', n: full(plan()) }];
const note$ = (what, n, id) => store.set('ledger', [{ at: Date.now(), what, n, ...(id && { id }) }, ...ledger()].slice(0, 60));
/* The credits they bought, counted apart from the plan's own. The plan's are spent first. took: how many bought ones were spent, so what comes back goes there first.
   An account from before this has no count yet: whatever is over the plan's own was bought. */
const cents = n => Math.round(n * 100) / 100;
const bag = () => { const c = credits(), b = store.get('bought', null) || { n: Math.max(0, c - full(plan())), took: 0 }; return { n: cents(Math.min(b.n, c)), took: cents(b.took) }; };
export const bought = () => signedIn() ? bag().n : 0;
const pay = (c, n, took) => { store.set('bought', { n: cents(n), took: cents(took) }); setCredits(c); };
/* false, and nothing happens, when there isn't enough. id: the idea's job it paid for */
export const spend = (c, what, id) => { const now = credits(), b = bag(), n = Math.min(b.n, now - c); if (now < c) return false; pay(now - c, n, b.took + b.n - n); note$(what, -c, id); return true; };
export const refund = (c, what) => { const b = bag(), back = Math.min(b.took, c); pay(credits() + c, b.n + back, b.took - back); note$(`${what}, given back`, c); };
export const topUp = c => { const b = bag(); pay(credits() + c, b.n + c, b.took); note$('Top up', c); };

/* ---- open charges: paid for, and not there yet ----
   Written down in the same step as the spending, and taken off when the thing is there. Whoever takes it off first decides, so nothing is given back twice
   and nothing lands that was given back. One that belongs to a page that is gone is given back the next time someone looks. */
const PAGE = uid('p-'), OPEN = 'sloosh-page-', owed = () => store.get('owed', []);
export function charge(id, cost, title, secs = 60) {
  if (credits() < cost) return false; store.set('owed', [{ id, cost, title, page: PAGE, till: Date.now() + secs * 6000 + 6e4 }, ...owed()]); return spend(cost, title);
}
/* it is there now: the charge, or null when it was given back already */
export function close(id) { const l = owed(), c = l.find(x => x.id === id); if (c) store.set('owed', l.filter(x => x !== c)); return c || null; }
/* it will never be there: the credits go back, once */
export function undo(id) { const c = close(id); if (c) refund(c.cost, c.title); return c; }
/* a page holds a lock with its own name for as long as it lives */
globalThis.navigator?.locks?.request(OPEN + PAGE, () => new Promise(() => {})).catch(() => {});
async function sweep() {
  if (store.held || !signedIn() || !owed().some(c => c.page !== PAGE)) return; let here = null; try { here = (await navigator.locks.query()).held.map(l => l.name); } catch { /* an old browser: go by the time it should have taken */ }
  const lost = c => c.page !== PAGE && (here ? !here.includes(OPEN + c.page) : Date.now() > c.till); if (!owed().some(lost)) return;
  inTurn(() => { if (store.held) return; const l = owed().filter(lost).filter(c => undo(c.id)); if (l.length) push({ text: l.length > 1 ? `${l.length} things stopped. Your credits are back.` : `${l[0].title} stopped. Your credits are back.`, go: '#library', bad: 1 }); }, 'sweep');
}
for (const ms of [0, 1500]) setTimeout(sweep, ms); /* the page before a reload can take a moment to go */
globalThis.document?.addEventListener('visibilitychange', () => { if (!document.hidden) sweep(); });

/* The three free posters. A visitor has all three ahead of them. */
export const freeLeft = () => signedIn() ? Math.max(0, 3 - store.get('free3', 0)) : 3;
export const useFree = () => { if (!freeLeft()) return false; store.set('free3', store.get('free3', 0) + 1); tell('credits'); return true; };
export const giveFree = () => { store.set('free3', Math.max(0, store.get('free3', 0) - 1)); tell('credits'); };
export const isFree = s => !!s.free && freeLeft() > 0;
export const costOf = s => isFree(s) ? 0 : price(runOf(s));
/* Ask before anything that costs. false: a door or a sheet has opened instead, and the press should stop. then: done once after signing in. */
export function gate(cost, { why = '', then } = {}) {
  if (!signedIn()) { import('../js/door.js').then(d => d.openDoor({ then })); return false; }
  if (credits() < cost) { import('./frame.js').then(f => f.shortOf(cost, { why })); return false; }
  return true;
}
/* Something only a bigger plan has. need: 'creator' | 'pro' | 'max' */
const RANK = ['new', 'free', 'lite', 'creator', 'pro', 'max'];
export const has = need => RANK.indexOf(plan()) >= RANK.indexOf(need);
export function allow(need, what, { then } = {}) { if (has(need)) return true; if (!signedIn()) import('../js/door.js').then(d => d.openDoor({ then })); else import('./frame.js').then(f => f.bigger(need, what)); return false; }

/* ---- things people made: { id, kind: image|video|audio|element|upload, src, film, r, title, prompt, model, cost, from, at, project, bin } ---- */
const pic = (k, d, more = {}) => { const s = SPACES.find(x => x.k === k); return { id: 'i-' + k, kind: s?.film ? 'video' : 'image', src: `media/${s?.m || k}.webp`, film: s?.film ? `media/${s.m}.mp4` : null, r: s?.r || 1, title: s?.name || k, prompt: s?.line || '', model: s?.model || 'Nano Banana 3', cost: s?.film ? 19 : 1, from: k, at: ago(d), project: null, ...more }; };
const SEED = () => [pic('toy', .1, { project: 'p-launch' }), pic('paparazzi', .3), pic('rings', .6, { project: 'p-launch' }), pic('pool', 1), pic('coupe', 1.2), pic('fisheye', 2, { project: 'p-insta' }), pic('puppets', 2.4), pic('jazz', 3), pic('noodle', 4), pic('dancer', 5, { project: 'p-insta' }), pic('granny', 6), pic('popup', 8), pic('clay', 9), pic('lamb', 12), pic('sapphire', 14),
  { id: 'i-hat', kind: 'upload', src: 'media/tool-hat-0.webp', r: 1.14, title: 'hat.jpg', at: ago(1), project: 'p-launch' }, { id: 'i-bottle', kind: 'upload', src: 'media/w-bottle.webp', r: 1, title: 'bottle.png', at: ago(3), project: null },
  { id: 'e-leo', kind: 'element', of: 'person', src: 'media/photog1.webp', r: .8, title: 'Leo', at: ago(5), project: null }, { id: 'e-jug', kind: 'element', of: 'product', src: 'media/w-jug.webp', r: 1, title: 'Blue jug', at: ago(6), project: null }];
export const allItems = () => signedIn() ? store.get('items', null) || SEED() : [];
const putItems = l => { store.set('items', l); if (store.get('items', null)?.length !== l.length) toast('This browser is full. Bin a few big ones.'); tell('items'); if (saved().length) tell('jobs'); }; /* an idea whose result is binned can be made again */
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
export const favs = () => store.get('favs', signedIn() ? ['toy', 'coupe'] : []);
export const fav = k => { const l = favs(), was = l.includes(k); store.set('favs', was ? l.filter(x => x !== k) : [k, ...l]); tell('favs'); return !was; };

/* ---- jobs: waiting -> making -> done | failed | stopped. They carry on while you move around. ----
   Two sorts share these names. With a `key` (an idea's k): saved, by the clock, one live job per idea, and it may start as `sent` to a chat.
   Without: it lives in this page only, for the studio and the other makers, and its price is an open charge. */
const JOBS = new Map(), LIVE = ['sent', 'waiting', 'making'], YES = 4000, LINE = 700, HELD = 24 * 36e5;
export const isLive = j => LIVE.includes(j?.state);
const saved = () => store.get('jobs', []), isSaved = id => saved().some(j => j.id === id);
const quick = j => j.sim === 'fast', span = j => (quick(j) ? .5 : j.secs * (j.sim === 'slow' ? 6 : 1)) * 1000;
/* 0 to 1. A saved job has no count of its own, only the time it began */
export const progress = j => !j ? 0 : !j.key ? j.p || 0 : j.state === 'done' ? 1 : j.begun ? Math.max(0, Math.min(1, ((j.ended || Date.now()) - j.begun) / span(j))) : 0;
const seen = j => j && { ...j, p: progress(j), late: j.sim === 'slow' && progress(j) > .2 };
export const jobs = f => [...JOBS.values(), ...saved().map(seen)].filter(j => !f || j.where === f).sort((a, b) => b.at - a.at);
export const job = id => JOBS.get(id) || seen(saved().find(j => j.id === id));
/* The job an idea's buttons should show: a live one, else the newest that broke or still has something to open. Worked out each time, never stored. */
export const jobOf = key => { const l = saved().filter(j => j.key === key).sort((a, b) => b.at - a.at); return seen(l.find(isLive) || l.find(j => j.state === 'failed' || j.state === 'done' && allItems().some(i => j.made.includes(i.id) && !i.bin))) || null; };

/* start({ where:'studio/image', title, cost, secs, make:{ kind, src, film, r, prompt, model, from }, count }) -> job. Spends now, gives back if it fails.
   `make` may be one thing or a list. Each finished job adds its things to the library as job.made.
   With key, route, agent, free and state it is an idea's job. js/go.js is the only caller, and has checked the credits. */
export function start(o) {
  if (o.key) return begin(o);
  if (!gate(o.cost || 0)) return null;
  o = Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));
  const j = { id: uid('j-'), state: 'waiting', p: 0, at: Date.now(), secs: 6, cost: 0, project: flags.project || null, ...o, who: store.get('id', null) }; if (j.cost && !charge(j.id, j.cost, j.title, j.secs)) return null; JOBS.set(j.id, j); tell('jobs', j);
  const mode = sim(); if (mode === 'waiting') return j;
  const T = j.secs * 1000 * (mode === 'slow' ? 6 : 1); let t0 = 0;
  j.timer = setTimeout(function tick() {
    if (!t0) { t0 = Date.now(); j.state = 'making'; } j.p = Math.min(1, (Date.now() - t0) / T); j.late = mode === 'slow' && j.p > .2;
    if (!signedIn() || store.get('id', null) !== j.who) { j.state = 'stopped'; return tell('jobs', j); }
    if (mode === 'failed' && j.p > .35) { j.state = 'failed'; if (j.cost) undo(j.id); push({ text: `${j.title} broke. It cost you nothing.`, go: '#' + (j.where || 'library'), bad: 1 }); return tell('jobs', j); }
    if (j.p === 1) {
      if (j.cost && !close(j.id)) { j.state = 'stopped'; return tell('jobs', j); } /* they left, and the credits went back then */
      j.state = 'done'; const l = [].concat(j.make || []); j.made = (mode === 'partial' ? l.slice(0, Math.max(1, l.length - 1)) : l).map(m => add({ title: j.title, cost: Math.round(j.cost / l.length * 100) / 100, project: j.project || null, ...m })); push({ text: `${j.title} is ready.`, go: '#' + (j.where || 'library'), src: j.made[0]?.src }); return tell('jobs', j);
    }
    tell('jobs', j); j.timer = setTimeout(tick, 200);
  }, 700);
  return j;
}

/* Every change to a saved job goes through here. It reads what is stored now, and says null when another tab, or an earlier press, got there first.
   more(j) gives the new fields, or null to take the job away. Money and things move only after this has answered. */
function turn(id, from, more) {
  const l = saved(), j = l.find(x => x.id === id); if (!j || !from.includes(j.state)) return null;
  const next = more(j), now = next && { ...j, ...next }; if (!now) dropped.add(id); store.set('jobs', l.flatMap(x => x.id !== id ? [x] : now ? [now] : [])); return now || j;
}
const keep = l => store.set('jobs', l.slice(0, 1).concat(l.slice(1).sort((a, b) => isLive(b) - isLive(a) || b.at - a.at).slice(0, 59)));
const SIMS = ['fast', 'slow', 'failed', 'waiting', 'sent'];
function begin(o) {
  const l = saved(), was = l.find(j => j.key === o.key && isLive(j)); if (was) return seen(was);
  const now = o.state !== 'sent', free = now && !!o.free, paid = now && !free ? o.cost || 0 : 0; if (free ? !freeLeft() : credits() < paid) return null;
  const { m, r, film, alt } = o.make, src = `media/${m}.webp`;
  const j = { id: uid('j-'), key: o.key, route: o.route || 'here', agent: o.agent || '', where: o.where || 'space/' + o.key, title: o.title, src, state: now ? 'waiting' : 'sent', cost: o.cost || 0, paid, free, secs: o.secs || 7, sim: SIMS.includes(sim()) ? sim() : '', at: o.at || Date.now(), begun: 0, note: '', made: [], make: { src, film: film ? `media/${m}.mp4` : null, r, alt } };
  keep([j, ...l.filter(x => x.key !== o.key || x.state === 'done')]); take(j); tell('jobs', seen(j)); sure(j); wake(); return seen(j);
}
/* Two tabs can write at the same instant, and the last one wins. A breath later, look whether ours is still there, and put it back once.
   The ledger knows whether it was paid for, so it is never paid for twice. */
const dropped = new Set();
function sure(j) {
  if (store.held) return; const who = store.get('id', null);
  setTimeout(() => inTurn(() => {
    const l = saved(); if (store.held || !signedIn() || store.get('id', null) !== who || dropped.has(j.id) || l.some(x => x.id === j.id)) return; const paid = ledger().some(x => x.id === j.id);
    if (l.some(x => x.key === j.key && isLive(x))) return void (paid && refund(j.paid, j.title)); /* the other tab is making the same idea */
    if (j.paid && !paid && !spend(j.paid, j.title, j.id)) return toast(`${j.title} didn’t start. It cost you nothing.`);
    if (j.free && l.some(x => x.free && Math.abs(x.at - j.at) < 2000)) useFree();
    keep([j, ...saved()]); tell('jobs', seen(j)); wake();
  }, 'sure'), 300);
}
const take = j => { if (j.state !== 'sent') log('started', { k: j.key }); if (j.free) useFree(); else if (j.paid) spend(j.paid, j.title, j.id); };
/* was: the job as it stood before its `paid` and `free` were emptied in the same write, so nothing comes back twice */
const giveBack = was => { if (was.free) giveFree(); else if (was.paid) refund(was.paid, was.title); };
/* What the chat answered: 'yes', 'no', or 'here' when they'd rather make it on this page. Only a job that is still `sent` listens. */
export function heard(id, answer, at = Date.now()) {
  const j = saved().find(x => x.id === id), s = j && find(j.key); if (!j || j.state !== 'sent') return seen(j) || null;
  if (answer === 'no') { turn(id, ['sent'], () => null); tell('jobs', { ...seen(j), state: 'idle' }); return null; }
  const free = isFree(s), cost = costOf(s), here = answer === 'here' ? { route: 'here' } : {};
  if (cost > credits()) { if (j.note !== 'short') tell('jobs', seen(turn(id, ['sent'], () => ({ note: 'short', cost })))); return job(id); }
  const now = turn(id, ['sent'], () => ({ ...here, state: 'waiting', at, note: '', cost, free, paid: cost, sim: j.sim === 'sent' ? '' : j.sim })); if (store.get('want', null)?.k === j.key) store.set('want', null); /* this is what they wanted */ take(now); tell('jobs', seen(now)); wake(); return seen(now);
}
export function stop(id) {
  const k = JOBS.get(id); if (k) { if (!['waiting', 'making'].includes(k.state)) return; clearTimeout(k.timer); k.state = 'stopped'; if (k.cost) undo(k.id); return tell('jobs', k); }
  end(id, 'stopped', ['waiting', 'making']);
}
/* leaving: whatever any open tab was still making ends here, and its credits go back first */
export function halt() { for (const c of owed()) undo(c.id); letGo(); }
/* someone else is here now: what this page was making for the last person ends. Their credits were given back as they left */
function letGo() { const l = [...JOBS.values()]; JOBS.clear(); for (const j of l) { clearTimeout(j.timer); if (['waiting', 'making'].includes(j.state)) { j.state = 'stopped'; tell('jobs', j); } } }
function end(id, state, from, at = Date.now()) { let was; const j = turn(id, from, x => { was = x; return { state, ended: at, paid: 0, free: false }; }); if (j) { giveBack(was); tell('jobs', seen(j)); } return j; }
/* a live saved job can't be forgotten: stop it, or say no for the chat */
export const forget = id => { if (JOBS.has(id)) { clearTimeout(JOBS.get(id).timer); JOBS.delete(id); } else turn(id, ['done', 'failed', 'stopped'], () => null); tell('jobs'); };

/* ---- the clock for saved jobs ---- */
/* One step of one job, at the moment it was due and not when we noticed. True when something changed. */
function step(j, now) {
  if (j.state === 'sent') {
    if (now - j.at > HELD) { heard(j.id, 'no'); return true; } if (j.sim === 'sent' || now < j.at + YES) return false;
    const was = j.note; heard(j.id, 'yes', was ? now : j.at + YES); return !was && job(j.id)?.state === 'waiting';
  }
  if (j.state === 'waiting') { const at = j.at + (quick(j) ? 100 : LINE); if (j.sim === 'waiting' || now < at) return false; const n = turn(j.id, ['waiting'], () => ({ state: 'making', begun: at })); if (n) tell('jobs', seen(n)); return !!n; }
  const broke = j.begun + span(j) * .35, over = j.begun + span(j);
  if (j.sim === 'failed') { if (now < broke || !end(j.id, 'failed', ['waiting', 'making'], broke)) return false; push({ id: `${j.id}-failed`, at: broke, text: `${j.title} broke. It cost you nothing.`, go: '#' + j.where, bad: 1 }); return true; }
  if (now < over) return false;
  /* the thing first, then the state, then the note, so Open it always has something to open. Fixed ids: a second tab can't add a second one */
  const id = `${j.id}-0`, s = find(j.key), made = { ...j.make, id, at: over, kind: j.make.film ? 'video' : 'image', title: j.title, prompt: s?.ask || s?.line || '', model: runOf(s)?.model, cost: j.paid, from: j.key, example: true };
  if (!saved().some(x => x.id === j.id && x.state === 'making')) return false; if (!allItems().some(i => i.id === id)) add(made);
  const n = turn(j.id, ['making'], () => ({ state: 'done', ended: over, made: [id] })); if (!n) return false; push({ id: `${j.id}-done`, at: over, text: `${j.title} is ready.`, go: '#library?open=' + id, src: j.make.src }); tell('jobs', seen(n)); return true;
}
const settle = () => { const now = Date.now(); for (let l = saved().filter(isLive), n = 0; l.length && n < 4; n++) { const ids = l.filter(j => step(j, now)).map(j => j.id); l = saved().filter(j => ids.includes(j.id) && isLive(j)); } };
/* Two open tabs reach the end at the same moment. They take turns, with a breath after so the other one sees what was written. */
let beat = 0; const busy = new Set();
/* who: one turn at a time for each of these in this tab */
export const inTurn = (f, who = 'jobs') => { if (store.held || !navigator.locks) return f(); if (busy.has(who)) return; busy.add(who); navigator.locks.request('sloosh-jobs', async () => { f(); await new Promise(ok => setTimeout(ok, 40)); }).catch(console.error).finally(() => busy.delete(who)); };
const due = now => saved().some(j => isLive(j) && (j.state === 'sent' ? j.sim !== 'sent' && now >= j.at + YES && (!j.note || credits() >= costOf(find(j.key))) || now - j.at > HELD : j.state === 'waiting' ? j.sim !== 'waiting' && now >= j.at + (quick(j) ? 100 : LINE) : now >= j.begun + span(j) * (j.sim === 'failed' ? .35 : 1)));
function wake() {
  if (beat || !saved().some(isLive)) return;
  const go = () => { const l = saved().filter(isLive); if (!l.length) { clearInterval(beat); beat = 0; return; } l.filter(j => j.state === 'making').forEach(j => tell('jobs', seen(j))); if (due(Date.now())) inTurn(settle); };
  beat = setInterval(go, 200); go();
}
setTimeout(wake, 0);
/* Another tab changed something. Everything is read from the store when asked for, so telling the page is enough. */
globalThis.addEventListener?.('storage', e => {
  if (store.held || e.key !== null && !e.key.startsWith('sloosh8-')) return; const k = e.key?.slice(8);
  if (!k || k === 'id' || k === 'plan') { if (!k || k === 'id') { letGo(); tell('account'); } moved(); for (const w of ['place', 'items', 'projects', 'notes', 'favs', 'jobs']) tell(w); return wake(); }
  if (k === 'jobs') { const l = x => { try { return JSON.parse(x) || []; } catch { return []; } }, old = l(e.oldValue), now = l(e.newValue); now.filter(j => old.find(o => o.id === j.id)?.state !== j.state || old.find(o => o.id === j.id)?.note !== j.note).forEach(j => tell('jobs', seen(j))); if (old.some(o => !now.some(j => j.id === o.id))) tell('jobs'); return wake(); }
  const w = { items: 'items', projects: 'projects', notes: 'notes', favs: 'favs', credits: 'credits', bought: 'credits', free3: 'credits', place: 'place', agents: 'place', me: 'user', site: 'user' }[k]; if (w) tell(w);
});

/* The words for every state a job can be in. Nobody else writes them. acts: what the buttons do, see act() in js/go.js */
const off = () => !navigator.onLine || document.documentElement.hasAttribute('data-offline');
const LATER = 'You can leave. It will be in your Library.';
export function say(j) {
  const a = (act, text, main = false) => ({ act, text, main }), by = AGENTS.find(x => x.k === j.agent)?.name || 'your chat', x = { line: '', sub: '', bar: null, badge: '', acts: [] };
  if (j.state === 'sent') return j.note === 'short' ? { ...x, line: 'Your idea needs more credits.', badge: `In ${by}`, acts: [a('credits', 'Get credits', true), a('never', 'Never mind')] } : { ...x, line: `Sent to ${by}`, sub: 'Say yes there to start.', badge: `In ${by}`, acts: [a('here', 'Make it here'), a('never', 'Never mind')] };
  if (j.state === 'waiting') return { ...x, line: 'In line', sub: LATER, badge: 'In line', acts: [a('stop', 'Stop')] };
  if (j.state === 'making') { const p = progress(j); return { ...x, line: p > .9 ? 'Nearly.' : 'Making it', sub: off() ? 'You’re offline. It carries on.' : LATER, bar: p, badge: 'Making it', acts: [a('stop', 'Stop')] }; }
  if (j.state === 'done') return { ...x, sub: 'Saved in your Library.', badge: 'Ready', acts: [a('open', 'Open it', true), a('another', 'Make another')] };
  if (j.state === 'failed') return { ...x, line: 'That broke. It cost you nothing.', acts: [a('again', 'Try again', true)] };
  return x;
}

/* ---- the bell ---- */
export const notes = () => signedIn() ? store.get('notes', null) || [{ id: 'n1', at: ago(.2), text: 'Vinyl art toy is ready.', go: '#library', src: 'media/toy.webp' }, { id: 'n2', at: ago(1), text: 'Nina remixed your Space.', go: '#coins', src: 'media/rings.webp', read: 1 }, { id: 'n3', at: ago(3), text: 'The January drop is here.', go: '#drop', read: 1 }] : [];
/* a note with an id is only ever pushed once */
export const push = o => { if (!signedIn() || o.id && notes().some(x => x.id === o.id)) return; store.set('notes', [{ id: uid('n-'), at: Date.now(), ...o }, ...notes()].slice(0, 30)); tell('notes'); };
export const readAll = () => { store.set('notes', notes().map(x => ({ ...x, read: 1 }))); tell('notes'); };

/* ---- being any state on purpose ---- */
let flags = {};
/* sim() is the state the address asked for ('failed', 'empty', 'loading'...), or ''. Pages read it when they draw. */
export const sim = () => flags.sim || '';
export const flag = k => flags[k];
let posed = '';
const SHOW = { sent: ['sent', 1], short: ['', 9], waiting: ['waiting', 1], slow: ['slow', 30], done: ['', 20], failed: ['failed', 20] };
/* A made-up person, with samples in the library. ?as= ?credits= ?items=0 ?free= (posters left)
   On free it is somebody's first day, with nothing in it yet. ?items=1 brings the samples. */
const FIRST = () => ({ items: [], projects: [], notes: [], favs: [], runs: [], ledger: [{ at: Date.now(), what: 'Free credits', n: PLANS.free }] });
function pose(p) {
  letGo(); putAll(NOBODY); if (p === 'free') putAll(FIRST()); if (p !== 'new') putAll({ plan: p, id: 'preview', site: 'yourbrand.com', siteAsked: true, agents: [chat('claude'), { ...chat('cursor'), at: ago(6), may: ['look', 'make'] }] }); tell('account');
}
/* &sim= with ?as= puts the first idea in that state, by starting it in the past and letting the clock run */
function show() {
  const [as, secs] = SHOW[flags.sim] || [], s = find('x-702153'); if (!secs || !signedIn() || !/^#?($|home|space\/x-702153|library)/.test(location.hash)) return;
  const was = flags.sim; if (was === 'short') store.set('credits', 0); flags.sim = as;
  begin({ key: s.k, route: /sent|short/.test(was) ? 'chat' : 'here', agent: 'claude', state: /sent|short/.test(was) ? 'sent' : 'waiting', title: title(s), cost: costOf(s), secs: 12, make: s.done, at: Date.now() - secs * 1000 }); flags.sim = was; settle();
}
export function enter(query) {
  flags = Object.fromEntries(new URLSearchParams(query || '')); const mine = ['as', 'credits', 'items', 'free'], sig = mine.some(k => flags[k] != null) ? [...mine, 'sim'].map(k => flags[k] ?? '').join() : '';
  document.documentElement.toggleAttribute('data-offline', flags.sim === 'offline');
  if (sig && sig !== posed) {
    store.hold?.(true); if (flags.as) pose(flags.as); else store.set('credits', credits()); /* from here on nothing is written to this browser until the page is loaded again */
    if (flags.credits != null) store.set('credits', Math.max(0, +flags.credits || 0)); if (flags.items != null) { store.set('items', flags.items === '0' ? [] : null); if (flags.items !== '0') store.set('projects', null); } if (flags.free != null) store.set('free3', 3 - Math.min(3, Math.max(0, +flags.free || 0)));
    if (flags.as) show(); moved(); for (const k of ['place', 'items', 'projects', 'notes', 'jobs']) tell(k); wake();
  }
  if (sig) posed = sig; tell('sim');
}
export function reset() { for (const k of Object.keys(localStorage)) if (k.startsWith('sloosh8-')) localStorage.removeItem(k); for (const j of JOBS.values()) clearTimeout(j.timer); JOBS.clear(); location.hash = 'home'; location.reload(); }
/* "3 min", "2 days" */
export const since = at => { const m = (Date.now() - at) / 6e4; return m < 1 ? 'Now' : m < 60 ? `${m | 0} min` : m < 1440 ? `${m / 60 | 0} h` : m < 2880 ? 'Yesterday' : `${m / 1440 | 0} days`; };
