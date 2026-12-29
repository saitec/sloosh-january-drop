import { $, $$, esc, icon, button, copy, toast, calm } from './lib.js';
import { lesson as get, LESSONS, done, cat, secs, film, originals, FINISH } from './data.js';
import { player } from './player.js'; import { blanks, filled } from './blanks.js'; import { agentButton, ask } from './agent.js'; import { tile } from './tile.js'; import { inPrompt } from './words.js'; import { goOn } from './main.js';
/* where each small preview on the wall starts in its film, so a film opens on the picture you pressed */
const SEEN = { l01: 1, l04: 1, l05: 1.4, l07: .8, l09: 1.3, l10: 1.3, l14: 1, l15: 1, l16: 1, l18: 1, l19: 1, l20: 1, l21: 1, l22: 1, l23: 1, l24: 1 };
const words = (p, k) => p.map(([t, m]) => m ? (k === 'weak' ? `<s>${esc(t)}</s>` : `<mark>${esc(t)}</mark>`) : esc(t)).join('');
export default function (el, { n }) {
  const l = get(n || 1), next = LESSONS[l.n % 24], bin = [], plain = l.strong.map(p => p[0]).join('').trim(), terms = inPrompt(plain);
  const plays = l.still ? [] : l.play2 ? [[l.plays[0], ...l.play], [l.plays[1], ...l.play2]] : l.plays ? [[l.plays[0], ...l.play, 1, true], [l.plays[1], ...l.play, 1, false]] : [['Full speed', ...l.play], ['Half speed', ...l.play, .5]];
  el.innerHTML = `<article class="lesson"><section class="open${l.still ? ' is-still' : ''}" style="--r:${l.r.toFixed(4)}">
    <div class="stage"><div class="pic">${l.still ? `<img src="media/${l.id}.webp" alt="${esc(l.t)}">` : `<video src="media/${l.id}.mp4${SEEN[l.id] ? `#t=${SEEN[l.id]}` : ''}" poster="media/${l.id}.webp" style="background:url(media/${l.id}-s.webp) center/contain no-repeat" muted loop playsinline preload="auto" aria-label="${esc(l.at.map(a => a[1]).join('. '))}."></video>`}</div></div>
    <div class="rail"><div class="rail-t"><a data-slot="button" data-variant="secondary" data-size="icon" href="#lessons" aria-label="All lessons">${icon('back')}</a><span class="by">Lesson ${l.n}, ${secs(l).toLowerCase()}</span></div>
      <div class="rail-m"><h1>${esc(l.t)}</h1><p class="t-body">${esc(l.line)}</p></div>
      <div class="duo">${button('copy', 'Copy the prompt', { act: 'main' })}<div data-agent></div></div></div></section>
  <section class="strip">${l.still ? `<label class="slide"><b>${l.slide}</b><input type="range" min="0" max="100" value="0" aria-label="${l.slide}"></label>` : '<div data-strip></div>'}</section>
  <section class="look"><h2 class="t-head">${esc(l.look)}</h2>${plays.length ? `<div class="picks" role="group" aria-label="Play part of the film">${plays.map((p, i) => `<button type="button" aria-pressed="false" data-i="${i}">${p[0]}<time>${p[1].toFixed(1)} to ${p[2].toFixed(1)}</time></button>`).join('')}</div>` : ''}</section>
  <section class="why" data-theme="yellow"><h2 class="t-shout">Why it works.</h2><div>${l.why.map(p => `<p>${esc(p)}</p>`).join('')}</div></section>
  <section class="versus" data-theme="light"><div class="v-t" role="group" aria-label="Compare two prompts"><button type="button" data-v="weak" aria-pressed="false"><i class="eye"></i>Before</button><button type="button" data-v="strong" aria-pressed="true"><i class="eye"></i>After</button></div>
    <div class="v-s"><div data-p="weak"><p class="v-p">${words(l.weak, 'weak')}</p></div><div data-p="strong"><p class="v-p">${words(l.strong, 'strong')}</p><ul class="v-r">${l.strong.filter(p => p[1]).map(([t, w]) => `<li><b>${esc(w)}</b><span>${esc(t.replace(/[.,;]\s*$/, ''))}</span></li>`).join('')}</ul></div></div></section>
  ${terms.length ? `<section class="terms"><h2 class="t-title">In plain words</h2><dl>${terms.map(w => `<div><dt>${esc(w[1])}</dt><dd>${esc(w[2])}</dd></div>`).join('')}</dl><a href="#words">All the film words</a></section>` : ''}
  <section class="maker"><h2 class="t-shout">Your turn.</h2><p class="mk" data-blanks></p><div class="mk-b">${button('copy', 'Copy yours', { act: 'mine' })}${button('add', 'Add to your film', { act: 'add', variant: 'secondary' })}${button('undo', 'Empty the gaps', { act: 'empty', variant: 'ghost' })}</div></section>
  <section class="make"><div class="make-h"><h2 class="t-head">Make it in ${['', 'one step', 'two steps', 'three steps', 'four steps', 'five steps'][l.steps.length]}.</h2><p class="t-body">${esc(l.use[1])} on Sloosh. ${esc(l.use[2][0].toUpperCase() + l.use[2].slice(1))}.</p></div>
    <ol class="todo">${l.steps.map((s, i) => `<li><button type="button" aria-pressed="false" data-s="${i}"><i class="eye"></i><span>${esc(s)}</span></button></li>`).join('')}</ol>
    <div class="prac"><h3 class="t-title">Practice prompt</h3><p>${esc(l.practice)}</p>${button('copy', 'Copy it', { act: 'practice', variant: 'secondary' })}</div>
    <div class="prac"><h3 class="t-title">You’ve got it when</h3><p>${esc(l.check)}</p></div></section>
  ${l.n === 12 ? `<section class="fin"><h2 class="t-head">Five finishing jobs.</h2><ol class="list">${FINISH.map(([a, b]) => `<li><b>${a}</b><p>${b}</p></li>`).join('')}</ol></section>` : ''}
  <section class="wrong" data-theme="yellow"><h2 class="t-head">${esc(l.q)}</h2><p>${esc(l.a)}</p></section>
  <section class="again"><h2 class="t-head">Once more, with yours.</h2><div><p>${esc(l.again[0])}</p><p>${esc(l.again[1])}</p></div></section>
  <section class="full"><details><summary>The prompt that made this ${l.still ? 'picture' : 'film'}</summary><pre data-orig></pre>${button('copy', 'Copy all of it', { act: 'orig', variant: 'secondary' })}</details></section>
  <section class="after"><div class="after-t"><h2 class="t-head">${l.n === 24 ? 'That was the last one.' : 'Seen enough?'}</h2><div class="duo">${button('check', '', { act: 'done' })}</div></div><div class="row">${tile(next)}</div></section></article>`;

  /* the film */
  let p; if (!l.still) {
    p = player($('.stage', el), $('[data-strip]', el), l); bin.push(() => p.stop());
    const bs = $$('.look .picks button', el), mark = i => bs.forEach((b, j) => b.setAttribute('aria-pressed', i === j)); p.onfree = () => mark(-1);
    bs.forEach((b, i) => { b.onclick = () => { const on = b.getAttribute('aria-pressed') === 'true'; mark(on ? -1 : i); const [, a, z, rate = 1, mute] = plays[i]; p.part(on ? null : { a, b: z, rate, mute }); if (!on && innerWidth < 861) $('.stage', el).scrollIntoView({ block: 'start', behavior: calm.matches ? 'instant' : 'smooth' }); }; });
  } else {
    const img = $('.stage img', el), r = $('.slide input', el), mix = (a, b, t) => a + (b - a) * t;
    r.oninput = () => { const x = r.value / 100; r.style.setProperty('--v', x); if (l.n === 3) { img.style.transformOrigin = '88% 46%'; img.style.transform = `scale(${mix(1, 2.3, x)})`; return; } const z = Math.min(1, x / .25), y = Math.max(0, (x - .25) / .75); img.style.transformOrigin = `50% ${mix(4, 62, y)}%`; img.style.transform = `scale(${mix(1, 2.1, z)})`; };
  }
  /* the two prompts share one place, so nothing moves when you switch */
  const side = k => { $$('[data-v]', el).forEach(b => b.setAttribute('aria-pressed', b.dataset.v === k)); $$('[data-p]', el).forEach(d => { d.inert = d.dataset.p !== k; d.toggleAttribute('data-off', d.dataset.p !== k); }); }; side('strong');
  $('.v-t', el).onclick = e => { const b = e.target.closest('[data-v]'); if (b) side(b.dataset.v); };
  const redraw = agentButton($('[data-agent]', el), () => ask(l, filled(l))), b = blanks($('[data-blanks]', el), l, () => redraw());
  $('.todo', el).onclick = e => { const s = e.target.closest('[data-s]'); if (s) s.setAttribute('aria-pressed', s.getAttribute('aria-pressed') !== 'true'); };
  const D = $('[data-act=done]', el), paint = () => { const on = done.has(l.n); D.innerHTML = on ? `<i class="eye" data-on></i><span>Done. Undo it</span>` : `${icon('check')}<span>Mark it done</span>`; D.dataset.variant = on ? 'secondary' : 'default'; }; paint();
  let txt = ''; $('details', el).addEventListener('toggle', async e => { if (e.target.open && !txt) { txt = (await originals())[l.n - 1]; $('[data-orig]', el).textContent = txt; } });
  const act = { main: () => copy(plain), mine: () => copy(filled(l)), practice: () => copy(l.practice), orig: () => copy(txt), empty: () => b.empty(), add: () => { film.add(l, filled(l)); toast('Added to your film.', ['See it', () => { location.hash = '#film'; }]); }, done: () => { done.set(l.n, !done.has(l.n)); paint(); goOn(); } };
  el.onclick = e => { const k = e.target.closest('[data-act]')?.dataset.act; if (act[k]) act[k](); };
  bin.push(() => { el.onclick = null; });
  return () => bin.forEach(f => f());
}
