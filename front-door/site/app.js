// State, navigation and the review bar. The three versions only draw.
const SKINS = { eyes: ['Eyes', Eyes], line: ['One line', Line], game: ['Taste test', Game], compare: ['Compare', Compare] };
const FRESH = { skin: 'eyes', step: 'door', from: 'direct', email: '', agent: 'claude', picks: [], tweet: null, starter: 'hat', key: '' };
let S = { ...FRESH }, prev = null, mounted = null, timer = 0;
const sound = r => Sloosh.sound.play(r, 'd');
// Goes nowhere until PostHog is on the page. Never carries an email or a code.
const track = (event, more) => window.posthog?.capture?.(event, { version: S.skin, came_from: S.from, ...more });
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (q, r = document) => r.querySelector(q);

function set(change, auto) {
  prev = { ...S, picks: [...S.picks] }; S = { ...S, ...change }; clearTimeout(timer); clearInterval(set.lines);
  if (change.from && change.from !== S.from && change.from !== 'code' && !change.key) S.key = '';
  if (S.step === 'login') { S.step = 'door'; S.from = 'back'; }
  if (S.from === 'code' && !S.key) S.key = 'TASTE27';
  if (auto && prev.step !== S.step) { if (/^(typo|wrong|badkey)$/.test(S.step)) sound('off'); if (/^(open|earned|first)$/.test(S.step)) sound('on'); if (EVENTS[S.step]) track(EVENTS[S.step][0]); }
  draw(auto); const hash = '#' + (S.skin === 'compare' ? 'compare' : `${S.skin}-${S.step}-${S.from}`);
  if (location.hash !== hash) history.replaceState(null, '', hash);
}
function draw(auto) {
  const root = $('#stage'), skin = SKINS[S.skin][1];
  if (mounted !== skin) { mounted?.unmount(); mounted = skin; skin.mount(root); root.scrollTop = 0; }
  if (prev && (prev.step !== S.step || prev.skin !== S.skin)) { root.scrollTop = 0; $('.panel', root)?.scrollTo(0, 0); }
  skin.update(prev); bar(); codes(); keys();
  const h = $('h1', root); if (h && S.skin !== 'compare') $('#say').textContent = h.textContent;
  if (S.step === 'loading' && S.skin !== 'compare') {
    let i = 0; const el = $('[data-lines]', root); set.lines = setInterval(() => { i = (i + 1) % COPY.loading.length; if (el) el.textContent = COPY.loading[i]; }, 900);
    if (auto) timer = setTimeout(() => set({ step: 'welcome' }, true), 2700);
  }
  if (S.step === 'wait' && auto) timer = setTimeout(() => { toast(AGENTS.find(a => a.id === S.agent).name + ' is connected.'); track('agent_connected', { agent: S.agent }); set({ step: 'invite' }, true); }, 5200);
  if (S.step === 'earned' && auto && h && !calm()) countUp(h, OFFER.friend + OFFER.post);
  // Put the caret where the next thing happens, but never pop a phone keyboard.
  if (matchMedia('(pointer:fine)').matches && auto) ($('#code', root) || $('#key', root))?.focus({ preventScroll: true });
  if (S.step === 'typo' && auto) $('#email', root)?.focus({ preventScroll: true });
}

// Credits land one by one.
function countUp(h, to) { const t0 = performance.now(), end = h.textContent; (function tick(t) { const k = Math.min(1, Math.max(0, (t - t0) / 900)); h.textContent = k < 1 ? end.replace(/\d+/, Math.round(to * (1 - (1 - k) ** 3))) : end; if (k < 1 && h.isConnected) requestAnimationFrame(tick); })(t0); }

