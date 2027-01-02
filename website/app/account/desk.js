/* What the account pages know that state.js doesn't: how you pay, who is on the team, what is connected, what you like.
   One object in this browser. A state asked for in the address (?sim=) sits on top of it and is never saved. */
import { store } from '../../js/lib.js';
import { PLANS, planOf, money, onSale } from '../../data/plans.js';
import * as S from '../state.js';

export const DAY = 864e5, ago = d => Date.now() - d * DAY;
let over = null;
const all = () => store.get('desk', {});
export const get = (k, d) => over && k in over ? over[k] : all()[k] ?? d;
export const set = (k, v) => over && k in over ? over[k] = v : store.set('desk', { ...all(), [k]: v });
export const wipe = () => { over = null; store.set('desk', {}); };
export const day = (t, long) => new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: long ? 'long' : 'short', ...(long === 2 ? { year: 'numeric' } : {}) });
export const usd = v => (v < 0 ? '-' : '') + '$' + (Number.isInteger(v) ? Math.abs(v).toLocaleString('en-US') : Math.abs(v).toFixed(2));
export const paying = () => !['new', 'free'].includes(S.plan());
export const teamed = () => S.has('pro');
const later = (t, months) => { const d = new Date(t); d.setMonth(d.getMonth() + months); return +d; };

/* ---- paying ---- */
const fresh = () => ({ plan: S.plan(), yearly: false, seats: teamed() ? 5 : 1, since: ago(9), ends: 0, next: null, due: 0 });
export const bill = () => { const b = get('bill'); return b?.plan === S.plan() ? b : fresh(); };
export const setBill = more => set('bill', { ...bill(), plan: S.plan(), ...more });
export const renews = (b = bill()) => later(b.since, b.yearly ? 12 : 1);
/* what one payment comes to. first: the sale price, on the first seat only */
export function price(k, { yearly = false, seats = 1, first = false } = {}) {
  const p = planOf(k), y = yearly && p.year, full = y ? p.year : p.month, one = first && onSale() ? (y ? p.yearSale : p.first) ?? full : full;
  return { one, full, rest: (seats - 1) * full, sum: one + (seats - 1) * full };
}
export const invoices = () => get('bills') || (paying() ? [9, 39, 70].map((d, i) => ({ id: `SL-${1043 - i}`, at: ago(d), what: `${planOf(S.plan()).name}, one month`, sum: price(S.plan(), { seats: bill().seats }).sum, tax: 0 })) : []);
export const addInvoice = o => { const l = invoices(); set('bills', [{ id: `SL-${1044 + l.length}`, at: Date.now(), tax: 0, ...o }, ...l]); };
export const CARDS = [['4242', '12 / 30'], ['4444', '08 / 31']];
export const card = () => CARDS[get('card', 0)];
/* what is there the day the plan changes: bought credits all stay, the month starts again. The same sum as S.setPlan. */
export const after = k => S.bought() + planOf(k).credits;

/* ---- people ---- */
export const ROLES = { owner: 'Owner', admin: 'Admin', member: 'Member' };
const CREW = [{ id: 'nina', name: 'Nina', email: 'nina@northwind.co', role: 'admin' }, { id: 'leo', name: 'Leo', email: 'leo@northwind.co', role: 'member' }, { id: 'sam', name: 'Sam', email: 'sam@northwind.co', role: 'member', wait: 1 }];
export const crew = () => teamed() ? get('crew', CREW.slice(0, Math.max(0, (get('bill')?.seats ?? 4) - 1))) : [];
export const setCrew = l => set('crew', l);
export const role = () => get('role', 'owner');
/* what the others spent, so a team page has a team in it */
export const spent = () => [...S.ledger().map(x => ({ ...x, who: 'me' })), ...(teamed() ? [[.4, 'Winter jacket film', 19, 'nina'], [1.3, 'Four mugs', 4, 'leo'], [2.2, 'Ferry ending', 18, 'nina'], [3.1, 'Product shots', 12, 'leo'], [5.2, 'Tea film', 19, 'nina'], [6.4, 'Posters', 9, 'leo'], [7.3, 'Rain test', 18, 'nina'], [10.2, 'Lookbook', 26, 'leo'], [11.4, 'Launch cut', 38, 'nina'], [15.1, 'Mood pictures', 14, 'leo'], [18.3, 'First film', 19, 'nina'], [24.2, 'Try-outs', 11, 'leo']].map(([d, what, n, who]) => ({ at: ago(d), what, n: -n, who })).filter(x => crew().some(c => c.id === x.who)) : [])].sort((a, b) => b.at - a.at);
export const kindOf = x => { const i = S.allItems().find(i => i.title === x.what); return i ? i.kind === 'video' ? 'Films' : i.kind === 'audio' ? 'Sound' : 'Pictures' : /voice|sound|music/i.test(x.what) ? 'Sound' : /film|cut|ending|test|drift|exit/i.test(x.what) || x.n < -14 && !/shots|pictures|lookbook/i.test(x.what) ? 'Films' : 'Pictures'; };

/* ---- what is plugged in ---- */
export const MAY = [['look', 'Look in the library'], ['make', 'Make things'], ['spend', 'Spend credits'], ['post', 'Post Spaces']];
/* the same list the door and the idea pages use. Nobody starts with one */
export const plugged = () => over?.agents || S.plugs();
export const keys = () => get('keys', [{ id: 'k1', name: 'Shop website', end: 'q7Td', at: ago(20), used: ago(2) }]);
export const cap = () => get('cap', { on: true, n: 50 });
export const low = () => get('low', { on: true, n: 25 });

