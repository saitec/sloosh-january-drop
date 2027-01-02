/* Version b of the front page: Explore. One big card that you move along, then shelves. What is on it is in data/shelves.js.
   mount(el) fills el and returns stop. An idea made from here says the same words in the same states as everywhere else: they come from S.say. */
import { $, $$, esc, icon, button, critter, credits, media, calm, still, sheet, idle, log, COIN3D, spinCoin } from './lib.js';
import { find, title, canMake } from './spaces.js';
import { runOf } from '../data/plans.js';
import { FEATURED, MODELS, SHELVES, ORDER } from '../data/shelves.js';
import * as S from '../app/state.js';
await sheet('../home-explore.css').catch(() => {});

const root = document.documentElement, mod = (a, n) => ((a % n) + n) % n;
/* what makes things, fetched ahead so that a press can answer at once and still open a tab */
let maker; const go = f => maker ? f(maker) : import('./go.js').then(m => f(maker = m));

/* ---------- the words and pictures ---------- */
const small = s => { const r = runOf(s); return s.type === 'poster' ? 'One poster.' : r?.secs ? `A ${r.secs} second film.` : 'One picture.'; };
const loop = s => s.film ? ` data-loop="${s.m}${s.one ? '' : '-loop'}"` : '';
const pic = (s, at, { first, alt = '' } = {}) => `<span class="pic"${loop(s)} style="--at:${at || '50% 50%'}"><img src="${media(s.m)}.webp" width="960" height="${Math.round(960 / s.r)}" alt="${esc(alt)}" draggable="false"${first ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"'}></span>`;
/* the quiet line under a tile: how it is going if you are having it made, else who made the post, else that it is free, else what you get,
   and that only where a shelf has both pictures and films. Anywhere else the shelf's own line has said it already. */
const MIXED = new Set(SHELVES.filter(h => new Set(h.pieces.map(p => !!find(p.k)?.film)).size > 1).flatMap(h => h.pieces.map(p => p.k)));
const under = s => {
  const j = S.jobOf(s.k), now = j && S.say(j).badge; if (now) return `<b>${esc(now)}</b>`;
  return s.type === 'post' ? `By ${esc(s.src.who)}, on X` : S.isFree(s) ? '<b>Free.</b>' : MIXED.has(s.k) ? small(s) : '';
};
const tile = ({ k, at }, id) => { const s = find(k); return `<a class="ex-t" href="#space/${k}" data-k="${k}" data-from="${id}">${pic(s, at)}<strong>${esc(title(s))}</strong><small data-under="${k}">${under(s)}</small></a>`; };
const head = (t, line, all, w) => `<header class="ex-h"><div><h2 class="t-title">${esc(t)}</h2><p>${esc(line)}</p></div>${all ? `<a href="${all}"${w ? ` data-w="${w}"` : ''} data-all>Show all<span class="vh">: ${esc(t)}</span></a>` : ''}</header>`;
const shelf = ({ id, title: t, line, shape, all, pieces }) => `<section class="ex-shelf" id="ex-${id}" aria-label="${esc(t)}">${head(t, line, all, all?.startsWith('#home/') && all.slice(6))}<div class="ex-row" data-shape="${shape}">${pieces.filter(p => canMake(find(p.k))).map(p => tile(p, id)).join('')}</div></section>`;
const models = () => `<section class="ex-shelf" aria-label="${esc(MODELS.title)}">${head(MODELS.title, MODELS.line, MODELS.all)}<div class="ex-row" data-shape="models">${MODELS.cards.map(m => `<a class="ex-m" href="${m.to}" data-model="${m.k}"><span class="ex-m-p">${m.pieces.map(p => pic(find(p.k), p.at)).join('')}</span><span class="ex-m-t"><i>${icon(m.makes === 'film' ? 'film' : 'pic')}</i><span><strong>${esc(m.name)}<small>by ${esc(m.maker)}</small></strong><small>${esc(m.text)}</small></span>${icon('next')}</span></a>`).join('')}</div></section>`;
const by = s => s.type === 'post' ? `<img src="${media(s.k)}-av.webp" width="32" height="32" alt=""><span><b>${esc(s.src.who)}</b> on X</span>` : `<i></i><span>${small(s)}</span>`;
const card = ({ k, panel, at, text }, i, l) => { const s = find(k); return `<article class="ex-card" role="group" aria-roledescription="slide" aria-label="${i + 1} of ${l.length}" data-i="${i}" style="--panel:${panel}">
  <div class="ex-panel"><h2><a href="#space/${k}" data-from="featured">${esc(title(s))}</a></h2><p class="ex-text">${esc(text)}</p><div class="ex-now" data-now="${k}"></div></div>
  <a class="ex-see" href="#space/${k}" data-k="${k}" data-from="featured" tabindex="-1">${pic(s, at, { first: !i, alt: s.alt || title(s) })}</a></article>`; };
