/* Models: judge them by what they made, pick a few, put them side by side. */
import { $, $$, esc, icon, button, credits, calm, copy, toast } from '../../js/lib.js';
import { head, skeleton, picks, press, area, jobKeys, jobTile } from '../ui.js';
import * as S from '../state.js';
import { MODELS, NEEDS, KINDS, RATES, model, fits, secsOf, speedOf, studio, costOf, slug } from './data.js';
import { empty, tile, rows, play, still, words, lost, plain, search, slider, slide, see, share, filmOf } from './bits.js';

const f = { kind: '', need: '', q: '' }; let chosen = [];
const unit = m => m.kind === 'image' ? 'a picture' : 'a second';
const price = (m, long) => m.rate ? `${credits(m.rate)} ${unit(m)}` : long ? 'You see it before you pay' : '';
const facts = m => [m.max ? (m.min !== m.max ? `${m.min} to ${m.max >= 60 ? secsOf(m) : m.max + ' s'}` : secsOf(m)) : '', m.size, speedOf(m)].filter(Boolean).join(', ');
const pickB = m => `<button type="button" class="x-pick" data-slot="checkbox" role="checkbox" data-pick="${m.k}" aria-checked="${chosen.includes(m.k)}" data-state="${chosen.includes(m.k) ? 'checked' : 'unchecked'}" aria-label="Compare ${esc(m.name)}"></button>`;
/* states a model can be in that the live list hasn't got today */
const mood = m => ({ retiring: 'leaving', down: 'down', new: 'new' })[S.sim()] || (m.fl.includes('n') ? 'new' : '');

export const render = (el, k) => /^compare/.test(k) ? side(el, k.slice(8)) : k ? one(el, k) : all(el);

