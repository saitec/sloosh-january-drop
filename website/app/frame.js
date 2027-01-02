/* What stays while pages change: the header, the tabs, the bell, your list, the strips above it all, and the sheets that stop something you can't pay for. */
import { $, esc, icon, button, credits, dialog, store, toast, critter, leave, media } from '../js/lib.js';
import * as S from './state.js';
import { menu, area } from './ui.js';
import { PLANS, planOf } from '../data/plans.js';
import { AGENTS, mark } from '../data/agents.js';
const root = document.documentElement, phone = matchMedia('(max-width:860px)');
const CHATS = ['claude', 'chatgpt', 'cursor', 'codex'].map(k => AGENTS.find(a => a.k === k)).filter(Boolean), nameOf = k => AGENTS.find(a => a.k === k)?.name || '';
const openDoor = o => import('../js/door.js').then(d => d.openDoor(o));
const planName = p => ({ free: 'Free plan' })[p] || `${planOf(p)?.name || p} plan`;

export function start() {
  for (const w of ['user', 'plan', 'credits', 'jobs', 'notes', 'place']) S.on(w, header);
  addEventListener('storage', header);
  S.on('sim', notices); addEventListener('offline', notices); addEventListener('online', () => { notices(); toast('Back online.'); });
  addEventListener('hashchange', () => seen()); S.on('notes', () => seen()); header(); notices(); seen();
}
/* A result that has been opened isn't news any more. Without an id it is the one in the address. */
export function seen(id) {
  const go = id ? '#library?open=' + id : location.hash, l = S.notes(); if (!/[?&]open=/.test(go) || !l.some(x => !x.read && x.go === go)) return;
  store.set('notes', l.map(x => x.go === go ? { ...x, read: 1 } : x)); header();
}
/* One header for every page and every person. Both states stand in index.html and body[data-in] picks one, so this only writes words
   and attributes and never rebuilds what someone is holding on to. */
export function header() {
  const u = S.user(), put = (el, k, v) => { if (el[k] !== v) el[k] = v; }, say = (el, k, v) => { if (el.getAttribute(k) !== v) el.setAttribute(k, v); };
  document.body.toggleAttribute('data-in', !!u); if (!u) return;
  const n = Math.floor(S.credits()), paid = u.plan !== 'free', c = $('[data-credits]'), coin = credits(n); if (c.dataset.n !== String(n)) { c.dataset.n = n; c.innerHTML = coin; }
  say(c, 'aria-label', `${n} credit${n === 1 ? '' : 's'}`); say(c, 'href', paid ? '#settings/usage' : '#pricing');
  /* red is for when it matters: at nothing on free, where 20 is the whole gift, and from 25 down on a plan */
  c.toggleAttribute('data-short', paid ? n <= 25 : n <= 0);
  const notes = S.notes(), fresh = notes.filter(x => !x.read).length, bell = $('.top [data-act=bell]'); bell.hidden = !notes.length; bell.toggleAttribute('data-new', !!fresh); say(bell, 'aria-label', fresh ? `News, ${fresh} unread` : 'News');
  const f = $('.top [data-slot=avatar-fallback]'), i = $('.top [data-slot=avatar-image]'); put(f, 'textContent', (u.name || 'You')[0].toUpperCase()); f.hidden = !!u.photo; i.hidden = !u.photo; if (u.photo) say(i, 'src', u.photo);
}
/* the thin strips over the header, and the cookie question */
function notices() {
  $('.strip-n')?.remove(); $('.cookie')?.remove(); const s = S.sim(), off = s === 'offline' || navigator.onLine === false; root.toggleAttribute('data-offline', off);
  if (off || s === 'news') { const d = document.createElement('div'); d.className = 'strip-n'; d.setAttribute('role', 'status'); if (off) d.dataset.off = ''; d.innerHTML = off ? `<span>You’re offline.</span>${button('again', 'Try again', { size: 'sm', act: 'online', variant: 'secondary' })}` : `<a href="#home">New ideas are here.</a><button type="button" class="x" data-slot="button" data-variant="ghost" data-size="icon-sm" data-act="strip-x" aria-label="Close">${icon('x')}</button>`; $('.top').before(d); }
  if (s === 'cookies') { const d = document.createElement('div'); d.className = 'cookie'; d.innerHTML = `<b class="t-title">Cookies?</b><p class="t-body">Two kinds: needed, and counting visits.</p><div class="duo">${button('x', 'Only the needed ones', { act: 'cookie-x' })}${button('check', 'Allow both', { act: 'cookie-x', variant: 'secondary' })}</div>`; document.body.append(d); }
}

