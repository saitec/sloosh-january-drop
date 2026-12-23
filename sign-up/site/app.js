/* One door for new and returning people, email code, add to an agent, signed in. No accounts, no email, no server: a prototype to look at and press.
   #door #code #caught #add #in, then the agent: #add-codex. #login is the door as a returning person sees it. ?still&at=14 holds the film at that second. ?last=google pretends you used Google last time. */
const $ = (s, r = document) => r.querySelector(s), calm = matchMedia('(prefers-reduced-motion: reduce)'), still = new URLSearchParams(location.search).has('still') || calm.matches;
if (still) document.body.classList.add('quiet'); if (new URLSearchParams(location.search).has('still')) document.body.classList.add('bare');
const P = { right: 'M5 12h14m-6-6 6 6-6 6', up: 'm6 15 6-6 6 6', check: 'm5 12.500 4.500 4.500L19 7.500', copy: 'M9 9h10v10H9zM5 15V5h10', out: 'M6 18 18 6M8 6h10v10', look: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z' };
const ic = k => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[k]}"/></svg>`;
const logo = k => `<svg viewBox="0 0 24 24" fill="currentColor" fill-rule="evenodd" aria-hidden="true">${LOGOS[k === 'code' ? 'claude' : k]}</svg>`;
const G = '<svg class="g" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M22.6 12.200c0-.8-.1-1.500-.2-2.200H12v4.300h5.900a5 5 0 0 1-2.200 3.300v2.800h3.600c2.100-1.900 3.300-4.800 3.300-8.200z"/><path fill="#34A853" d="M12 23c3 0 5.500-1 7.300-2.700l-3.600-2.800c-1 .7-2.200 1.100-3.700 1.100-2.900 0-5.300-1.900-6.200-4.500H2.200v2.800A11 11 0 0 0 12 23z"/><path fill="#FBBC05" d="M5.800 14.100a6.600 6.600 0 0 1 0-4.200V7.100H2.200a11 11 0 0 0 0 9.900z"/><path fill="#EA4335" d="M12 5.400c1.600 0 3.100.6 4.200 1.600l3.200-3.200A11 11 0 0 0 2.200 7.100l3.600 2.800C6.700 7.300 9.100 5.400 12 5.400z"/></svg>';
const sound = r => window.Sloosh?.sound?.play(r, 'd');
const FREE = /@(gmail|googlemail|yahoo|ymail|hotmail|outlook|live|msn|icloud|me|mac|aol|proton|protonmail|pm|gmx|mail|zoho|yandex|rediffmail|qq|163|126)\./i;
const isEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v), isBurner = v => isEmail(v) && BURNER.test(v), isWork = v => isEmail(v) && !FREE.test(v) && !isBurner(v);
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const me = { agent: AGENTS[0], email: '', back: false, linked: false };
const card = $('.card'), inn = $('.in'), menu = $('#agents');

let toastT; const toast = t => { const b = $('.toast'); b.textContent = t; b.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => b.classList.remove('on'), 2200); };
const copy = (t, note = 'Copied') => navigator.clipboard?.writeText(t).then(() => toast(note), () => toast('Select it and copy'));
const gleam = () => { if (calm.matches) return; card.classList.remove('shine'); void card.offsetWidth; card.classList.add('shine'); };

