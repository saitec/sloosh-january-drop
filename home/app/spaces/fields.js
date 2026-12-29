/* The form of a Space. One drawer and one listener for every kind of field; the values live with the page. */
import { $, $$, esc, icon, button, round, credits, toast } from '../../js/lib.js';
import { field, input, area, toggle, flip, readFiles, chooseFiles, choose, S } from '../ui.js';
import { check, price, thing, today } from './data.js';

const opt = f => f.need || f.type === 'model' || f.value !== undefined ? '' : ' <i>if you like</i>';
/* a small copy of a picture that survives a reload */
const small = x => new Promise(ok => { if (!x.src.startsWith('blob:') || x.kind === 'video') return ok(x); const i = new Image(); i.onload = () => { const k = Math.min(1, 640 / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement('canvas'); c.width = i.naturalWidth * k; c.height = i.naturalHeight * k; c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); ok({ ...x, src: c.toDataURL('image/webp', .8) }); }; i.onerror = () => ok(x); i.src = x.src; });
const shot = (x, i, n) => `<figure class="sp-up" style="--r:${x.r || 1}"${n > 1 ? ' draggable="true"' : ''} data-i="${i}">${x.film ? `<video src="${x.film}" poster="${x.src}" muted playsinline preload="metadata"></video>` : `<img src="${x.src}" alt="${esc(x.title || 'Your picture')}">`}<figcaption>${n > 1 ? `${round('back', `Move picture ${i + 1} earlier`, 'f-left', i ? '' : 'disabled')}${round('next', `Move picture ${i + 1} later`, 'f-right', i < n - 1 ? '' : 'disabled')}` : ''}${round('x', `Take ${esc(x.title || 'it')} out`, 'f-out')}</figcaption></figure>`;
const DRAW = {
  pic: (f, v, busy) => `<div class="sp-ups">${busy ? '<div class="sp-add" aria-live="polite"><div data-slot="spinner"></div><span>Bringing it in</span></div>' : v ? shot(v, 0, 1) : `<button type="button" class="sp-add" id="f-${f.id}" data-act="f-add">${icon(f.type === 'film' ? 'film' : 'pic')}<span>${f.type === 'film' ? 'Add a film' : 'Add a picture'}</span></button>`}</div>`,
  pics: (f, v, busy) => `<div class="sp-ups is-many">${v.map((x, i) => shot(x, i, v.length)).join('')}${busy ? '<div class="sp-add" aria-live="polite"><div data-slot="spinner"></div><span>Bringing them in</span></div>' : v.length < f.max ? `<button type="button" class="sp-add" id="f-${f.id}" data-act="f-add">${icon('plus')}<span>${v.length ? 'Add more' : 'Add pictures'}</span></button>` : ''}</div><p class="t-small">${v.length} of ${f.max}${f.min > 1 && v.length < f.min ? `, at least ${f.min}` : ''}</p>`,
  text: (f, v) => input('f-' + f.id, { value: v, hint: f.hint || '', attrs: `autocomplete="off"${f.max ? ` data-max="${f.max}"` : ''}` }),
  long: (f, v) => area('f-' + f.id, { value: v, hint: f.hint || '', rows: 3 }) + `<p class="t-small" data-left>${v.length} of ${f.max}</p>`,
  email: (f, v) => input('f-' + f.id, { type: 'email', value: v, hint: f.hint, attrs: 'autocomplete="off" inputmode="email"' }),
  link: (f, v) => input('f-' + f.id, { type: 'url', value: v, hint: f.hint, attrs: 'autocomplete="off" inputmode="url"' }),
  date: (f, v) => input('f-' + f.id, { type: 'date', value: v, attrs: `min="${today()}"` }),
  number: (f, v) => `<div class="sp-num">${round('minus', 'One fewer', 'f-less')}<input data-slot="input" id="f-${f.id}" type="number" inputmode="numeric" min="${f.min}" max="${f.max}" value="${v}" aria-describedby="f-${f.id}-e">${round('plus', 'One more', 'f-plus')}</div>`,
  slider: (f, v) => `<span data-slot="slider" style="--v:${(v - f.min) / (f.max - f.min)}"><span data-slot="slider-track"><span data-slot="slider-range"></span></span><span data-slot="slider-thumb"></span><input type="range" id="f-${f.id}" min="${f.min}" max="${f.max}" step="${f.step || 1}" value="${v}"></span>`,
  colour: (f, v) => `<div class="sp-col" role="radiogroup" aria-label="${f.label}">${['#FECC15', '#F0301E', '#A9D3EA', '#6B1E3F', '#2F5D3A', '#FAFAFA'].map(c => `<button type="button" role="radio" data-c="${c}" style="--c:${c}" aria-checked="${c === v}" aria-label="${c}"></button>`).join('')}<label><input type="color" id="f-${f.id}" value="${v}" aria-label="Any colour">${icon('plus')}</label><output>${v}</output></div>`,
  choice: (f, v) => `<div class="sp-opts" role="radiogroup" aria-label="${f.label}">${f.opts.map(o => { const [k, n] = [].concat(o); return `<button type="button" role="radio" data-slot="toggle-group-item" data-v="${esc(k)}" aria-checked="${k === v}" data-state="${k === v ? 'on' : 'off'}">${n || k}${n ? ` <small>${k}</small>` : ''}</button>`; }).join('')}</div>`,
  tiles: (f, v) => `<div class="sp-tiles" style="--r:${Math.max(.5626, Math.min(1.78, thing(f.opts[0].m).r))}" role="radiogroup" aria-label="${f.label}" id="f-${f.id}" tabindex="-1">${f.opts.map(o => `<button type="button" role="radio" data-v="${o.k}" aria-checked="${o.k === v}"><img src="${thing(o.m).src}" alt=""><span>${o.n}</span></button>`).join('')}</div>`,
  switch: (f, v) => toggle('f-' + f.id, f.label, v, `aria-describedby="f-${f.id}-e"`),
  model: (f, v, _, s, vals) => `<div class="sp-mod" role="radiogroup" aria-label="Model">${f.opts.map(m => `<button type="button" role="radio" data-v="${esc(m)}" aria-checked="${m === v}"><b>${m}</b>${s.film ? credits(price(s, { ...vals, model: m })) : ''}</button>`).join('')}</div>`
}; DRAW.film = DRAW.pic; DRAW.look = DRAW.tiles;
const BARE = ['switch'], GROUP = ['choice', 'tiles', 'look', 'colour', 'model', 'pic', 'pics', 'film'];
const wrap = (f, inner, v) => BARE.includes(f.type) ? `<div data-slot="field">${inner}<p data-slot="field-error" id="f-${f.id}-e" role="status"></p></div>`
  : GROUP.includes(f.type) ? `<div data-slot="field" role="group" aria-labelledby="l-${f.id}"><span data-slot="field-label" id="l-${f.id}">${f.label}${opt(f)}</span>${f.help ? `<p class="t-small">${f.help}</p>` : ''}${inner}<p data-slot="field-error" id="f-${f.id}-e" role="status"></p></div>`
  : field('f-' + f.id, `${f.label}${opt(f)}${f.type === 'slider' ? `<output>${v}</output>` : ''}`, inner, { help: f.help });

