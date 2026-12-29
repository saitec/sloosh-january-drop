/* Shell: one screen a brand and its company share. Only one side has its eyes open, and that side has the work. */
import { $, $$, esc, button, media, log } from './lib.js';
import { TEAMS } from '../data/drop.js';
export const title = () => 'Shell';
export function render(el, arg) {
  let t = TEAMS.find(x => x.k === arg) || TEAMS[0], at = 0, v = 1, turn = 'brand', asking = false, learned = [], yes = 0;
  const side = (who, name, inner) => `<section class="sh-s" data-side="${who}" data-on="${turn === who}" data-theme="${turn === who ? 'yellow' : 'light'}"><h2 class="t-head"><i class="lids" aria-hidden="true"></i>${name}</h2><p class="t-title">${turn === who ? 'Your turn.' : 'Asleep.'}</p><div class="duo">${turn === who ? inner : ''}</div></section>`;
  const draw = focus => {
    const w = t.work[at], done = !w;
    const brand = asking ? `<p class="t-title">What’s off?</p>${t.why.map(([n], i) => button('x', n, { attrs: `data-why="${i}"`, variant: 'outline', size: 'xl' })).join('')}` : button('check', 'Say yes', { attrs: 'data-yes', size: 'xl' }) + button('back', 'Send it back', { attrs: 'data-back', variant: 'outline', size: 'xl' });
    el.innerHTML = `<div class="sh"><header class="sh-h" data-theme="light"><h1 class="t-title" tabindex="-1">${t.job}</h1><div class="sh-t" role="group" aria-label="Pick a company">${TEAMS.map(x => `<button type="button" data-t="${x.k}" aria-pressed="${x === t}">${x.name}</button>`).join('')}</div></header>
      ${done ? `<div class="nil" data-theme="yellow"><p class="t-shout">All yes.</p><p class="t-title">${learned.length ? 'And it knows you better now.' : 'You sent nothing back. Suspicious.'}</p><img class="critter" src="kit/critters/cat-rest.webp" alt="">${button('again', 'Start over', { attrs: 'data-over' })}</div>`
      : `<div class="sh-m">${side('brand', 'Northwind', brand)}<figure class="sh-w" data-theme="light" data-turn="${turn}">${w[0] ? `<img src="${media(w[0])}.webp" alt="${esc(w[1])}">` : `<p class="t-head">${esc(w[1])}</p>`}<figcaption class="t-title">${esc(w[1])}, take ${v}</figcaption></figure>${side('team', t.name, button('wand', 'Fix it and share', { attrs: 'data-fix', size: 'xl' }))}</div>`}
      <footer class="sh-f" data-theme="dark"><h2 class="t-title">${learned.length ? 'What it learned' : 'Send something back. It learns.'}</h2>${learned.length ? `<ul>${learned.map(r => `<li class="t-head">${r}</li>`).join('')}</ul>` : ''}</footer></div>`;
    if (focus) $(focus, el)?.focus({ preventScroll: true });
  };
  const press = e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.t) { t = TEAMS.find(x => x.k === d.t); at = 0; v = 1; turn = 'brand'; asking = false; learned = []; draw(`[data-t="${d.t}"]`); }
    if ('yes' in d) { yes++; at++; v = 1; asking = false; draw('[data-yes],[data-over]'); }
    if ('back' in d) { asking = true; draw('[data-why]'); }
    if (d.why) { const r = t.why[+d.why][1]; if (!learned.includes(r)) learned.unshift(r); asking = false; turn = 'team'; log('shell_back', { r }); draw('[data-fix]'); }
    if ('fix' in d) { v++; turn = 'brand'; draw('[data-yes]'); }
    if ('over' in d) { at = 0; v = 1; learned = []; draw('[data-yes]'); }
  };
  el.addEventListener('click', press); draw(); return () => el.removeEventListener('click', press);
}
