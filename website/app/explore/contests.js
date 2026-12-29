/* Contests: open, being judged, finished. One contest, and the four steps to be in it. */
import { $, $$, esc, icon, button, calm, toast, store } from '../../js/lib.js';
import { head, skeleton, field, input, area, readFiles, chooseFiles, open } from '../ui.js';
import * as S from '../state.js';
import SPACES from '../../data/spaces.js';
import { CONTESTS, contest } from './data.js';
import { empty, tile, rows, play, still, lost, plain, keep, share, filmOf } from './bits.js';
const sp = k => typeof k === 'object' ? k : SPACES.find(s => s.k === k), PRIZE = c => c.prize || 'To be announced';
const mine = k => store.get('entries', {})[k], putMine = (k, v) => { const all = store.get('entries', {}); if (v) all[k] = v; else delete all[k]; store.set('entries', all); };
export const render = (el, arg) => { const [k, sub] = arg.split('/'); return sub === 'enter' ? enter(el, k) : k ? one(el, k) : list(el); };
/* any contest can be looked at in another phase: ?sim=judging */
const phase = c => ['open', 'judging', 'done'].includes(S.sim()) ? S.sim() : c.phase;

function list(el) {
  const sim = S.sim(), G = [['open', 'Open now'], ['judging', 'Being judged'], ['done', 'Finished']];
  const card = c => { const s = sp(c.face); return `<a class="x-con" href="#contests/${c.k}"><span class="pic"${s.film ? ` data-film="${filmOf({ film: s.m })}"` : ''} style="--r:${s.r}"><img src="media/${s.m}.webp" alt="" loading="lazy"></span><span class="x-con-t"><b class="t-head">${esc(c.name)}</b><span class="t-body">${esc(c.brief)}</span><strong>${esc(c.when)}${mine(c.k) ? '. You’re in' : ''}</strong></span></a>`; };
  el.innerHTML = `<div class="a-page">${head('Go on, enter.')}${sim === 'loading' ? skeleton(4) : sim === 'empty' ? empty('cat-rest', 'No contests today.', button('eye', 'See the work', { href: '#home' })) : sim === 'failed' ? empty('dog-wow', 'The judges ate it.', button('again', 'Try again', { act: 'x-plain' })) : G.map(([p, n]) => { const l = CONTESTS.filter(c => c.phase === p); return `<section class="x-cons"><h2 class="t-title">${n}</h2>${l.map(card).join('')}</section>`; }).join('')}</div>`;
  el.addEventListener('click', e => e.target.closest('[data-act=x-plain]') && plain()); play(el); return () => still(el);
}

function one(el, k) {
  const c = contest(k); if (!c) { el.innerHTML = lost('That contest isn’t here.', '#contests', 'See the contests'); return; }
  const p = phase(c), me = mine(k), win = (c.win || ['popup', 'clay', 'chalk']).map(sp), wall = c.wall.map(sp).filter(s => p !== 'done' || !win.includes(s));
  const main = c.real ? button('out', 'See the award', { href: 'https://sloosh.ai/bytedance-ai-film-award' })
    : p === 'open' ? me ? `${button('pen', 'Change my entry', { href: `#contests/${k}/enter` })}${button('x', 'Take it out', { act: 'x-out', variant: 'secondary' })}` : `${button('flag', 'Enter', { href: `#contests/${k}/enter` })}${button('wand', 'Make something for it', { href: `#studio/${c.kind}`, variant: 'secondary' })}`
      : p === 'judging' ? me ? button('bell', 'Tell me who wins', { act: 'x-tell' }) : button('eye', 'See what’s open', { href: '#contests' }) : button('eye', 'See what’s open', { href: '#contests' });
  el.innerHTML = `<section class="x-poster" data-theme="yellow"><a class="a-back" href="#contests" aria-label="Back to the contests">${icon('back')}</a><h1 class="t-shout" tabindex="-1">${esc(c.name)}</h1><img class="critter" src="kit/critters/${{ open: 'dog-settle', judging: 'cat-turn', done: 'mouse-up' }[p]}.webp" alt=""><div class="x-poster-b"><p class="t-title">${p === c.phase ? esc(c.when) : { open: 'Open now', judging: 'Being judged', done: 'Finished' }[p]}${me ? '. You’re in.' : ''}</p><div class="duo">${main}</div></div></section>
    ${p === 'done' ? `<section class="x-win"><h2 class="t-head">The winners</h2><div class="row" style="--sum:3.3">${win.map((s, i) => tile({ m: s.m, r: s.r, film: s.film && s.m, title: `${['First', 'Second', 'Third'][i]}. ${s.name}`, href: '#space/' + s.k })).join('')}</div></section>` : ''}
    <section class="x-brief"><div><h2 class="t-title">The brief</h2><p class="t-head">${esc(c.brief)}</p>${c.by ? `<p class="t-body">${esc(c.by)}</p>` : ''}</div>
      <div><h2 class="t-title">The prize</h2><p class="t-head">${esc(PRIZE(c))}</p></div>
      ${c.themes ? `<div><h2 class="t-title">Pick a theme</h2><ul>${c.themes.map(x => `<li>${x}</li>`).join('')}</ul></div>` : ''}${c.steps ? `<div><h2 class="t-title">When</h2><ul>${c.steps.map(x => `<li><b>${x[0]}</b> ${x[1]}</li>`).join('')}</ul></div>` : ''}
      <div><h2 class="t-title">What the judges ask</h2><ul>${c.judge.map(x => `<li>${x}</li>`).join('')}</ul></div><div><h2 class="t-title">The rules</h2><ul>${c.rules.map(x => `<li>${x}</li>`).join('')}</ul></div></section>
    ${me ? `<section class="x-in"><h2 class="t-head">Yours</h2><button type="button" class="x-made" data-act="x-see" style="--r:${me.r || 1}" aria-label="Open ${esc(me.title)}">${me.film ? `<video src="${me.film}" poster="${me.src}" muted loop playsinline ${calm.matches ? '' : 'autoplay'}></video>` : `<img src="${me.src}" alt="">`}</button><p class="t-title">${esc(me.title)}</p>${me.line ? `<p class="t-body">${esc(me.line)}</p>` : ''}</section>` : ''}
    ${c.real ? '' : `<section class="x-more"><h2 class="t-head">${p === 'done' ? 'Everything else' : 'In so far'}</h2>${wall.length && S.sim() !== 'empty' ? rows(wall, s => tile({ m: s.m, r: s.r, film: s.film && s.m, title: s.name, href: '#space/' + s.k })) : `<div class="x-nobody" data-theme="light"><p class="t-head">Nobody yet. Your odds are excellent.</p></div>`}</section>`}`;
  el.addEventListener('click', e => { const a = e.target.closest('[data-act]')?.dataset.act; if (a === 'x-out') { putMine(k); redo(); toast('You’re out.', ['Undo', () => { putMine(k, me); redo(); }]); } if (a === 'x-tell') toast('We’ll tell you.'); if (a === 'x-see') open(me.item).catch(() => { location.hash = 'library'; }); });
  const redo = () => { if (!el.isConnected || !location.hash.startsWith('#contests/' + k)) return; const n = el.cloneNode(false); el.replaceWith(n); el = n; one(n, k); };
  play(el); return () => still(el);
}

