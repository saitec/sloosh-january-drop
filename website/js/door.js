/* The door: one small sheet over the page you are on. Sign in with your chat, Google or email, say once where you sell, and the idea starts.
   Everything here is a staged preview: Google isn't asked, no email is sent, no website is read. The code screen says so.
   Nothing waits for an answer, so the press that ends it can still open a tab. */
import { $, $$, esc, icon, google, button, dialog, guard, store, toast, copy, leave, log, media } from './lib.js';
import { agentBy, agentButton, DOOR_AGENTS } from './agent.js';
import { find, title as nameOf } from './spaces.js';
import { PLANS } from '../data/plans.js';
import { isEmail, isThrown, isWork } from '../data/emails.js';
import * as S from '../app/state.js';
import { go } from './go.js'; /* only inside functions: the two import each other */

const MIN = 6e4, KEEP = 10 * MIN, AGAIN = MIN / 2, TRIES = 5, root = document.documentElement;
/* d: the open sheet. me: what it knows. busy: signing in here, so the news about it is ours */
let d = null, me = null, busy = false, offs = [];

/* ---------- what is on each screen ---------- */
const coins = n => `${n} credit${n === 1 ? '' : 's'}`;
/* the price is said before anyone signs in. Someone new also hears what they start with */
const cost = s => S.isFree(s) ? 'Free.' : `${coins(S.costOf(s))}.${S.signedIn() || S.last() ? '' : ` You get ${PLANS.free} to start${S.costOf(s) <= PLANS.free ? ', enough for this one' : ''}.`}`;
const idea = () => me.idea ? `<div class="door-idea"><img src="${media(me.idea.m + '.webp')}" alt=""><p><b>${esc(nameOf(me.idea))}</b><span>${cost(me.idea)}</span></p></div>` : '';
const chat = () => agentBy(me.agent);
/* does finishing go to a chat, and to which one? The same question go() asks */
const goesTo = () => me.how === 'chat' ? chat() : me.how !== 'here' && S.place() !== 'here' ? agentBy(S.place()) : null;
const send = (a, other) => !a ? other : a.open ? `Send to ${a.name}` : `Copy for ${a.name}`;
const note = (text = '') => `<p class="door-note" id="door-note" role="status">${text}</p>`;
const does = (what, more = '') => `data-do="${what}" ${more}`;
const field = (id, label, hint, value, attrs, end = '') => `<label class="door-label" for="${id}">${label}</label><div data-slot="input-group"><input data-slot="input-group-control" id="${id}" placeholder="${hint}" value="${esc(value)}" aria-describedby="door-note" ${attrs}>${end}</div>`;

