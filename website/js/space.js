/* A Space, opened: the work large, two buttons, and the steps as a filmstrip you can drag. */
import { $, esc, icon, button, round, credits, log } from './lib.js';
import { find, like, SPACES } from './spaces.js';
import { runOf, price } from '../data/plans.js';
import { agentButton, handOff, request } from './agent.js';
import * as run from './run.js';
import * as films from './films.js';
import { row } from './feed.js';
import { film } from './timeline.js';
import { openRun } from './run-dialog.js';

export const title = k => find(k)?.name || 'Not here';
const tidy = t => { t = t.match(/^[^.]*?\.(?=\s|$)/)?.[0] || t; t = t.replace(/\b(?!VHS|CGI|CRT|RGB)[A-Z]{3,}\b/g, w => w[0] + w.slice(1).toLowerCase()); return t[0].toUpperCase() + t.slice(1); };
/* what the strip under a picture says, in the order you do it */
const stepsOf = (s, r) => s.type === 'post' ? [...r.steps, r.get] : s.type === 'space' ? [...(r.give || []), r.get].filter(Boolean) : (r.keys || []).map(tidy);

export function render(el, k) {
  const s = find(k);
  if (!s) { el.innerHTML = `<div class="nil" data-theme="yellow"><h1 class="t-shout" tabindex="-1">Gone.</h1><p class="t-title">There’s nothing at this address.</p>${button('eye', 'See the work', { href: '#home' })}</div>`; return; }
  log('open_space', { k }); const what = runOf(s), cost = price(what), onlyChat = s.drop === '3d' ? 'chatgpt' : '';
  el.style.setProperty('--r', s.r);
  el.innerHTML = `<div class="open${s.r < 1.2 ? ' tall' : ''}"><div class="stage"><div class="pic">${s.film ? `<video src="media/${s.m}.mp4" poster="media/${s.m}.webp" muted loop playsinline aria-label="${esc(s.name)}"></video>` : `${s.type === 'post' ? `<a class="on-x" href="https://x.com/${esc(s.at)}/status/${esc(s.id)}" target="_blank" rel="noopener" aria-label="Watch on X">` : ''}<img src="media/${s.m}.webp" alt="${s.type === 'post' ? `Post by @${esc(s.at)} on X` : esc(s.name)}">${s.type === 'post' ? '</a>' : ''}`}</div></div>
    <aside class="rail"><div class="rail-t">${round('back', 'Back', 'back')}<p class="by">${s.type === 'post' ? `<a href="https://x.com/${esc(s.at)}/status/${esc(s.id)}" target="_blank" rel="noopener">${esc(s.who)} on X${icon('out')}</a>` : `Made by ${esc(s.by)}`}</p></div>
      <div class="rail-m"><h1 tabindex="-1">${esc(s.name)}</h1><p class="t-body">${esc(s.line)}</p>${s.model ? `<p class="t-small">${esc(s.model)}${s.film ? `, ${Math.round(s.len || s.secs)} seconds` : ''}</p>` : ''}</div>
      <div class="duo"><div data-run></div><div data-agent></div></div></aside></div>
    <section class="steps" aria-label="How it was made"></section>
    <section class="more"><h2 class="t-head">Seen anything else?</h2><div class="rows">${row(pickRow(like(s)))}</div></section>`;
  const steps = $('.steps', el), off = []; let recipe = {}, reel = null, gone = false;
  if (s.film) { reel = film($('.stage', el), steps, s); off.push(reel.stop); }
  import('../data/recipes.js').then(m => {
    if (gone) return; recipe = m.default[k] || {}; const l = stepsOf(s, recipe), list = l.length ? `<ol class="list">${l.map((t, i) => `<li${(s.type === 'post' || s.type === 'space') && i === l.length - 1 ? ' class="got"' : ''}><b>${esc(t)}</b></li>`).join('')}</ol>` : '';
    if (reel) reel.steps(recipe, list); else steps.innerHTML = list;
  });
  /* the two buttons */
  const go = a => handOff(a, request(s, recipe), { k }), box = $('[data-run]', el);
  const draw = () => {
    if (!what) { box.innerHTML = s.type === 'space' ? button('play', 'Run on Sloosh', { href: 'https://sloosh.ai/spaces' }) : ''; return; }
    const j = run.get(k); box.innerHTML = /queued|making/.test(j.state) ? button('eye', 'Making it', { end: `<b class="n">${Math.round((j.p || 0) * 100)}%</b>` }) : j.state === 'done' ? button('check', 'See what you made') : button('play', 'Run on Sloosh', { end: `<b class="n">${credits(cost)}</b>` });
    $('button', box).onclick = () => openRun(s, recipe);
  };
  draw(); off.push(run.on(j => j.k === k && draw())); agentButton($('[data-agent]', el), { only: onlyChat, variant: box.innerHTML ? 'outline' : 'default', go });
  films.sleep(false); films.watch($('.more', el));
  /* left and right walk to the next piece of work */
  const key = e => { if (!/^Arrow(Left|Right)$/.test(e.key) || e.target.closest?.('[role=slider],input,dialog,[popover]')) return; const i = SPACES.indexOf(s); location.hash = 'space/' + SPACES[(i + (e.key === 'ArrowRight' ? 1 : -1) + SPACES.length) % SPACES.length].k; };
  addEventListener('keydown', key); off.push(() => removeEventListener('keydown', key));
  /* coming back from signing up, with a run waiting */
  const resume = () => { if (run.waiting() === k && run.member()) { run.wait(''); setTimeout(() => gone || openRun(s, recipe), 300); } };
  resume(); addEventListener('sloosh:resume', resume); off.push(() => removeEventListener('sloosh:resume', resume));
  return () => { gone = true; films.forget(el); off.forEach(f => f()); };
}
/* enough of the nearest pieces to fill one row */
const pickRow = l => { const out = []; let n = 0; for (const t of l) { if (n + t.r > 4.2) continue; out.push(t.k); n += t.r; if (n > 3.2) break; } return out; };