function all(el) {
  const sim = S.sim();
  el.innerHTML = `<div class="a-page x-models">${head('Judge them by their work.')}
    <div class="a-bar x-bar">${words([['', 'Everything'], ['image', 'Pictures'], ['video', 'Films'], ['audio', 'Sound'], ['3d', '3D']], f.kind, 'kind', 'What it makes')}<div class="end">${search('mq', 'Find a model', f.q)}</div></div><div class="x-need" role="group" aria-label="What you need"></div>
    <div class="x-list" aria-live="polite"></div><div class="x-calc"></div></div><div class="x-tray" hidden></div>`;
  const box = $('.x-list', el), needs = $('.x-need', el);
  const drawNeeds = () => { needs.innerHTML = f.kind === '3d' ? '' : NEEDS.filter(n => !f.kind || n[2].includes(f.kind)).map(([k, n]) => `<button type="button" data-slot="toggle" data-variant="outline" data-need="${k}" aria-pressed="${f.need === k}" data-state="${f.need === k ? 'on' : 'off'}">${n}</button>`).join(''); };
  const big = m => { const w = m.work[0]; return `<article class="x-m" style="--r:${w.r}"><a href="#models/${m.k}" class="pic"${w.film ? ` data-film="${filmOf({ film: w.m })}"` : ''} aria-label="${esc(m.name)}"><img src="media/${w.m}.webp" alt="" loading="lazy" decoding="async"></a><div><a href="#models/${m.k}"><b>${esc(m.name)}</b></a>${pickB(m)}<p>${m.good}</p><small>${[facts(m), price(m)].filter(Boolean).join('. ')}</small></div></article>`; };
  const line = m => `<div class="x-r"><a href="#models/${m.k}"><b>${esc(m.name)}</b><span>${m.good}</span><i>${facts(m)}</i><em>${price(m)}</em></a>${pickB(m)}</div>`;
  const draw = () => {
    still(box);
    if (sim === 'loading') { box.innerHTML = skeleton(10); return; }
    if (sim === 'failed') { box.innerHTML = empty('fish-wow', 'The models didn’t turn up.', button('again', 'Call them again', { act: 'x-plain' })); return; }
    const w = f.q.toLowerCase().split(/\s+/).filter(Boolean), l = sim === 'empty' ? [] : MODELS.filter(m => (!f.kind || m.kind === f.kind) && (!f.need || fits(m, f.need)) && w.every(v => `${m.name} ${m.maker} ${m.good}`.toLowerCase().includes(v)));
    const three = (!f.kind || f.kind === '3d') && !f.need && !w.length && sim !== 'empty';
    if (!l.length && !three) { box.innerHTML = empty('bird-shy', 'Nothing does that yet.', button('eye', 'See them all', { act: 'x-clear' })); return; }
    box.innerHTML = Object.keys(KINDS).map(k => { const g = l.filter(m => m.kind === k); if (!g.length) return ''; const seen = g.filter(m => m.work.length), rest = g.filter(m => !m.work.length);
      return `<section><h2 class="t-head">${KINDS[k][1]} <span>${g.length}</span></h2>${seen.length ? `<div class="x-seen">${rows(seen.map(m => ({ ...m, r: m.work[0].r })), big, [3.2, 2.9])}</div>` : ''}${rest.length ? `<div class="x-rest">${rest.map(line).join('')}</div>` : ''}</section>`; }).join('')
      + (three ? `<section><h2 class="t-head">3D</h2><div class="x-three"><a class="pic" href="#home/3d" data-film="d-ball" style="--r:1.777" aria-label="See the 3D Spaces"><img src="media/d-ball.webp" alt="" loading="lazy"></a><div><p class="t-head">No model. Your agent builds it in code.</p><div class="duo">${button('eye', 'See 3D Spaces', { href: '#home/3d', variant: 'secondary' })}${button('plug', 'Connect your agent', { href: '#connect', variant: 'ghost' })}</div></div></div></section>` : '');
    play(box); $('.x-calc', el).hidden = !!(w.length || f.need) || f.kind === '3d' || f.kind === 'audio';
  };
  const tray = () => { const t = $('.x-tray', el), l = chosen.map(model); t.hidden = !l.length; if (l.length) t.innerHTML = `<div>${l.map(m => `<button type="button" data-off="${m.k}" aria-label="Take out ${esc(m.name)}">${esc(m.name)}${icon('x')}</button>`).join('')}</div>${l.length > 1 ? button('eye', 'Put them side by side', { href: '#models/compare/' + chosen.join(',') }) : '<b>Pick one more</b>'}`; $$('[data-pick]', el).forEach(b => { const on = chosen.includes(b.dataset.pick); b.setAttribute('aria-checked', on); b.dataset.state = on ? 'checked' : 'unchecked'; }); };
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.kind != null) { f.kind = d.kind; f.need = ''; $$('[data-kind]', el).forEach(x => x.setAttribute('aria-pressed', x === b)); drawNeeds(); draw(); }
    if (d.need) { f.need = f.need === d.need ? '' : d.need; drawNeeds(); $(`[data-need="${d.need}"]`, el)?.focus(); draw(); }
    if (d.pick) pick(d.pick) && tray(); if (d.off) { chosen = chosen.filter(x => x !== d.off); tray(); }
    if (d.act === 'x-clear') { Object.assign(f, { kind: '', need: '', q: '' }); sim ? plain() : all(el); } if (d.act === 'x-plain') plain();
  });
  $('#mq', el).oninput = e => { f.q = e.target.value.trim(); draw(); };
  calc($('.x-calc', el), 100); drawNeeds(); draw(); tray(); return () => still(el);
}
function pick(k) {
  if (chosen.includes(k)) chosen = chosen.filter(x => x !== k);
  else { const m = model(k); if (chosen.length && model(chosen[0]).kind !== m.kind) { chosen = [k]; toast('Films with films. Started a new pile.'); } else if (chosen.length > 3) { toast('Four is plenty.'); return false; } else chosen.push(k); }
  return true;
}
/* how far credits go, only where the price is published */
function calc(box, n, only) {
  const l = only ? [only] : MODELS.filter(m => m.rate).sort((a, b) => (a.kind > b.kind) - (a.kind < b.kind) || a.rate - b.rate), len = s => s >= 60 ? `${s / 60 | 0} min${s % 60 ? ` ${s % 60} s` : ''}` : `${s} s`;
  box.innerHTML = `${only ? '' : `<h2 class="t-head">How far do <span data-n></span> go?</h2>`}${slider('cc', 'Credits', 10, 1000, 10, n)}<div class="x-far">${l.map(m => `<a href="#models/${m.k}"><b data-far="${m.k}"></b><span>${m.kind === 'image' ? 'pictures' : 'of film'}${only ? '' : ` on ${esc(m.name)}`}</span></a>`).join('')}</div>`;
  const i = $('#cc', box), go = () => { slide(i, credits(+i.value)); const x = $('[data-n]', box); if (x) x.innerHTML = credits(+i.value); for (const m of l) $(`[data-far="${CSS.escape(m.k)}"]`, box).textContent = m.kind === 'image' ? Math.floor(i.value / m.rate).toLocaleString('en-US') : len(Math.floor(i.value / m.rate)); }; i.oninput = go; go();
}