const SCREENS = {
  door: () => `${idea()}<h2 tabindex="-1">${me.title || (S.last() ? 'Good to see you again.' : me.idea ? 'Sign in to make it.' : 'Sign in to Sloosh.')}</h2>${me.idea || S.last() ? '' : '<p class="door-line">Three posters are free.</p>'}
    <div class="duo"><div data-agent></div>${button(google, 'Continue with Google', { variant: 'secondary', attrs: does('google') })}</div>
    <form novalidate data-form="email">${field('door-email', 'Email', 'you@work.com', me.email, 'type="email" autocomplete="email"', `<div data-slot="input-group-addon" data-align="inline-end"><button type="submit" data-slot="button" data-variant="secondary" data-size="icon" aria-label="Continue">${icon('next')}</button></div>`)}${note()}</form>`,
  code: () => `<h2 tabindex="-1">Check your email.</h2><p class="door-line">We sent six digits to <b>${esc(me.email)}</b>.</p><p class="door-line">This is a preview, so no email was sent. Any six digits work.</p>
    <div class="otp" data-slot="input-otp-group"><input id="door-code" inputmode="numeric" autocomplete="one-time-code" aria-label="Six digit code" aria-describedby="door-note">${'<div data-slot="input-otp-slot" aria-hidden="true"></div>'.repeat(6)}</div>${note()}
    <div class="door-two">${button('', 'Send it again', { variant: 'secondary', size: 'default', attrs: does('resend'), end: '<small aria-hidden="true"></small>' })}${button('', 'Change email', { variant: 'ghost', size: 'default', attrs: does('email') })}</div>`,
  caught: () => `<h2 tabindex="-1">Ah ah ah!</h2><p class="door-line">Use an email you keep. Your free credits go there.</p><div class="duo">${button('mail', 'Use another email', { attrs: does('other') })}</div>`,
  /* the yellow button is always the next thing to do: first open the chat, then say it is added */
  add: () => { const a = chat(), first = !me.opened, v = first ? 'default' : 'secondary', w = first ? 'ghost' : 'default'; return `${idea()}<h2 tabindex="-1">${me.title || `Add Sloosh to ${a.name}.`}</h2><p class="door-line">${me.title ? `Add Sloosh to ${a.name} first.` : `${a.name} makes it with you.`} ${esc(a.how.replace(/\.$/, ''))}, then come back here.</p>
    <div class="duo">${a.add ? button('out', `Open ${a.name}`, { href: a.add, variant: v, attrs: does('opened') }) : button('copy', `Copy for ${a.name}`, { variant: v, attrs: does('copy') })}${button('check', 'I’ve added it', { variant: w, attrs: does('added') })}${note()}${button('', S.signedIn() ? 'Never mind' : 'Use another way', { variant: 'ghost', size: 'default', attrs: does(S.signedIn() ? 'shut' : 'another') })}</div>`; },
  site: () => `${idea()}<h2 tabindex="-1">Where do you sell?</h2><p class="door-line">${me.extra ? `A work email gets you ${me.extra} more, so you have ${Math.floor(S.credits())}.` : 'We’ll use your products and your look.'}</p>
    <form novalidate data-form="site">${field('door-site', 'Your website', 'yourbrand.com', me.typed ?? (S.site() || (isWork(me.email) ? me.email.split('@')[1].toLowerCase() : '')), 'inputmode="url" autocomplete="url" autocapitalize="off" spellcheck="false"')}${note()}
    <div class="duo"><button type="submit" data-slot="button" data-variant="default" data-size="lg">${icon(goesTo() ? goesTo().open ? 'out' : 'copy' : 'wand')}<span>${send(goesTo(), 'Make it')}</span></button>${button('', 'Do it later', { variant: 'ghost', size: 'default', attrs: does('later') })}</div></form>`,
  send: () => { const a = chat(); return `${idea()}<h2 tabindex="-1">Send it to ${a.name}.</h2><p class="door-line" role="status">${me.blocked ? 'Your browser stopped the new tab.' : 'Your idea is saved. One press sends it.'}</p>
    <div class="duo">${button(a.open ? 'out' : 'copy', a.open ? `Open ${a.name}` : `Copy for ${a.name}`, { attrs: does('send') })}${button('', 'Make it here', { variant: 'ghost', size: 'default', attrs: does('here') })}</div>`; }
};

/* ---------- opening, moving between screens, closing ---------- */
const save = () => store.set('door', { screen: me.screen, k: me.idea?.k || '', how: me.how, agent: me.agent, land: me.land, title: me.title, out: me.out, hash: location.hash, email: me.email, sent: me.sent, tries: me.tries, lock: me.lock, opened: me.opened, at: Date.now() });
const shut = () => d?.close();

/* openDoor({ idea, at, how, agent, land, out, then, title, blocked }). Opens the sheet, or changes the one that is open. See SPEC 10.7.
   idea: what to make afterwards. land 'free': go to the free posters. out: where closing goes when the address itself asked. then: done once after signing in. */