/* ---------- the screens ---------- */
const go = (icon, text, attrs, pick, tag = '') => `<div class="go${tag}"><a class="sl-btn main" ${attrs}>${icon}<span>${text}</span></a>${pick ? `<button class="sl-btn up" type="button" popovertarget="agents" aria-haspopup="menu" aria-expanded="false" aria-label="Pick another agent">${ic('up')}</button>` : ''}</div>`;
const has = k => last.get() === k ? ' has' : '';
const agentGo = () => { const a = me.agent; return go(logo(a.k), 'Continue with ' + a.name, a.open ? `href="${a.open}" target="_blank" rel="noopener" data-act="agent"` : 'href="#add" data-act="agent"', true, has('agent-' + a.k)); };
const agentAlt = () => { const a = me.agent; return `<a class="sl-btn" ${a.open ? `href="${a.open}" target="_blank" rel="noopener"` : 'href="#add"'} data-act="agent">${logo(a.k)}<span>Continue with ${a.name}</span></a>`; };
const google = big => big ? go(G, 'Continue with Google', 'href="#in" data-act="google"', false, has('google')) : `<a class="sl-btn${has('google')}" href="#in" data-act="google">${G}<span>Continue with Google</span></a>`;
const mail = offer => `<form class="mail${has('email')}${isEmail(me.email) ? ' ok' : ''}" novalidate><label class="vh" for="email">Email</label><input id="email" type="email" autocomplete="email" placeholder="you@brand.com" value="${esc(me.email)}" aria-describedby="note"><button type="submit" aria-label="Continue with email">${ic('right')}</button></form><p class="note" id="note" role="status">${offer ? `Work emails get ${BONUS} credits` : ''}</p>`;
const cat = k => `<div class="cat"><i></i><img src="${mascot(k)}" alt="" width="520" height="520">${CAST[k].length > 1 ? `<button type="button" data-act="hop" data-k="${k}" aria-label="Meet another mascot"></button>` : ''}</div>`;
{ const a = AGENTS.find(x => 'agent-' + x.k === last.get()); if (a) me.agent = a; }
const SCREENS = {
  door: () => `<h1 tabindex="-1"><span class="wide">Your first credits are <em>free</em></span><span class="phone">Let’s get started</span></h1>${cat('door')}${agentGo()}<div class="alt">${google()}${mail(true)}</div>`,
  /* back again: the way they used last comes first, big */
  login: () => { const l = last.get(), n = l.startsWith('agent-'); return `<h1 tabindex="-1">Good to see you again</h1>${cat('login')}${n ? `${agentGo()}<div class="alt">${google()}${mail(false)}</div>` : l === 'email' ? `<div class="alt first">${mail(false)}${google()}${agentAlt()}</div>` : `${google(true)}<div class="alt">${agentAlt()}${mail(false)}</div>`}`; },
  code: () => `<h1 tabindex="-1">Check your email</h1><p class="to">${esc(me.email || 'you@brand.com')}</p><div class="digits"><label class="vh" for="code">Six digit code</label>${'<kbd aria-hidden="true"></kbd>'.repeat(6)}<input id="code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" aria-describedby="note"></div><p class="note" id="note" role="alert"></p><div class="foot"><button class="plain" type="button" data-act="again">Send it again</button><button class="plain" type="button" data-act="door">Change email</button>${cat('code')}</div>`,
  /* a throwaway email: a joke, then a better offer */
  caught: () => `<h1 tabindex="-1">Ah ah ah! No farming credits.</h1><p class="to">There’s an easier way. Tell us why you need more, and we’ll happily send some freebies.</p>${cat('caught')}${go('', 'Book a quick call', BOOK ? `href="${BOOK}" target="_blank" rel="noopener"` : 'href="#caught" data-act="book"')}<div class="alt"><button class="sl-btn" type="button" data-act="real"><span>Use my real email</span></button></div>`,
  add: () => { const a = me.agent; return `<h1 tabindex="-1">${a.how}</h1>${a.copy ? `<button class="cmd" type="button" data-act="cmd" aria-label="Copy it again"><span>${esc(a.copy)}</span>${ic('copy')}</button><div class="fill"></div>` : cat('add')}${go(ic('check'), 'Done', 'href="#in" data-act="linked"')}${a.open ? `<div class="alt"><a class="sl-btn" href="${a.open}" target="_blank" rel="noopener">${ic('out')}<span>Open ${a.name} again</span></a></div>` : ''}<button class="plain" type="button" data-act="door">Go back</button>`; },
  in: () => { const a = me.agent; return `<h1 tabindex="-1">${me.back ? 'Welcome back' : isWork(me.email) ? `You’re in, with <em>${BONUS}</em>` : 'You’re in'}</h1><div class="coin" data-coin></div>${me.linked ? go(logo(a.k), a.start ? 'Start in ' + a.name : 'Copy your first line', a.start ? `href="${a.start + encodeURIComponent(FIRST)}" target="_blank" rel="noopener"` : 'href="#in" data-act="first"') : agentGo()}<div class="alt"><a class="sl-btn" href="${SPACES}" target="_blank" rel="noopener">${ic('look')}<span>Look around</span></a></div>`; }
};
let screen = '';
const need = src => need[src] ||= new Promise((ok, no) => document.head.append(Object.assign(document.createElement('script'), { src, onload: ok, onerror: no })));
const pop = () => { const c = $('.cat'), i = c && $('img', c); if (!i) return; if (!i.getAttribute('src')) i.src = mascot('door'); i.decode().catch(() => {}).then(() => { c.classList.add('here'); if (!still) window.Critter?.up(i, $('i', c)); near(screen); }); };
/* the rest of this screen's critters, fetched and decoded before anyone presses */
const READY = {}, face1 = src => READY[src] ||= Object.assign(new Image(520, 520), { src }), near = k => (window.requestIdleCallback || setTimeout)(() => CAST[k]?.length > 1 && CAST[k].forEach(n => face1(`mascots/${n}.webp`).decode().catch(() => {})));
function show(first) {
  const [s, a] = location.hash.slice(1).split('-'); screen = SCREENS[s] ? s : 'door'; if (screen === 'door' && last.get()) screen = 'login';
  const named = AGENTS.find(x => x.k === a); if (named) me.agent = named;
  if (menu.matches(':popover-open')) menu.hidePopover();
  const draw = () => {
    if (!(first === true && screen === 'door' && $('h1'))) inn.innerHTML = SCREENS[screen](); /* the door is already in the page */
    inn.dataset.s = screen; document.documentElement.classList.remove('hold'); document.title = { door: 'Continue', login: 'Welcome back', code: 'Check your email', caught: 'Nice try', add: 'Add Sloosh', in: 'You’re in' }[screen] + ' · Sloosh'; pop();
    const c = $('[data-coin]'); if (c) need('zdog.js').then(() => need('coin.js')).then(() => c.isConnected && window.Coin(c));
    if (first !== true) (screen === 'code' ? $('#code') : $('h1')).focus({ preventScroll: true });
    if (screen === 'code') digits(); if (screen === 'door' || screen === 'in') setTimeout(gleam, 500);
  };
  if (first === true || calm.matches || !document.startViewTransition || document.hidden) draw(); else { const t = document.startViewTransition(draw); t.finished.catch(() => {}); t.ready.catch(() => {}); }
  play();
}
const to = s => { if (location.hash === '#' + s) show(); else location.hash = s; };