/* ---------- how to ask ---------- */
const ASK = {
  image: ['Say who, where, and what light.', 'Put the words you want in “quotes”.', 'Give each picture you add one job.'], video: ['Write it in beats, with no gaps.', 'One move and one camera per beat.', 'Say what you hear, and when.'], audio: ['Say who is talking, and to whom.', 'Put the mood before the line.', 'Use short lines. Leave room to breathe.'],
  music: ['Name the mood, then the instruments.', 'Say where it starts and where it lifts.', 'Paste your own words if you have them.'], fx: ['Name the thing, then what it hits.', 'Say how close it is.', 'One sound at a time.'], first: ['Crop the first picture before you add it.', 'Don’t describe what it already shows.', 'One action. One camera move.']
};
const EG = {
  image: 'A blue jug on a wet stone step. Early sun from the left, long shadow. Small label that says “GOOD MORNING”. No people.', video: '0-4s: a baker opens the shop door, camera follows from behind. 4-8s: close on her hands, flour in the light. 8-12s: she looks up and says “We’re open.” No music.', audio: '[tired, amused] So. We bought a boat. [pause] Nobody here can swim.',
  music: 'Slow, warm, a bit drunk. Upright bass and brushed drums, then one trumpet at the chorus. No voice.', fx: 'A heavy ceramic mug set down on a wooden table, close, in a quiet room.', first: 'She lifts the cup and drinks. The camera moves in slowly. At the 4th second she smiles.'
};
const way = m => m.fl.includes('i') ? 'first' : m.kind !== 'audio' ? m.kind : m.fl.includes('m') ? 'music' : m.fl.includes('x') ? 'fx' : 'audio';

function one(el, k) {
  const m = model(k); if (!m) { el.innerHTML = lost('No model by that name.', '#models', 'See the models'); return; }
  const w = m.work[0], st = mood(m), like = MODELS.filter(x => x !== m && x.kind === m.kind).map(x => [[...x.fl].filter(c => m.fl.includes(c)).length + (x.maker === m.maker) + 2 * !!x.work.length, x]).sort((a, b) => b[0] - a[0]).slice(0, 3).map(x => x[1]), swap = like[0], ask = way(m);
  /* enough of its work to fill the wall, every shape whole */
  const pile = []; let tall = 0; for (const x of m.work) if (tall + 1 / x.r <= (pile.length ? 1.05 : 9) && pile.length < 3) { pile.push(x); tall += 1 / x.r; }
  const from = m.work.filter(x => !pile.includes(x));
  el.innerHTML = `<section class="x-one${w ? '' : ' is-bare'}">${w ? `<div class="x-hero"><div style="--r:${1 / tall}">${pile.map(x => `<a class="pic" href="#space/${x.k}" data-k="${x.k}" style="--r:${x.r}" aria-label="${esc(x.name)}">${x.film ? `<video src="media/${x.m}.mp4" poster="media/${x.m}.webp" muted loop playsinline ${calm.matches ? '' : 'autoplay'}></video>` : `<img src="media/${x.m}.webp" alt="">`}</a>`).join('')}</div></div>` : `<div class="x-hero x-none" data-theme="yellow"><b class="t-shout">${m.kind === 'audio' ? 'Listen.' : 'Go first.'}</b><img class="critter" src="kit/critters/${m.kind === 'audio' ? 'bird-up' : 'dog-up'}.webp" alt=""></div>`}
    <div class="x-panel"><div class="rail-t"><a class="a-back" href="#models" aria-label="Back to the models">${icon('back')}</a><button type="button" data-slot="button" data-variant="ghost" data-size="icon" data-act="x-share" aria-label="Copy the link">${icon('link')}</button></div>
      <div><h1 class="t-head" tabindex="-1">${esc(m.name)}</h1><p class="t-title">${m.good}.</p></div>
      ${st && st !== 'new' ? `<div class="x-mood" role="status"><p class="t-title">${{ leaving: 'Leaving in 14 days.', down: 'Having a lie down.' }[st]}</p><p>${st === 'down' ? 'It’s not you. Runs wait and nothing is charged.' : 'What you made stays yours.'} ${esc(swap.name)} is the closest.</p>${button('swap', `Use ${esc(swap.name)}`, { href: studio(swap), size: 'default', variant: 'secondary' })}</div>` : ''}
      <dl class="x-dl">${[['Made by', m.maker], ['Takes', m.takes], ['Gives you', { image: 'Pictures', video: m.fl.includes('s') ? 'Films with sound' : 'Films', audio: 'Sound' }[m.kind]], ['Longest', secsOf(m)], ['Largest', m.size], ['Speed', speedOf(m)], ['Costs', price(m, 1)], ['Arrived', st === 'new' && 'This month']].filter(x => x[1]).map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>
      <div class="duo">${st === 'down' ? button('bell', 'Tell me when it’s up', { act: 'x-tell' }) : button('wand', 'Try it', { href: studio(m) })}${button('eye', 'Put it next to another', { act: 'x-next', variant: 'secondary' })}</div></div></section>
    <section class="x-ask"><h2 class="t-head">How to ask it</h2><ol>${ASK[ask].map(x => `<li class="t-title">${x}</li>`).join('')}</ol><div class="x-eg"><p>${EG[ask]}</p><div>${button('copy', 'Copy it', { act: 'x-copy', variant: 'secondary', size: 'default' })}${button('wand', 'Start from it', { href: studio(m, '&prompt=' + encodeURIComponent(EG[ask])), variant: 'ghost', size: 'default' })}</div></div></section>
    ${from.length ? `<section class="x-more"><h2 class="t-head">It made these</h2>${rows(from.slice(0, 12), s => tile({ m: s.m, r: s.r, title: s.name, film: s.film ? s.m : '', href: '#space/' + s.k }))}</section>` : ''}
    ${m.rate ? '<section class="a-page x-models"><div class="x-calc is-one"></div></section>' : ''}
    <section class="a-page x-models x-like"><h2 class="t-head">Close to it</h2><div class="x-rest">${like.map(x => `<div class="x-r"><a href="#models/${x.k}"><b>${esc(x.name)}</b><span>${x.good}</span><i>${facts(x)}</i><em>${price(x)}</em></a><a data-slot="button" data-variant="ghost" data-size="default" href="#models/compare/${m.k},${x.k}">${icon('eye')}<span>Compare</span></a></div>`).join('')}</div></section>`;
  if (m.rate) calc($('.x-calc', el), 100, m);
  el.addEventListener('click', e => { const a = e.target.closest('[data-act]')?.dataset.act; if (a === 'x-copy') copy(EG[ask], 'Copied. Now make it yours.'); if (a === 'x-share') share(); if (a === 'x-next') { chosen = [m.k]; f.kind = m.kind; f.need = f.q = ''; location.hash = 'models'; } if (a === 'x-tell') { e.target.closest('button').disabled = true; S.signedIn() ? S.push({ text: `We’ll tell you when ${m.name} is up.`, go: '#models/' + m.k }) : 0; toast('We’ll tell you.'); } });
  play(el); return () => still(el);
}