/* pick, say, agree, check, sent */
function enter(el, k) {
  const c = contest(k); if (!c) { el.innerHTML = lost('That contest isn’t here.', '#contests', 'See the contests'); return; }
  const sim = S.sim(), old = mine(k), v = { item: null, title: '', line: '', ok: [], ...old }; let step = old ? 1 : 0, gone = false, sending = 0, broke = sim === 'failed';
  if (phase(c) !== 'open' || c.real || sim === 'late') { el.innerHTML = `<div class="a-stage" data-theme="yellow"><h1 class="vh" tabindex="-1">Closed</h1>${empty('cat-down', 'You missed this one.', button('eye', 'See what’s open', { href: '#contests' }))}</div>`; return; }
  if (!S.signedIn()) { el.innerHTML = `<div class="a-stage" data-theme="yellow"><h1 class="vh" tabindex="-1">Sign in to enter</h1>${empty('dog-up', 'Who should we give it to?', button('next', 'Sign in to enter', { act: 'door' }))}</div>`; const again = () => { if (!gone && S.signedIn()) enter(el, k); }; addEventListener('sloosh:in', again); return () => { gone = true; removeEventListener('sloosh:in', again); }; }
  const kinds = c.kind === 'video' ? ['video'] : ['image', 'upload'], NAME = ['Pick your best one.', 'What do we call it?', 'You’re good with this?', 'Last look.'];
  const shown = () => v.film ? `<video src="${v.film}" poster="${v.src}" muted loop playsinline ${calm.matches ? '' : 'autoplay'}></video>` : `<img src="${v.src}" alt="">`;
  const draw = () => {
    if (step === 4) { el.innerHTML = `<div class="a-stage" data-theme="yellow">${empty('mouse-wow', old ? 'Changed. Good call.' : 'You’re in.', `<div class="duo">${button('eye', 'See it on the wall', { href: '#contests/' + k })}${button('back', 'More contests', { href: '#contests', variant: 'secondary' })}</div>`)}</div>`; $('h2', el).outerHTML = $('h2', el).outerHTML.replace('<h2', '<h1 tabindex="-1"').replace('</h2>', '</h1>'); $('h1', el).focus(); return; }
    const l = sim === 'empty' ? [] : S.items({ kind: kinds });
    el.innerHTML = `<div class="a-page x-enter">${head(NAME[step], { back: '#contests/' + k })}<div class="x-steps" role="progressbar" aria-valuemin="1" aria-valuemax="4" aria-valuenow="${step + 1}" aria-label="Step ${step + 1} of 4">${[0, 1, 2, 3].map(n => `<i${n <= step ? ' data-on' : ''}></i>`).join('')}</div>${[
      () => `${l.length ? `<div class="a-wall">${l.map(i => `<figure class="a-tile${i.id === v.item ? ' is-on' : ''}" style="--r:${i.r}"><button type="button" class="pic" data-item="${i.id}" aria-pressed="${i.id === v.item}" aria-label="${esc(i.title)}"><img src="${i.src}" alt="" loading="lazy"></button></figure>`).join('')}</div>` : empty('squirrel', `No ${c.kind === 'video' ? 'films' : 'pictures'} yet.`, button('wand', 'Make one', { href: '#studio/' + c.kind }))}<div class="x-foot">${button('add', 'Upload one', { act: 'x-up', variant: 'secondary' })}</div>`,
      () => `<div class="x-say"><div class="x-made" style="--r:${v.r}">${shown()}</div><form class="a-form" novalidate>${field('et', 'Its name', input('et', { value: v.title, attrs: 'maxlength="50"' }))}${field('el', 'One line about it', area('el', { value: v.line, rows: 2, hint: 'If you want to', attrs: 'maxlength="140"' }))}<div class="duo"><button data-slot="button" data-size="lg" data-variant="default">${icon('next')}<span>Next</span></button>${button('swap', 'Pick another', { act: 'x-0', variant: 'secondary' })}</div></form></div>`,
      () => `<form class="x-agree">${[...c.rules, 'You may show it here if I win'].map((r, i) => `<label for="r${i}"><button type="button" id="r${i}" data-slot="checkbox" role="checkbox" data-r="${i}" aria-checked="${v.ok.includes(i)}" data-state="${v.ok.includes(i) ? 'checked' : 'unchecked'}"></button><span class="t-head">${r}</span></label>`).join('')}<div class="duo"><button data-slot="button" data-size="lg" data-variant="default">${icon('check')}<span>All true</span></button></div><p data-slot="field-error" role="alert"></p></form>`,
      () => `<div class="x-say"><div class="x-made" style="--r:${v.r}">${shown()}</div><div class="a-form"><p class="t-head">${esc(v.title)}</p>${v.line ? `<p class="t-body">${esc(v.line)}</p>` : ''}<p class="t-body">For “${esc(c.name)}”. You can change it until it shuts.</p><p data-slot="field-error" role="alert"></p><div class="duo">${button(sending ? 'clock' : 'flag', sending ? 'Sending it' : old ? 'Send the change' : 'Send it in', { act: 'x-send', attrs: sending ? 'disabled' : '' })}${button('pen', 'Change something', { act: 'x-1', variant: 'secondary' })}</div></div></div>`][step]()}</div>`;
    if (step) $('h1', el).focus({ preventScroll: true }); scrollTo({ top: 0, behavior: 'instant' });
  };
  const to = n => { step = n; draw(); }, take = i => { Object.assign(v, { item: i.id, src: i.src, film: i.film || '', r: i.r || 1, title: v.item === i.id && v.title ? v.title : i.title.replace(/\.\w+$/, '') }); to(1); };
  el.addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.item) take(S.item(d.item)); if (d.act === 'x-0') to(0); if (d.act === 'x-1') to(1);
    if (d.act === 'x-up') { const [x] = await chooseFiles({ kinds: [c.kind], max: 1 }); if (x && !gone) take(S.add({ kind: 'upload', title: x.title, r: x.kind === 'video' ? 1.78 : x.r, src: x.kind === 'video' ? 'media/w-chair.webp' : await keep(x.src), film: x.kind === 'video' ? x.src : null })); }
    if (d.r) { const i = +d.r, on = !v.ok.includes(i); v.ok = on ? [...v.ok, i] : v.ok.filter(x => x !== i); b.setAttribute('aria-checked', on); b.dataset.state = on ? 'checked' : 'unchecked'; }
    if (d.act === 'x-send') { sending = 1; draw(); setTimeout(() => { if (gone) return; sending = 0; if (broke) { broke = false; draw(); $('[data-slot=field-error]', el).textContent = 'It didn’t go. Nothing is lost. Send it again.'; return; } putMine(k, { item: v.item, src: v.src, film: v.film, r: v.r, title: v.title, line: v.line, ok: v.ok, at: Date.now() }); S.push({ text: `“${v.title}” is in ${c.name}.`, go: '#contests/' + k, src: v.src }); to(4); }, 900); }
  });
  el.addEventListener('submit', e => { e.preventDefault(); if (step === 1) { const t = $('#et', el).value.trim(); v.line = $('#el', el).value.trim(); if (!t) { const f = $('#et', el); f.closest('[data-slot=field]').dataset.invalid = 'true'; f.setAttribute('aria-invalid', true); $('#et-e', el).textContent = 'It needs a name.'; f.focus(); return; } v.title = t; to(2); } else if (step === 2) { if (v.ok.length <= c.rules.length) { $('[data-slot=field-error]', el).textContent = 'Every one, please.'; return; } to(3); } });
  draw(); return () => { gone = true; };
}
