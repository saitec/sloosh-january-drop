/* One thing, big. open(id, ids): ids are the neighbours for the arrows and the swipe. Back closes it.
   address: it was opened by #library?open=, which is a step in Back already, so it adds none of its own and closing it becomes the library. */
import { $, $$, esc, icon, button, round, credits, dialog, toast, copy, clock, calm, critter, log } from '../../js/lib.js';
import { menu, askFor, sure } from '../ui.js';
import * as S from '../state.js';
import * as T from './things.js';
import SPACES from '../../data/spaces.js';
import { agentBy, handOff, refine } from '../../js/agent.js';
import { openDoor } from '../../js/door.js';
import { seen } from '../frame.js';
let up = null;
const swipe = 60;

export async function open(id, ids, { guest = S.sim() === 'guest', address = false } = {}) {
  log('opened', { id }); await T.css; const first = S.item(id); if (first?.kind === 'element') return T.openElement(id); if (up) up.close();
  let list = (ids?.length ? ids : [id]).slice(), now = id, off = [], zoom = null, leaving = false, sized = ''; if (!list.includes(id)) list.unshift(id);
  const from = document.activeElement;
  if (!address) history.pushState({ ...(history.state || {}), viewer: 1 }, '', location.href);
  const d = up = dialog('', { kind: 'a-full l-view', label: 'Viewer', onclose: how => { up = null; stopAll(); T.freeToast(); removeEventListener('popstate', back); removeEventListener('keydown', key, true); if (how === 'left') return; if (!leaving) { if (address) { if (/[?&]open=/.test(location.hash)) location.replace('#library'); return; } /* unless they have gone on already */ if (history.state?.viewer) history.back(); } document.querySelector(`[data-id="${CSS.escape(now)}"] .pic`)?.focus({ preventScroll: true }) ?? from?.focus?.({ preventScroll: true }); } });
  T.hostToast(d);
  const stopAll = () => { off.forEach(f => f()); off = []; };
  const back = () => { if (!address && !history.state?.viewer) { $$('dialog[open]').reverse().forEach(x => x !== d && x.close()); leaving = true; d.close(); } };
  addEventListener('popstate', back);
  /* going somewhere else takes the viewer's own step out of Back */
  const go = hash => { leaving = true; d.close(); location.replace(hash); };
  const step = n => { const i = list.indexOf(now) + n; if (i < 0 || i >= list.length) return; now = list[i]; draw(n); };
  const drop = () => { const i = list.indexOf(now); list = list.filter(x => x !== now); if (!list.length) { d.close(); return; } now = list[Math.min(i, list.length - 1)]; draw(); };

  /* only to read, in Details */
  const facts = i => {
    const sp = SPACES.find(s => s.k === i.from), made = i.edited && S.item(i.edited), p = i.project && T.project(i.project), row = (k, v) => v ? `<div><dt>${k}</dt><dd>${v}</dd></div>` : '';
    return `<dl class="l-facts">${row('Model', i.kind === 'upload' ? '' : esc(i.model || ''))}${row('Size', esc(sized))}${row('Cost', i.kind === 'upload' || i.edited ? '' : i.cost ? credits(Math.ceil(i.cost)) : 'Nothing')}${row('From', made ? esc(made.title) : sp ? esc(sp.offer || sp.name) : i.kind === 'upload' ? 'Your computer' : esc(i.fromName || 'The studio'))}${row('Made', new Date(i.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }) + ', ' + new Date(i.at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }))}${guest ? '' : row('Project', p && esc(p.name)) + row('Status', esc(i.status || '')) + row('Tags', esc((i.tags || []).join(', ')))}</dl>`;
  };
  const acts = i => {
    const t = T.typeOf(i);
    if (i.bin) return `<div class="duo">${button('undo', 'Put it back', { act: 'v-back' })}${button('bin', 'Delete for good', { act: 'v-gone', variant: 'secondary' })}</div>`;
    if (guest) return `<div class="duo">${button('again', 'Make my own', { href: `#studio/${t}?again=${i.id}` })}${button('save', 'Download', { act: 'v-save', variant: 'secondary' })}</div>`;
    return `<div class="l-acts">${button('', 'Download', { act: 'v-save' })}${button('', 'Change it', { act: 'v-change', variant: 'secondary' })}${round('more', 'More', 'v-more', 'data-size="icon-lg" aria-haspopup="menu"')}</div>`;
  };
  /* what people do most, and everything else in Details */
  const more = (b, i = S.item(now), t = T.typeOf(i), idea = i.example && SPACES.find(s => s.k === i.from)) => menu(b, [
    idea ? ['eye', 'Open the idea', () => go('#space/' + idea.k)] : i.kind !== 'upload' && ['again', 'Make it again', () => go(`#studio/${t}?again=${i.id}`)],
    t === 'image' && ['film', 'Make it move', () => go(`#studio/video?on=${i.id}`)], ['link', 'Share', A['v-share']], ['pen', 'Rename', A['v-name']], ['folder', 'Move', () => A['v-move'](b)], ['info', 'Details', details], ['bin', 'Bin', A['v-bin']]].filter(Boolean));
  /* how it was asked for, the facts, and the things few people need. Each of them closes this first, so they open from More. */
  function details() {
    const i = S.item(now), t = T.typeOf(i), b = (ic, w, f) => [ic, w, f], anchor = () => $('[data-act=v-more]', d);
    const l = [i.prompt && b('copy', 'Copy the words', A['v-prompt']), t === 'image' && b('pen', 'Edit', () => go(`#library/edit/${i.id}`)), t === 'video' && b('pic', 'Save this frame', A['v-frame']), b('heart', i.fav ? 'Not a favourite' : 'Love it', A['v-fav']), b('flag', 'Status', () => status(anchor())), b('sort', 'Tags', A['v-tags']), t !== 'audio' && b('user', 'Make an element', A['v-el']), b('share', i.posted ? 'Take it down' : 'Post it', A['v-post']), i.edited && S.item(i.edited) && b('back', 'See what it was made from', () => jump(i.edited)), i.project && T.project(i.project) && b('folder', 'Open its project', () => go('#project/' + i.project))].filter(Boolean);
    const s = dialog(`<div class="l-det"><h2 class="t-title">Details</h2>${facts(i)}${i.prompt ? `<section><h3>How it was asked for</h3><p>${esc(i.prompt)}</p></section>` : ''}<div class="l-det-a">${l.map(([ic, w], n) => button(ic, w, { size: 'default', variant: 'secondary', attrs: `data-n="${n}"` })).join('')}</div></div><button type="button" data-slot="dialog-close" data-act="close" aria-label="Close">${icon('x')}</button>`, { kind: 'a-small', label: 'Details' });
    $('.l-det', s).addEventListener('click', e => { const n = e.target.closest('[data-n]')?.dataset.n; if (n == null) return; s.close(); l[n][2](); });
  }
  const status = b => menu(b, [['', 'None'], ...T.STATUS.map(s => [s, s])].map(([v, text]) => ['', text, () => { S.change(now, { status: v }); draw(); toast(v ? `Marked ${v.toLowerCase()}.` : 'Mark removed.'); }, (S.item(now).status || '') === v ? 'on' : '']), { label: 'Status' });
  const jump = id => { now = id; if (!list.includes(now)) list.unshift(now); draw(); };
  /* changing it happens in their chat: with one connected the words go there, with none the door connects one first */
  async function change() {
    const i = S.item(now), s = SPACES.find(x => x.k === i.from), k = S.plugged(S.place()) ? S.place() : S.plugs()[0]?.k; if (!k) return openDoor({ at: 'add', how: 'chat', title: 'Change it in your chat.', then: change });
    const say = s ? refine(s) : `I made "${i.title}" on Sloosh. Help me change it.\n\nAsk me what I'd change first. Then use Sloosh to make the next version, and show me the cost before you make it.`; if (!handOff(agentBy(k), say)) toast('Your browser stopped the new tab.', ['Open it', change]);
  }
  function draw(way = 0) {
    stopAll(); zoom = null; sized = ''; const i = S.item(now), n = list.indexOf(now), t = i && T.typeOf(i);
    if (!i) { d.innerHTML = `<div class="l-gone">${critter('dog-wow')}<h2 class="t-head">It’s gone.</h2><p class="t-body">Someone deleted it for good.</p><div class="duo">${button('back', 'Back to the library', { act: 'close' })}</div></div>`; T.hostToast(d); $('button', d).focus({ focusVisible: false }); return; }
    d.setAttribute('aria-label', i.title); seen(now); /* looked at, so the bell lets go of it */
    d.innerHTML = `<div class="l-stage" data-kind="${t}"><div class="l-top">${round('x', 'Close', 'close')}<span class="t-small" aria-live="polite">${list.length > 1 ? `${n + 1} of ${list.length}` : ''}</span></div>
      <div class="l-pic" style="--r:${i.r || 1}" data-way="${way}">${t === 'video' ? `<video src="${esc(i.film || '')}" poster="${esc(i.src || '')}" playsinline loop ${calm.matches ? '' : 'autoplay'} muted></video>` : t === 'audio' ? `<div class="l-hear">${T.wave(i.id, 90)}<audio src="${esc(T.soundOf(i))}" preload="metadata"></audio></div>` : `<img src="${esc(i.src)}" alt="${esc(i.title)}" draggable="false">`}</div>
      ${t !== 'image' ? `<div class="l-play">${round('play', 'Play', 'v-play')}<span data-slot="slider" style="--v:0"><span data-slot="slider-track"><span data-slot="slider-range"></span></span><span data-slot="slider-thumb"></span><input type="range" min="0" max="1000" value="0" aria-label="Where you are"></span><time>0:00</time>${t === 'video' ? round('mute', 'Sound', 'v-mute') + round('big', 'Full screen', 'v-full') : ''}</div>` : ''}
      <div class="l-what"><div><h2 class="t-title">${esc(i.title)}</h2>${i.example ? '<p class="l-note">This is a preview. Yours will use your own products.</p>' : ''}</div>${acts(i)}</div>
      ${n ? round('back', 'Before', 'v-prev') : ''}${n < list.length - 1 ? round('next', 'After', 'v-next') : ''}</div>`;
    T.hostToast(d);
    /* nothing is lost, they are only offline: say so over the picture, and load it when they are back */
    const away = () => { $('.l-play', d)?.remove(); $('.l-pic', d).innerHTML = `${i.src ? `<img src="${esc(i.src)}" alt="" onerror="this.remove()">` : ''}<div class="l-lost is-away"><b class="t-title">You’re offline.</b><p class="t-body">It will be here when you’re back.</p></div>`; addEventListener('online', () => d.isConnected && now === i.id && draw(), { once: true }); };
    const size = w => { sized = w; }, broke = () => { if (!navigator.onLine) return away(); $('.l-pic', d).innerHTML = `<div class="l-lost"><b class="t-title">This file is gone.</b><p class="t-body">Only its details are left.</p></div>`; size('Unknown'); $('.l-play', d)?.remove(); };
    if (t === 'image') { const im = $('.l-pic img', d); im.onerror = broke; const ok = () => size(`${im.naturalWidth} × ${im.naturalHeight}`); im.complete && im.naturalWidth ? ok() : im.onload = ok; zoom = zoomer($('.l-pic', d), im); }
    else player(i, t, size, broke);
    $('.l-stage [data-act=close]', d).focus({ focusVisible: false });
  }
  /* pictures: wheel, pinch, double press, drag. Not zoomed: a swipe goes to the next one. */
  function zoomer(boxEl, im) {
    let z = 1, x = 0, y = 0; const pts = new Map(); let d0 = 0, z0 = 1, sx = 0, sy = 0, moved = 0;
    const set = (nz, cx = 0, cy = 0) => { nz = Math.max(1, Math.min(8, nz)); x = cx - (cx - x) * nz / z; y = cy - (cy - y) * nz / z; z = nz; paint(); }, paint = () => { const mx = im.offsetWidth * (z - 1) / 2, my = im.offsetHeight * (z - 1) / 2; x = Math.max(-mx, Math.min(mx, x)); y = Math.max(-my, Math.min(my, y)); im.style.transform = `translate(${x}px,${y}px) scale(${z})`; boxEl.dataset.zoomed = z > 1; };
    const mid = e => { const r = boxEl.getBoundingClientRect(); return [e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2]; };
    boxEl.addEventListener('wheel', e => { e.preventDefault(); set(z * Math.exp(-e.deltaY * .0022), ...mid(e)); }, { passive: false });
    boxEl.addEventListener('dblclick', e => set(z > 1 ? 1 : 2.5, ...mid(e)));
    boxEl.addEventListener('pointerdown', e => { boxEl.setPointerCapture(e.pointerId); pts.set(e.pointerId, e); if (pts.size === 1) { sx = e.clientX; sy = e.clientY; moved = 0; } if (pts.size === 2) { const [a, b] = [...pts.values()]; d0 = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); z0 = z; } im.style.transition = 'none'; });
    boxEl.addEventListener('pointermove', e => { const was = pts.get(e.pointerId); if (!was) return; pts.set(e.pointerId, e); if (pts.size === 2) { const [a, b] = [...pts.values()]; moved = 0; sx = NaN; return set(z0 * Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) / d0, ...mid({ clientX: (a.clientX + b.clientX) / 2, clientY: (a.clientY + b.clientY) / 2 })); } if (z > 1) { x += e.clientX - was.clientX; y += e.clientY - was.clientY; paint(); } else if (list.length > 1) { moved = e.clientX - sx || 0; im.style.transform = `translateX(${moved * .6}px)`; } });
    const end = e => { if (!pts.delete(e.pointerId)) return; im.style.transition = ''; if (z === 1 && !pts.size) { const n = Math.abs(moved) > swipe ? -Math.sign(moved) : 0, i = list.indexOf(now) + n; if (n && list[i]) step(n); else paint(); } }; boxEl.addEventListener('pointerup', end); boxEl.addEventListener('pointercancel', end);
    return { in: () => set(z * 1.5), out: () => set(z / 1.5), fit: () => { x = y = 0; set(1); }, get on() { return z > 1; }, pan: (a, b) => { x += a; y += b; paint(); } };
  }
  function player(i, t, size, broke) {
    const v = $('.l-pic video,.l-pic audio', d), rng = $('.l-play input', d), tm = $('.l-play time', d), pb = $('[data-act=v-play]', d), wv = $$('.l-hear .l-wave i', d); let raf = 0;
    const src = t === 'audio' ? T.soundOf(i) : i.film; if (!src) { if (t === 'video' && i.src) { size('A still'); $('.l-play', d).remove(); return; } return broke(); }
    v.onerror = broke; v.onloadedmetadata = () => { size(t === 'video' ? `${v.videoWidth} × ${v.videoHeight}, ${clock(v.duration)}` : clock(v.duration)); tick(); };
    const tick = () => { const p = v.duration ? v.currentTime / v.duration : 0; rng.value = p * 1000; T.slid(rng); tm.textContent = `${clock(v.currentTime)} / ${clock(v.duration || 0)}`; wv.forEach((b, k) => b.toggleAttribute('data-on', k / wv.length < p)); }, loop = () => { tick(); raf = v.paused ? 0 : requestAnimationFrame(loop); };
    const st = () => { pb.innerHTML = icon(v.paused ? 'play' : 'pause'); pb.setAttribute('aria-label', v.paused ? 'Play' : 'Pause'); cancelAnimationFrame(raf); loop(); }; v.onplay = v.onpause = v.onended = st;
    rng.oninput = () => { if (v.duration) v.currentTime = rng.value / 1000 * v.duration; tick(); };
    if (t === 'video') { v.onclick = () => d.play(); let sx = 0; v.addEventListener('pointerdown', e => { sx = e.clientX; }); v.addEventListener('pointerup', e => { const m = e.clientX - sx; if (Math.abs(m) > swipe) step(-Math.sign(m)); }); } else $('.l-hear', d).onclick = e => { const r = $('.l-hear .l-wave', d).getBoundingClientRect(); if (v.duration) v.currentTime = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * v.duration; if (v.paused) d.play(); };
    d.play = () => v.paused ? v.play().catch(() => {}) : v.pause(); d.film = v; off.push(() => { cancelAnimationFrame(raf); v.onerror = v.onpause = null; v.pause(); v.removeAttribute('src'); v.load?.(); d.film = null; });
  }
  const A = {
    'v-prev': () => step(-1), 'v-next': () => step(1), 'v-play': () => d.play?.(),
    'v-mute': b => { const v = d.film; v.muted = !v.muted; b.innerHTML = icon(v.muted ? 'mute' : 'sound'); b.setAttribute('aria-label', v.muted ? 'Sound' : 'Mute'); },
    'v-full': () => { const v = d.film; (v.requestFullscreen?.() || v.webkitEnterFullscreen?.())?.catch?.(() => toast('Full screen is blocked here.')); },
    'v-frame': () => { const v = d.film, i = S.item(now); if (!v?.videoWidth) return toast('Let it load first.'); const k = Math.min(1, 1280 / Math.max(v.videoWidth, v.videoHeight)), c = Object.assign(document.createElement('canvas'), { width: v.videoWidth * k, height: v.videoHeight * k }); c.getContext('2d').drawImage(v, 0, 0, c.width, c.height); const it = T.keep({ kind: 'image', src: c.toDataURL('image/webp', .84), r: c.width / c.height, title: `${i.title}, ${clock(v.currentTime)}`, prompt: i.prompt, model: i.model, edited: i.id, project: i.project }); if (it) { list.splice(list.indexOf(now) + 1, 0, it.id); toast('Frame saved as a picture.', ['See it', () => { now = it.id; draw(); }]); } },
    'v-save': () => T.download(now), 'v-prompt': () => copy(S.item(now).prompt, 'Copied.'),
    'v-fav': () => toast(T.love(now) ? 'In your favourites.' : 'Not a favourite any more.'), 'v-change': change, 'v-more': b => more(b),
    'v-share': () => T.share(now), 'v-post': () => T.post(now, draw), 'v-move': b => T.move(b, now, draw), 'v-el': () => T.element([S.item(now)]),
    'v-bin': () => { const id = now, at = list.indexOf(id), i = S.item(id); drop(); S.change(id, { bin: Date.now() }); toast('Moved to the bin.', ['Undo', () => { S.change(id, { bin: 0 }); if (up === d && i) { list.splice(at, 0, id); now = id; draw(); } }]); },
    'v-back': () => { S.change(now, { bin: 0 }); toast('Back in the library.'); drop(); }, 'v-gone': async () => { const id = now; if (await sure('Delete it for good?', { line: 'There is no way back.', yes: 'Delete it', ic: 'bin' })) { drop(); S.erase(id); toast('Gone.'); } },
    'v-name': async () => { const n = await askFor('Name it', { value: S.item(now).title }); if (n) { S.change(now, { title: n }); draw(); } },
    'v-tags': async () => { const n = await askFor('Tags, with commas', { value: (S.item(now).tags || []).join(', '), hint: 'winter, hero' }); if (n) { S.change(now, { tags: [...new Set(n.split(',').map(x => x.trim()).filter(Boolean))] }); draw(); } }
  };
  d.addEventListener('click', e => {
    const a = e.target.closest('a[href]'), b = e.target.closest('[data-act]');
    if (a && d.contains(a) && a.hash && a.origin === location.origin && !e.metaKey && !e.ctrlKey) { e.preventDefault(); e.stopPropagation(); return go(a.hash); }
    if (b && A[b.dataset.act]) { e.stopPropagation(); A[b.dataset.act](b); }
  });
  const key = e => { if ($$('dialog[open]').at(-1) !== d || e.metaKey || e.ctrlKey || e.altKey || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName) || $('.a-menu')) return; const k = e.key;
    if (zoom?.on && /^Arrow/.test(k)) { e.preventDefault(); return zoom.pan(k === 'ArrowLeft' ? 60 : k === 'ArrowRight' ? -60 : 0, k === 'ArrowUp' ? 60 : k === 'ArrowDown' ? -60 : 0); }
    if (k === 'ArrowRight') step(1); else if (k === 'ArrowLeft') step(-1); else if (k === '+' || k === '=') zoom?.in(); else if (k === '-') zoom?.out(); else if (k === '0') zoom?.fit(); else if (k === ' ' && d.film) { e.preventDefault(); d.play(); } else if (!guest && !S.item(now)?.bin && S.item(now)) { if (k === 'f') A['v-fav'](); else if (k === 'Delete' || k === 'Backspace') A['v-bin'](); } };
  addEventListener('keydown', key, true); draw(); return d;
}
