/* Right after signing up, once: one film made of seven, that you can scrub. Then two ways on. */
import { $, $$, icon, button, by, listen, critter } from './bits.js';
import { store, calm, clock } from '../../js/lib.js';
import { S } from './desk.js';
/* wide film and second it starts at, tall film and second, words, and the idea it leaves in the studio */
const SHOTS = [
  { w: ['race', 11.5], t: ['anime', 0], say: 'Say it. See it.', idea: 'A toy car race through a city, until a giant robot wakes up.', go: 'video' },
  { w: ['granny', 9.6], t: ['pool', 3], say: 'Make it silly.', idea: 'A granny who fights off ninjas without spilling her tea.', go: 'video' },
  { w: ['jazz', 3.2], t: ['clay', 5], say: 'Any look you like.', idea: 'A jazz club, cut out of coloured paper.', go: 'image' },
  { w: ['moto', 6], t: ['serum', 0], say: 'Your thing, in it.', idea: 'My product, on set, in soft morning light. One slow turn.', go: 'image' },
  { w: ['lamp', 6], t: ['freeze', 1], say: 'Same face, every shot.', idea: 'A girl with red hair and a yellow scarf, on a bridge at night.', go: 'video' },
  { w: ['portal', 13], t: ['ferry', 5], say: 'One idea, a whole film.', idea: 'A man with a red suitcase runs through a different door into a different film.', go: 'video' }
];
const LEN = 4.2, ALL = SHOTS.length * LEN;
export function render(el) {
  const tall = matchMedia('(max-width:860px)').matches, end = S.sim() === 'end'; let t = 0, on = false, drag = false, raf = 0, last = 0, cur = -1, best = 0, gone = false, loud = false; store.set('welcomed', 1);
  const src = s => tall ? s.t : s.w, busy = $$('.top,.tabs,.foot'); busy.forEach(x => { x.inert = true; });
  const reel = () => {
    el.innerHTML = `<div class="ac-reel"><h1 class="vh" tabindex="-1">What you can do with Sloosh</h1><div class="ac-films" data-do="play" role="button" tabindex="0" aria-label="Play or pause">${SHOTS.map(s => `<video src="media/${src(s)[0]}.mp4#t=${src(s)[1]}" poster="media/${src(s)[0]}.webp" muted playsinline preload="auto"></video>`).join('')}</div>
      <div class="ac-band" data-theme="yellow"><p class="t-shout" aria-live="polite"></p><div class="ac-ctl">${button('next', 'Skip', { variant: 'ghost', attrs: 'data-do="skip"' })}</div>
      <div class="ac-scrub" role="slider" tabindex="0" aria-label="Move through the film" aria-valuemin="0" aria-valuemax="${Math.round(ALL)}">${SHOTS.map((s, i) => `<i style="background-image:url(media/${src(s)[0]}.webp)" data-i="${i}"></i>`).join('')}<b></b></div></div></div>`;
    const bar = $('.ac-scrub', el), at = e => { const r = bar.getBoundingClientRect(); return Math.max(0, Math.min(ALL - .01, (e.clientX - r.left) / r.width * ALL)); };
    bar.addEventListener('pointerdown', e => { drag = true; bar.setPointerCapture(e.pointerId); to(at(e)); }); bar.addEventListener('pointermove', e => drag && to(at(e)));
    for (const x of ['pointerup', 'pointercancel']) bar.addEventListener(x, () => { if (!drag) return; drag = false; best = cur; play(on); });
    /* pulling the picture itself scrubs too */
    const f = $('.ac-films', el); let x0 = 0, t0 = 0, moved = false; f.addEventListener('pointerdown', e => { x0 = e.clientX; t0 = t; moved = false; f.setPointerCapture(e.pointerId); }); f.addEventListener('pointermove', e => { if (!f.hasPointerCapture(e.pointerId)) return; const d = e.clientX - x0; if (!moved && Math.abs(d) < 8) return; moved = drag = true; to(Math.max(0, Math.min(ALL - .01, t0 - d / innerWidth * LEN * 1.6))); });
    f.addEventListener('pointerup', () => { if (moved) { drag = false; best = cur; play(on); } }); f.addEventListener('click', e => { if (moved) { e.stopPropagation(); moved = false; } }, true);
    to(0); play(!calm.matches);
  };
  const seek = (v, x) => { if (v.seeking) { v._next = x; v.onseeked = () => { const n = v._next; v._next = null; v.onseeked = null; if (n != null && Math.abs(n - v.currentTime) > .05) v.currentTime = n; }; } else if (Math.abs(v.currentTime - x) > .05) v.currentTime = x; };
  function to(v, force = true) {
    t = v; const i = Math.min(SHOTS.length - 1, Math.floor(t / LEN)), l = $$('video', el), s = src(SHOTS[i]); if (!l.length) return;
    if (i !== cur) { cur = i; l.forEach((x, n) => { x.classList.toggle('on', n === i); if (n !== i) x.pause(); }); $('.ac-band p', el).textContent = SHOTS[i].say; $$('.ac-scrub i', el).forEach((x, n) => x.toggleAttribute('data-on', n === i)); seek(l[i], s[1] + t % LEN); if (on && !drag) l[i].play().catch(() => {}); } else if (force) seek(l[i], s[1] + t % LEN);
    const b = $('.ac-scrub', el); b.style.setProperty('--x', t / ALL); b.setAttribute('aria-valuenow', Math.round(t)); b.setAttribute('aria-valuetext', `${SHOTS[i].say} ${clock(t)}`);
  }
  function play(v) { on = v; $('.ac-reel', el)?.toggleAttribute('data-still', !on); const f = $$('video', el)[cur]; on ? f?.play().catch(() => {}) : f?.pause(); cancelAnimationFrame(raf); last = 0; if (on) raf = requestAnimationFrame(tick); }
  function tick(now) { if (gone || !on) return; const d = last ? Math.min(.1, (now - last) / 1000) : 0; last = now; if (!drag && $$('video', el)[cur]?.readyState > 1) { const n = t + d; if (n >= ALL) return finish(); to(n, false); } raf = requestAnimationFrame(tick); }
  function finish() {
    on = false; cancelAnimationFrame(raf); const s = SHOTS[best]; busy.forEach(x => { x.inert = false; });
    el.innerHTML = `<section class="ac-stop ac-turn" data-theme="yellow"><div><h1 class="t-shout" tabindex="-1">Your turn.</h1><p class="t-title">“${s.idea}”</p><div class="duo">${button('wand', 'Show me how', { href: `#studio/${s.go}?text=${encodeURIComponent(s.idea)}` })}${button('hand', 'I’ll do it myself', { href: '#home', variant: 'outline' })}${by('again', 'Watch again', 'again', { variant: 'ghost' })}</div></div>${critter('cat-go')}</section>`; $('h1', el).focus({ preventScroll: true });
  }
  const key = e => { if (!$('.ac-reel', el)) return; const go = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (go) { e.preventDefault(); to(Math.max(0, Math.min(ALL - .01, e.shiftKey ? (cur + go) * LEN : t + go * .5))); best = cur; } else if (e.key === 'Escape') { e.preventDefault(); finish(); } else if (e.key === ' ' && !/BUTTON/.test(e.target.tagName) || e.key === 'Enter' && e.target.matches('.ac-films')) { e.preventDefault(); play(!on); } };
  addEventListener('keydown', key);
  listen(el, { press: { play: () => play(!on), skip: finish, again: () => { cur = -1; t = 0; busy.forEach(x => { x.inert = true; }); reel(); $('.ac-scrub', el).focus({ preventScroll: true, focusVisible: false }); } } });
  end ? finish() : reel(); if (S.sim() === 'paused') play(false);
  return () => { gone = true; cancelAnimationFrame(raf); removeEventListener('keydown', key); busy.forEach(x => { x.inert = false; }); };
}