/* ---- your workspaces. Each keeps its own plan, credits and things. ---- */
export const rooms = () => get('rooms', [{ id: 'r1', name: S.user()?.space, on: 1 }]).map(r => r.on ? { ...r, name: S.user().space, pic: S.user().spacePic } : r);
const KEEP = ['plan', 'credits', 'bought', 'items', 'projects', 'ledger', 'notes', 'jobs', 'runs'];
export function moveTo(id) {
  over = null; const l = rooms(), was = l.find(r => r.on), to = l.find(r => r.id === id); if (!to || to === was) return; S.halt(); /* what this page was making here ends, and its credits stay here */
  was.kept = { ...Object.fromEntries(KEEP.map(k => [k, store.get(k, null)])), credits: S.credits(), desk: { bill: get('bill'), crew: get('crew'), bills: get('bills') } }; delete was.on; to.on = 1; const k = to.kept || {}; delete to.kept;
  const d = all(); store.set('desk', { ...d, bill: k.desk?.bill, crew: k.desk?.crew, bills: k.desk?.bills, rooms: l }); for (const x of ['items', 'projects', 'ledger', 'notes', 'jobs', 'runs']) store.set(x, k[x] === undefined ? [] : k[x]);
  S.signIn(k.plan || 'free', { space: to.name, spacePic: to.pic || '' }); store.set('bought', k.bought ?? null); S.setCredits(k.credits ?? 0); S.arrived();
}
export const addRoom = name => { const r = { id: S.uid('r-'), name, kept: { plan: 'free', credits: 0, items: [], projects: [], ledger: [], notes: [], jobs: [], runs: [], desk: { bills: [] } } }; set('rooms', [...rooms(), r]); return r; };

/* ---- being a state on purpose. Called when a page opens. ---- */
const SIMS = {
  cancelled: () => ({ bill: { ...fresh(), ends: later(ago(9), 1) } }), unpaid: () => ({ bill: { ...fresh(), due: ago(2) } }), downgrade: () => ({ bill: { ...fresh(), next: { k: 'creator' } } }),
  member: () => ({ role: 'member' }), full: () => ({ bill: { ...fresh(), seats: 4 } }), alone: () => ({ crew: [] }), nothing: () => ({ agents: [], keys: [], bills: [] }), face: () => ({ face: { src: 'media/photog1.webp', on: true } })
};
export function arrive() { if (S.sim() || S.flag('as')) over = SIMS[S.sim()]?.() || null; }
export const wait = ms => new Promise(ok => setTimeout(ok, S.sim() === 'slow' ? ms * 5 : ms));
/* A button that is saving. Resolves true, or false when it didn't work (?sim=failed: the first try only). */
let broke = ''; export async function saving(b, ms = 650) {
  b?.setAttribute('aria-busy', 'true'); await wait(ms); b?.removeAttribute('aria-busy'); const off = S.sim() === 'offline' && document.documentElement.hasAttribute('data-offline'), me = location.hash;
  if (off || S.sim() === 'failed' && broke !== me) { broke = me; return false; } return true;
}
export const heal = () => { broke = ''; };
/* A real file on their computer. */
export function keepFile(name, body, type) { const u = URL.createObjectURL(new Blob([body], { type })); Object.assign(document.createElement('a'), { href: u, download: name }).click(); setTimeout(() => URL.revokeObjectURL(u), 4000); }
/* The smallest honest PDF: one page of Helvetica. lines: [[text, x, y, size]] */
export function pdf(lines) {
  const safe = s => String(s).replace(/[^\x20-\x7e]/g, '').replace(/[\\()]/g, '\\$&'), text = lines.map(([t, x, y, z = 11, bold]) => `BT /F${bold ? 2 : 1} ${z} Tf ${x} ${y} Td (${safe(t)}) Tj ET`).join('\n');
  const o = ['<</Type/Catalog/Pages 2 0 R>>', '<</Type/Pages/Kids[3 0 R]/Count 1>>', '<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Contents 4 0 R/Resources<</Font<</F1 5 0 R/F2 6 0 R>>>>>>', `<</Length ${text.length}>>\nstream\n${text}\nendstream`, '<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>', '<</Type/Font/Subtype/Type1/BaseFont/Helvetica-Bold>>'];
  let out = '%PDF-1.4\n'; const at = o.map((x, i) => { const p = out.length; out += `${i + 1} 0 obj\n${x}\nendobj\n`; return p; }), x = out.length;
  return `${out}xref\n0 ${o.length + 1}\n0000000000 65535 f \n${at.map(p => String(p).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<</Size ${o.length + 1}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`;
}
export const invoiceFile = i => keepFile(`${i.id}.pdf`, pdf([['Sloosh', 56, 770, 30, 1], [`Invoice ${i.id}`, 56, 730, 14, 1], [day(i.at, 2), 56, 712], [`For ${S.user().space}, ${S.user().email}`, 56, 680], [i.what, 56, 630], [usd(i.sum - i.tax), 460, 630], ['Tax', 56, 608], [usd(i.tax), 460, 608], ['Paid', 56, 574, 14, 1], [usd(i.sum), 460, 574, 14, 1], [`Card ending ${card()[0]}`, 56, 552]]), 'application/pdf');
/* a picture small enough to remember */
export async function shrink(src, max = 640) { const i = new Image(); i.src = src; await i.decode(); const k = Math.min(1, max / Math.max(i.naturalWidth, i.naturalHeight)), c = Object.assign(document.createElement('canvas'), { width: i.naturalWidth * k, height: i.naturalHeight * k }); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); return { src: c.toDataURL('image/webp', .86), r: c.width / c.height }; }
export { S, PLANS, planOf, money, onSale };
