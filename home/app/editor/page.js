/* New space: where you start, the canvas, yours, and every run. */
import { $, $$, esc, icon, button, credits, sheet, toast, dialog, calm } from '../../js/lib.js';
import { head, tabs, empty, menu, askFor, picks, press } from '../ui.js';
import * as S from '../state.js';
import { KINDS, glyph } from './kinds.js';
import * as D from './doc.js';
import { READY, FILMS, pose, build } from './ready.js';
import * as run from './run.js';
import { look } from './piece.js';
await sheet('../app/editor/editor.css');

const part = a => (a || '').split('/');
export const title = a => ({ edit: 'New space', view: 'A Space', mine: 'Your Spaces', runs: 'Runs' })[part(a)[0]] || 'New space';
const nav = now => tabs([['new', 'Start', '#new-space'], ['mine', 'Yours', '#new-space/mine'], ['runs', 'Runs', '#new-space/runs']], now, 'New space');
const stageOf = html => `<div class="a-stage" data-theme="yellow">${html}</div>`;

export function render(el, arg) {
  const [what, id] = part(arg);
  if (what === 'mine') return mine(el); if (what === 'runs') return runs(el); if (what === 'edit' || what === 'view') return canvas(el, id, what === 'view'); if (what) { el.innerHTML = gone(); return; } return start(el);
}
const gone = () => stageOf(empty('mouse-shy', 'That one isn’t here.', `<div class="duo">${button('plus', 'Start a new one', { href: '#new-space' })}${button('back', 'See yours', { href: '#new-space/mine', variant: 'secondary' })}</div>`));

/* ---------- where it starts ---------- */
const open = d => { if (!S.signedIn()) d.guest = true; if (!S.signedIn()) { D.save(d); } else D.save(d); location.hash = 'new-space/edit/' + d.id; };
function start(el) {
  const back = D.mine().filter(x => !x.guest || !S.signedIn()).slice(0, 4), wait = S.sim() === 'loading';
  el.innerHTML = `<div class="ns" data-theme="yellow"><form class="ns-f"><h1 class="t-shout" tabindex="-1">Wire it up.</h1><label class="ns-q"><span class="vh">What should it make?</span><textarea rows="2" maxlength="400" placeholder="Four pictures of our serum, in four places"></textarea></label><div class="duo"><button data-slot="button" data-variant="default" data-size="lg">${icon('wand')}<span>Wire it for me</span></button>${button('plus', 'Start empty', { act: 'blank', variant: 'secondary' })}</div><p class="ns-e" role="status"></p></form><img class="critter" src="kit/critters/squirrel.webp" alt=""></div>
    <div class="a-page">${nav('new')}${back.length ? `<section class="ns-s"><h2 class="t-title">Keep going</h2><div class="ns-k">${back.map(card).join('')}</div></section>` : ''}<section class="ns-s"><h2 class="t-title">Already wired</h2><div class="ns-r">${wait ? Array.from({ length: 6 }, () => '<div data-slot="skeleton" class="sk"></div>').join('') : READY.map(tile).join('')}</div></section></div>`;
  const f = $('.ns-f', el), q = $('textarea', f), er = $('.ns-e', f); let busy = false;
  q.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); f.requestSubmit(); } }); q.addEventListener('input', () => { er.textContent = ''; });
  f.addEventListener('submit', e => { e.preventDefault(); if (busy) return; const v = q.value.trim() || ''; if (v.length < 4) { er.textContent = 'Say what it should make.'; return q.focus(); } busy = true; const b = $('button[data-variant=default]', f); b.setAttribute('aria-busy', 'true'); $('span', b).textContent = 'Wiring it up'; setTimeout(() => { if (!el.isConnected) return; if (S.sim() === 'failed') { busy = false; b.removeAttribute('aria-busy'); $('span', b).textContent = 'Try again'; er.textContent = 'That didn’t work. Your words are safe.'; return; } open(build(v)); }, 1300); });
  el.addEventListener('click', async e => { if (e.target.closest('[data-act=blank]')) return open(D.blank()); const r = e.target.closest('[data-r]'); if (r) { const x = READY.find(y => y.k === r.dataset.r); return open(pose(x.build())); } if (more(e, () => start(el))) return; });
  plays(el);
}
/* what goes in, the wire, what comes out */
const tile = r => { const v = SHAPE[r.to] || 1, film = FILMS.has(r.to); return `<button type="button" class="rd" data-r="${r.k}" style="--r:${v}"><span class="rd-p"><span class="in">${r.from.length ? `<img src="media/${r.from[0]}.webp" alt="" loading="lazy">` : `<i>${icon('text')}</i>`}</span><svg viewBox="0 0 40 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 50C20 50 20 50 40 50"/></svg><span class="out pic"><img src="media/${r.to}.webp" alt="" loading="lazy">${film ? `<video data-src="media/${r.to}.mp4" muted loop playsinline preload="none"></video>` : ''}</span></span><b>${r.name}</b></button>`; };
const SHAPE = { 'w-ad-hat': .8, 'c-shot-2': 1.81, 'tool-light': .8, serum: .5626, street: .5617, cans: .5626, toy: 1, popup: 1 };
function plays(el) { const go = (e, on) => { const v = e.target.closest?.('.rd,.cd')?.querySelector('video'); if (!v || calm.matches) return; if (on) { v.src ||= v.dataset.src; v.play().then(() => v.classList.add('on')).catch(() => {}); } else if (!e.target.closest('.rd,.cd').contains(e.relatedTarget)) { v.pause(); v.classList.remove('on'); } }; el.addEventListener('pointerover', e => go(e, 1)); el.addEventListener('pointerout', e => go(e, 0)); el.addEventListener('focusin', e => go(e, 1)); el.addEventListener('focusout', e => go(e, 0)); }

