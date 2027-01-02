/* One idea at page size: the same card, words and button as on home, then how it was made, then a row like it. */
import { $, esc, button, round, credits, toast, log } from './lib.js';
import { SPACES, find, like, canMake, title as nameOf } from './spaces.js';
import { agentButton, handOff, request } from './agent.js';
import * as S from '../app/state.js';
import * as films from './films.js';
import { mount } from './idea.js';
import { row } from './feed.js';
import { film } from './timeline.js';

export const title = k => find(k) ? nameOf(find(k)) : 'Not here';
const tidy = t => { t = t.match(/^[^.]*?\.(?=\s|$)/)?.[0] || t; t = t.replace(/\b(?!VHS|CGI|CRT|RGB)[A-Z]{3,}\b/g, w => w[0] + w.slice(1).toLowerCase()); return t[0].toUpperCase() + t.slice(1); };
/* what was done, in order. The last line of some says what comes out */
const stepsOf = r => r.steps || r.give ? [...(r.steps || r.give), r.get].filter(Boolean) : (r.keys || []).map(tidy);
/* ideas that need a file first have their own page to put it on */
const ADD = { 'doc-film': 'Add your document', 'retro-video': 'Add your clip' };

/* Two kinds that Make it for me can't make keep the card and get a button of their own. */
function ownButton(dock, s, off) {
  if (!s.form) return agentButton(dock, { only: s.drop === '3d' ? 'chatgpt' : '', variant: 'default', word: 'Make it in', go: a => handOff(a, request(s, off.recipe), { k: s.k }) || toast('Your browser stopped the new tab.') });
  /* like everywhere else, the price is on the button once someone is in */
  let cost = 0; const draw = l => { const live = l && ['waiting', 'making', 'asking'].includes(l.state), done = l && ['done', 'partial'].includes(l.state); dock.innerHTML = `${live || done ? button('', live ? 'See how it’s going' : 'Open it', { href: '#run/' + l.id }) : ''}${button('', live || done ? 'Make another' : ADD[s.k] || 'Add your photo', { href: '#spaces/open/' + s.k, variant: live || done ? 'outline' : 'default', end: cost && S.signedIn() ? `<b class="n">${credits(cost)}</b>` : '' })}`; };
  draw(); Promise.all([import('../app/spaces/engine.js'), import('../app/spaces/data.js')]).then(([R, D]) => { if (off.gone) return; const x = D.find(s.k); cost = x ? D.price(x, D.defaults(x)) : 0; /* the number its own form starts on */ const now = () => draw(S.signedIn() && R.lastOf(s.k)); now(); off.push(R.on(now), S.on('user', now)); });
}

export function render(el, k) {
  const s = find(k);
  if (!s) { el.innerHTML = `<div class="nil"><h1 class="t-head" tabindex="-1">That one isn’t here.</h1>${button('', 'See everything', { href: '#home' })}</div>`; return; }
  log('open_space', { k }); const off = []; off.recipe = {};
  el.innerHTML = `<div class="open" style="--r:${s.r}"${s.type === 'post' ? ' data-post' : ''}>${round('back', 'Back', 'back')}<div class="idea"></div></div>
    <section class="steps" hidden><header><h2 class="t-title">How it was made</h2><div class="steps-c"></div></header><div class="steps-b"></div></section>
    <section class="more"><h2 class="t-title">More like this</h2><div class="rows">${row(pickRow(like(s).filter(t => canMake(t) || s.type === 'tech' && t.type === 'tech')))}</div></section>`;
  const idea = $('.idea', el), steps = $('.steps', el);
  off.push(mount(idea, s, { at: 'page' }).off); if (s.form || s.type === 'tech') ownButton($('.device-dock', idea), s, off);
  /* every page has one h1 to land on */
  if (!$('h1', idea)) idea.insertAdjacentHTML('afterbegin', `<h1 class="vh" tabindex="-1">${esc(nameOf(s))}</h1>`);
  import('../data/recipes.js').then(m => {
    if (off.gone) return; const r = off.recipe = m.default[k] || {}, l = stepsOf(r), got = r.get ? l.length - 1 : -1, list = l.length ? `<ol class="list">${l.map((t, i) => `<li${i === got ? ' class="got"' : ''}><b>${esc(t)}</b></li>`).join('')}</ol>` : '', box = $('.steps-b', el), v = $('.device-card video', idea), strip = v && s.type !== 'post' && !s.done && r.strip;
    steps.hidden = !(r.shots || list || strip); if (steps.hidden) return;
    /* the strip is the whole film, so the card stops playing the short copy and plays that */
    if (strip) { const reel = film(v, box, s, $('.steps-c', el)); reel.steps(r, list); off.push(reel.stop); } else box.innerHTML = list || `<ol class="list">${r.shots.map(x => `<li><b>${esc(x[1])}</b></li>`).join('')}</ol>`;
  });
  films.sleep(false); films.watch($('.more', el));
  /* left and right walk to the next idea without adding steps to Back */
  const key = e => { if (!/^Arrow(Left|Right)$/.test(e.key) || e.metaKey || e.ctrlKey || e.altKey || e.target.closest?.('[role=slider],[role=menu],input,textarea,select,video,dialog,[popover]') || $('dialog[open]')) return; const i = SPACES.indexOf(s), n = SPACES[(i + (e.key === 'ArrowRight' ? 1 : -1) + SPACES.length) % SPACES.length].k; history.replaceState(history.state, '', '#space/' + n); dispatchEvent(new HashChangeEvent('hashchange')); };
  addEventListener('keydown', key); off.push(() => removeEventListener('keydown', key));
  return () => { off.gone = true; films.forget(el); off.forEach(f => f()); };
}
/* enough of the nearest ideas to fill one row */
const pickRow = l => { const out = []; let n = 0; for (const t of l) { if (n + t.r > 4.2) continue; out.push(t.k); n += t.r; if (n > 3.2) break; } return out; };