function digits() { const i = $('#code'), k = [...document.querySelectorAll('.digits kbd')]; const draw = () => k.forEach((b, n) => { b.textContent = i.value[n] || ''; b.classList.toggle('at', n === Math.min(5, i.value.length)); }); draw();
  i.oninput = () => { i.value = i.value.replace(/\D/g, ''); sound('key'); $('.digits').classList.remove('bad'); $('#note').textContent = ''; draw();
    if (i.value.length === 6) setTimeout(() => { if (i.value === '000000') { i.value = ''; draw(); $('.digits').classList.add('bad'); $('#note').textContent = 'That code did not match'; sound('off'); } else { last.set('email'); sound('on'); to('in'); } }, 240); }; }

const actions = {
  agent: () => { const a = me.agent; last.set('agent-' + a.k); if (a.copy) copy(a.copy); setTimeout(() => to('add'), a.open ? 60 : 0); },
  hop: b => { const k = b.dataset.k, box = b.parentElement; TURN[k]++; const now = [...box.querySelectorAll('img')].at(-1), next = face1(mascot(k)).cloneNode(); Critter.swap(box, now, next); sound('tap'); },
  google: () => { last.set('google'); me.back = screen === 'login'; me.linked = me.linked || me.back; sound('on'); }, linked: () => { me.linked = true; sound('on'); },
  again: () => toast('Sent again'), cmd: () => copy(me.agent.copy), first: () => copy(FIRST, 'Copied. Paste it in ' + me.agent.name), door: () => to('door'),
  book: () => toast('Your booking link goes here'), real: () => { me.email = ''; to('door'); setTimeout(() => $('#email')?.focus(), 320); }
};
inn.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (!b) return; if (b.dataset.act === 'agent' && !me.agent.open || b.dataset.act === 'first' || b.dataset.act === 'book') e.preventDefault(); actions[b.dataset.act](b); });
inn.addEventListener('input', e => { if (e.target.id !== 'email') return; const was = isWork(me.email); me.email = e.target.value.trim(); const now = isWork(me.email); $('.mail').classList.toggle('ok', isEmail(me.email)); $('.mail').classList.remove('bad');
  const n = $('#note'); if (screen === 'door') { $('h1 em').classList.toggle('more', now); n.textContent = now ? `Nice. ${BONUS} credits for you` : `Work emails get ${BONUS} credits`; n.classList.toggle('hot', now); if (now !== was) { sound(now ? 'on' : 'off'); if (now) gleam(); } } else n.textContent = ''; });