/* ---------- side by side ---------- */
function side(el, arg) {
  const l = [...new Set(arg.split(',').filter(Boolean).map(model).filter(Boolean))].slice(0, 4);
  if (l.length < 2) { el.innerHTML = `<div class="a-page">${head('Side by side', { back: '#models' })}${empty('cat-turn', 'Two eyes. Two models.', button('eye', 'Pick some', { href: '#models' }))}</div>`; return; }
  chosen = l.map(m => m.k); const where = 'models/compare/' + chosen.join(','), kind = l[0].kind, can = l.filter(m => m.work.length && m.kind !== 'audio'), secs = m => m.kind === 'video' ? Math.max(5, m.min) : 0, cost = m => costOf(m.name, { secs: secs(m) }), total = can.reduce((n, m) => n + cost(m), 0);
  const best = {}; const top = (k, v) => { const x = l.map(v), hi = Math[k === 'cost' ? 'min' : 'max'](...x.filter(Boolean)); if (new Set(x.filter(Boolean)).size > 1) best[k] = hi; }; top('long', m => m.max); top('size', m => sizeN(m)); top('cost', m => m.rate);
  const FACT = [['Longest', m => secsOf(m), m => best.long && m.max === best.long], ['Largest', m => m.size, m => best.size && sizeN(m) === best.size], ['Takes', m => m.takes], ['Words in it', m => m.kind === 'image' ? m.fl.includes('w') ? 'Good at it' : '' : null], ['Sound', m => m.kind === 'video' ? m.fl.includes('s') ? 'Yes' : 'No' : null], ['Keeps a face', m => m.kind === 'audio' ? null : m.fl.includes('f') ? 'Yes' : ''], ['Speed', speedOf], ['Costs', m => price(m), m => best.cost && m.rate === best.cost]].filter(x => l.some(m => x[1](m)));
  el.innerHTML = `<div class="a-page x-side">${head('Side by side', { back: '#models', act: l.length < 4 ? button('plus', 'Add another', { href: '#models', variant: 'secondary' }) : '' })}
    ${can.length ? `<form class="x-try"><label class="vh" for="tp">What should they all make?</label>${area('tp', { rows: 1, hint: 'Ask them all for the same thing', attrs: 'required' })}${`<button data-slot="button" data-size="lg" data-variant="default">${icon('wand')}<span>${can.length === l.length ? 'Ask them all' : can.length === 1 ? `Ask ${esc(can[0].name)}` : `Ask ${can.length} of them`}</span><span class="n">${credits(total)}</span></button>`}</form>` : ''}
    <div class="x-cols" style="--n:${l.length}">${l.map(m => `<section data-col="${m.k}"><div class="x-shot" aria-live="polite"></div><h2 class="t-title"><a href="#models/${m.k}">${esc(m.name)}</a><button type="button" data-out="${m.k}" data-slot="button" data-variant="ghost" data-size="icon" aria-label="Take out ${esc(m.name)}">${icon('x')}</button></h2><p>${m.good}</p><dl class="x-dl">${FACT.map(([n, v, win]) => `<div${win?.(m) ? ' data-win' : ''}><dt>${n}</dt><dd>${v(m) || '<span>Not said</span>'}</dd></div>`).join('')}</dl>${button('wand', 'Use this one', { href: studio(m), variant: 'secondary', size: 'default' })}</section>`).join('')}</div></div>`;
  const shot = m => {
    const box = $(`[data-col="${CSS.escape(m.k)}"] .x-shot`, el), j = S.jobs(where).find(x => x.model === m.k), i = j?.state === 'done' ? j.made[0] : null, w = m.work[0], key = j ? j.id + j.state + !!j.late : 'w'; if (box.dataset.key === key) { const p = $('[data-slot=progress-indicator]', box); if (p) p.style.width = j.p * 100 + '%'; return; } box.dataset.key = key;
    box.innerHTML = j && !i ? jobTile(j) : i ? `<button type="button" class="x-made" data-see="${i.id}" aria-label="Open what ${esc(m.name)} made">${media(i.film, i.src)}</button><small>${esc(j.asked)}</small>` : w ? `<a href="#space/${w.k}" class="x-made" aria-label="Open ${esc(w.name)}">${media(w.film && `media/${w.m}.mp4`, `media/${w.m}.webp`)}</a><small>It made “${esc(w.name)}”</small>` : `<div class="x-blank"><b>${m.kind === 'audio' ? 'Hear it in the studio' : 'Nothing to show yet'}</b></div>`;
  };
  const media = (film, src) => film ? `<video src="${film}" poster="${src}" muted loop playsinline ${calm.matches ? '' : 'autoplay'}></video>` : `<img src="${src}" alt="">`;
  const run = (m, asked) => { const w = m.work[S.jobs(where).filter(j => j.model === m.k).length % m.work.length]; return S.start({ where, model: m.k, asked, title: m.name, cost: cost(m), secs: m.fl.includes('q') ? 3 : 6, make: { kind: w.film ? 'video' : 'image', src: `media/${w.m}.webp`, film: w.film ? `media/${w.m}.mp4` : null, r: w.r, prompt: asked, model: m.name, title: asked.slice(0, 40) } }); };
  const form = $('.x-try', el); if (form) form.onsubmit = e => { e.preventDefault(); const t = $('#tp', el).value.trim(); if (!t || !S.gate(total, { why: 'Asking them all', then: () => $('#tp', el)?.form?.requestSubmit() })) return; can.forEach(m => run(m, t)); };
  jobKeys(el, j => run(model(j.model), j.asked));
  el.addEventListener('click', e => { const b = e.target.closest('button'); if (b?.dataset.out) { chosen = chosen.filter(x => x !== b.dataset.out); location.hash = chosen.length > 1 ? 'models/compare/' + chosen.join(',') : 'models'; } if (b?.dataset.see) see(b.dataset.see); });
  $('#tp', el)?.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); form.requestSubmit(); } });
  l.forEach(shot); const off = S.on('jobs', () => l.forEach(shot)); return off;
}
const sizeN = m => /4K/.test(m.size) ? 4 : /4 MP|1080|2K/.test(m.size) ? 2 : /1K|72|76/.test(m.size) ? 1 : 0;
