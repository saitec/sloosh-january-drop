/* One door for new and returning people: an agent, Google, or an email and six digits. A page at #door, a dialog everywhere else.
   A prototype: no account is made, no email is sent, Google isn't asked. Each screen that could fool someone says so. */
import { $, $$, esc, icon, google, button, credits, dialog, store, copy } from './lib.js';
import { agentButton } from './agent.js';
import * as run from './run.js';
import * as S from '../app/state.js';

/* Emails that vanish. Just the common ones: the server should check a full, fresh list, and let private relays through. */
const BURNER = /@(.+\.)?(maildrop|mailinator|guerrillamail|guerrillamailblock|sharklasers|grr|yopmail|10minutemail|10minemail|20minutemail|temp-mail|tempmail|tempmailo|tempr|tmpmail|throwawaymail|trashmail|trash-mail|getnada|nada|dispostable|fakeinbox|mohmal|emailondeck|mailnesia|moakt|mintemail|discard|burnermail|mailcatch|spamgourmet|minutebox|inboxkitten)\.[a-z.]+$/i;
const FREE = /@(gmail|googlemail|yahoo|ymail|hotmail|outlook|live|msn|icloud|me|mac|aol|proton|protonmail|pm|gmx|mail|zoho|yandex|qq|163|126)\./i;
const isEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v), isWork = v => isEmail(v) && !FREE.test(v) && !BURNER.test(v);
export const title = () => 'Come in';
const critter = (k, alt = '') => `<img class="critter" src="kit/critters/${k}.webp" alt="${alt}">`;