inn.addEventListener('submit', e => { e.preventDefault(); if (isEmail(me.email)) { me.back = screen === 'login'; if (isBurner(me.email)) sound('off'); to(isBurner(me.email) ? 'caught' : 'code'); } else { const m = $('.mail'); m.classList.remove('bad'); void m.offsetWidth; m.classList.add('bad'); $('#note').textContent = 'Check that email'; $('#email').focus(); sound('off'); } });

/* ---------- the up arrow ---------- */
const place = () => { const g = $('.go'), r = g?.getBoundingClientRect(); if (!r) return; Object.assign(menu.style, { left: r.left + 'px', width: r.width + 'px', top: 'auto', right: 'auto', bottom: Math.min(innerHeight - r.top + 10, innerHeight - (innerHeight < 501 ? 196 : 266) - 8) + 'px' }); };
menu.addEventListener('beforetoggle', e => { if (e.newState !== 'open') return; menu.innerHTML = AGENTS.map(a => `<button type="button" role="menuitemradio" aria-checked="${a === me.agent}" data-k="${a.k}">${logo(a.k)}${a.name}<b>${ic('check')}</b></button>`).join(''); place(); });
menu.addEventListener('toggle', e => { const o = e.newState === 'open'; $('.up')?.setAttribute('aria-expanded', o); if (o) $('[aria-checked=true]', menu).focus({ preventScroll: true }); });
menu.addEventListener('keydown', e => { const l = [...menu.children], d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); l[(l.indexOf(document.activeElement) + d + l.length) % l.length].focus(); });
menu.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; me.agent = AGENTS.find(a => a.k === b.dataset.k); menu.hidePopover(); const old = $('.go'); old.outerHTML = agentGo(); $('.go .main').focus({ preventScroll: true }); window.Film?.agent(logo(me.agent.k)); sound('tap'); });
addEventListener('resize', () => menu.matches(':popover-open') && place());