/* ---------- yours ---------- */
const card = x => `<div class="cd" data-id="${x.id}"><a href="#new-space/edit/${x.id}" aria-label="${esc(x.name)}"><span class="cd-p" ${x.pic ? '' : 'data-none'}>${x.pic ? `<img src="${esc(x.pic.src)}" alt="">${x.pic.film ? `<video data-src="${esc(x.pic.film)}" muted loop playsinline preload="none"></video>` : ''}` : glyph('any') || ''}</span></a><div><b>${esc(x.name)}</b><small>${x.live ? 'Live' : 'Draft'}, ${S.since(x.at).toLowerCase()}</small></div><button type="button" data-slot="button" data-variant="ghost" data-size="icon-sm" data-act="cd" aria-label="More for ${esc(x.name)}">${icon('more')}</button></div>`;
function more(e, again) {
  const b = e.target.closest('[data-act=cd]'); if (!b) return false; const id = b.closest('.cd').dataset.id, d = D.get(id), x = D.mine().find(q => q.id === id); if (!d) return true;
  menu(b, [['pen', 'Open it', () => { location.hash = 'new-space/edit/' + id; }], ['text', 'Rename', async () => { const n = await askFor('What’s it called?', { value: d.name }); if (n) { d.name = n; D.save(d); again(); } }], ['copy', 'Make a copy', () => { D.save(D.twin(d, d.name + ', again')); again(); toast('Copied.'); }], ['eye', 'See what others see', () => { location.hash = 'new-space/view/' + id; }], ['save', 'Save as a file', () => import('./publish.js').then(m => m.download(d))], x?.live && ['undo', 'Take it down', () => { const was = d.live; d.live = null; D.save(d); again(); toast('Taken down.', ['Undo', () => { d.live = was; D.save(d); again(); }]); }], null, ['bin', 'Delete', () => { const back = D.away(id); again(); toast('Gone.', ['Undo', () => { back(); again(); }]); }]].filter(q => q !== undefined && q !== false && q !== null || q === null), { label: 'More' }); return true;
}
let show = 'all';
function mine(el) {
  const draw = () => {
    if (S.sim() === 'loading') { el.innerHTML = `<div class="a-page">${head('Yours')}${nav('mine')}<div class="cds" aria-busy="true" aria-label="Loading">${Array.from({ length: 6 }, () => '<div class="cd"><div data-slot="skeleton" class="cd-p"></div></div>').join('')}</div></div>`; return; }
    if (!S.signedIn() && !D.mine().length) { el.innerHTML = stageOf(empty('cat-up', 'Come in to keep things.', `<div class="duo">${button('next', 'Come in', { act: 'door' })}${button('plus', 'Play without an account', { href: '#new-space', variant: 'secondary' })}</div>`)); return; }
    const all = D.mine(), l = all.filter(x => show === 'all' || (show === 'live') === !!x.live);
    if (!all.length) { el.innerHTML = stageOf(empty('bird-go', 'Nothing wired yet.', `<div class="duo">${button('plus', 'Start one', { href: '#new-space' })}${button('add', 'Bring in a file', { act: 'bring', variant: 'secondary' })}</div>`)); return; }
    el.innerHTML = `<div class="a-page">${head('Yours', { act: button('add', 'Bring in a file', { act: 'bring', variant: 'secondary' }) + button('plus', 'Start one', { href: '#new-space' }) })}<div class="ns-b">${nav('mine')}${picks([['all', 'All'], ['live', 'Live'], ['draft', 'Drafts']], show, 'show')}</div>${l.length ? `<div class="cds">${l.map(card).join('')}</div>` : `<p class="t-title none">${show === 'live' ? 'Nothing live yet.' : 'No drafts. All out there.'}</p>`}</div>`;
  };
  draw(); plays(el); const off = S.on('user', draw);
  el.addEventListener('click', e => { if (more(e, draw)) return; const s = e.target.closest('[data-show]'); if (s) { show = s.dataset.show; draw(); } if (e.target.closest('[data-act=bring]')) import('./editor.js').then(m => m.pickFile(t => { try { open(D.read(t)); } catch (x) { toast(x.message); } })); });
  return off;
}