/* form(box, space, vals, { change }) -> { sync, show, draw, busy }. vals is changed in place. */
export function form(box, s, vals, { change, skip = [] }) {
  const list = s.fields.filter(f => !skip.includes(f.id)), busy = new Set(), seen = new Set(), F = id => list.find(f => f.id === id), at = id => $(`[data-f="${id}"]`, box);
  const draw = id => { const f = F(id), keep = document.activeElement?.closest?.(`[data-f="${id}"]`) && (document.activeElement.dataset.v ? `[data-v="${CSS.escape(document.activeElement.dataset.v)}"]` : ''); at(id).innerHTML = wrap(f, DRAW[f.type](f, vals[id], busy.has(id), s, vals), vals[id]); if (keep) $(keep, at(id))?.focus(); if (seen.has(id)) say(id); };
  box.innerHTML = list.map(f => `<div class="sp-f" data-f="${f.id}" data-t="${f.type}"></div>`).join(''); list.forEach(f => draw(f.id));
  const say = id => { const f = F(id), bad = check(f, vals[id]), e = $(`#f-${id}-e`, box), i = $(`#f-${id}`, box); if (e) e.textContent = bad?.msg || ''; at(id).toggleAttribute('data-bad', !!bad); if (bad) i?.setAttribute('aria-invalid', 'true'); else i?.removeAttribute('aria-invalid'); };
  const put = (id, v, re) => { vals[id] = v; if (re) draw(id); if (at(id).hasAttribute('data-bad')) say(id); if (id === 'secs' && F('model')) draw('model'); change(id); };
  const take = async (id, get) => {
    const f = F(id); const l = await get(); if (!l.length || !box.isConnected) return; busy.add(id); draw(id); change(id);
    const got = await Promise.all(l.map(small)); await new Promise(r => setTimeout(r, S.sim() === 'slow' ? 5000 : 450)); busy.delete(id); if (!box.isConnected) return;
    const clean = got.map(x => ({ src: x.kind === 'video' && !x.film ? '' : x.src, film: x.film || (x.kind === 'video' ? x.src : null), r: x.r || 1, title: x.title }));
    if (f.type === 'pics') { const n = [...vals[id], ...clean]; if (n.length > f.max) toast(`${f.max} is the most it takes.`); put(id, n.slice(0, f.max), 1); } else put(id, clean[0], 1);
    $('button', at(id))?.focus({ preventScroll: true });
  };
  const kinds = f => f.type === 'film' ? ['video'] : ['image'], room = f => f.type === 'pics' ? f.max - vals[f.id].length : 1, ev = {};
  const id = e => e.target.closest('[data-f]')?.dataset.f;
  ev.click = e => {
    const k = id(e), b = e.target.closest('button'); if (!k || !b) return; const f = F(k), a = b.dataset.act, i = +b.closest('[data-i]')?.dataset.i;
    if (a === 'f-add') { const o = { kinds: kinds(f), max: room(f) }; return void take(k, () => S.signedIn() ? choose(o) : chooseFiles(o)); }
    if (a === 'f-out') { const was = vals[k]; put(k, f.type === 'pics' ? was.filter((_, n) => n !== i) : '', 1); return toast('Taken out.', ['Undo', () => box.isConnected && put(k, was, 1)]); }
    if (a === 'f-left' || a === 'f-right') { move(k, i, i + (a === 'f-left' ? -1 : 1)); return $(`[data-i="${i + (a === 'f-left' ? -1 : 1)}"] [data-act="${a}"]:not(:disabled),[data-i="${i + (a === 'f-left' ? -1 : 1)}"] button:not(:disabled)`, at(k))?.focus(); }
    if (a === 'f-less' || a === 'f-plus') return put(k, Math.max(f.min, Math.min(f.max, +vals[k] + (a === 'f-plus' ? 1 : -1))), 1);
    if (b.role === 'switch' || b.getAttribute('role') === 'switch') return put(k, flip(b));
    if (b.dataset.c) return put(k, b.dataset.c, 1);
    if (b.dataset.v) { put(k, b.dataset.v === vals[k] && !f.need && f.type !== 'choice' && f.type !== 'model' ? '' : b.dataset.v, 1); $(`[data-v="${CSS.escape(b.dataset.v)}"]`, at(k))?.focus({ preventScroll: true }); }
  };
  const move = (k, i, j) => { const l = [...vals[k]]; if (j < 0 || j >= l.length) return; l.splice(j, 0, l.splice(i, 1)[0]); put(k, l, 1); };
  ev.input = e => { const k = id(e); if (!k || !e.target.id.startsWith('f-')) return; const f = F(k), v = e.target.value; if (f.type === 'slider') { e.target.parentElement.style.setProperty('--v', (v - f.min) / (f.max - f.min)); $('output', at(k)).textContent = v; put(k, +v); } else if (f.type === 'colour') { $('output', at(k)).textContent = v; $$('[data-c]', at(k)).forEach(b => b.setAttribute('aria-checked', b.dataset.c === v)); put(k, v); } else { put(k, f.type === 'number' ? (v === '' ? '' : +v) : v); const l = $('[data-left]', at(k)); if (l) l.textContent = `${v.length} of ${f.max}`; } };
  ev.focusout = e => { const k = id(e); if (!k || !/^(INPUT|TEXTAREA)$/.test(e.target.tagName) || !e.target.value) return; seen.add(k); say(k); };
  /* arrow keys inside one-of-many */
  ev.keydown = e => { const g = e.target.closest('[role=radiogroup]'); if (!g || !/^Arrow/.test(e.key) || e.target.getAttribute('role') !== 'radio') return; e.preventDefault(); const l = $$('[role=radio]', g); l[(l.indexOf(e.target) + (/Right|Down/.test(e.key) ? 1 : -1) + l.length) % l.length].focus(); };
  /* files dropped on a field, and pictures dragged into another order */
  let drag = null;
  ev.dragstart = e => { const x = e.target.closest('[data-i]'); if (!x) return; drag = [id(e), +x.dataset.i]; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', ''); };
  ev.dragover = e => { const k = id(e); if (k && ['pic', 'pics', 'film'].includes(F(k)?.type)) { e.preventDefault(); $$('.is-over', box).forEach(x => x.classList.remove('is-over')); (drag ? e.target.closest('[data-i]') : at(k))?.classList.add('is-over'); } };
  ev.dragleave = e => { if (!box.contains(e.relatedTarget)) $$('.is-over', box).forEach(x => x.classList.remove('is-over')); };
  ev.drop = e => { const k = id(e); if (!k) return; e.preventDefault(); $$('.is-over', box).forEach(x => x.classList.remove('is-over')); if (drag) { const j = e.target.closest('[data-i]')?.dataset.i; if (drag[0] === k && j != null) move(k, drag[1], +j); drag = null; } else if (e.dataTransfer.files.length) take(k, () => readFiles(e.dataTransfer.files, { kinds: kinds(F(k)), max: Math.max(1, room(F(k))) })); };
  ev.dragend = () => { drag = null; };
  for (const [k, f] of Object.entries(ev)) box.addEventListener(k, f);
  return { draw, busy, bad: ids => ids.forEach(i => { if (F(i)) { seen.add(i); say(i); } }), go: i => { const el = at(i); if (!el) return; const t = $('input:not([type=range]),textarea,.sp-add,[aria-checked=true],button', el); el.scrollIntoView({ block: 'center' }); t?.focus({ preventScroll: true }); }, off: () => { for (const [k, f] of Object.entries(ev)) box.removeEventListener(k, f); } };
}