function bar() {
  const tip = { code: 'Any six digits work. 000000 fails.', wrong: 'Any six digits work. 000000 fails.', key: 'Any invite works. NOPE fails.', badkey: 'Any invite works. NOPE fails.' }[S.step];
  const sel = (id, label, opts, v) => `<label><span class="sr">${label}</span><select id="${id}">${opts.map(([k, t]) => `<option value="${k}" ${k === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label>`;
  const off = S.skin === 'compare', shown = S.step === 'door' && S.from === 'back' ? 'login' : S.step, b = $('#bar');
  const focus = document.activeElement?.id;
  b.innerHTML = `<div class="sl-seg" role="group" aria-label="Version">${Object.entries(SKINS).map(([k, [n]]) => `<button type="button" class="${k === S.skin ? 'is-on' : ''}" aria-pressed="${k === S.skin}" data-act="skin:${k}">${n}</button>`).join('')}</div>
    ${tip && !off ? `<span class="tip">${tip}</span>` : ''}<div class="ctl" ${off ? 'hidden' : ''}>${sel('from', 'Came from', ARRIVALS.map(a => [a.id, a.name]), S.from)}
    <button type="button" class="sl-iconbtn" data-sound="tap" data-act="prev" aria-label="Previous screen">${ic('left')}</button>${sel('step', 'Screen', STEPS, shown)}<button type="button" class="sl-iconbtn" data-sound="tap" data-act="next" aria-label="Next screen">${ic('arrow')}</button></div>
    <button type="button" class="sl-mute" data-sl-mute aria-pressed="${Sloosh.sound.muted}" aria-label="${Sloosh.sound.muted ? 'Turn sound on' : 'Turn sound off'}">${ic('sound', 'on')}${ic('mute', 'off')}</button>`;
  if (focus === 'from' || focus === 'step') $('#' + focus)?.focus();
}
const stepBy = d => { const ids = STEPS.map(s => s[0]), at = ids.indexOf(S.step === 'door' && S.from === 'back' ? 'login' : S.step), id = ids[(at + d + ids.length) % ids.length];
  jump(id); };
// Jumping from the review bar fills in what a real visitor would have done by then.
const jump = id => set({ step: id, ...(id === 'door' && S.from === 'back' ? { from: 'direct' } : {}), ...(id === 'typo' ? { email: 'sam@northside' } : ['door', 'login'].includes(id) ? {} : { email: /\.\w+$/.test(S.email) ? S.email : 'sam@northside.co' }) });

function toast(t) { $('.toastwrap')?.remove(); const d = document.createElement('div'); d.className = 'toastwrap'; d.innerHTML = `<div class="sl-toast" role="status">${ic('check')}<span></span></div>`; $('span', d).textContent = t; document.body.append(d); setTimeout(() => d.remove(), 2600); }
async function copy(text) { try { await navigator.clipboard.writeText(text); toast('Copied.'); } catch { toast('Copy did not work here. Select the text instead.'); } }

const ACT = {
  go: v => set({ step: v }, true), from: v => set({ from: v, step: 'door' }), skin: v => set({ skin: v }), agent: v => { set({ agent: v }); $(`[data-act="agent:${v}"]`)?.focus({ preventScroll: true }); },
  google: () => set({ step: 'loading' }, true), email: () => submitEmail(), resend: () => { toast('A new code is on its way.'); set({ step: 'code' }, true); },
  pick: v => set({ picks: [...S.picks, +v] }), skip: () => set({ picks: [0, 1, 1, 0] }), again: () => set({ picks: [] }),
  copy: v => copy(v === 'link' ? 'https://' + LINK : v === 'hello' ? HELLO : AGENTS.find(a => a.id === S.agent).copy), note: t => toast(t),
  starter: v => { set({ starter: v, tweet: null }); $(`[data-act="starter:${v}"]`)?.focus({ preventScroll: true }); }, unlock: () => unlock(),
  make: b => { const el = $('[data-act=make]'); if (el.disabled) return; el.disabled = true; el.setAttribute('aria-busy', 'true'); $('span', el).textContent = 'Making it'; track('first_make_started', { starter: S.starter }); clearTimeout(timer); timer = setTimeout(() => set({ step: 'first' }, true), 1500); },
  prev: () => stepBy(-1), next: () => stepBy(1), see: v => { const [skin, id, from] = v.split('-'); set({ skin, from: from || 'direct', picks: [], step: 'door' }); if (id !== 'door') jump(id); },
};
function submitEmail() {
  const email = $('#email')?.value.trim() || ''; if (!email) { $('#email')?.focus(); return; }
  set({ email, step: /^[^@\s]+@[^@\s]+\.[^@\s.]{2,}$/.test(email) ? 'code' : 'typo' }, true);
}
// The real check belongs on the server. Here every code opens the door except NOPE.
function unlock() {
  const i = $('#key'), f = $('.keyform'), v = i.value; if (f.classList.contains('yes')) return; if (!v) { i.focus(); toast('Type your code first.'); return; }
  if (v === 'NOPE') return set({ step: 'badkey', key: '' }, true);
  f.classList.add('yes'); S.key = v; clearTimeout(timer); timer = setTimeout(() => set({ step: 'open' }, true), calm() ? 0 : 420);
}
function keys() {
  const f = $('.keyform'); if (!f) return; const i = $('#key', f), row = $('.capline', f); let old = i.value.length;
  const paint = () => { const v = i.value; row.innerHTML = (v ? [...v].map((c, n) => `<kbd class="${n >= old ? 'nu' : ''}">${c}</kbd>`).join('') : '<span>Type your code</span>') + '<i></i>'; if (v) f.style.setProperty('--open', Math.min(1, v.length / 6)); old = v.length; };
  i.addEventListener('input', () => { i.value = i.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); if (i.value.length > old) sound('key'); f.classList.remove('is-bad'); if (!i.value) f.style.setProperty('--open', 0); S.key = i.value; paint(); }); paint();
}
// Six boxes are drawn from one real input, so paste and phone autofill work.
function codes() {
  const f = $('.codeform'); if (!f) return; const inp = $('input', f), slots = [...f.querySelectorAll('.slots i')];
  const paint = () => slots.forEach((s, i) => { s.textContent = inp.value[i] || ''; s.classList.toggle('at', i === Math.min(5, inp.value.length)); });
  inp.addEventListener('input', () => { inp.value = inp.value.replace(/\D/g, '').slice(0, 6); f.classList.remove('is-bad'); sound('key'); paint(); if (inp.value.length === 6) set({ step: inp.value === '000000' ? 'wrong' : 'loading' }, true); }); paint();
}

document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (!b) return; const [k, ...v] = b.dataset.act.split(':'); if (b.disabled) return; ACT[k](v.join(':')); });
document.addEventListener('submit', e => { e.preventDefault(); if (e.target.dataset.form === 'email') submitEmail(); if (e.target.dataset.form === 'key') unlock(); });
document.addEventListener('input', e => { if (e.target.id === 'email') { if (e.target.value.length > S.email.length) sound('tap'); S.email = e.target.value; } if (e.target.id === 'tweet') S.tweet = e.target.value; });
document.addEventListener('change', e => { if (e.target.id === 'from') set({ from: e.target.value, picks: [] }); if (e.target.id === 'step') jump(e.target.value); });
function route() { const [skin, id, from] = location.hash.slice(1).split('-'); if (!SKINS[skin]) return false;
  const p = { skin }; if (STEPS.some(s => s[0] === id)) p.step = id; if (ARRIVALS.some(a => a.id === from)) p.from = from; if (p.step === 'typo') p.email = 'sam@northside'; else if (p.step && p.step !== 'door' && !S.email) p.email = 'sam@northside.co'; set(p); return true; }
addEventListener('hashchange', route);
const hot = window.claude?.hot; hot?.snapshot(() => S);
const start = d => { if (d && SKINS[d.skin]) S = { ...FRESH, ...d }; if (!route()) set({}); };
document.fonts.load('800 40px Outfit').finally(() => hot?.ready ? hot.ready(start) : start(hot?.data));