/* ---------- every run ---------- */
const HOW = { done: 'Done', failed: 'Broke', stopped: 'Stopped', making: 'Making it', yours: 'Needs your yes' };
function runs(el) {
  const draw = () => {
    if (!S.signedIn()) { el.innerHTML = stageOf(empty('dog-turn', 'No runs yet.', `<div class="duo">${button('next', 'Come in', { act: 'door' })}${button('eye', 'Look around', { href: '#new-space', variant: 'secondary' })}</div>`)); return; }
    const now = D.mine().map(x => run.running(x.id)).filter(Boolean).map(R => ({ id: R.id, doc: R.doc, name: R.d.name, at: R.at, state: R.list.some(n => n.st === 'yours') ? 'yours' : 'making', cost: R.spent, out: [], p: 1 - R.left.size / R.list.length })), l = [...now, ...D.runs()];
    if (!l.length) { el.innerHTML = stageOf(empty('dog-turn', 'No runs yet.', button('plus', 'Start one', { href: '#new-space' }))); return; }
    el.innerHTML = `<div class="a-page">${head('Runs')}${nav('runs')}<div class="a-rows rns">${l.map(r => `<div data-r="${r.id}"><span class="ey" data-s="${{ stopped: 'skipped' }[r.state] || r.state}"></span><a class="rl" href="#new-space/edit/${r.doc}"><b>${esc(r.name)}</b><small>${r.why ? esc(r.why) : `${HOW[r.state]}, ${S.since(r.at).toLowerCase()}`}</small></a><span class="rn-p">${r.out.slice(0, 4).map((v, i) => v.src ? `<button type="button" data-look="${i}" aria-label="Look closer"><img src="${esc(v.src)}" alt=""></button>` : '').join('')}</span><span class="end">${r.cost ? credits(r.cost) : ''}${r.state === 'making' ? button('stop', 'Stop', { act: 'halt', size: 'sm', variant: 'secondary', attrs: `data-d="${r.doc}"` }) : button(r.state === 'yours' ? 'hand' : 'again', r.state === 'yours' ? 'Answer' : 'Open', { href: '#new-space/edit/' + r.doc, size: 'sm', variant: 'secondary' })}</span></div>`).join('')}</div></div>`;
  };
  draw(); let t = 0; const later = () => { clearTimeout(t); t = setTimeout(draw, 60); }, off = [run.on((d, n, w) => w !== 'p' && later()), S.on('user', draw)];
  el.addEventListener('click', e => { const b = e.target.closest('[data-look]'), h = e.target.closest('[data-act=halt]'); if (b) { const r = D.runs().find(x => x.id === b.closest('[data-r]').dataset.r); look(r.out, +b.dataset.look); } if (h) run.stop(h.dataset.d); });
  return () => { clearTimeout(t); off.forEach(f => f()); };
}

