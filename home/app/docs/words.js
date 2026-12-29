/* About, and the rules in plain words. */
import { $, $$, icon, button, critter, store, toast, calm } from '../../js/lib.js';
import * as S from '../state.js';
import { toggle, flip } from '../ui.js';
import { LEGAL } from './data/legal.js';
import { fmt, slug } from './text.js';
import { yellow, loading } from './docs.js';
export function render(el, arg, name) { if (S.sim() === 'loading') { el.innerHTML = loading(); return; } return name === 'about' ? about(el) : legal(el, arg); }

/* ---- about: a small game about taste, then who does what ---- */
const PAIRS = [['tool-light-0', 'tool-light'], ['w-turntable', 'w-ad-muddy'], ['w-bottle', 'w-kidrain'], ['w-sun', 'w-tent-lake']];
const SAID = ['Good eye.', 'Bold.', 'We’d have picked that.', 'See? You didn’t even think.'];
function about(el) {
  let n = 0, busy = false, t;
  el.innerHTML = `<section class="wh-hero ab-top" data-theme="yellow"><h1 class="t-shout" tabindex="-1">Anyone can make anything now.</h1><p class="t-title">So what’s worth making?</p>${critter('cat-shy')}</section>
  <section class="ab-game a-page"><h2 class="t-head" role="status"></h2><div></div></section>
  <section class="ab-say" data-theme="light"><p class="t-head">That’s taste. A machine can make a thousand. Somebody still has to point at one.</p><p class="t-head">Sloosh is for the somebody.</p></section>
  <section class="ab-two"><div data-theme="yellow"><h2 class="t-shout">The tool.</h2><p class="t-title">Every good model. Work that’s already good, ready to run. A memory for your brand. It lives in your agent, too.</p>${button('wand', 'Make something', { href: '#create' })}</div>
  <div><h2 class="t-shout">The people.</h2><p class="t-title">The School teaches people to do this for a living. The best of them come and sit with your team.</p><div class="duo">${button('hand', 'Hire a creative', { href: '#hire', variant: 'secondary' })}${button('cap', 'See the School', { href: '#school', variant: 'secondary' })}</div></div></section>
  <section class="a-page ab-how"><h2 class="t-head">How we work</h2><ol>${[['Show the price first', 'It’s on the button. Before you press it, never after.'], ['Give credits back', 'If it breaks, you don’t pay for it.'], ['Ask people first', 'Faces, voices and work belong to someone.'], ['Say when it isn’t us', 'If another tool suits you better, [we’ll tell you](#vs).']].map(([a, b]) => `<li><b class="t-title">${a}</b><p>${fmt(b)}</p></li>`).join('')}</ol><p class="t-title ab-hi">Say hello. <a href="#docs/support">A person writes back.</a></p></section>`;
  const q = $('.ab-game h2', el), g = $('.ab-game>div', el), show = () => { const over = n >= PAIRS.length; q.textContent = over ? 'You’ve got it. You always had it.' : n ? SAID[n - 1] : 'Quick. Which one?'; g.className = over ? 'ab-over' : 'ab-pair'; g.innerHTML = over ? `${PAIRS.map((p, i) => `<img src="media/${p[picked[i]]}.webp" alt="One you picked">`).join('')}${button('again', 'Go again', { act: 'again', variant: 'secondary' })}` : PAIRS[n].map((m, i) => `<button type="button" data-p="${i}" aria-label="Pick the ${i ? 'right' : 'left'} one"><img src="media/${m}.webp" alt="" draggable="false"></button>`).join(''); }, picked = [];
  g.addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (e.target.closest('[data-act=again]')) { n = 0; picked.length = 0; show(); return; } if (!b || busy) return; busy = true; picked.push(+b.dataset.p); b.dataset.on = ''; const had = document.activeElement === b; t = setTimeout(() => { n++; busy = false; show(); if (had) (g.querySelector('button'))?.focus({ preventScroll: true }); }, calm.matches ? 0 : 420); }); show();
  const end = yellow(el, '.ab-top'); return () => { clearTimeout(t); end?.(); };
}

/* ---- the rules ---- */
function legal(el, arg) {
  const k = LEGAL[arg] ? arg : 'terms', d = LEGAL[k]; if (arg && !LEGAL[arg]) { location.replace('#legal/terms'); return; }
  el.innerHTML = `<div data-theme="light" class="lg"><nav class="a-tabs" aria-label="The rules">${Object.entries(LEGAL).map(([n, x]) => `<a href="#legal/${n}"${n === k ? ' aria-current="page"' : ''}>${x.name}</a>`).join('')}</nav>
  <header><h1 class="t-shout" tabindex="-1">${d.name}</h1><p class="t-title">${d.line}</p><p class="t-body">This is the plain version. <a href="${d.url}" target="_blank" rel="noopener">The full text</a> is the one that counts. From ${d.at}.</p></header>
  ${k === 'cookies' ? `<div class="lg-set">${toggle('c-need', 'Needed', true, 'aria-disabled="true"')}${toggle('c-count', 'Counting visits', store.get('cookies-count', false))}</div>` : ''}
  <div class="lg-l">${d.parts.map(([a, b, c]) => `<section id="${slug(a)}"><h2 class="t-title">${a}</h2><p class="t-head">${b}</p><p class="lg-more">${fmt(c)}</p></section>`).join('')}</div>
  <footer>${button('mail', 'Ask us about it', { href: '#docs/support?ask=' + encodeURIComponent(`About ${d.name.toLowerCase()}: `) })}</footer></div>`;
  el.addEventListener('click', e => { const b = e.target.closest('[role=switch]'); if (!b) return; if (b.id === 'c-need') { toast('Those have to stay on.'); return; } store.set('cookies-count', flip(b)); toast(b.getAttribute('aria-checked') === 'true' ? 'Counting is on.' : 'Counting is off.'); });
}
