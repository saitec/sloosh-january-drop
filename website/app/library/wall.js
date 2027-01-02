/* A wall you can work in: whole shapes by day, picking in every way, a bar for what you picked, dragging into a project, runs arriving live.
   mount(box, { list: () => items, jobs: () => jobs, mode: 'bin'|'guest'|'', days: () => bool, project, none: () => html }) -> { draw, pick, clear, stop } */
import { $, $$, esc, icon, button, toast, store, calm } from '../../js/lib.js';
import { wall, hoverFilms, jobTile, jobKeys, menu, askFor, sure } from '../ui.js';
import * as S from '../state.js';
import * as T from './things.js';
const PAGE = 40, DAY = 864e5;
const day = at => { const d = new Date(at), n = new Date(), z = x => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime(), k = Math.round((z(n) - z(d)) / DAY); return { k: z(d), big: k <= 0 ? 'Today' : k === 1 ? 'Yesterday' : d.getDate(), small: k < 2 ? '' : d.toLocaleDateString('en-GB', { month: 'short' }), say: k <= 0 ? 'Today' : k === 1 ? 'Yesterday' : d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }) }; };
export const tall = () => store.get('lib-tall', innerWidth < 861 ? 150 : 250);

export function mount(box, o) {
  let list = [], parts = [], shown = 0, sel = [], last = null, on = false, ate = false, known = null, io = null, states = ''; const guest = o.mode === 'guest', binned = o.mode === 'bin';
  box.innerHTML = '<div class="l-wall"></div><div class="l-more" aria-hidden="true"></div>'; const w = box.firstElementChild, tail = box.lastElementChild;
  const bar = document.createElement('div'); bar.className = 'l-bar'; bar.dataset.theme = 'light'; bar.setAttribute('role', 'toolbar'); bar.setAttribute('aria-label', 'With the ones you picked'); bar.hidden = true; box.append(bar);
  const running = () => (o.jobs?.() || []).filter(j => !['done', 'stopped'].includes(j.state)), sig = () => running().map(j => j.id + j.state).join();
  /* The same words and the same Stop as on the idea itself. A broken one can be put away. */
  const tileOf = j => j.state === 'failed' ? jobTile(j).replace('</div></figure>', `${button('', 'Dismiss', { size: 'sm', variant: 'ghost', act: 'job-forget', attrs: 'style="min-height:44px;flex:none"' })}</div></figure>`) : jobTile(j);
  function draw({ keep = false } = {}) {
    if (o.hold?.()) return; list = o.list(); sel = sel.filter(id => list.some(i => i.id === id)); const js = running(); states = sig();
    if (!list.length && !js.length) { w.innerHTML = o.none(); io?.disconnect(); shown = 0; return paint(); }
    let d0 = null; const days = o.days?.() !== false; parts = [...js.map(tileOf), ...list.map(i => { let h = ''; if (days) { const d = day(i.at); if (d.k !== d0) { d0 = d.k; h = `<h2 class="l-day" aria-label="${d.say}"><b>${d.big}</b>${d.small}</h2>`; } } const t = T.show(i, { pick: guest ? null : sel.includes(i.id) }).replace('<figure ', `<figure ${guest || binned ? '' : 'draggable="true" '}${known && !known.has(i.id) ? 'data-new ' : ''}`); return h ? `<div class="l-first" style="--r:${T.typeOf(i) === 'audio' ? 1.9 : i.r || 1}">${h}${t}</div>` : t; })];
    known = new Set(list.map(i => i.id)); const y = scrollY; shown = Math.max(PAGE, keep ? shown : 0); w.innerHTML = wall(parts.slice(0, shown).join('')); size(); io?.disconnect(); if (shown < parts.length) { io = new IntersectionObserver(e => e.at(-1).isIntersecting && more(), { rootMargin: '900px' }); io.observe(tail); } if (keep) scrollTo({ top: y, behavior: 'instant' }); paint();
  }
  function more() { if (shown >= parts.length) return io.disconnect(); $('.a-wall', w).insertAdjacentHTML('beforeend', parts.slice(shown, shown += PAGE).join('')); paint(); io.disconnect(); if (shown < parts.length) io.observe(tail); }
  const size = () => $('.a-wall', w)?.style.setProperty('--tall', (list.length < 6 && innerWidth > 860 && store.get('lib-tall', 0) === 0 ? 330 : tall()) + 'px');
  function paint() {
    const p = on || sel.length > 0; box.classList.toggle('is-picking', p); $$('.a-tile[data-id]', w).forEach(t => { const y = sel.includes(t.dataset.id), c = $('.a-pick', t); t.classList.toggle('is-on', y); if (c) { c.setAttribute('aria-checked', y); c.dataset.state = y ? 'checked' : 'unchecked'; } }); o.onpick?.(p, sel.length);
    if (guest) return; const was = bar.hidden; bar.hidden = !p; document.documentElement.toggleAttribute('data-picking', p); if (!p) return; const n = sel.length, b = (ic, t, a, v = 'ghost') => button(ic, t, { act: 'k-' + a, size: 'default', variant: v, attrs: n ? '' : 'disabled' });
    bar.innerHTML = `<button type="button" data-slot="button" data-variant="ghost" data-size="icon" data-act="k-x" aria-label="Stop picking">${icon('x')}</button><b role="status">${n ? `${n} picked` : 'Pick some'}</b>${n < list.length ? button('check', 'All', { act: 'k-all', size: 'default', variant: 'ghost' }) : ''}<span class="l-bar-r">${binned ? b('undo', 'Put back', 'back', 'default') + b('bin', 'Delete for good', 'gone') : b('save', 'Download', 'save', 'default') + b('folder', 'Move', 'move') + b('heart', 'Love', 'fav') + b('user', 'Element', 'el') + b('bin', 'Bin', 'bin') + b('more', 'More', 'more')}</span>`;
    if (was && !calm.matches) bar.animate([{ transform: 'translateY(30px)', opacity: 0 }, {}], { duration: 160, easing: 'cubic-bezier(.2,.8,.2,1)' });
  }
  const has = id => sel.includes(id), flip = id => { sel = has(id) ? sel.filter(x => x !== id) : [...sel, id]; last = id; paint(); };
  const to = id => { const a = list.findIndex(i => i.id === last), b = list.findIndex(i => i.id === id); if (a < 0) return flip(id); const r = list.slice(Math.min(a, b), Math.max(a, b) + 1).map(i => i.id); sel = [...new Set([...sel, ...r])]; paint(); };
  const clear = () => { sel = []; on = false; last = null; paint(); }, all = () => { sel = list.map(i => i.id); on = true; paint(); };
  const K = {
    x: clear, all, save: () => T.download(sel), move: b => T.move(b, sel, clear), fav: () => { const n = sel.length, y = T.love(sel); toast(y ? `${n > 1 ? n + ' favourites' : 'Favourite'}.` : 'Not favourites any more.'); },
    el: () => { const l = sel.map(S.item).filter(i => ['image', 'element'].includes(T.typeOf(i))); if (!l.length) return toast('Elements are made from pictures.'); if (l.length > 6) return toast('Six pictures at most.'); T.element(l).then(i => i && clear()); },
    bin: () => { const ids = sel; clear(); S.bin(ids); }, back: () => { const n = sel.length; S.change(sel, { bin: 0 }); clear(); toast(n > 1 ? `${n} are back.` : 'Back in the library.'); },
    gone: async () => { const ids = sel; if (await sure(ids.length > 1 ? `Delete ${ids.length} for good?` : 'Delete it for good?', { line: 'There is no way back.', yes: 'Delete', ic: 'bin' })) { clear(); S.erase(ids); toast('Gone.'); } },
    more: b => menu(b, [...T.STATUS.map(s => ['eye', s, () => { S.change(sel, { status: s }); toast(`Marked ${s.toLowerCase()}.`); clear(); }]), null, ['pen', 'Add tags', async () => { const t = await askFor('Tags, with commas', { hint: 'winter, hero' }); if (!t) return; const l = t.split(',').map(x => x.trim()).filter(Boolean); for (const id of sel) S.change(id, { tags: [...new Set([...(S.item(id).tags || []), ...l])] }); toast('Tagged.'); clear(); }], o.folders?.().length && ['folder', 'Put in a folder', () => menu(b, [...o.folders().map(f => ['folder', esc(f), () => { S.change(sel, { folder: f }); toast(`In ${f}.`); clear(); }]), null, ['x', 'No folder', () => { S.change(sel, { folder: null }); clear(); }]])], ['code', 'Save details as a sheet', () => T.details(sel)]].filter(x => x !== undefined && x !== 0 && x !== false))
  };
  const click = e => {
    const a = e.target.closest('[data-act^="k-"]'); if (a) { e.stopPropagation(); return K[a.dataset.act.slice(2)]?.(a); }
    const t = e.target.closest('.a-tile[data-id]'); if (!t) return; if (ate) { ate = false; e.preventDefault(); return e.stopPropagation(); } const id = t.dataset.id;
    if (guest) return import('./viewer.js').then(m => m.open(id, list.map(i => i.id)));
    if (e.shiftKey) return to(id); if (e.target.closest('.a-pick') || e.metaKey || e.ctrlKey || on || sel.length) return flip(id);
    import('./viewer.js').then(m => m.open(id, list.map(i => i.id)));
  };
  /* the box: from any gap, or from anywhere once you are picking */
  const down = e => {
    ate = false; const t = e.target.closest('.a-tile'); if (e.pointerType === 'touch' || e.pointerType === 'pen') { if (!t?.dataset.id || guest) return; const x = e.clientX, y = e.clientY, h = setTimeout(() => { off(); if (!has(t.dataset.id)) flip(t.dataset.id); on = true; ate = true; navigator.vibrate?.(8); paint(); }, 420), mv = m => Math.hypot(m.clientX - x, m.clientY - y) > 9 && off(), off = () => { clearTimeout(h); removeEventListener('pointermove', mv); removeEventListener('pointerup', off); removeEventListener('pointercancel', off); }; addEventListener('pointermove', mv); addEventListener('pointerup', off); addEventListener('pointercancel', off); return; }
    if (guest || e.button || e.target.closest('a,input,select,.l-bar,.a-pick,.a-nil,[data-act]') || t && !(on || sel.length)) return;
    const x0 = e.pageX, y0 = e.pageY, base = e.shiftKey || on || sel.length ? sel.slice() : []; let r = null, cy = 0, raf = 0, cx = 0;
    const upd = () => { const X = cx, Y = cy + scrollY, L = Math.min(x0, X), R = Math.max(x0, X), A = Math.min(y0, Y), B = Math.max(y0, Y); r.style.cssText = `left:${L}px;top:${A}px;width:${R - L}px;height:${B - A}px`; const hit = $$('.a-tile[data-id]', w).filter(q => { const b = q.getBoundingClientRect(); return b.left < R && b.right > L && b.top + scrollY < B && b.bottom + scrollY > A; }).map(q => q.dataset.id); sel = [...new Set([...base, ...hit])]; paint(); };
    const roll = () => { const v = cy < 90 ? cy - 90 : cy > innerHeight - 60 ? cy - innerHeight + 60 : 0; if (v) { scrollBy(0, v / 3); upd(); } raf = requestAnimationFrame(roll); };
    const mv = m => { cx = m.clientX + scrollX; cy = m.clientY; if (!r) { if (Math.hypot(m.pageX - x0, m.pageY - y0) < 6) return; r = document.createElement('div'); r.className = 'l-box'; document.body.append(r); document.documentElement.classList.add('l-boxing'); on = true; raf = requestAnimationFrame(roll); } upd(); };
    const end = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', end); cancelAnimationFrame(raf); document.documentElement.classList.remove('l-boxing'); if (r) { r.remove(); ate = true; setTimeout(() => { ate = false; }, 50); on = sel.length > 0; paint(); } }; addEventListener('pointermove', mv); addEventListener('pointerup', end);
  };
  /* drag things onto a project */
  const dock = e => {
    const t = e.target.closest?.('.a-tile[data-id]'); if (!t || guest || binned) return; if ((on || sel.length) && !has(t.dataset.id)) return e.preventDefault(); const ids = has(t.dataset.id) ? sel.slice() : [t.dataset.id]; e.dataTransfer.setData('text/sloosh', ids.join()); e.dataTransfer.effectAllowed = 'move'; const im = $('img', t); if (im) e.dataTransfer.setDragImage(im, 40, 40);
    const d = document.createElement('div'); d.className = 'l-dock'; d.dataset.theme = 'light'; d.innerHTML = `${(o.folders?.() || []).map(f => `<div data-fold="${esc(f)}">${icon('folder')}<b>${esc(f)}</b></div>`).join('')}${T.live().filter(p => p.id !== o.project).slice(0, 5).map(p => `<div data-p="${p.id}">${icon('folder')}<b>${esc(p.name)}</b></div>`).join('')}<div data-p="new">${icon('plus')}<b>New project</b></div><div data-p="bin">${icon('bin')}<b>Bin</b></div>`;
    setTimeout(() => document.body.append(d)); d.ondragover = x => { x.preventDefault(); $$('div', d).forEach(q => q.toggleAttribute('data-on', q === x.target.closest('[data-p],[data-fold]'))); };
    d.ondrop = async x => { x.preventDefault(); const q = x.target.closest('[data-p],[data-fold]'); d.remove(); if (!q) return; const p = q.dataset.p; if (q.dataset.fold) { S.change(ids, { folder: q.dataset.fold }); toast(`In ${q.dataset.fold}.`); } else if (p === 'bin') S.bin(ids); else if (p === 'new') { const n = await askFor('Name the project', { yes: 'Make it' }); if (n) T.put(ids, S.addProject(n).id); } else T.put(ids, p); clear(); };
    addEventListener('dragend', () => d.remove(), { once: true });
  };
  const key = e => {
    if ($('dialog[open]') || $('.a-menu') || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || !list.length) return; const t = e.target.closest?.('.l-wall .a-tile'), k = e.key;
    if ((e.metaKey || e.ctrlKey) && k.toLowerCase() === 'a' && !guest) { e.preventDefault(); return all(); } if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (k === 'Escape' && (on || sel.length)) return clear(); if (/^Arrow/.test(k) && (t || document.activeElement === document.body || e.target.matches?.('h1'))) { const n = t ? T.near(t, k, w) : $('.a-tile', w); if (n) { e.preventDefault(); $('.pic', n).focus(); n.scrollIntoView({ block: 'nearest' }); if (e.shiftKey && !guest) { if (t && !has(t.dataset.id)) flip(t.dataset.id); if (!has(n.dataset.id)) flip(n.dataset.id); } } return; }
    if (guest) return; if (k === 'x' && t) return flip(t.dataset.id); if ((k === 'Delete' || k === 'Backspace') && (sel.length || t)) { e.preventDefault(); const ids = sel.length ? sel : [t.dataset.id]; clear(); return binned ? null : S.bin(ids); } if (k === 'f' && t && !binned) { T.love(t.dataset.id); }
  };
  box.addEventListener('click', click); document.addEventListener('pointerdown', o.wide === false ? () => {} : downIf); box.addEventListener('dragstart', dock); addEventListener('keydown', key); box.addEventListener('contextmenu', e => { if (matchMedia('(pointer:coarse)').matches && e.target.closest('.a-tile')) e.preventDefault(); });
  function downIf(e) { if (e.target.closest?.('.p') && !$('dialog[open]') && (box.contains(e.target) || e.target.matches('.a-page,.a-head,.p'))) down(e); }
  hoverFilms(w); if (o.jobs) jobKeys(w);
  const offs = [S.on('items', () => draw({ keep: true }))]; if (o.jobs) offs.push(S.on('jobs', j => { if (sig() !== states) return draw({ keep: true }); const p = j && $(`[data-job="${j.id}"] [data-slot=progress]`, w); if (p) { p.setAttribute('aria-valuenow', Math.round(j.p * 100)); p.firstElementChild.style.width = j.p * 100 + '%'; } }));
  draw();
  return { draw, size, all, clear, pick: () => { on = !on || sel.length > 0 && !on; if (!on) sel = []; paint(); }, get on() { return on || sel.length > 0; }, stop: () => { offs.forEach(f => f()); io?.disconnect(); removeEventListener('keydown', key); document.removeEventListener('pointerdown', downIf); document.documentElement.removeAttribute('data-picking'); $('.l-dock')?.remove(); } };
}
