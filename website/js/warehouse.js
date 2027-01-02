/* Your brand: your website, your rules and what every agent hears. Under it, three made-up brands show what a full one looks like. */
import { $, esc, icon, button, dialog, copy, store, media, toast, log } from './lib.js';
import { BRANDS, NAMES } from '../data/drop.js';
import * as S from '../app/state.js';
import * as D from '../app/account/desk.js';
export const title = () => 'Your brand';
const nm = k => NAMES[k.slice(2)] || k;
/* the same reading of a website as the door's: no https, no www, nothing after the name */
const clean = v => v.trim().toLowerCase().replace(/^[a-z]+:\/\//, '').replace(/^www\./, '').replace(/[/?#].*$/, '');
export function render(el) {
  let b = BRANDS.find(x => x.k === store.get('brand')) || BRANDS[0], edit = false;
  /* [words, on]. Kept with the account. */
  const rules = () => D.get('rules', []), save = l => D.set('rules', l);
  const hears = () => `You are making work for ${S.site() || 'my brand'}.\n\n${rules().filter(r => r[1]).map(r => '- ' + r[0]).join('\n') || 'Ask before you guess.'}`;
  const list = () => { $('[data-rules]', el).innerHTML = rules().map(([r, on], i) => `<li><label for="r${i}">${esc(r)}</label><button type="button" id="r${i}" data-slot="switch" role="switch" aria-label="${esc(r)}" aria-checked="${!!on}" data-state="${on ? 'checked' : 'unchecked'}" data-rule="${i}"><span data-slot="switch-thumb"></span></button></li>`).join(''); $('[data-hears]', el).textContent = hears(); };
  const head = () => { const site = S.site(), ask = edit || !site; $('.yb-h', el).innerHTML = `<h1 class="t-shout" tabindex="-1">${esc(site || 'Your brand')}</h1><p class="t-body">${site ? 'Your files, your rules, your look. This is a preview, so we haven’t read your website.' : 'Where do you sell? This is a preview, so we won’t read your website.'}</p>
    ${ask ? `<form data-site novalidate><label class="vh" for="wh-s">Your website</label><input id="wh-s" data-slot="input" inputmode="url" autocomplete="url" autocapitalize="off" spellcheck="false" placeholder="yourbrand.com" value="${esc(site)}">${button('check', 'Save', { variant: 'secondary' }).replace('type="button"', 'type="submit"')}</form>` : button('pen', 'Change website', { attrs: 'data-edit', variant: 'secondary', size: 'default' })}`; };
  const example = () => { $('.wh', el).outerHTML = `<div class="wh" data-brand="${b.k}"><section class="wh-h"><div class="wh-t"><h2 class="t-shout">${b.name}</h2><p class="t-title">An example. Not a real brand.</p></div><img src="${media(b.cover)}.webp" alt="" loading="lazy"></section>
      ${b.folders.map(([n, l]) => `<section class="wh-f"><h2 class="t-head">${n}</h2><div>${l.map(k => `<button type="button" data-file="${k}"><span class="pic" style="--r:.8"><img src="${media(k)}.webp" alt="" loading="lazy"></span><b>${nm(k)}</b></button>`).join('')}</div></section>`).join('')}
      <section class="wh-eg-r"><h2 class="t-head">Rules</h2><ul>${b.rules.map(r => `<li>${esc(r)}</li>`).join('')}</ul></section></div>`; };
  el.innerHTML = `<div class="yb"><header class="yb-h"></header><div class="yb-two"><section><h2 class="t-title">Your rules</h2><p class="t-body">Say it once. We follow it every time.</p><ul data-rules></ul><form data-add><label class="vh" for="wh-n">Add a rule</label><input id="wh-n" data-slot="input" maxlength="60" placeholder="For example: never say premium" autocomplete="off">${button('check', 'Add the rule').replace('type="button"', 'type="submit"')}</form></section>
    <section><h2 class="t-title">What your chat is told</h2><div class="msg"><pre data-hears tabindex="0" aria-live="polite"></pre></div>${button('copy', 'Copy it', { attrs: 'data-cp', variant: 'secondary' })}</section></div>
    <section class="yb-f"><h2 class="t-title">Your files</h2><p class="t-body">What you make and upload is in your Library.</p>${button('grid', 'Open your Library', { href: '#library', variant: 'secondary' })}</section></div>
    <section class="yb-eg"><h2 class="t-head">Three examples</h2><p class="t-body">These brands are made up. They show what a full one looks like.</p><div class="j-brands" role="group" aria-label="Pick an example">${BRANDS.map(x => `<button type="button" data-b="${x.k}" aria-pressed="${x === b}">${x.short}</button>`).join('')}</div></section><div class="wh"></div>`;
  head(); list(); example();
  const press = e => {
    const x = e.target.closest('button'); if (!x) return;
    if ('edit' in x.dataset) { edit = true; head(); $('#wh-s', el).select(); }
    if (x.dataset.b) { b = BRANDS.find(y => y.k === x.dataset.b); store.set('brand', b.k); el.querySelectorAll('[data-b]').forEach(y => y.setAttribute('aria-pressed', y === x)); example(); log('brand', { k: b.k }); }
    if (x.dataset.rule) { const i = +x.dataset.rule; save(rules().map((r, n) => n === i ? [r[0], !r[1]] : r)); list(); $('#r' + i, el).focus(); }
    if ('cp' in x.dataset) copy(hears());
    if (x.dataset.file) { const k = x.dataset.file, d = dialog(`<div class="wh-d"><img src="${media(k)}.webp" alt="${esc(nm(k))}"><div><h2 class="t-head">${nm(k)}</h2><p class="t-body">An example from ${b.name}.</p><div class="duo">${button('copy', 'Make more like it', { attrs: 'data-like' })}</div></div></div><button type="button" data-slot="dialog-close" data-act="close" aria-label="Close">${icon('x')}</button>`, { label: nm(k) }); d.dataset.brand = b.k; $('[data-like]', d).onclick = () => copy(`Make a picture like "${nm(k)}" from ${b.name}. Match its light and its framing.`, 'Copied. Paste it in your chat.'); }
  };
  const send = e => {
    e.preventDefault();
    if (e.target.matches('[data-site]')) { const i = $('#wh-s', el), v = clean(i.value); if (!/^([\p{L}\d-]+\.)+\p{L}{2,}$/u.test(v)) { i.setAttribute('aria-invalid', 'true'); i.focus(); return toast('Add the part after the dot, like yourbrand.com.'); } edit = false; S.setSite(v); head(); list(); $('h1', el).focus(); return toast('Saved.'); }
    const i = $('#wh-n', el), v = i.value.trim(); if (!v) return i.focus(); if (rules().some(r => r[0] === v)) return toast('You said that already.'); save([[v, true], ...rules()]); i.value = ''; list(); i.focus();
  };
  el.addEventListener('click', press); el.addEventListener('submit', send);
  return () => { el.removeEventListener('click', press); el.removeEventListener('submit', send); };
}