export function openDoor({ idea = null, at = 'door', how = '', agent = '', land = '', out = '', then = null, title = '', blocked = 0, email = '' } = {}) {
  if (at === 'door' && S.signedIn() && !/^#door/.test(location.hash)) return then?.(); /* nothing left to ask */
  open({ ...FRESH, idea, how, land, out, then, title, blocked, agent: agent || S.agent(), email: email || me?.email || S.user()?.email || S.last()?.email || '' }, at);
}
const FRESH = { sent: 0, tries: 0, lock: 0, opened: 0 };
function open(next, at) {
  /* go() may send someone who is half way in on to the next question: they keep the way back they had */
  me = { ...next, out: next.out || me?.out || '', land: next.land || me?.land || '' };
  /* a screen that needs something we don't have starts at the beginning */
  if (!SCREENS[at] || at === 'code' && !isEmail(me.email) || /^(site|send)$/.test(at) && !S.signedIn()) at = 'door';
  if (at === 'code') me.sent ||= Date.now();
  if (!d) {
    d = dialog(`<div class="door-in"></div><button type="button" data-slot="dialog-close" data-act="close" aria-label="Close">${icon('x')}</button>`, { kind: 'is-door', label: 'Sign in', back: true, onclose: closed });
    d.addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (b && !b.matches('[aria-disabled=true]')) DO[b.dataset.do]?.(b, e); });
    d.addEventListener('submit', e => { e.preventDefault(); SEND[e.target.dataset.form]?.(); }); d.addEventListener('input', typed);
    const tick = setInterval(clock, 500); offs = [() => clearInterval(tick), S.on('account', () => { if (!busy) shut(); })]; /* signed in or out in another tab */
  }
  show(at);
}
function show(screen, focus = '') {
  guard(d); me.screen = screen; const box = $('.door-in', d); box.innerHTML = SCREENS[screen](); d.dataset.screen = screen; d.setAttribute('aria-label', $('h2', box).textContent); d.scrollTop = 0; save();
  if (screen === 'door') agentButton($('[data-agent]', box), { list: DOOR_AGENTS, variant: 'default', go: pick });
  if (screen === 'code') { setCode(''); clock(); }
  /* on a phone a field with focus brings up the keyboard over the sheet, so there only the code has it */
  ($(focus || (screen === 'code' ? '#door-code' : screen === 'site' && matchMedia('(hover:hover)').matches ? '#door-site' : 'h2'), box) || $('h2', box)).focus({ preventScroll: true });
}
/* how it closed: 'left' and 'swap' mean something else is taking over */
function closed(how) {
  const { out } = me; if (S.signedIn() && root.dataset.fresh === '') setTimeout(() => { if (root.dataset.fresh === '') root.dataset.fresh = 'in'; }, 500); offs.forEach(f => f()); offs = []; d = me = null; store.set('door', null);
  if (/^(left|swap)$/.test(how)) return;
  if (out && !S.signedIn()) location.replace('#' + out); else if (/^#door(\b|$)/.test(location.hash)) location.replace('#home');
}
const wrong = (text, at) => { $('.door-note', d).textContent = text; const i = at && $(at, d); if (!i) return; if (i.matches('input')) i.setAttribute('aria-invalid', 'true'); i.focus(); };

/* ---------- signing in, and what comes after ---------- */
function comeIn(way) {
  if (way === 'email' && !isEmail(me.email)) return show('door', '#door-email');
  me.free = !!me.idea && S.isFree(me.idea); if (root.dataset.page === 'home') root.dataset.fresh = ''; /* nothing in the page moves until they leave it */
  busy = true; if (!S.comeIn({ way, email: way === 'email' ? me.email : '' })) { busy = false; return show('door'); } if (!/^(google|email)$/.test(way)) S.plug(way); busy = false; me.extra = way === 'email' && S.plan() === 'free' ? Math.max(0, Math.floor(S.credits()) - PLANS.free) : 0; log('signed_in', { way });
  if (way !== 'email') me.email = ''; after();
}
const after = () => { if (!me.idea || S.siteAsked()) return finish(); me.free = false; show('site'); }; /* that screen shows the price again */
/* The last press. A chat's tab has to open inside it, so nothing here may wait. */
function finish() {
  const { idea, then, land, how, agent, free } = me;
  if (idea) {
    /* they were told Free, and on this account it isn't any more: show the price instead of taking it */
    if (free && !S.isFree(idea)) { shut(); return toast(`You’ve had your three. This one is ${coins(S.costOf(idea))}.`); }
    const was = d; if (/^(door|short)$/.test(go({ k: idea.k, how, agent: how === 'chat' ? agent : '' }))) return; /* another question took the sheet */
    if (d === was) shut(); return;
  }
  if (land === 'free') return toFree();
  shut(); then?.();
}
/* home, at the top, with the first free poster they haven't made */
async function toFree() {
  const free = import('./device.js').then(m => m.showFree, () => () => {});
  if (root.dataset.page === 'home' && !/^#door/.test(location.hash)) { shut(); (await free)(); }
  else { leave('home'); addEventListener('hashchange', async () => { const f = await free; setTimeout(f, 60); }, { once: true }); }
}
/* A chat was picked. Never added on this account: that first. The chat's own sign-in would say who they are; here the press does. */
function pick(a) { S.setAgent(a.k); me.agent = a.k; if (S.knows(a.k)) { me.how = 'chat'; comeIn(a.k); } else show('add'); }
function added() {
  const a = chat(); if (once('slow')) return wrong(`${a.name} isn’t connected yet. Press Connect there, then try again.`);
  me.how = 'chat'; if (!S.signedIn()) return comeIn(a.k);
  S.plug(a.k); if (!me.idea) { S.setPlace(a.k); toast(`Things go to ${a.name}.`); } after();
}
/* a state asked for in the address (?sim=) goes wrong the first time only, so Try again works */
const gone = new Set(), once = sim => { const k = sim + me.screen; if (S.sim() !== sim || gone.has(k)) return false; gone.add(k); return true; };

/* ---------- presses, fields and the code ---------- */
const newCode = () => { me.sent = Date.now(); me.tries = 0; me.lock = 0; };
const DO = {
  google: () => { if (once('failed')) return wrong('Google didn’t finish. Try again, or use email.', '[data-do=google]'); if (me.how === 'chat') me.how = ''; comeIn('google'); },
  email: () => show('door', '#door-email'), other: () => { me.email = ''; show('door', '#door-email'); },
  resend: () => { newCode(); save(); setCode(''); $('.door-note', d).textContent = 'Sent again.'; clock(); $('#door-code', d).focus(); },
  /* the link opens by itself. Afterwards the yellow moves to the next step */
  opened: () => { me.opened = 1; setTimeout(() => d && me.screen === 'add' && show('add', '[data-do=added]')); },
  copy: () => { copy(chat().say, `Copied. Paste it in ${chat().name}.`); me.opened = 1; show('add', '[data-do=added]'); },
  added, another: () => { if (me.how === 'chat') me.how = ''; me.opened = 0; show('door', '[data-go]'); }, shut,
  later: () => { if (S.signedIn()) S.setSiteAsked(); finish(); },
  send: () => { me.how = 'chat'; finish(); }, here: () => { me.how = 'here'; finish(); }
};
const SEND = {
  email() {
    me.email = $('#door-email', d).value.trim(); if (!isEmail(me.email)) return wrong('Check that email.', '#door-email');
    if (isThrown(me.email)) return show('caught'); if (me.how === 'chat') me.how = ''; newCode(); show('code');
  },
  site() {
    const v = $('#door-site', d).value.trim().toLowerCase().replace(/^[a-z]+:\/\//, '').replace(/^www\./, '').replace(/[/?#].*$/, ''); me.typed = v;
    if (!/^([\p{L}\d-]+\.)+\p{L}{2,}$/u.test(v)) return wrong('Add the part after the dot, like yourbrand.com.', '#door-site');
    /* these endings are kept for examples and never open */
    if (once('failed') || /\.(invalid|test|example|localhost)$/.test(v)) return wrong('We couldn’t open that website. Check it, or do it later.', '#door-site');
    if (S.signedIn()) S.setSite(v); finish();
  }
};
function setCode(v) { const i = $('#door-code', d); i.value = v; $$('[data-slot=input-otp-slot]', d).forEach((s, n) => { s.textContent = v[n] || ''; s.toggleAttribute('data-active', n === Math.min(5, v.length)); }); }
function typed(e) {
  const i = e.target; i.removeAttribute('aria-invalid'); const say = t => { $('.door-note', d).textContent = t; };
  if (i.id === 'door-email') { me.email = i.value.trim(); return say(isWork(me.email) ? `Nice. ${Math.round((PLANS.work - 1) * 100)}% more for you.` : ''); }
  if (i.id === 'door-site') return say('');
  if (i.id !== 'door-code') return;
  const v = i.value.replace(/\D/g, '').slice(0, 6); setCode(v); if (v) say(''); if (v.length < 6) return;
  /* a breath, so the last digit is seen before the sheet goes on */
  setTimeout(() => { if (d && me.screen === 'code' && i.isConnected && i.value === v) check(v); }, 160);
}
function check(v) {
  if (Date.now() - me.sent > KEEP) { newCode(); save(); setCode(''); return wrong('That code is too old. We sent a new one.', '#door-code'); }
  if (v !== '000000') return comeIn('email');
  setCode(''); if (++me.tries >= TRIES) { me.lock = Date.now() + MIN; save(); return clock(); } save(); wrong('That code did not match. Try again.', '#door-code');
}
/* twice a second on the code screen: when it can be sent again, and when the wait after too many tries is over */
function clock() {
  if (!d || me.screen !== 'code') return; const now = Date.now(), b = $('[data-do=resend]', d), i = $('#door-code', d), left = Math.ceil(((me.lock || me.sent + AGAIN) - now) / 1000), text = left > 0 ? String(left) : '';
  b.setAttribute('aria-disabled', left > 0); if ($('small', b).textContent !== text) $('small', b).textContent = text;
  if (me.lock && !i.disabled) { i.disabled = true; $('.door-note', d).textContent = 'Too many tries. Wait a minute.'; }
  if (me.lock && now >= me.lock) { me.lock = me.tries = 0; save(); i.disabled = false; $('.door-note', d).textContent = ''; i.focus(); }
}

/* Once, as the site starts: a reload half way comes back to the same screen with the same email and idea. */
export function resumeDoor() {
  const r = store.get('door', null), ok = r && Date.now() - r.at < KEEP && r.hash === location.hash && /^(code|add|site|send)$/.test(r.screen) && !(r.screen === 'code' && S.signedIn()) && !(/^(site|send)$/.test(r.screen) && !S.signedIn());
  if (!ok) { store.set('door', null); return false; }
  const s = r.k ? find(r.k) : null; if (r.k && !s) { store.set('door', null); return false; }
  open({ ...FRESH, ...r, idea: s, then: null, blocked: 0 }, r.screen); return true;
}
