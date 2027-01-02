/* Pieces only the account pages use. */
import { $, $$, esc, icon, button, critter, leave } from '../../js/lib.js';
import { find, title } from '../../js/spaces.js';
import { go, held, act } from '../../js/go.js';
import * as S from '../state.js';
export { $, $$, esc, icon, button, critter };
export const by = (ic, text, what, { variant = 'secondary', size = 'lg', attrs = '' } = {}) => button(ic, text, { variant, size, attrs: `data-do="${what}" ${attrs}` });
/* one animal, one line, one or two ways on */
export const stop = (who, line, act = '', more = '') => `<section class="ac-stop"><div><h1 class="t-shout" tabindex="-1">${line}</h1>${more ? `<p class="t-title">${more}</p>` : ''}<div class="duo">${act}</div></div>${critter(who)}</section>`;
export const signIn = line => stop('cat-up', line, button('', 'Sign in', { act: 'door' }));
/* After paying: straight back to the idea they wanted, if they wanted one. An idea waiting in a chat may start by itself the moment the credits arrive,
   so what the button does comes from its job: one that runs, or that finished since they asked, is never made again from here. */
let after = null; /* kept from just before paying, because starting the idea takes the want away */
export const remember = () => after = held();
const wanted = w => { const s = w && find(w.k), j = s && S.jobOf(w.k); return { s, j, state: !s ? '' : S.isLive(j) ? 'live' : j?.state === 'done' && j.ended >= w.at ? 'done' : 'make' }; };
const newest = () => { const h = held(); return h && !(after?.at >= h.at) ? h : after; };
export const onward = (w = newest()) => { const { s, state } = wanted(w); return { '': () => button('eye', 'Find an idea', { href: '#home' }), make: () => by('wand', `Make ${title(s)}`, 'onward', { variant: 'default' }), live: () => by('eye', 'See how it is going', 'onward', { variant: 'default' }), done: () => by('eye', 'Open it', 'onward', { variant: 'default' }) }[state](); };
export const goOn = (w = newest()) => { const { j, state } = wanted(w); if (!state) return; if (state === 'done') return act('open', j); if (state === 'live') return leave('space/' + w.k); go({ k: w.k, how: w.how, agent: w.agent }); };
/* new words in the same place, only when they changed, and focus stays where it was */
export const swap = (box, html) => { if (!box || box._html === html) return; const f = box.contains(document.activeElement); box._html = html; box.innerHTML = html; if (f) $('button,a', box)?.focus({ preventScroll: true }); };
/* one ear for everything: data-do on buttons, ids on inputs and forms */
export function listen(el, { press = {}, type = {}, send = {} }) {
  el.addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (b && el.contains(b) && b.getAttribute('aria-busy') !== 'true') press[b.dataset.do]?.(b, e); });
  for (const ev of ['input', 'change']) el.addEventListener(ev, e => type[`${ev === 'change' ? 'change:' : ''}${e.target.dataset.on || e.target.id}`]?.(e.target, e));
  el.addEventListener('submit', e => { e.preventDefault(); send[e.target.dataset.form]?.(e.target, e); });
}
export const say = (el, id, text, bad = true) => { const e = $(`#${id}-e`, el), i = $(`#${id}`, el); if (e) e.textContent = text; if (i) bad && text ? i.setAttribute('aria-invalid', 'true') : i.removeAttribute('aria-invalid'); if (e) e.closest('[data-slot=field]')?.toggleAttribute('data-invalid', !!(bad && text)); };
export const isEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
export const isWork = v => isEmail(v) && !/@(gmail|googlemail|yahoo|ymail|hotmail|outlook|live|msn|icloud|me|mac|aol|proton|protonmail|pm|gmx|mail|zoho|yandex|qq|163|126)\./i.test(v);
export const face = (p, cls = '') => `<span class="ac-face ${cls}">${p.photo ? `<img src="${esc(p.photo)}" alt="">` : esc((p.name || p.email || '?')[0].toUpperCase())}</span>`;
export const step = (id, label, n, min, max) => `<div class="ac-step" role="group" aria-label="${label}"><button type="button" data-slot="button" data-variant="secondary" data-size="icon" data-do="${id}-less" aria-label="One less"${n <= min ? ' disabled' : ''}>${icon('minus')}</button><output aria-live="polite">${n}</output><button type="button" data-slot="button" data-variant="secondary" data-size="icon" data-do="${id}-more" aria-label="One more"${n >= max ? ' disabled' : ''}>${icon('plus')}</button></div>`;
/* questions that open one at a time */
export const faq = list => `<div class="ac-faq">${list.map(([q, a], i) => `<div data-slot="accordion-item"><h3><button type="button" data-slot="accordion-trigger" data-do="faq" aria-expanded="false" aria-controls="faq-${i}">${q}</button></h3><div data-slot="accordion-content" id="faq-${i}" hidden><p>${a}</p></div></div>`).join('')}</div>`;
export const faqPress = b => { const on = b.getAttribute('aria-expanded') !== 'true'; for (const x of $$('[data-slot=accordion-trigger]', b.closest('.ac-faq'))) { const v = x === b && on; x.setAttribute('aria-expanded', v); x.parentElement.nextElementSibling.hidden = !v; } };
export const loading = n => `<div class="ac-load" aria-busy="true" aria-label="Loading"><div data-slot="skeleton" class="a"></div>${'<div data-slot="skeleton"></div>'.repeat(n)}</div>`;
/* a switch with a picture beside its words */
export const sw = (id, label, on, what, { ic = '', attrs = '' } = {}) => `<label class="a-sw" for="${id}"><span class="ac-lab">${ic ? `<span class="ac-ic">${ic}</span>` : ''}${label}</span><button type="button" role="switch" id="${id}" data-slot="switch" data-do="${what}" aria-checked="${!!on}" data-state="${on ? 'checked' : 'unchecked'}" aria-label="${label}" ${attrs}><span data-slot="switch-thumb" data-state="${on ? 'checked' : 'unchecked'}"></span></button></label>`;