/* the tour plays once, after the first sign-up, and only if you weren't in the middle of something */
const first = () => !store.get('welcomed', 0) && /^#?(home.*|find.*|door.*)?$/.test(location.hash);
function mount(el, { done }) {
  const me = { email: '', agent: null, back: !!store.get('last', '') }; let timer;
  const SCREENS = {
    door: () => `<h1 class="t-head" tabindex="-1">${me.back ? 'Good to see you again.' : 'Your first credits are free.'}</h1><div class="duo"><div data-agent></div>${button(google, 'Continue with Google', { variant: 'outline', act: 'google' })}
      <form novalidate><div data-slot="input-group" data-h="lg"><input data-slot="input-group-control" id="email" type="email" autocomplete="email" placeholder="you@brand.com" aria-label="Email" aria-describedby="dn" value="${esc(me.email)}"><div data-slot="input-group-addon" data-align="inline-end"><button type="submit" data-slot="button" data-variant="default" data-size="icon-sm" aria-label="Continue with email">${icon('next')}</button></div></div></form></div><p class="t-body" id="dn" role="status">Work emails get 50% more credits.</p>`,
    code: () => `<h1 class="t-head" tabindex="-1">Check your email.</h1><p class="t-body">${esc(me.email)}</p><div class="otp" data-slot="input-otp-group"><input id="code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" aria-label="Six digit code" aria-describedby="dn">${'<div data-slot="input-otp-slot" aria-hidden="true"></div>'.repeat(6)}</div><p class="t-body" id="dn" role="status">This is a preview, so no email was sent. Any six digits work.</p>${button('back', 'Change email', { variant: 'ghost', size: 'default', act: 'door-again' })}`,
    caught: () => `<h1 class="t-head" tabindex="-1">Ah ah ah!</h1><p class="t-body">No farming credits. Need more? Tell us why, and we’ll happily send some.</p><div class="duo">${button('mail', 'Use my real email', { act: 'door-again' })}</div>`,
    add: () => `<h1 class="t-head" tabindex="-1">${esc(me.agent.how)}</h1><div class="msg"><pre tabindex="0">${esc(me.agent.say)}</pre></div><div class="duo">${button('copy', 'Copy it', { act: 'copy' })}${me.agent.add ? button('out', `Open ${me.agent.name}`, { href: me.agent.add, variant: 'outline' }) : ''}${button('check', 'Done', { act: 'in', variant: me.agent.add ? 'ghost' : 'outline' })}</div>`,
    in: () => `<h1 class="t-head" tabindex="-1">${me.back ? 'Welcome back.' : isWork(me.email) ? 'You’re in. With 50% more.' : 'You’re in.'}</h1><p class="big-n">${credits('Free')}</p><p class="t-body">This is a preview. No account was made.</p><div class="duo">${run.waiting() ? button('play', 'Carry on with your run', { act: 'done' }) : first() ? button('play', 'Show me around', { act: 'done' }) : button('eye', 'See the work', { act: 'done' })}</div>`
  };
  const ART = { door: () => critter(me.back ? 'cat-up' : 'cat'), code: () => critter('chick-note'), caught: () => '<img class="critter" src="media/raccoon.webp" alt="A raccoon who knows">', add: () => critter('dog-up'), in: () => critter('dog-wow') };
  const WORD = { door: me.back ? 'Back.' : 'Hello.', code: 'Post.', caught: 'Hm.', add: 'Plug in.', in: 'In.' };
  el.innerHTML = '<div class="door-a" data-theme="yellow" aria-hidden="true"></div><div class="door-b"></div>'; const art = $('.door-a', el), body = $('.door-b', el);
  function show(k, focus = true) {
    clearTimeout(timer); el.dataset.screen = k; body.innerHTML = SCREENS[k](); art.innerHTML = `<b>${WORD[k]}</b>${ART[k]()}`;
    if (k === 'door') agentButton($('[data-agent]', body), { variant: 'default', go: a => { me.agent = a; if (a.add) window.open(a.add, '_blank', 'noopener'); else copy(a.say); store.set('last', 'agent'); show('add'); } });
    if (focus) (k === 'code' ? $('#code', el) : $('h1', body)).focus({ preventScroll: true });
    if (k === 'in') { if (store.get('plan', 'new') === 'new') S.signIn('free', me.email ? { email: me.email } : null); else dispatchEvent(new Event('sloosh:in')); }
  }
  const ACT = { google: () => { store.set('last', 'google'); show('in'); }, 'door-again': () => { if (el.dataset.screen === 'caught') me.email = ''; show('door'); $('#email', el).focus(); }, copy: () => copy(me.agent.say), in: () => show('in'), done };
  el.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b && ACT[b.dataset.act]) ACT[b.dataset.act](); });
  el.addEventListener('submit', e => { e.preventDefault(); const i = $('#email', el); me.email = i.value.trim(); if (!isEmail(me.email)) { i.setAttribute('aria-invalid', 'true'); $('#dn', el).textContent = 'Check that email.'; i.focus(); return; } show(BURNER.test(me.email) ? 'caught' : 'code'); });
  el.addEventListener('input', e => {
    const i = e.target; if (i.id === 'email') { i.removeAttribute('aria-invalid'); $('#dn', el).textContent = isWork(i.value.trim()) ? 'Nice. 50% more for you.' : 'Work emails get 50% more credits.'; }
    if (i.id === 'code') { i.value = i.value.replace(/\D/g, ''); $$('[data-slot=input-otp-slot]', el).forEach((s, n) => { s.textContent = i.value[n] || ''; s.toggleAttribute('data-active', n === Math.min(5, i.value.length)); }); if (i.value.length === 6) timer = setTimeout(() => { if (i.value === '000000') { i.value = ''; i.dispatchEvent(new Event('input', { bubbles: true })); $('#dn', el).textContent = 'That code did not match. Try again.'; } else { store.set('last', 'email'); show('in'); } }, 240); }
  });
  show('door', false);
}
export function render(el) { el.innerHTML = '<div class="door"></div>'; mount($('.door', el), { done: () => { location.hash = run.waiting() ? 'space/' + run.waiting() : store.get('welcomed', 0) ? 'home' : 'welcome'; } }); }
export function open() {
  const d = dialog(`<button type="button" data-slot="dialog-close" data-act="close" aria-label="Close">${icon('x')}</button><div class="door"></div>`, { theme: 'dark', kind: 'is-door', label: 'Sign up or log in' });
  if (document.body.dataset.theme) d.dataset.theme = document.body.dataset.theme;
  mount($('.door', d), { done: () => { const k = run.waiting(), tour = first(); d.close(); if (!k) { if (tour) location.hash = 'welcome'; return; } if (location.hash === '#space/' + k) dispatchEvent(new Event('sloosh:resume')); else location.hash = 'space/' + k; } }); $('h1', d).focus();
}
