/* One run, drawn in any state. Used beside the form and on its own page. */
import { $, $$, esc, icon, button, round, credits, copy, dialog, toast, calm } from '../../js/lib.js';
import { state as sign } from '../../js/words.js';
import { menu, askFor, hoverFilms, open as viewer, S } from '../ui.js';
import * as R from './engine.js';
import { find, stepsOf, stepPrice } from './data.js';

export const WORD = { waiting: 'In line', making: 'Making', asking: 'Needs you', done: 'Done', partial: 'Mostly done', failed: 'Broke', stopped: 'Stopped' };
const pct = r => Math.round(R.part(r) * 100);
const ROWWORD = { next: 'Next', making: 'Making', done: 'Done', broke: 'Broke', off: 'Not made' };
/* one result, whole */
const shot = (o, i, n, name) => o.state === 'done' ? `<figure class="sp-o" style="--r:${o.r}" data-o="${i}"><button type="button" class="pic" data-act="o-open" aria-label="Open ${esc(name)}">${o.film ? `<video src="${o.film}" poster="${o.src}" muted loop playsinline${n === 1 ? ' data-play' : ` data-hover="${o.film}"`}></video>` : `<img src="${o.src}" alt="${esc(name)}">`}</button>${n > 1 ? `<figcaption>${button('save', 'Download', { size: 'sm', variant: 'ghost', act: 'o-save' })}${button('more', 'More', { size: 'sm', variant: 'ghost', act: 'o-more' })}</figcaption>` : ''}</figure>`
  : `<div class="sp-o is-${o.state}" style="--r:${o.r}"><div class="pic"><b>${o.state === 'broke' ? 'This one broke.' : o.state === 'off' ? 'Not made.' : 'Next up.'}</b></div></div>`;
const grid = l => `<div class="sp-outs" data-n="${Math.min(l.length, 6)}" style="--sum:${l.reduce((n, o) => n + o.r, 0)}">${l.map((o, i) => shot(o, i, l.length, o.name || `Result ${i + 1}`)).join('')}</div>`;
const table = r => `<ol class="sp-rows">${r.rows.map((x, i) => `<li data-o="${i}" data-state="${x.state}"><img src="${x.src}" alt="">${x.out ? `<button type="button" class="got" data-act="o-open" aria-label="Open ${esc(x.name)}"><img src="${x.out.src}" alt=""></button>` : '<i></i>'}<b>${esc(x.name || `Row ${i + 1}`)}</b><span>${ROWWORD[x.state]}</span>${x.state === 'done' ? round('save', `Download ${esc(x.name)}`, 'o-save') : ''}</li>`).join('')}</ol>`;