/* ---------- your list ---------- */
const value = t => `<small class="end">${t}</small>`, goes = h => () => { location.hash = h; };
/* rows: [icon or picture, words, what it does, 'on' when picked, more at the end] */
function list(b, rows, label, top = '') {
  if (!phone.matches) { const m = menu(b, rows.map(x => x && (String(x[0]).startsWith('<') ? ['', `${x[0]}${x[1]}`, ...x.slice(2)] : x)), { label }); m.classList.add('you-l'); const r = b.getBoundingClientRect(); m.style.left = Math.max(8, r.right - m.offsetWidth) + 'px'; return; }
  const d = dialog(`${top}<div class="you-l" role="menu" aria-label="${label}">${rows.map((x, i) => x ? `<button type="button" role="menuitem" data-slot="dropdown-menu-item" data-i="${i}"${x[3] === 'on' ? ' aria-current="true"' : ''}>${String(x[0]).startsWith('<') ? x[0] : icon(x[0])}<span>${x[1]}</span>${x[4] || ''}</button>` : '<hr data-slot="separator">').join('')}</div>`, { kind: 'a-bottom', label });
  d.addEventListener('click', e => { const i = e.target.closest('[data-i]')?.dataset.i; if (i == null) return; d.close(); rows[i][2]?.(); });
}
function you(b) {
  const u = S.user(); if (!u) return openDoor(); const place = S.place(), free = u.plan === 'free';
  list(b, [
    ['user', esc(u.name), goes('settings'), '', value(planName(u.plan))],
    ['plug', 'Your chat app', () => chats(b), '', value(place === 'here' ? 'Here' : nameOf(place))],
    ['box', 'Your brand', goes('warehouse')],
    free ? ['wand', 'Get more credits', goes('pricing')] : ['card', 'Your plan', goes('pricing')],
    ['cap', 'Help', goes('docs')], null, ['back', 'Sign out', ACTS.bye]], 'Your account');
}
/* Where things are made. A chat that never had Sloosh added goes through the door first, which sets it once added. */
function chats(b) {
  const place = S.place(), pick = k => () => { if (k === 'here' || S.plugged(k)) { S.setPlace(k); toast(k === 'here' ? 'Things are made here.' : `Things go to ${nameOf(k)}.`); } else openDoor({ at: 'add', agent: k }); };
  list(b, [...CHATS.map(a => [mark(a.k), a.name, pick(a.k), a.k === place ? 'on' : '']), null, ['wand', 'Make things here', pick('here'), place === 'here' ? 'on' : '']], 'Your chat app', '<h2 class="t-title">Your chat app</h2>');
}
/* News, with what is being made right now on top. Opening it reads it. */
function bell(b) {
  const live = S.jobs().filter(S.isLive), l = S.notes(), m = document.createElement('div'); m.className = 'a-menu bell-l'; m.dataset.slot = 'popover-content'; m.popover = 'auto';
  const row = (href, src, text, line, fresh) => `<a href="${esc(href)}"${fresh ? ' data-new' : ''}>${src ? `<img src="${esc(src)}" alt="">` : '<i aria-hidden="true"></i>'}<span><b>${esc(text)}</b><small>${line}</small></span></a>`, pic = j => [].concat(j.make || [])[0], src = j => { const x = pic(j); return x?.src || (x?.m ? media(x.m + '.webp') : ''); };
  m.innerHTML = `<h2 class="t-title">News</h2>${live.map(j => row('#' + (j.where || 'library'), src(j), j.title, S.say(j).line)).join('')}${l.slice(0, 7).map(x => row(x.go || '#library', x.src, x.text, S.since(x.at), !x.read)).join('')}${live.length || l.length ? '' : '<p class="t-body">Nothing new.</p>'}`;
  document.body.append(m); m.showPopover(); const r = b.getBoundingClientRect(); m.style.top = r.bottom + 6 + 'px'; m.style.left = Math.max(8, Math.min(r.right - m.offsetWidth, innerWidth - m.offsetWidth - 8)) + 'px'; m.addEventListener('toggle', e => { if (e.newState === 'closed') { m.remove(); S.readAll(); } }); m.addEventListener('click', e => { if (e.target.closest('a')) m.hidePopover(); });
}
addEventListener('hashchange', () => document.querySelectorAll(':popover-open').forEach(m => m.hidePopover()));