/* ---------- the canvas ---------- */
/* a state, looked at on purpose */
const POSE = { failed: { state: 'failed', at: n => n.k === 'image' || n.k === 'clip' }, approve: { state: 'yours', at: n => n.k === 'approve' }, making: { state: 'making', at: n => n.k === 'image' || n.k === 'clip' } };
function canvas(el, id, ro) {
  let end = null, dead = false; const s = S.sim(), ghost = () => { document.documentElement.dataset.canvas = ''; el.innerHTML = `<div class="ed is-ghost" aria-busy="true" aria-label="Loading"><header class="ed-top"><a class="lv" href="#new-space" aria-label="Leave">${icon('back')}</a><span data-slot="skeleton" style="width:180px;height:22px"></span></header><div class="gh">${[[8, 20, 17, 24], [8, 52, 17, 30], [34, 30, 19, 44], [62, 24, 24, 56]].map(([x, y, w, h]) => `<div data-slot="skeleton" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%"></div>`).join('')}</div></div>`; };
  if (s === 'loading') { ghost(); return () => { delete document.documentElement.dataset.canvas; }; }
  let d = id === 'new' ? D.blank() : id === 'many' ? many() : D.get(id) || D.ready(id); if (!d) { el.innerHTML = gone(); return; }
  if (!ro && !S.signedIn() && !d.guest) { d = D.twin(d, d.name); d.guest = true; d.id = 'g-' + id; const kept = D.get(d.id); if (kept) d = kept; }
  if (id === 'new' && S.signedIn()) d.id = 'new-' + Date.now().toString(36);
  if (POSE[s] && !ro) { d = D.twin(d, d.name); d.id = id + '-' + s; for (const n of d.nodes) { n.out = null; n.st = ''; n.sig = ''; } pose(d, POSE[s]); if (s === 'failed') for (const n of d.nodes) if (n.st === 'failed') n.why = 'The model gave up halfway.'; if (s === 'approve') for (const n of d.nodes) if (n.st === 'waiting') n.st = ''; }
  if (s === 'fresh') { d = D.twin(d, d.name); d.id = id + '-fresh'; for (const n of d.nodes) { n.out = null; n.st = ''; n.sig = ''; } }
  if (!ro && s === 'making') { for (const n of d.nodes) if (n.st === 'making' || n.st === 'waiting') n.st = ''; }
  import('./editor.js').then(m => { if (dead) return; end = m.editor(el, d, { ro }); if (s === 'making') import('./run.js').then(r => r.start(d, {})); });
  return () => { dead = true; end?.(); };
}
/* sixty and more pieces, to be sure it stays quick */
function many() { const d = D.blank('Sixty-odd pieces'); for (let i = 0; i < 12; i++) { const c = pose(READY[i % READY.length].build()); for (const n of c.nodes) { n.id += '-' + i; n.x += (i % 3) * 2700; n.y += (i / 3 | 0) * 1300; } for (const w of c.wires) { w.id += '-' + i; w.a += '-' + i; w.b += '-' + i; } d.nodes.push(...c.nodes); d.wires.push(...c.wires); } d.id = 'many'; const P = D.plan(d); for (const n of d.nodes) if (n.out) n.sig = P[n.id].sig; return d; }