function html(r, ctx) {
  const s = find(r.k), st = stepsOf(s), at = R.stepAt(r), left = R.TRIES - r.tries, got = (r.rows || r.outs).filter(o => o.state === 'done');
  if (R.live(r)) return `<div class="rp-on" data-theme="yellow"><div class="rp-sign"><div></div></div><div class="rp-b"><h2 class="t-title" data-say role="status"></h2><div data-slot="progress" role="progressbar" aria-label="${esc(s.name)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct(r)}"><div data-slot="progress-indicator" style="transform:none"></div></div>
      ${r.rows ? '' : `<ol class="rp-steps">${st.map((x, i) => `<li data-on="${r.state === 'waiting' ? '' : i < at ? 'was' : i === at ? 'now' : ''}">${x.n}</li>`).join('')}</ol>`}<div class="rp-stop">${button('stop', 'Stop', { act: 'r-stop', variant: 'outline' })}</div></div></div>${r.rows ? table(r) : got.length ? grid(r.outs) : ''}`;
  if (r.state === 'asking') { const o = R.preview(r); return `<div class="rp-ask"><div class="rp-ask-p" style="--r:${o.r}"><img src="${o.src}" alt="${r.rows ? 'The first one' : esc(st[r.askAt].n)}"></div><div class="rp-ask-b" data-theme="yellow"><h2 class="t-head">${r.rows ? 'Good enough for the rest?' : st[r.askAt].ask}</h2><p class="t-body">${left ? (r.tries ? `${left} ${left === 1 ? 'try' : 'tries'} left.` : r.rows ? `${r.rows.length - 1} more to go.` : 'Nothing moves until you say.') : 'That was the last try.'}</p>
      <div class="duo">${button('check', 'Approve and carry on', { act: 'r-yes', end: r.rows ? `<b class="n">${credits((r.rows.length - 1) * r.one)}</b>` : '' })}${left ? button('again', r.rows ? 'Try the first one again' : 'Try that step again', { act: 'r-redo', variant: 'outline', end: `<b class="n">${credits(r.rows ? r.one : stepPrice())}</b>` }) : ''}${button('stop', 'Stop', { act: 'r-stop', variant: 'outline' })}</div></div></div>${r.rows ? table(r) : ''}`; }
  if (r.state === 'failed') return `<div class="rp-on" data-theme="yellow"><div class="rp-sign"><div></div></div><div class="rp-b"><h2 class="t-title" role="status">Your ${credits(r.back || r.cost)} are back.</h2><p class="t-body">Everything you filled in is still here.</p><div class="duo">${button('again', 'Try again', { act: 'r-again' })}${button('pen', 'Change something', { act: 'r-change', variant: 'outline' })}</div></div></div>`;
  if (r.state === 'stopped' && !got.length) return `<div class="rp-on" data-theme="yellow"><div class="rp-sign"><div></div></div><div class="rp-b"><h2 class="t-title" role="status">Your ${credits(r.back || r.cost)} are back.</h2><div class="duo">${button('again', 'Start again', { act: 'r-again' })}${button('pen', 'Change something', { act: 'r-change', variant: 'outline' })}</div></div></div>`;
  const size = 'default', pic = got.some(o => !(o.out || o).film), bad = (r.rows || r.outs).filter(o => o.state === 'broke').length;
  return `<div class="rp-done${got.length === 1 && !r.rows && !bad && r.state === 'done' ? ' is-one' : ''}"><header><h2 class="t-head" role="status">${r.state === 'stopped' ? 'You stopped it.' : bad ? `${got.length} of ${(r.rows || r.outs).length} made it.` : got.length > 1 ? 'Here they are.' : 'Here it is.'}</h2>${bad || r.state === 'stopped' ? `<p class="t-body">${r.back ? `${credits(r.back)} came back for the rest.` : 'You keep what finished.'}</p>` : ''}</header>
    <div class="rp-do">${bad ? button('again', bad > 1 ? 'Make the missing ones' : 'Make the missing one', { act: 'r-mend', size, end: `<b class="n">${credits(Math.max(1, r.back))}</b>` }) : button('save', got.length > 1 ? 'Download all' : 'Download', { act: 'r-save', size })}${button('pen', 'Use again with changes', { act: 'r-change', size, variant: 'secondary' })}${button('folder', 'Save to a project', { act: 'r-project', size, variant: 'secondary' })}${pic ? button('film', 'Make a film of it', { act: 'r-film', size, variant: 'secondary' }) : ''}${button('share', 'Share', { act: 'r-share', size, variant: 'secondary' })}</div>${r.rows ? table(r) : grid(r.outs)}</div>`;
}
const down = o => { const a = Object.assign(document.createElement('a'), { href: o.film || o.src, download: (o.film || o.src).split('/').pop() }); document.body.append(a); a.click(); a.remove(); };
/* look at one thing big: the library's own viewer, or this small one until it is there */
export function look(o, name, id, ids) { const own = () => { const d = dialog(`<button type="button" data-slot="dialog-close" data-act="close" aria-label="Close">${icon('x')}</button><div class="sp-look" style="--r:${o.r}">${o.film ? `<video src="${o.film}" poster="${o.src}" controls autoplay loop playsinline></video>` : `<img src="${o.src}" alt="${esc(name)}">`}</div>`, { theme: 'dark', kind: 'is-look', label: name }); return d; }; id ? viewer(id, ids).catch(own) : own(); }
export function toProject(b, ids) {
  const put = p => { const was = ids.map(i => [i, S.item(i)?.project ?? null]); S.change(ids, { project: p.id }); toast(`In ${p.name}.`, ['Undo', () => was.forEach(([i, x]) => S.change(i, { project: x }))]); };
  menu(b, [...S.projects().map(p => ['folder', esc(p.name), () => put(p)]), S.projects().length ? null : false, ['plus', 'New project', async () => { const n = await askFor('Name the project', { hint: 'Winter launch', yes: 'Make it' }); if (n) put(S.addProject(n)); }]].filter(x => x !== false), { label: 'Save to a project' });
}
/* who can open the link */
export function share(r, one) {
  const what = one != null ? `result/${r.id}-${one}` : (r.rows || r.outs).filter(o => o.state === 'done').length === 1 ? `result/${r.id}-0` : `set/${r.id}`, link = p => location.href.split('#')[0] + '#share/' + p;
  const d = dialog('<div class="sp-share"></div>', { kind: 'a-small', theme: 'dark', label: 'Share' }), box = $('.sp-share', d); let run = false;
  const draw = () => { const x = R.shareOf(r.id); box.innerHTML = `<h2 class="t-head">${x.on ? 'Anyone with it can look.' : 'Only you can see this.'}</h2>${x.on ? `<div data-slot="input-group"><input data-slot="input-group-control" readonly value="${esc(link(run ? 'run/' + r.id : what))}" aria-label="The link"></div>
    <label class="a-sw" for="sh-run"><span>Show what I filled in too</span><button type="button" role="switch" id="sh-run" data-slot="switch" aria-checked="${run}" data-state="${run ? 'checked' : 'unchecked'}"><span data-slot="switch-thumb" data-state="${run ? 'checked' : 'unchecked'}"></span></button></label>
    <div class="sp-opts" role="radiogroup" aria-label="How long it works">${[[0, 'Forever'], [7, 'A week'], [1, 'A day']].map(([v, n]) => `<button type="button" role="radio" data-slot="toggle-group-item" data-days="${v}" aria-checked="${(x.days || 0) === v}" data-state="${(x.days || 0) === v ? 'on' : 'off'}">${n}</button>`).join('')}</div><div class="duo">${button('copy', 'Copy the link', { act: 'sh-copy' })}${button('eye', 'See what they see', { href: '#share/' + (run ? 'run/' + r.id : what), variant: 'secondary' })}${button('lock', 'Make it private', { act: 'sh-off', variant: 'ghost' })}</div>` : `<div class="duo">${button('link', 'Make a link', { act: 'sh-on' })}${button('x', 'Not now', { act: 'close', variant: 'secondary' })}</div>`}`; };
  box.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.id === 'sh-run') { run = !run; draw(); $('#sh-run', box).focus(); } if (b.dataset.days) { const n = +b.dataset.days; R.setShare(r.id, { days: n, until: n ? Date.now() + n * 864e5 : 0 }); draw(); $(`[data-days="${n}"]`, box).focus(); } const a = b.dataset.act; if (a === 'sh-on') { R.setShare(r.id, { on: true, until: 0, days: 0 }); draw(); $('[data-act=sh-copy]', box).focus(); } if (a === 'sh-off') { R.setShare(r.id, { on: false }); draw(); toast('Private again. The old link is off.'); } if (a === 'sh-copy') copy(link(run ? 'run/' + r.id : what), 'Link copied.'); });
  draw();
}
/* mount(box, id, { again, change }) -> stop */
export function mount(box, id, { again, change, small } = {}) {
  let key = ''; R.viewing.add(id); box.classList.add('rp');
  const draw = () => {
    const r = R.get(id); if (!r) return; const k = [r.state, r.tries, r.look, R.live(r) && R.stepAt(r), (r.rows || r.outs).map(o => o.state).join()].join('|');
    if (k !== key) {
      const was = key.split('|')[0], y = document.activeElement && box.contains(document.activeElement), had = y && document.activeElement.dataset.act; key = k;
      /* the same screen, a step further: keep the animal where it is */
      if (was === r.state && R.live(r) && $('.rp-on', box)) { const t = document.createElement('div'); t.innerHTML = html(r); const a = $('.rp-steps', box); if (a) a.innerHTML = $('.rp-steps', t).innerHTML; const old = $('.sp-rows,.sp-outs', box), now = $('.sp-rows,.sp-outs', t); old && now ? old.replaceWith(now) : now && box.append(now); }
      else { box.dataset.state = r.state; box.innerHTML = html(r); const g = $('.rp-sign div', box); if (g) sign(g, r.state === 'failed' ? 'broke' : r.state === 'stopped' ? 'looking' : r.state === 'waiting' ? 'looking' : 'making', r.state === 'failed' ? 'That broke.' : r.state === 'stopped' ? 'Stopped.' : r.state === 'waiting' ? 'In line.' : 'Making it.'); if (had) ($(`[data-act="${had}"]`, box) || $('button', box))?.focus({ preventScroll: true }); }
      const v = $('[data-play]', box); if (v && !calm.matches) v.play().catch(() => {}); $$('[data-hover]', box).forEach(x => { x.preload = 'none'; });
    }
    if (R.live(r)) { const p = pct(r), b = $('[data-slot=progress]', box); b.setAttribute('aria-valuenow', p); b.firstElementChild.style.width = Math.max(4, p) + '%'; const t = $('[data-say]', box), w = r.state === 'waiting' ? 'Your turn soon.' : R.late(r) ? 'Longer than usual. Still going.' : r.rows ? `${r.rows.filter(x => x.state === 'done').length} of ${r.rows.length} done` : stepsOf(find(r.k))[R.stepAt(r)].n; if (t.textContent !== w) t.textContent = w; }
  };
  const click = e => {
    const b = e.target.closest('[data-act]'), r = R.get(id); if (!b || !r) return; const a = b.dataset.act, l = r.rows || r.outs, i = +b.closest('[data-o]')?.dataset.o, x = l[i], o = x && (x.out || x), done = l.filter(y => y.state === 'done');
    if (a === 'r-stop') R.stop(r); if (a === 'r-yes') R.yes(r); if (a === 'r-redo') R.redo(r); if (a === 'r-mend') R.mend(r);
    if (a === 'r-again') { const n = R.again(r); if (n) again ? again(n) : location.hash = 'run/' + n.id; } if (a === 'r-change') change ? change(r) : location.hash = `spaces/open/${r.k}?from=${r.id}`;
    if (a === 'r-save') { done.forEach((y, n) => setTimeout(() => down(y.out || y), n * 250)); toast(done.length > 1 ? `${done.length} files on their way.` : 'On its way.'); } if (a === 'r-share') share(r);
    if (a === 'r-project') toProject(b, done.map(y => R.idOf(r, y))); if (a === 'r-film') { const ps = done.filter(z => !(z.out || z).film), to = y => { location.hash = 'studio/video?on=' + R.idOf(r, y); }; ps.length < 2 ? to(ps[0]) : menu(b, ps.map((y, n) => ['', esc(y.name || `Number ${n + 1}`), () => to(y), '', `<img class="sp-mi" src="${(y.out || y).src}" alt="">`]), { label: 'Which one' }); }
    if (a === 'o-open') look(o, x.name || `${find(r.k).name}`, R.idOf(r, x), done.map(y => R.idOf(r, y))); if (a === 'o-save') { down(o); toast('On its way.'); }
    if (a === 'o-more') menu(b, [['folder', 'Save to a project', () => toProject(b, [R.idOf(r, x)])], !o.film && ['film', 'Make a film of it', () => { location.hash = 'studio/video?on=' + R.idOf(r, x); }], ['share', 'Share this one', () => share(r, i)]].filter(Boolean));
  };
  box.addEventListener('click', click); const off = R.on(r => (r.id === id) && draw()); draw(); hoverFilms(box);
  return () => { off(); R.viewing.delete(id); box.removeEventListener('click', click); $('.rp-sign div', box)?._sign?.destroy?.(); };
}
