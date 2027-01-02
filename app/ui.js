/* Pieces every area shares. HTML in, behaviour through data attributes, so a page stays a string and one listener. */
import { $, $$, esc, icon, button, dialog, toast, calm, credits, critter } from '../js/lib.js';
import * as S from './state.js';
import * as G from '../js/go.js'; /* only inside functions: the two import each other */

/* The top of a page. One big line, and at most one main action. */
export const head = (title, { line = '', act = '', tabs = '', back = '' } = {}) => `<header class="a-head">${back ? `<a class="a-back" href="${back}" aria-label="Back">${icon('back')}</a>` : ''}<div><h1 class="t-head" tabindex="-1">${title}</h1>${line ? `<p class="t-body">${line}</p>` : ''}</div>${act ? `<div class="a-act">${act}</div>` : ''}</header>${tabs}`;
/* Tabs that are links, so Back works. list: [['image','Image','#studio/image']] */
export const tabs = (list, now, label = 'Sections') => `<nav class="a-tabs" aria-label="${label}">${list.map(([k, n, href]) => `<a href="${href}"${k === now ? ' aria-current="page"' : ''}>${n}</a>`).join('')}</nav>`;
/* Tabs that only change this page. Listen for data-tab. */
export const picks = (list, now, name = 'tab', label = 'Show') => `<div data-slot="toggle-group" role="group" aria-label="${label}">${list.map(([k, n]) => `<button type="button" data-slot="toggle-group-item" data-${name}="${k}" aria-pressed="${k === now}" data-state="${k === now ? 'on' : 'off'}">${n}</button>`).join('')}</div>`;
export const press = (box, name, v) => $$(`[data-${name}]`, box).forEach(b => { const on = b.dataset[name] === v; b.setAttribute('aria-pressed', on); b.dataset.state = on ? 'on' : 'off'; });
/* Nothing here yet, lost, or broken: one critter, one line, one way on. */
export const empty = (who, line, act = '', more = '') => `<div class="a-nil">${critter(who)}<h2 class="t-title">${line}</h2>${more ? `<p class="t-body">${more}</p>` : ''}${act}</div>`;
export const skeleton = (n = 8) => `<div class="a-wall" aria-busy="true" aria-label="Loading">${Array.from({ length: n }, (_, i) => `<div data-slot="skeleton" style="--r:${[1, .75, 1.78, 1, .5626, 1.33][i % 6]}"></div>`).join('')}</div>`;
export const field = (id, label, input, { help = '', error = '' } = {}) => `<div data-slot="field"${error ? ' data-invalid="true"' : ''}><label data-slot="field-label" for="${id}">${label}</label>${input}${help ? `<p data-slot="field-description">${help}</p>` : ''}<p data-slot="field-error" id="${id}-e" role="status">${error}</p></div>`;
export const input = (id, { type = 'text', value = '', hint = '', attrs = '' } = {}) => `<input data-slot="input" id="${id}" type="${type}" value="${esc(value)}" placeholder="${esc(hint)}" aria-describedby="${id}-e" ${attrs}>`;
export const area = (id, { value = '', hint = '', rows = 3, attrs = '' } = {}) => `<textarea data-slot="textarea" id="${id}" rows="${rows}" placeholder="${esc(hint)}" aria-describedby="${id}-e" ${attrs}>${esc(value)}</textarea>`;
export const select = (id, list, v, attrs = '') => `<span data-slot="native-select-wrapper"><select data-slot="native-select" id="${id}" ${attrs}>${list.map(o => { const [k, t] = [].concat(o); return `<option value="${esc(k)}"${k == v ? ' selected' : ''}>${esc(t ?? k)}</option>`; }).join('')}</select>${icon('down')}</span>`;
export const toggle = (id, label, on, attrs = '') => `<label class="a-sw" for="${id}"><span>${label}</span><button type="button" role="switch" id="${id}" data-slot="switch" aria-checked="${!!on}" data-state="${on ? 'checked' : 'unchecked'}" aria-label="${label}" ${attrs}><span data-slot="switch-thumb" data-state="${on ? 'checked' : 'unchecked'}"></span></button></label>`;
export const flip = b => { const on = b.getAttribute('aria-checked') !== 'true'; b.setAttribute('aria-checked', on); for (const e of [b, b.firstElementChild]) e.dataset.state = on ? 'checked' : 'unchecked'; return on; };
/* A menu on any button.  menu(button, [['copy','Copy link', fn], null, ['x','Delete', fn, 'bad']]) */
export function menu(b, list, { label = 'More' } = {}) {
  $('.a-menu')?.remove(); const m = document.createElement('div'); m.className = 'a-menu'; m.dataset.slot = 'popover-content'; m.setAttribute('role', 'menu'); m.setAttribute('aria-label', label); m.popover = 'auto';
  m.innerHTML = list.map((x, i) => x ? `<button type="button" role="menuitem" data-slot="dropdown-menu-item" data-i="${i}"${x[3] === 'bad' ? ' data-variant="destructive"' : ''}${x[3] === 'on' ? ' aria-current="true"' : ''}>${x[0] ? icon(x[0]) : ''}<span>${x[1]}</span>${x[4] || ''}</button>` : '<hr data-slot="separator">').join('');
  (b.closest('dialog') || document.body).append(m); m.showPopover(); const r = b.getBoundingClientRect(), w = m.offsetWidth, h = m.offsetHeight; m.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.right - w > 8 && r.left + w > innerWidth - 8 ? r.right - w : r.left)) + 'px'; m.style.top = (r.bottom + h + 8 > innerHeight && r.top > h + 8 ? r.top - h - 6 : Math.min(r.bottom + 6, innerHeight - h - 8)) + 'px';
  m.addEventListener('toggle', e => { if (e.newState === 'closed') { m.remove(); if (document.activeElement === document.body) b.focus(); } });
  m.addEventListener('click', e => { const i = e.target.closest('[data-i]')?.dataset.i; if (i == null) return; m.hidePopover(); b.focus(); list[i][2]?.(); });
  m.addEventListener('keydown', e => { const l = $$('[role=menuitem]', m), i = l.indexOf(document.activeElement); if (e.key === 'ArrowDown') l[(i + 1) % l.length].focus(); else if (e.key === 'ArrowUp') l.at(i < 1 ? -1 : i - 1).focus(); else return; e.preventDefault(); });
  $('[role=menuitem]', m)?.focus({ focusVisible: false }); return m;
}
/* Are you sure. Resolves true or false. Only for things that can't be undone. */
export const sure = (title, { line = '', yes = 'Yes, do it', no = 'Keep it', who = 'cat-shy', ic = 'x' } = {}) => new Promise(ok => { let v = false; const d = dialog(`<div class="a-sure">${critter(who)}<div><h2 class="t-title">${title}</h2>${line ? `<p class="t-body">${line}</p>` : ''}<div class="duo">${button(ic, yes, { act: 'yes' })}${button('back', no, { act: 'close', variant: 'secondary' })}</div></div></div>`, { kind: 'a-small', label: title, onclose: () => ok(v) }); $('[data-act=yes]', d).onclick = () => { v = true; d.close(); }; });
/* Ask for one line of text. Resolves the text or ''. */
export const askFor = (title, { value = '', hint = '', yes = 'Save' } = {}) => new Promise(ok => { let v = ''; const d = dialog(`<form class="a-ask" method="dialog"><h2 class="t-title">${title}</h2>${input('ask', { value, hint, attrs: 'maxlength="60" required autocomplete="off"' })}<div class="duo"><button data-slot="button" data-size="lg" data-variant="default">${icon('check')}<span>${yes}</span></button></div></form>`, { kind: 'a-small', label: title, onclose: () => ok(v) }); const i = $('#ask', d); i.select(); $('form', d).onsubmit = e => { if (!i.value.trim()) return e.preventDefault(); v = i.value.trim(); }; });
/* A wall of pictures, whole shapes, no cropping. tile(item) may add HTML after the picture. */
export const tile = (i, { href = '', more = '', pick = null } = {}) => `<figure class="a-tile" style="--r:${i.r || 1}" data-id="${i.id}"><${href ? `a href="${href}"` : 'button type="button" data-open'} class="pic" aria-label="${esc(i.title)}">${i.src ? `<img src="${i.src}" alt="" loading="lazy" decoding="async">` : ''}${i.film ? `<video data-hover="${i.film}" muted loop playsinline preload="none"></video>` : ''}</${href ? 'a' : 'button'}>${pick == null ? '' : `<button type="button" class="a-pick" data-slot="checkbox" role="checkbox" aria-checked="${pick}" data-state="${pick ? 'checked' : 'unchecked'}" aria-label="Pick ${esc(i.title)}"></button>`}${more}</figure>`;
export const wall = (html, cls = '') => `<div class="a-wall ${cls}">${html}</div>`;
/* films in a wall play while the pointer or the keyboard is on them */
export function hoverFilms(box) {
  if (calm.matches) return; const go = (e, on) => { const v = e.target.closest?.('.pic')?.querySelector('[data-hover]'); if (!v) return; if (on) { if (!v.src) v.src = v.dataset.hover; v.play().then(() => v.classList.add('on')).catch(() => {}); } else if (!v.parentElement.contains(e.relatedTarget)) { v.classList.remove('on'); v.pause(); } };
  box.addEventListener('pointerover', e => go(e, 1)); box.addEventListener('pointerout', e => go(e, 0)); box.addEventListener('focusin', e => go(e, 1)); box.addEventListener('focusout', e => go(e, 0));
}
/* Real files from the person's computer, read in the page and sent nowhere. Checks the kind and the size. Resolves [{ src, title, r, kind }]. */
const SIZE = 50 * 1048576;
export async function readFiles(list, { kinds = ['image'], max = 10 } = {}) {
  const out = []; for (const f of [...list].slice(0, max)) {
    const kind = f.type.split('/')[0]; if (!kinds.includes(kind)) { toast(kinds.length === 1 && kinds[0] === 'image' ? 'Only pictures work here.' : 'That kind of file won’t work here.'); continue; }
    if (f.size > SIZE) { toast('That file is over 50 MB.'); continue; }
    const src = URL.createObjectURL(f); let r = 1; if (kind === 'image') { const i = new Image(); i.src = src; try { await i.decode(); r = i.naturalWidth / i.naturalHeight; } catch { toast('That picture would not open.'); continue; } }
    out.push({ src, title: f.name, r, kind });
  } return out;
}
export const chooseFiles = (o = {}) => new Promise(ok => { const i = Object.assign(document.createElement('input'), { type: 'file', multiple: (o.max || 10) > 1, accept: (o.kinds || ['image']).map(k => k + '/*').join() }); i.onchange = async () => ok(await readFiles(i.files, o)); i.oncancel = () => ok([]); i.click(); });
/* Pick from the library or upload. Resolves a list of items ([] when closed). */
export const choose = (o = {}) => import('./library/picker.js').then(m => m.choose(o)).catch(() => chooseFiles(o));
/* Opens one thing big, with everything you can do to it. */
export const open = (id, ids) => import('./library/viewer.js').then(m => m.open(id, ids));
/* One job as a tile, in the words of S.say. An idea's job (it has a key) can also be waiting for a yes in the person's chat. */
const AGAIN = { again: 'again', stop: 'x' };
const jobSays = j => j.state === 'stopped' ? { line: 'Stopped.', sub: j.cost ? 'Your credits are back.' : '', acts: [{ act: 'again', text: 'Start again', main: true }] } : { ...S.say(j), ...(j.late && { line: 'Still going' }) };
export const jobTile = j => { const w = jobSays(j), live = ['waiting', 'making'].includes(j.state), broke = j.state === 'failed' && !j.key; return `<figure class="a-tile a-job" style="--r:${j.key ? 1.25 : [].concat(j.make)[0]?.r || 1}" data-job="${j.id}" data-state="${j.state}"><div class="pic"${broke ? ' data-theme="light"' : ' style="background:var(--secondary)"'}>${j.key ? `<small>${esc(j.title)}</small>` : ''}<b>${esc(w.line)}</b>${j.state === 'sent' || !live ? w.sub ? `<small>${esc(w.sub)}</small>` : '' : ''}${live ? `<div data-slot="progress" role="progressbar" aria-label="${esc(j.title)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(j.p * 100)}" style="background:var(--background)"><div data-slot="progress-indicator" style="width:${j.p * 100}%;transform:none"></div></div>` : ''}${w.acts.map(a => button(j.key ? '' : AGAIN[a.act] || '', a.text, { size: 'sm', variant: a.main ? 'default' : j.key ? 'outline' : live ? 'ghost' : 'secondary', act: 'job-' + a.act, attrs: j.key ? 'style="min-height:44px;flex:none"' : '' })).join('')}</div></figure>`; };
/* Put once on a page that shows jobTile: handles every button on it. again(job) starts a new one; ideas always go through js/go.js. */
export const jobKeys = (box, again) => box.addEventListener('click', e => {
  const id = e.target.closest('[data-job]')?.dataset.job, a = e.target.closest('[data-act^=job-]')?.dataset.act.slice(4), j = id && a && S.job(id); if (!j) return;
  if (a === 'forget') return S.forget(id); if (j.key) return G.act(a, j); if (a === 'stop') return S.stop(id);
  if (a === 'again') { S.forget(id); again ? again(j) : S.start({ ...j, id: undefined, state: undefined, p: 0, at: undefined, timer: undefined, made: undefined, paid: undefined, free: undefined }); }
});
export const cost = n => n ? `<span class="n">${credits(Math.ceil(n))}</span>` : '';
export { S };