/* the bottom of the panel: who and two buttons, or the job */
function now(s) {
  const j = S.jobOf(s.k), x = j && S.say(j), post = s.type === 'post', see = post ? button('', 'View on X', { href: `https://x.com/${s.src.at}/status/${s.src.id}`, size: 'default', variant: 'secondary' }) : button('', 'Look closer', { href: '#space/' + s.k, size: 'default', variant: 'secondary' });
  if (!x) {
    const cost = S.costOf(s), tag = S.isFree(s) ? '<b>Free</b>' : S.signedIn() ? `<b>${credits(cost)}</b>` : '';
    return `<div class="ex-by">${by(s)}</div><div class="ex-do">${button(COIN3D, 'Make it for me', { size: 'default', attrs: 'data-make', end: tag })}${see}</div>`;
  }
  const acts = x.acts.filter(a => a.act !== 'another');
  return `<div class="ex-job"><strong>${esc(x.line || 'It’s ready.')}</strong>${x.bar === null ? '' : `<div data-slot="progress" role="progressbar" aria-label="${esc(x.line)}" aria-valuemin="0" aria-valuemax="100"><div data-slot="progress-indicator"></div></div>`}${x.sub ? `<small>${esc(x.sub)}</small>` : ''}</div><div class="ex-do">${acts.map(a => button('', a.text, { size: 'default', variant: a.main ? 'default' : 'secondary', attrs: `data-job="${a.act}"` })).join('')}${acts.length < 2 && (post || j.state !== 'done') ? see : ''}</div>`; /* once it is made there is one thing to do: open it */
}
const page = () => `<div class="ex" data-explore>
  <header class="ex-top"><h1 class="t-head">Great ideas done for you.</h1><p>Pictures and films for your shop.<span data-offer> Three posters are free.</span></p></header>
  <section class="ex-car" aria-roledescription="carousel" aria-label="Ideas"><div class="ex-ctl"><button type="button" data-slot="button" data-variant="ghost" data-size="icon" data-hold></button><span data-at></span>${[['back', 'Back'], ['next', 'Next']].map(([i, n]) => `<button type="button" data-slot="button" data-variant="secondary" data-size="icon" data-step="${i === 'next' ? 1 : -1}" aria-label="${n} idea">${icon(i)}</button>`).join('')}</div><div class="ex-stage">${SHOWN.map(card).join('')}</div></section>
  ${ORDER.map(id => id === 'models' ? models() : shelf(SHELVES.find(s => s.id === id))).join('')}
  <section class="ex-end"></section></div>`;
const SHOWN = FEATURED.filter(f => canMake(find(f.k)));