export const ACTS = {
  online: () => { if (navigator.onLine === false) return toast('Still offline.'); root.removeAttribute('data-offline'); $('.strip-n')?.remove(); toast('Back online.'); }, 'strip-x': () => $('.strip-n')?.remove(), 'cookie-x': () => $('.cookie')?.remove(),
  bell, me: you,
  tell: () => { $('dialog[open]')?.close(); tellUs(); }, bye: () => { $('dialog[open]')?.close(); leave('home'); S.signOut(); toast('Signed out.'); }
};
export function tellUs() { const d = dialog(`<form class="a-ask"><h2 class="t-head">Go on. Say it.</h2>${area('tell', { hint: 'What broke, what’s missing, what’s good', rows: 5, attrs: 'required aria-label="Your message"' })}<div class="duo"><button data-slot="button" data-size="lg" data-variant="default">${icon('mail')}<span>Send it</span></button></div></form>`, { kind: 'a-small', label: 'Tell us something' }); $('form', d).onsubmit = e => { e.preventDefault(); if (!$('#tell', d).value.trim()) return; d.close(); toast('Got it. A person will read it.'); }; }
/* Not enough credits. idea: the one they wanted, kept for after paying. why: how another maker's sentence starts, like "These pictures". */
export async function shortOf(cost, more = {}) {
  const { idea, why = 'This' } = typeof more === 'string' ? { why: more || undefined } : more, { title, example } = await import('../js/spaces.js');
  const have = S.credits(), need = Math.ceil(cost - have), top = Math.max(50, Math.ceil(need / 50) * 50), pic = idea && example(idea), many = /^(These|Those)\b/.test(why);
  const d = dialog(`${idea ? `<div class="short-i">${pic ? `<img src="${media(pic.m + '.webp')}" alt="">` : ''}<b>${esc(title(idea))}</b></div>` : ''}<h2 class="t-head" tabindex="-1">${need} credit${need === 1 ? '' : 's'} short.</h2><p class="t-body">${esc(why)} need${many ? '' : 's'} ${credits(Math.ceil(cost))}. You have ${credits(Math.floor(have))}.</p>
    <div class="duo">${button('wand', `Get ${top} credits, $${top / PLANS.topUp}`, { href: `#pay/topup/${top}` })}${button('card', 'See plans', { href: '#pricing' + (idea ? '?for=' + idea.k : ''), variant: 'secondary' })}${idea && S.freeLeft() > 0 ? button('pic', 'Make a free poster instead', { act: 'free-instead', variant: 'ghost' }) : ''}</div>
    <button type="button" data-slot="dialog-close" data-act="close" aria-label="Close">${icon('x')}</button>`, { kind: 'a-small is-short', label: 'Not enough credits', back: true });
  $('h2', d).focus();
  $('[data-act=free-instead]', d)?.addEventListener('click', async () => {
    const [{ drop }, device] = await Promise.all([import('../js/go.js'), import('../js/device.js')]); drop();
    if (root.dataset.page === 'home') { d.close(); device.showFree(); } else { leave('home'); addEventListener('hashchange', () => setTimeout(device.showFree, 60), { once: true }); }
  });
}
/* Something only a bigger plan has. */
export function bigger(need, what) { const name = planOf(need)?.name || need; dialog(`<div class="a-sure">${critter('dog-up')}<div><h2 class="t-title">${esc(what)} comes with ${name}.</h2><div class="duo">${button('next', `Get ${name}`, { href: `#pay/${need}` })}${button('back', 'Not now', { act: 'close', variant: 'secondary' })}</div></div></div>`, { kind: 'a-small', label: `${what} needs ${name}` }); }