/* ---------- the left side ---------- */
const side = $('.show'), steps = $('.steps'); let run = 0;
const wait = (ms, id) => new Promise((ok, no) => setTimeout(() => { const f = () => id !== run ? no('stop') : document.hidden ? setTimeout(f, 400) : ok(); f(); }, ms));
let build; const face = k => k === 'code' ? 'claude' : k;
const film = () => need('film.js').then(() => {
steps.innerHTML = STEPS.map((s, i) => `<button type="button" data-i="${i}"><i></i><b>${s.name}</b>${s.line}</button>`).join('');
steps.onclick = e => { const b = e.target.closest('button'); if (b) { Film.seek(STEPS[b.dataset.i].at + (still ? [5.6, 5.2, 6][b.dataset.i] : .05)); sound('tap'); } };
build = () => { const mine = face(me.agent.k); Film.build(logo(mine), [...['chatgpt', 'codex', 'cursor', 'claude'].filter(k => k !== mine), mine].map(logo)); };
let sizeT, wide = 0; new ResizeObserver(() => { if (wide === innerWidth && Film.ready) return; wide = innerWidth; clearTimeout(sizeT); sizeT = setTimeout(() => { if (!adding() && !PHONE.matches) { build(); if (still) Film.seek(HOLD); } }, Film.ready ? 160 : 0); }).observe($('.film'));
}).then(play);
const HOLD = +new URLSearchParams(location.search).get('at') || 22;
document.addEventListener('visibilitychange', () => { if (still || !window.Film || adding()) return; document.hidden ? Film.stop() : Film.play(); });
async function join(id) { const a = me.agent, h = $('.how'), top = `<div class="top">${logo(a.k)}${a.name}</div>`;
  for (;;) {
    if (a.copy) { h.innerHTML = `${top}<div class="term"><p>› <span></span></p><p class="g">✓ Sloosh added</p><p class="g">✓ Signed in</p></div>`; const s = $('.term span'), g = [...h.querySelectorAll('.g')]; if (still) { s.textContent = a.copy; g.forEach(x => x.classList.add('on')); return; }
      for (const c of a.copy) { s.textContent += c; await wait(16, id); } for (const x of g) { await wait(900, id); x.classList.add('on'); } await wait(3200, id); continue; }
    const find = a.k === 'chatgpt', cur = a.k === 'cursor';
    h.innerHTML = `${top}<div class="sheet"><strong>${find ? 'Apps' : cur ? 'Install MCP server' : 'Add custom connector'}</strong><div class="fld">Sloosh</div>${find ? '' : `<div class="fld">${MCP}</div>`}${find ? '' : `<span class="pr one">${cur ? 'Install' : 'Add'}</span>`}</div><div class="sheet conn dim"><img src="img/sloosh-wordmark.svg" width="76" height="34" alt=""><span class="pr two">${cur ? 'Sign in' : 'Connect'}</span></div><svg class="cur" viewBox="0 0 24 24"><path d="M5 3l14 8-6 1.500L10 19z" fill="#FAFAFA" stroke="#0A0A0A" stroke-width="1.500"/></svg>`;
    const ptr = $('.cur'), move = b => { const p = h.getBoundingClientRect(), r = b.getBoundingClientRect(); ptr.style.transform = `translate(${r.left + r.width / 2 - p.left - p.width * .5}px,${r.top + r.height / 2 - p.top - p.height * .86}px)`; }, hit = async b => { b.classList.add('hit'); await wait(140, id); b.classList.remove('hit'); };
    const conn = $('.conn'), one = $('.one'), two = $('.two'); if (still) { conn.classList.remove('dim'); move(two); return; }
    await wait(900, id); if (one) { move(one); await wait(820, id); await hit(one); one.classList.add('ok'); one.textContent = 'Added'; }
    conn.classList.remove('dim'); await wait(500, id); move(two); await wait(820, id); await hit(two); two.classList.add('ok'); two.textContent = 'Connected'; await wait(2600, id);
  } }
/* what a thief of credits sees */
async function nope(id) { const h = $('.how'); const T = ['› free credits', '✗ access denied', '› more free credits', '✗ access denied', '› more free credits, new email', '✗ access denied'];
  const line = (t, c) => { const p = document.createElement('p'); p.textContent = t; if (c) p.className = c; $('.no').append(p); };
  for (;;) { h.innerHTML = '<div class="no"></div>'; const box = $('.no'), full = () => box.scrollHeight > box.clientHeight;
    for (const t of T) { line(t, t[0] === '✗' ? 'g on' : ''); if (!still) await wait(t[0] === '✗' ? 620 : 380, id); }
    for (let i = 0; i < 40 && !full(); i++) { line('ah ah ah!', 'big'); if (!still) await wait(Math.max(60, 300 - i * 40), id); }
    if (still) return; await wait(4200, id); } }
const adding = () => screen === 'add' || screen === 'caught';
function play() { const id = ++run, a = adding(); side.classList.toggle('joining', a); side.classList.toggle('denied', screen === 'caught'); if (PHONE.matches) { window.Film?.stop(); return; } if (!window.Film) return; if (a) { if (Film.ready) Film.stop(); (screen === 'add' ? join : nope)(id).catch(() => {}); return; }
  if (!Film.ready) build(); Film.agent(logo(me.agent.k)); if (still) Film.seek(HOLD); else Film.play(); }

addEventListener('hashchange', show); show(true); if (!PHONE.matches) film(); PHONE.addEventListener('change', () => window.Film ? play() : PHONE.matches || film());
/* once the door is up: sounds, the coin, and the mascots of the next two screens */
(window.requestIdleCallback || (f => setTimeout(f, 1200)))(() => { need('sloosh-sounds.js'); need('zdog.js').then(() => need('coin.js')); ['code', 'add'].forEach(k => { new Image().src = mascot(k); }); }, { timeout: 4000 });
