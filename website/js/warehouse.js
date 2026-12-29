/* The Warehouse: a brand's files and rules, in the brand's own look. Turn a rule off and every agent stops hearing it. */
import { $, $$, esc, icon, button, dialog, copy, store, media, toast, log } from './lib.js';
import { BRANDS, NAMES } from '../data/drop.js';
export const title = () => 'The Warehouse';
const nm = k => NAMES[k.slice(2)] || k;
export function render(el) {
  let b = BRANDS.find(x => x.k === store.get('brand')) || BRANDS[0], off = {}, more = {};
  const rules = () => [...(more[b.k] || []), ...b.rules], isOn = r => !off[b.k + r];
  const hears = () => `You are making work for ${b.name}.\n\n${rules().filter(isOn).map(r => '- ' + r).join('\n') || '- No rules yet. Ask before you guess.'}\n\nLook at the files in this Warehouse before you make anything.`;
  const list = () => { $('[data-rules]', el).innerHTML = rules().map((r, i) => `<li><label for="r${i}">${esc(r)}</label><button type="button" id="r${i}" data-slot="switch" role="switch" aria-label="${esc(r)}" aria-checked="${isOn(r)}" data-state="${isOn(r) ? 'checked' : 'unchecked'}" data-rule="${i}"><span data-slot="switch-thumb"></span></button></li>`).join(''); $('[data-hears]', el).textContent = hears(); };
  const draw = () => {
    el.innerHTML = `<div class="wh" data-brand="${b.k}"><section class="wh-h"><div class="wh-t"><div class="j-brands" role="group" aria-label="Pick a brand">${BRANDS.map(x => `<button type="button" data-b="${x.k}" aria-pressed="${x === b}">${x.short}</button>`).join('')}</div><h1 class="t-shout" tabindex="-1">${b.name}</h1><p class="t-title">Their files, their rules, their look.</p></div><img src="${media(b.cover)}.webp" alt=""></section>
      ${b.folders.map(([n, l]) => `<section class="wh-f"><h2 class="t-head">${n}</h2><div>${l.map(k => `<button type="button" data-file="${k}"><span class="pic" style="--r:.8"><img src="${media(k)}.webp" alt="" loading="lazy"></span><b>${nm(k)}</b></button>`).join('')}</div></section>`).join('')}
      <section class="wh-r"><div><h2 class="t-head">Say it once.</h2><ul data-rules></ul><form data-add><label class="vh" for="wh-n">Add a rule</label><input id="wh-n" data-slot="input" maxlength="60" placeholder="Never use the word premium" autocomplete="off">${button('check', 'Add the rule', { size: 'xl' }).replace('type="button"', 'type="submit"')}</form></div>
      <div class="wh-a"><h2 class="t-head">Every agent hears it.</h2><div class="msg"><pre data-hears tabindex="0" aria-live="polite"></pre></div>${button('copy', 'Copy it', { attrs: 'data-cp', size: 'xl', variant: 'outline' })}</div></section></div>`; list();
  };
  const press = e => {
    const x = e.target.closest('button'); if (!x) return;
    if (x.dataset.b) { b = BRANDS.find(y => y.k === x.dataset.b); store.set('brand', b.k); draw(); $(`[data-b="${b.k}"]`, el).focus({ preventScroll: true }); log('brand', { k: b.k }); }
    if (x.dataset.rule) { const i = +x.dataset.rule, r = rules()[i]; off[b.k + r] = isOn(r); list(); $('#r' + i, el).focus(); }
    if ('cp' in x.dataset) copy(hears());
    if (x.dataset.file) { const k = x.dataset.file, say = `Use "${nm(k)}" from the ${b.name} Warehouse. Match its light and its framing.`; const d = dialog(`<div class="wh-d"><img src="${media(k)}.webp" alt="${esc(nm(k))}"><div><h2 class="t-head">${nm(k)}</h2><div class="duo">${button('copy', 'Make more like it', { attrs: 'data-like' })}</div></div></div><button type="button" data-slot="dialog-close" data-act="close" aria-label="Close">${icon('x')}</button>`, { theme: 'dark', label: nm(k) }); d.dataset.brand = b.k; $('[data-like]', d).onclick = () => copy(say, 'Copied. Paste it in your chat.'); }
  };
  const add = e => { e.preventDefault(); const i = $('#wh-n', el), v = i.value.trim(); if (!v) return i.focus(); if (rules().includes(v)) return toast('You said that already.'); (more[b.k] ??= []).unshift(v); i.value = ''; list(); i.focus(); };
  el.addEventListener('click', press); el.addEventListener('submit', add); draw();
  return () => { el.removeEventListener('click', press); el.removeEventListener('submit', add); };
}
