/* The tools and the apps. The three tools can be tried right here: drag across the picture. */
import { $, $$, esc, button, icon, log } from './lib.js';
import { FEATURES, TOOLS, QUICK } from '../data/apps.js';
export const title = () => 'Create';
const out = (a, ic, text, more = {}) => button(ic, text, { href: a.to || a.url, attrs: `data-app="${a.k || esc(a.name)}"`, ...more });
const tool = t => `<article class="tool" id="${t.k}"><div class="cmp" style="--x:50%"><img src="media/${t.after}.webp" alt="After"${t.colours ? ` style="background:${t.colours[0]}"` : ''}><img class="b4" src="media/${t.before}.webp" alt="Before"><i aria-hidden="true">${icon('eye')}</i><input type="range" min="0" max="100" value="50" aria-label="${t.name}: drag from before to after"></div>
  <div class="tool-t"><h2 class="t-head">${t.name}</h2><p class="t-body">${t.line}</p>${t.colours ? `<div class="dots" role="group" aria-label="Background">${t.colours.map((c, i) => `<button type="button" style="--c:${c}" data-c="${c}" aria-label="Colour ${i + 1}" aria-pressed="${!i}"></button>`).join('')}</div>` : ''}${out(t, 'out', 'Try it', { variant: 'secondary' })}</div></article>`;
export function render(el) {
  el.innerHTML = `<header class="hd" data-theme="yellow"><h1 class="t-shout" tabindex="-1">Go on.<br>Touch it.</h1><img class="critter" src="kit/critters/cat-settle.webp" alt=""></header>
    <div class="tools">${TOOLS.map(tool).join('')}</div>
    <section class="feats"><h2 class="t-head">Make something bigger</h2><div class="rows">${[FEATURES.slice(0, 2), FEATURES.slice(2, 4), FEATURES.slice(4)].map(r => `<div class="row" style="--sum:${r.reduce((n, a) => n + a.r, 0).toFixed(3)}">${r.map(a => `<article class="t feat" style="--r:${a.r}"><span class="pic"><img src="media/app-${a.k}.webp" alt="" loading="lazy"></span><div><h3 class="t-title">${a.name}</h3><p class="t-body">${a.line}</p>${out(a, 'wand', a.first, { size: 'default', variant: 'secondary' })}</div></article>`).join('')}</div>`).join('')}</div></section>
    <section class="quick"><h2 class="t-head">One quick job</h2><div>${QUICK.map(a => `<a href="${a.to || a.url}"${a.to ? '' : ' target="_blank" rel="noopener"'} data-app="${esc(a.name)}">${esc(a.name)}${icon('out')}</a>`).join('')}</div></section>`;
  el.addEventListener('input', e => { const c = e.target.closest('.cmp'); if (c) c.style.setProperty('--x', e.target.value + '%'); });
  el.addEventListener('click', e => {
    const a = e.target.closest('[data-app]'); if (a) log('app_open', { k: a.dataset.app });
    const d = e.target.closest('[data-c]'); if (d) { $('img', d.closest('.tool')).style.background = d.dataset.c; $$('[data-c]', d.parentElement).forEach(x => x.setAttribute('aria-pressed', x === d)); }
  });
}