/* ---------- on the page ---------- */
/* What someone had turned to, for when they come Back: a page of ideas takes this one down, and it has to come up again as they left it. */
const kept = { at: 0, rows: {}, hold: false };
let free = () => {};
/* Get my three: the shelf of free posters, on the first one not made yet */
export const showFree = () => free();
export function mount(el) {
  el.innerHTML = page(); const box = $('[data-explore]', el), car = $('.ex-car', box), stage = $('.ex-stage', box), cards = $$('.ex-card', box), n = cards.length, off = [], on = (t, e, f, o) => { t.addEventListener(e, f, o); off.push(() => t.removeEventListener(e, f, o)); };
  const say = t => { const x = $('#said'); if (x) x.textContent = t; };
  idle(() => { $$('.ex-stage img', box).forEach(i => { i.loading = 'eager'; }); import('./go.js').then(m => { maker = m; }).catch(() => {}); });

  /* ---- the big card. pos is where it is, to is where it is going, both counted in cards and never wrapped, so it can be caught and turned at any moment ---- */
  let pos = kept.at, to = pos, speed = 0, raf = 0, last = 0, coin = () => {};
  const at = () => mod(to, n);
  const place = () => cards.forEach((c, i) => { const d = mod(i - pos + n / 2, n) - n / 2; c.style.setProperty('--d', d.toFixed(4)); c.style.visibility = Math.abs(d) < 1.9 ? '' : 'hidden'; });
  function tick(t) {
    const dt = Math.min(.032, (t - last) / 1000 || .016); last = t; const k = 190, c = 2 * Math.sqrt(k); /* never bounces */
    for (let i = 0; i < 4; i++) { speed += (k * (to - pos) - c * speed) * dt / 4; pos += speed * dt / 4; }
    if (Math.abs(to - pos) < .0005 && Math.abs(speed) < .01) { pos = to = mod(to, n); speed = raf = 0; } else raf = requestAnimationFrame(tick); place();
  }
  const glide = () => { if (still()) { pos = to = mod(to, n); speed = 0; return place(); } if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  const halt = () => { cancelAnimationFrame(raf); raf = 0; };
  function show(by) {
    to = Math.round(to) + by; const i = kept.at = at(); cards.forEach((c, j) => { c.inert = j !== i; }); $('[data-at]', car).textContent = `${i + 1} of ${n}`; glide();
    coin(); coin = spinCoin(cards[i]); films(); if (by) { say(`${$('h2', cards[i]).textContent}. Idea ${i + 1} of ${n}.`); log('featured_move', { k: SHOWN[i].k }); }
  }

  const seen = () => !document.hidden && !!box.offsetParent && !$('dialog[open]'); let near = true;

  on(car, 'click', e => {
    const step = e.target.closest('[data-step]'); if (step) return show(+step.dataset.step);
    if (e.target.closest('[data-hold]')) { kept.hold = !kept.hold; return films(); }
    const j = e.target.closest('[data-job]'), k = e.target.closest('[data-now]')?.dataset.now;
    if (j) return go(m => m.act(j.dataset.job, S.jobOf(k)));
    if (e.target.closest('[data-make]')) return go(m => m.go({ k })).catch?.(() => { location.hash = 'space/' + k; });
    /* the cards at the sides can't be pressed themselves, so the press lands on what is behind them */
    if (e.target === stage) { const r = cards[at()].getBoundingClientRect(); if (e.clientX > r.right) show(1); else if (e.clientX < r.left) show(-1); }
  });
  on(car, 'keydown', e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!d || e.metaKey || e.ctrlKey || e.altKey) return; e.preventDefault(); const inside = stage.contains(document.activeElement); show(d); if (inside) $('a,button', cards[at()]).focus({ preventScroll: true }); });
  /* with nothing chosen on the page, the same keys turn the big card while it is in sight */
  on(document, 'keydown', e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key], f = document.activeElement; if (!d || e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || f && f !== document.body && f.id !== 'home' || !box.offsetParent || scrollY > innerHeight / 2 || $('dialog[open]')) return; e.preventDefault(); show(d); });
  /* a finger holds the card, and it goes on at the speed the finger left it */
  let held = null, dragged = false;
  on(stage, 'pointerdown', e => { dragged = false; if (e.pointerType === 'mouse' || !e.isPrimary) return; held = { id: e.pointerId, x: e.clientX, y: e.clientY, pos: 0, w: cards[0].offsetWidth, t: e.timeStamp, v: 0, go: false }; });
  on(stage, 'pointermove', e => {
    if (held?.id !== e.pointerId) return; const dx = e.clientX - held.x;
    if (!held.go) { if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(e.clientY - held.y)) return; held.go = dragged = true; held.x = held.was = e.clientX; held.pos = pos; held.t = e.timeStamp; halt(); stage.setPointerCapture(e.pointerId); return; }
    const dt = e.timeStamp - held.t; if (dt > 0) { held.v = .6 * held.v + .4 * (held.was - e.clientX) / held.w / dt * 1000; held.was = e.clientX; held.t = e.timeStamp; }
    pos = held.pos + Math.max(-1, Math.min(1, -dx / held.w)); place();
  });
  const drop = e => { if (held?.id !== e.pointerId) return; const h = held; held = null; if (!h.go) return; speed = e.timeStamp - h.t > 90 ? 0 : h.v; const aim = e.type === 'pointercancel' ? to : Math.max(to - 1, Math.min(to + 1, Math.round(pos + speed * .22))); show(aim - to); glide(); };
  on(stage, 'pointerup', drop); on(stage, 'pointercancel', drop); on(stage, 'click', e => { if (dragged) { e.preventDefault(); e.stopPropagation(); dragged = false; } }, true); on(stage, 'dragstart', e => e.preventDefault());
  /* two fingers sideways on a trackpad: one card for each push */
  let push = 0, rest = 0, done = false;
  on(stage, 'wheel', e => { if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; e.preventDefault(); clearTimeout(rest); rest = setTimeout(() => { push = 0; done = false; }, 140); push += e.deltaX; if (!done && Math.abs(push) > 40) { done = true; show(Math.sign(push)); } }, { passive: false });

  /* ---- films: the big card's own, and the one you point at. With no pointer, the tile nearest the middle. Never more than two.
     Pause holds the ones that start by themselves; pointing at a tile still plays it. ---- */
  const live = new Map(), inView = new Set(), touch = matchMedia('(hover:none)'); let point = null, later = 0;
  const can = () => seen() && !still() && !navigator.connection?.saveData;
  const end = p => { const v = live.get(p); if (!v) return; live.delete(p); v.classList.remove('on'); v.pause(); v.removeAttribute('src'); v.load(); setTimeout(() => v.remove(), 300); };
  function play(p) {
    const v = Object.assign(document.createElement('video'), { muted: true, loop: true, playsInline: true, preload: 'auto', tabIndex: -1 }); v.setAttribute('aria-hidden', 'true'); live.set(p, v);
    v.addEventListener('playing', () => v.classList.add('on'), { once: true }); v.src = media(p.dataset.loop + '.mp4'); p.append(v); v.play().catch(() => {});
  }
  /* the pause button is there only while the big card is a film that may play */
  const hold = $('[data-hold]', car);
  function films() {
    const film = !!$('[data-loop]', cards[at()]) && !still() && !navigator.connection?.saveData; hold.toggleAttribute('data-none', !film); hold.disabled = !film;
    if (hold.dataset.is !== String(kept.hold)) { hold.dataset.is = kept.hold; hold.innerHTML = icon(kept.hold ? 'play' : 'pause'); hold.setAttribute('aria-label', kept.hold ? 'Play the film' : 'Pause the film'); }
    clearTimeout(later); later = setTimeout(() => {
      const want = []; if (can()) {
        const lead = near && !kept.hold && $('[data-loop]', cards[at()]); if (lead) want.push(lead);
        if (point) want.push(point); else if (touch.matches && !lead && !kept.hold) { const my = innerHeight / 2, mx = innerWidth / 2, d = p => { const r = p.getBoundingClientRect(); return r.left < 0 || r.right > innerWidth + 8 ? 1e9 : Math.hypot((r.left + r.right) / 2 - mx, (r.top + r.bottom) / 2 - my); }, l = [...inView].map(p => [d(p), p]).filter(x => x[0] < innerHeight * .4).sort((a, b) => a[0] - b[0]); if (l[0]) want.push(l[0][1]); }
      }
      for (const p of [...live.keys()]) if (!want.includes(p)) end(p); want.forEach(p => live.has(p) || play(p));
    }, 90);
  }
  const eye = new IntersectionObserver(es => { for (const e of es) e.target === stage ? near = e.intersectionRatio > .5 : e.isIntersecting ? inView.add(e.target) : inView.delete(e.target); films(); }, { threshold: .5 });
  eye.observe(stage); $$('.ex-row [data-loop]', box).forEach(p => eye.observe(p)); off.push(() => eye.disconnect());
  const aim = t => { const x = t?.closest?.('.ex-row a'), p = x && $('[data-loop]', x); if (p !== point) { point = p || null; films(); } };
  on(box, 'pointerover', e => e.pointerType === 'mouse' && aim(e.target)); on(box, 'pointerleave', () => aim(null)); on(box, 'focusin', e => e.target.matches(':focus-visible') && aim(e.target));
  on(box, 'scroll', films, { capture: true, passive: true }); on(window, 'scroll', () => touch.matches && films(), { passive: true }); on(document, 'visibilitychange', films); if (calm.addEventListener) on(calm, 'change', films);
  /* a sheet opening or closing over the page */
  const sheets = new MutationObserver(films); sheets.observe(document.body, { childList: true }); off.push(() => sheets.disconnect());

  /* ---- who is here, and how their things are going ---- */
  const drawn = new Map();
  function draw() {
    for (const c of cards) {
      const a = $('[data-now]', c), s = find(a.dataset.now), html = now(s), j = S.jobOf(s.k);
      if (drawn.get(a) !== html) {
        const had = a.contains(document.activeElement), first = !drawn.has(a), was = a.dataset.state; drawn.set(a, html); a.innerHTML = html; a.dataset.state = j?.state || 'idle'; if (had) $('button,a', $('.ex-do', a))?.focus({ preventScroll: true });
        if (+c.dataset.i === at()) { coin(); coin = spinCoin(c); } if (!first && was !== a.dataset.state && j) say(j.state === 'done' ? `${title(s)} is ready.` : S.say(j).line);
      }
      const bar = $('[data-slot=progress]', a); if (bar) { const p = S.progress(j); bar.setAttribute('aria-valuenow', Math.round(p * 100)); bar.firstElementChild.style.transform = `translateX(${(p - 1) * 100}%)`; }
    }
    $$('[data-under]', box).forEach(x => { const h = under(find(x.dataset.under)); if (drawn.get(x) !== h) { drawn.set(x, h); x.innerHTML = h; } });
  }
  /* Nothing in the page moves for someone who came in just now: [data-fresh] keeps the offer and the last line as they were until the next page. */
  function guest() {
    if (root.hasAttribute('data-fresh') && box.dataset.for) return; const out = !S.signedIn(); $('[data-offer]', box).hidden = !out && S.freeLeft() < 3; if (box.dataset.for === String(out)) return; box.dataset.for = out;
    $('.ex-end', box).innerHTML = out ? `${critter('squirrel-coin')}<h2 class="t-title">Want three made for you?</h2>${button('', 'Get my three', { variant: 'ink', size: 'default', attrs: 'data-three' })}` : `${critter('squirrel-coin')}<h2 class="t-title">That’s all for now.</h2>${button('up', 'Back to the top', { variant: 'secondary', size: 'default', attrs: 'data-top' })}`;
  }
  const all = () => { draw(); guest(); }; for (const w of ['jobs', 'credits', 'user', 'plan', 'items']) off.push(S.on(w, all));
  const fresh = new MutationObserver(guest); fresh.observe(root, { attributes: true, attributeFilter: ['data-fresh'] }); off.push(() => fresh.disconnect());
  const smooth = () => still() ? 'instant' : 'smooth';
  free = () => { const l = $$('#ex-free a[data-k]', box), t = l.find(a => !S.jobOf(a.dataset.k)) || l[0]; if (!t) return; $('#ex-free', box).scrollIntoView({ block: 'start', behavior: smooth() }); t.focus({ preventScroll: true }); };
  on(box, 'click', e => {
    if (e.target.closest('[data-three]')) { log('signup_click', { from: 'end' }); return import('./door.js').then(m => m.openDoor({ then: free })); }
    if (e.target.closest('[data-top]')) return scrollTo({ top: 0, behavior: smooth() });
    const a = e.target.closest('a'); if (!a) return; const from = a.dataset.from, k = a.hash.startsWith('#space/') && a.hash.slice(7);
    if (k) log('tile', { k, from: from || 'featured' }); else if (a.dataset.model) log('model', { k: a.dataset.model }); else if (a.dataset.all != null) log('show_all', { to: a.hash }); else if (a.host === 'x.com') log('view_on_x');
  });

  all(); show(0); place(); const rows = $$('.ex-row', box); rows.forEach((x, i) => { if (kept.rows[i]) x.scrollLeft = kept.rows[i]; });
  delete root.dataset.abWait; window.AB?.once('exposure');
  return () => { if (box.offsetParent) rows.forEach((x, i) => { kept.rows[i] = x.scrollLeft; }); off.forEach(f => f()); coin(); halt(); clearTimeout(later); [...live.keys()].forEach(end); free = () => {}; el.replaceChildren(); };
}
