/* The canvas itself: moving around it, and picking, moving and wiring pieces. Nothing is measured while something moves. */
import { $, $$, calm, esc, icon, toast } from '../../js/lib.js';
import * as S from '../state.js';
import { KINDS, TYPES, glyph, fits, box, wide, tall, inY, outY, title } from './kinds.js';
import { by, into, from, plan, gives, why, join, bounds, below, above } from './doc.js';
import { piece, label, films } from './piece.js';

const MIN = .12, MAX = 2.5, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), GRID = 8;
export function stage(ed, el) {
  el.innerHTML = `<div class="gd"></div><div class="wd"><div class="gps"></div><svg class="wr" aria-hidden="true"><g></g><path class="new" d=""/></svg><div class="nds"></div><div class="gl"></div></div><div class="mq" hidden></div><div class="tip" role="status" hidden></div><div class="wt" hidden><button type="button" data-act="w-add" aria-label="Put a piece in between">${icon('plus')}</button><button type="button" data-act="w-cut" aria-label="Cut this wire">${glyph('cut')}</button></div>`;
  const world = $('.wd', el), nds = $('.nds', el), svg = $('.wr>g', el), fresh = $('.wr .new', el), gps = $('.gps', el), grid = $('.gd', el), guide = $('.gl', el), mq = $('.mq', el), tip = $('.tip', el), wt = $('.wt', el);
  const cam = ed.cam = { x: 0, y: 0, z: 1 }, els = new Map(), was = new Map(), paths = new Map(); let P = {}, size = { w: 1, h: 1, l: 0, t: 0 }, hand = false, space = false;
  const ro = new ResizeObserver(() => { const r = el.getBoundingClientRect(); size = { w: r.width, h: r.height, l: r.left, t: r.top }; ed.onview?.(); }); ro.observe(el); { const r = el.getBoundingClientRect(); size = { w: r.width, h: r.height, l: r.left, t: r.top }; }
  ed.size = () => size;
  const at = (x, y) => ({ x: (x - size.l - cam.x) / cam.z, y: (y - size.t - cam.y) / cam.z }); ed.at = at; ed.middle = () => at(size.l + size.w / 2, size.t + size.h / 2);

  /* ---- the camera ---- */
  let raf = 0; const paint = () => { raf = 0; world.style.transform = `translate(${cam.x}px,${cam.y}px) scale(${cam.z})`; const g = GRID * 4 * cam.z * (cam.z < .5 ? 2 : 1); grid.style.backgroundSize = `${g}px ${g}px`; grid.style.backgroundPosition = `${cam.x}px ${cam.y}px`; el.toggleAttribute('data-far', cam.z < .5); ed.onview?.(); tools(); };
  const view = () => { if (!raf) raf = requestAnimationFrame(paint); };
  const zoomAt = (z, x = size.w / 2, y = size.h / 2) => { z = clamp(z, MIN, MAX); cam.x = x - (x - cam.x) * z / cam.z; cam.y = y - (y - cam.y) * z / cam.z; cam.z = z; view(); };
  let fly = 0; const goTo = (c, quick) => { cancelAnimationFrame(fly); const a = { ...cam }, t0 = performance.now(); if (quick || calm.matches) { Object.assign(cam, c); return paint(); } const f = t => { const p = Math.min(1, (t - t0) / 260), e = 1 - (1 - p) ** 3; for (const k of ['x', 'y', 'z']) cam[k] = a[k] + (c[k] - a[k]) * e; paint(); if (p < 1) fly = requestAnimationFrame(f); }; fly = requestAnimationFrame(f); };
  ed.zoom = (f, quick) => goTo((() => { const z = clamp(f === 1 ? 1 : cam.z * f, MIN, MAX), x = size.w / 2, y = size.h / 2; return { z, x: x - (x - cam.x) * z / cam.z, y: y - (y - cam.y) * z / cam.z }; })(), quick);
  ed.fit = (ids, quick, most = 1.1) => { const l = ed.d.nodes.filter(n => !ids || ids.has(n.id)); if (!l.length) return goTo({ x: size.w / 2 - 120, y: size.h / 2 - 80, z: 1 }, quick); const b = bounds(l), side = ed.sideW?.() || 0, w = size.w - side, z = clamp(Math.min((w - 100) / b.w, (size.h - 150) / b.h), MIN, most); goTo({ z, x: (w - b.w * z) / 2 - b.x * z, y: (size.h - 40 - b.h * z) / 2 - b.y * z }, quick); };
  ed.show = id => { const n = by(ed.d, id); if (!n) return; const b = box(n), z = clamp(cam.z, .7, 1.1), side = ed.sideW?.() || 0; goTo({ z, x: (size.w - side) / 2 - (b.x + b.w / 2) * z, y: size.h / 2 - (b.y + b.h / 2) * z }); };
  ed.pan = (x, y) => { cam.x += x; cam.y += y; view(); }; ed.camTo = (x, y) => { cam.x = size.w / 2 - x * cam.z; cam.y = size.h / 2 - y * cam.z; view(); };
  /* keep something in sight without throwing the view around */
  ed.reveal = id => { const n = by(ed.d, id); if (!n) return; const b = box(n), side = ed.sideW?.() || 0, x = b.x * cam.z + cam.x, y = b.y * cam.z + cam.y, w = b.w * cam.z, h = b.h * cam.z; let dx = 0, dy = 0; if (x < 24) dx = 24 - x; else if (x + w > size.w - side - 24) dx = size.w - side - 24 - x - w; if (y < 24) dy = 24 - y; else if (y + h > size.h - 90) dy = Math.max(24 - y, size.h - 90 - y - h); if (dx || dy) goTo({ ...cam, x: cam.x + dx, y: cam.y + dy }); };

  /* ---- drawing ---- */
  const curve = (x1, y1, x2, y2) => { const k = Math.max(44, Math.min(220, Math.abs(x2 - x1) * .5 + (x2 < x1 ? 60 : 0))); return `M${x1} ${y1}C${x1 + k} ${y1} ${x2 - k} ${y2} ${x2} ${y2}`; };
  const ends = w => { const a = by(ed.d, w.a), b = by(ed.d, w.b); return a && b ? [a.x + wide(a), a.y + outY(a, w.ap), b.x, b.y + inY(b, w.bp)] : null; };
  const lay = w => { const g = paths.get(w.id), e = ends(w); if (!g || !e) return; const c = curve(...e); g.firstChild.setAttribute('d', c); g.lastChild.setAttribute('d', c); };
  const place = n => { const e = els.get(n.id); if (e) e.style.transform = `translate(${n.x}px,${n.y}px)`; };
  /* a piece that grew makes room under itself, and the ones it pushes do the same */
  const highs = new Map(), room = () => { const l = ed.d.nodes.filter(n => n.k !== 'note'), go = (n, deep) => { if (deep > 30) return; const a = box(n); for (const m of l) { if (m === n) continue; const b = box(m); if (b.y >= a.y && b.y < a.y + a.h + 20 && b.x < a.x + a.w && b.x + b.w > a.x) { m.y = Math.ceil((a.y + a.h + 32) / 8) * 8; go(m, deep + 1); } } }; for (const n of l) { const h = tall(n), o = highs.get(n.id); highs.set(n.id, h); if (o && h > o + 4 && !ed.ro && !n.x0) go(n, 0); } };
  function draw() {
    const d = ed.d; for (const n of d.nodes) if (n.k === 'loop') n.wired = into(d, n.id).length > 0; P = ed.P = plan(d); room(); const seen = new Set();
    for (const n of d.nodes) {
      seen.add(n.id); let e = els.get(n.id); if (!e) { e = document.createElement('article'); e.className = 'pc'; e.dataset.id = n.id; e.tabIndex = 0; e.setAttribute('role', 'group'); els.set(n.id, e); nds.append(e); }
      const html = piece(ed, n, P), key = html + n.st + wide(n) + tall(n) + (ed.marks?.has(n.id) || ''); place(n); e.toggleAttribute('data-sel', ed.sel.has(n.id));
      if (was.get(n.id) !== key) { const on = document.activeElement, typing = e.contains(on) && on.matches('textarea,input,[contenteditable]'); e.dataset.f = KINDS[n.k].f; e.dataset.k = n.k; e.dataset.st = n.st || ''; e.style.width = wide(n) + 'px'; e.style.height = tall(n) + 'px'; e.setAttribute('aria-label', label(n, P[n.id])); e.toggleAttribute('data-mark', !!ed.marks?.has(n.id)); if (!typing) { const f = e.contains(on) && on !== e ? on.dataset.act || on.dataset.port : ''; e.innerHTML = html; was.set(n.id, key); if (f) ($(`[data-act="${f}"],[data-port="${f}"]`, e) || e).focus({ preventScroll: true }); } }
    }
    for (const [id, e] of els) if (!seen.has(id)) { e.remove(); els.delete(id); was.delete(id); }
    const ws = new Set(d.wires.map(w => w.id)); for (const [id, g] of paths) if (!ws.has(id)) { g.remove(); paths.delete(id); }
    for (const w of d.wires) { let g = paths.get(w.id); if (!g) { g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.dataset.w = w.id; g.append(document.createElementNS('http://www.w3.org/2000/svg', 'path'), document.createElementNS('http://www.w3.org/2000/svg', 'path')); g.lastChild.setAttribute('class', 'hit'); paths.set(w.id, g); svg.append(g); } const a = by(d, w.a), b = by(d, w.b); g.dataset.s = b?.st === 'making' ? 'run' : a && (KINDS[a.k].f === 'give' ? !P[a.id]?.empty : a.out && !P[a.id]?.stale) ? 'full' : ''; g.toggleAttribute('data-sel', ed.wire === w.id); g.toggleAttribute('data-near', ed.sel.has(w.a) || ed.sel.has(w.b)); lay(w); }
    groups(); tools(); ed.ondraw?.();
  }
  const groups = () => { const d = ed.d; gps.innerHTML = d.groups.map(g => { const l = g.ids.map(i => by(d, i)).filter(Boolean); if (!l.length) return ''; const b = bounds(l); return `<div class="gp" data-g="${g.id}" style="transform:translate(${b.x - 24}px,${b.y - 60}px);width:${b.w + 48}px;height:${b.h + 84}px"><b data-gname tabindex="0">${esc(g.name)}</b></div>`; }).join(''); };
  ed.draw = draw; ed.place = ids => { for (const n of ed.d.nodes) if (!ids || ids.has(n.id)) place(n); for (const w of ed.d.wires) if (!ids || ids.has(w.a) || ids.has(w.b)) lay(w); if (ed.d.groups.length) groups(); tools(); ed.onmove?.(); };
  ed.elOf = id => els.get(id);
  /* the plus and the scissors in the middle of a picked wire, the bar over picked pieces */
  function tools() {
    const w = ed.wire && ed.d.wires.find(x => x.id === ed.wire), e = w && !ed.ro && ends(w); wt.hidden = !e; if (e) wt.style.transform = `translate(${(e[0] + e[2]) / 2 * cam.z + cam.x}px,${(e[1] + e[3]) / 2 * cam.z + cam.y}px) translate(-50%,-50%)`;
    ed.ontools?.();
  }
  ed.tick = n => { const i = $('.bar>i', els.get(n.id)); if (i) { i.style.width = n.p * 100 + '%'; i.parentElement.setAttribute('aria-valuenow', Math.round(n.p * 100)); } };
  ed.pick = (ids, more) => { ed.wire = ''; const s = more ? new Set(ed.sel) : new Set(); for (const i of [].concat(ids)) more && s.has(i) ? s.delete(i) : s.add(i); ed.sel = s; for (const [id, e] of els) e.toggleAttribute('data-sel', s.has(id)); for (const [id, g] of paths) { const w = ed.d.wires.find(x => x.id === id); g.removeAttribute('data-sel'); g.toggleAttribute('data-near', !!w && (s.has(w.a) || s.has(w.b))); } tools(); ed.onpick?.(); };
  ed.pickWire = id => { ed.sel = new Set(); ed.wire = id; for (const e of els.values()) e.removeAttribute('data-sel'); for (const [i, g] of paths) { g.toggleAttribute('data-sel', i === id); g.removeAttribute('data-near'); } tools(); ed.onpick?.(); };

  /* ---- pulling a wire ---- */
  /* every port says yes or no while you pull: an open eye, or it steps back */
  function ports(id, port, side) {
    let yes = 0; for (const e of $$('.pt', nds)) { const o = e.closest('.pc').dataset.id, ok = e.dataset.side !== side && !(side === 'out' ? why(ed.d, id, port, o, e.dataset.port) : why(ed.d, o, e.dataset.port, id, port)); e.dataset.ok = ok ? 'yes' : 'no'; yes += ok; } el.setAttribute('data-wiring', ''); return yes;
  }
  const calmPorts = () => { el.removeAttribute('data-wiring'); for (const e of $$('.pt', nds)) { delete e.dataset.ok; delete e.dataset.over; } fresh.setAttribute('d', ''); tip.hidden = true; };
  function pull(e, b) {
    const id = b.closest('.pc').dataset.id, n = by(ed.d, id); let side = b.dataset.side, port = b.dataset.port, a = { id, port, side }, moved = false, over = null, lifted = null; const x0 = e.clientX, y0 = e.clientY;
    const start = () => { moved = true; if (side === 'in') { const w = into(ed.d, id, port).at(-1); if (w) { lifted = w; ed.d.wires = ed.d.wires.filter(x => x !== w); a = { id: w.a, port: w.ap, side: 'out' }; draw(); } } ports(a.id, a.port, a.side); };
    drag(e, ev => {
      if (!moved) { if (Math.hypot(ev.clientX - x0, ev.clientY - y0) < 5) return; start(); }
      const m = by(ed.d, a.id), p = at(ev.clientX, ev.clientY), hit = near(ev), [ax, ay] = a.side === 'out' ? [m.x + wide(m), m.y + outY(m, a.port)] : [m.x, m.y + inY(m, a.port)]; let q = p;
      if (over !== hit) { over?.removeAttribute('data-over'); over = hit; hit?.setAttribute('data-over', ''); } if (hit) { const o = by(ed.d, hit.closest('.pc').dataset.id); if (hit.dataset.ok === 'yes') q = hit.dataset.side === 'in' ? { x: o.x, y: o.y + inY(o, hit.dataset.port) } : { x: o.x + wide(o), y: o.y + outY(o, hit.dataset.port) }; }
      fresh.setAttribute('d', a.side === 'out' ? curve(ax, ay, q.x, q.y) : curve(q.x, q.y, ax, ay)); fresh.dataset.ok = !hit ? '' : hit.dataset.ok; const no = hit && hit.dataset.ok === 'no' && (a.side === hit.dataset.side ? 'Out goes into in.' : a.side === 'out' ? why(ed.d, a.id, a.port, hit.closest('.pc').dataset.id, hit.dataset.port) : why(ed.d, hit.closest('.pc').dataset.id, hit.dataset.port, a.id, a.port)); tip.hidden = !no; if (no) { tip.textContent = no; tip.style.transform = `translate(${Math.min(ev.clientX - size.l + 16, size.w - 260)}px,${ev.clientY - size.t + 18}px)`; }
      edge(ev);
    }, (ev, off) => {
      calmPorts(); if (off) { if (lifted) { ed.d.wires.push(lifted); draw(); } return; } if (!moved) return void setTimeout(() => ed.connect(b)); const back = () => { if (lifted) { ed.d.wires.push(lifted); } };
      if (over) { const o = over.closest('.pc').dataset.id, [A, ap, B, bp] = a.side === 'out' ? [a.id, a.port, o, over.dataset.port] : [o, over.dataset.port, a.id, a.port], no = over.dataset.side === a.side ? 'Out goes into in.' : why(ed.d, A, ap, B, bp); if (no) { back(); draw(); toast(no); return; } back(); ed.change(() => { if (lifted) ed.d.wires = ed.d.wires.filter(w => w !== lifted); join(ed.d, A, ap, B, bp); }); ed.said('Wired.'); return; }
      /* let go over nothing: a loose end is cut, a new one asks what should go there */
      if (lifted) { back(); ed.change(() => { ed.d.wires = ed.d.wires.filter(w => w !== lifted); }); return; }
      setTimeout(() => ed.addAt(ev.clientX, ev.clientY, { ...a, t: a.side === 'out' ? gives(ed.d, by(ed.d, a.id), a.port) : KINDS[n.k].ins.find(x => x.k === a.port).t }));
    });
  }
  /* the closest port to the pointer, or the first that fits on the piece under it */
  const near = ev => { const u = document.elementFromPoint(ev.clientX, ev.clientY), p = u?.closest?.('.pt'); if (p) return p; const c = u?.closest?.('.pc'); return c ? $('.pt[data-ok=yes]', c) || $('.pt[data-side=in]', c) : null; };

  /* ---- dragging anything ---- */
  function drag(e, move, end) {
    const id = e.pointerId; let last = e, off = false; const mv = ev => { if (ev.pointerId !== id) return; last = ev; move(ev); }, up = ev => { if (ev.pointerId !== id) return; done(ev.type === 'pointercancel'); }, key = ev => { if (ev.key === 'Escape') { ev.stopPropagation(); ev.preventDefault(); done(true); } };
    const done = no => { if (off) return; off = true; removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); removeEventListener('keydown', key, true); clearInterval(slide); slide = 0; held = null; end(last, no); }; held = { done, id };
    addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up); addEventListener('keydown', key, true);
  }
  let held = null, slide = 0;
  /* near the edge the canvas slides along */
  let push = [0, 0]; const edge = ev => { const x = ev.clientX - size.l, y = ev.clientY - size.t, v = (a, m) => a < 36 ? (36 - a) / 4 : a > m - 36 ? (m - 36 - a) / 4 : 0; push = [v(x, size.w), v(y, size.h)]; if ((push[0] || push[1]) && !slide) slide = setInterval(() => { if (!push[0] && !push[1]) { clearInterval(slide); slide = 0; } else ed.pan(...push); }, 16); };
  /* lines up with its neighbours */
  function snapTo(ids, dx, dy, free) {
    const l = [...ids].map(i => by(ed.d, i)), b = bounds(l.map(n => ({ x: n.x0 + dx, y: n.y0 + dy, w: wide(n), h: tall(n) }))); guide.innerHTML = ''; if (free) return [dx, dy]; let bx = null, bz = null; const R = 7 / cam.z;
    for (const n of ed.d.nodes) { if (ids.has(n.id)) continue; const o = box(n); if (Math.abs(o.x - b.x) > 1400 || Math.abs(o.y - b.y) > 1400) continue; for (const [p, q] of [[b.x, o.x], [b.x + b.w, o.x + o.w], [b.x + b.w / 2, o.x + o.w / 2], [b.x, o.x + o.w + 48]]) if (Math.abs(p - q) < R && (!bx || Math.abs(p - q) < Math.abs(bx[0]))) bx = [q - p, q, o]; for (const [p, q] of [[b.y, o.y], [b.y + b.h, o.y + o.h], [b.y + b.h / 2, o.y + o.h / 2]]) if (Math.abs(p - q) < R && (!bz || Math.abs(p - q) < Math.abs(bz[0]))) bz = [q - p, q, o]; }
    const x = bx ? dx + bx[0] : Math.round((b.x) / GRID) * GRID - b.x + dx, y = bz ? dy + bz[0] : Math.round((b.y) / GRID) * GRID - b.y + dy; const w = 1.5 / cam.z;
    if (bx) { const t = Math.min(b.y, bx[2].y), e = Math.max(b.y + b.h, bx[2].y + bx[2].h); guide.insertAdjacentHTML('beforeend', `<i style="left:${bx[1] - w / 2}px;top:${t}px;width:${w}px;height:${e - t}px"></i>`); } if (bz) { const t = Math.min(b.x, bz[2].x), e = Math.max(b.x + b.w, bz[2].x + bz[2].w); guide.insertAdjacentHTML('beforeend', `<i style="top:${bz[1] - w / 2}px;left:${t}px;height:${w}px;width:${e - t}px"></i>`); } return [x, y];
  }
  function move(e, id, group) {
    let ids = group ? new Set(group) : ed.sel, moved = false, target = null; const x0 = e.clientX, y0 = e.clientY, c0 = { ...cam }, copyIt = e.altKey;
    const wasSel = ed.sel.has(id); if (!group && !wasSel) { ed.pick(id, e.shiftKey); ids = ed.sel; }
    drag(e, ev => {
      if (ed.ro) return; if (!moved) { if (Math.hypot(ev.clientX - x0, ev.clientY - y0) < 4) return; moved = true; if (copyIt) { ids = ed.dup(ids); } ed.hold(); for (const i of ids) { const n = by(ed.d, i); n.x0 = n.x; n.y0 = n.y; els.get(i)?.setAttribute('data-up', ''); } el.setAttribute('data-moving', ''); }
      const [dx, dy] = snapTo(ids, (ev.clientX - x0 - cam.x + c0.x) / cam.z, (ev.clientY - y0 - cam.y + c0.y) / cam.z, ev.altKey && !copyIt); for (const i of ids) { const n = by(ed.d, i); n.x = n.x0 + dx; n.y = n.y0 + dy; } ed.place(ids); edge(ev);
      /* one loose piece over a wire can slide in between */
      if (ids.size === 1) { const n = by(ed.d, [...ids][0]), k = KINDS[n.k]; target = null; if (k.ins.length && k.outs.length && !into(ed.d, n.id).length && !from(ed.d, n.id).length) { const m = { x: n.x + wide(n) / 2, y: n.y + 60 }; for (const w of ed.d.wires) { const q = ends(w); if (q && Math.hypot((q[0] + q[2]) / 2 - m.x, (q[1] + q[3]) / 2 - m.y) < 110 && ed.between(w, n.k)) target = w; } } for (const [i, g] of paths) g.toggleAttribute('data-into', target?.id === i); }
    }, (ev, off) => {
      guide.innerHTML = ''; el.removeAttribute('data-moving'); for (const i of ids) { const n = by(ed.d, i); els.get(i)?.removeAttribute('data-up'); if (n && moved && off) { n.x = n.x0; n.y = n.y0; } if (n) { delete n.x0; delete n.y0; } } for (const g of paths.values()) g.removeAttribute('data-into');
      if (!moved) { if (!group && wasSel) e.shiftKey ? ed.pick(id, true) : ed.sel.size > 1 && ed.pick(id); if (!group && !e.shiftKey) ed.ontap?.(id); return; } if (off) { ed.place(ids); return ed.unhold(); } if (target) ed.slip(target, by(ed.d, [...ids][0])); ed.commit();
    });
  }
  function marquee(e) {
    const a = { x: e.clientX, y: e.clientY }, old = e.shiftKey ? new Set(ed.sel) : new Set(); let moved = false;
    drag(e, ev => { const x = Math.min(a.x, ev.clientX), y = Math.min(a.y, ev.clientY), w = Math.abs(a.x - ev.clientX), h = Math.abs(a.y - ev.clientY); if (!moved && w + h < 6) return; moved = true; mq.hidden = false; mq.style.cssText = `left:${x - size.l}px;top:${y - size.t}px;width:${w}px;height:${h}px`; const p = at(x, y), q = at(x + w, y + h), s = new Set(old); for (const n of ed.d.nodes) { const b = box(n); if (b.x < q.x && b.x + b.w > p.x && b.y < q.y && b.y + b.h > p.y) s.add(n.id); } ed.sel = s; for (const [id, n] of els) n.toggleAttribute('data-sel', s.has(id)); }, () => { mq.hidden = true; if (!moved && !e.shiftKey) ed.pick([]); else ed.pick([...ed.sel]); });
  }
  const slidePan = e => { let x = e.clientX, y = e.clientY, moved = 0; el.setAttribute('data-pan', ''); drag(e, ev => { moved += Math.abs(ev.clientX - x) + Math.abs(ev.clientY - y); ed.pan(ev.clientX - x, ev.clientY - y); x = ev.clientX; y = ev.clientY; }, () => { el.removeAttribute('data-pan'); if (moved < 6 && !space && !hand && e.button !== 1) ed.pick([]); }); };

  /* ---- fingers and mouse ---- */
  const fingers = new Map(); let pinch = null;
  el.addEventListener('pointerdown', e => {
    if (e.target.closest('.wt')) return; cancelAnimationFrame(fly); fingers.set(e.pointerId, e);
    if (e.pointerType === 'touch' && fingers.size === 2) { held?.done(true); const [a, b] = [...fingers.values()]; pinch = { d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), z: cam.z, x: (a.clientX + b.clientX) / 2, y: (a.clientY + b.clientY) / 2 }; return; }
    if (e.button === 1 || e.button === 0 && (space || hand)) { e.preventDefault(); return slidePan(e); } if (e.button) return; const t = e.target;
    const b = t.closest('.pt'); if (b && !ed.ro && !ed.small()) { e.preventDefault(); return pull(e, b); } if (t.closest('button,input,select,textarea,a,label,[contenteditable]')) { const c = t.closest('.pc'); if (c && !ed.sel.has(c.dataset.id)) ed.pick(c.dataset.id, e.shiftKey); return; }
    const w = t.closest('[data-w]'); if (w) return ed.pickWire(w.dataset.w); const c = t.closest('.pc'); if (document.activeElement?.matches('textarea,input,[contenteditable]')) document.activeElement.blur();
    if (e.pointerType === 'touch' && ed.small()) { if (c) { const x = e.clientX, y = e.clientY; drag(e, ev => ed.pan(ev.clientX - (e.lx ?? x), ev.clientY - (e.ly ?? y)) || (e.lx = ev.clientX, e.ly = ev.clientY), ev => { if (Math.hypot(ev.clientX - x, ev.clientY - y) < 8) { ed.pick(c.dataset.id); ed.ontap?.(c.dataset.id); } }); return; } return slidePan(e); }
    if (c) { c.focus({ preventScroll: true }); return move(e, c.dataset.id); } const g = t.closest('[data-gname]'); if (g) { const G = ed.d.groups.find(x => x.id === g.parentElement.dataset.g); ed.pick(G.ids); return move(e, G.ids[0], G.ids); }
    el.focus({ preventScroll: true }); if (e.pointerType === 'touch') return slidePan(e); marquee(e);
  });
  const mv = e => { if (!fingers.has(e.pointerId)) return; fingers.set(e.pointerId, e); if (!pinch || fingers.size < 2) return; const [a, b] = [...fingers.values()], x = (a.clientX + b.clientX) / 2, y = (a.clientY + b.clientY) / 2; cam.x += x - pinch.x; cam.y += y - pinch.y; pinch.x = x; pinch.y = y; zoomAt(pinch.z * Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) / pinch.d, x - size.l, y - size.t); };
  const up = e => { fingers.delete(e.pointerId); if (fingers.size < 2) pinch = null; }; addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  el.addEventListener('wheel', e => { const t = e.target.closest('textarea,.said'); if (!e.ctrlKey && !e.metaKey && t && t.scrollHeight > t.clientHeight + 2 && (t === document.activeElement || t.matches('.said'))) return; e.preventDefault(); cancelAnimationFrame(fly); const u = e.deltaMode ? 24 : 1; if (e.ctrlKey || e.metaKey) zoomAt(cam.z * Math.exp(-clamp(e.deltaY * u, -60, 60) * .01), e.clientX - size.l, e.clientY - size.t); else e.shiftKey && !e.deltaX ? ed.pan(-e.deltaY * u, 0) : ed.pan(-e.deltaX * u, -e.deltaY * u); }, { passive: false });
  el.addEventListener('dblclick', e => { if (ed.ro) return; const n = e.target.closest('[data-name]'); if (n) return ed.rename(n.closest('.pc').dataset.id); const g = e.target.closest('[data-gname]'); if (g) return ed.renameGroup(g.parentElement.dataset.g); if (!e.target.closest('.pc,[data-w],.wt')) ed.addAt(e.clientX, e.clientY); });
  films(nds);
  ed.hand = v => { hand = v; el.toggleAttribute('data-hand', hand); }; ed.space = v => { if (space === v) return; space = v; el.toggleAttribute('data-hand', hand || space); };
  ed.off.push(() => { ro.disconnect(); cancelAnimationFrame(raf); cancelAnimationFrame(fly); held?.done(true); removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); });
}

/* The whole canvas in a corner. Drag to go there. */
export function minimap(ed, el) {
  el.innerHTML = '<svg><g></g><rect class="eye"/></svg>'; const g = $('g', el), v = $('.eye', el); let b = null, k = 1; const W = 176, H = 112;
  const shape = () => { const l = ed.d.nodes; b = bounds(l); const pad = 60; b = { x: b.x - pad, y: b.y - pad, w: b.w + pad * 2, h: b.h + pad * 2 }; k = Math.min(W / b.w, H / b.h); b.ox = (W - b.w * k) / 2; b.oy = (H - b.h * k) / 2; g.innerHTML = l.map(n => { const q = box(n); return `<rect data-f="${KINDS[n.k].f}" x="${b.ox + (q.x - b.x) * k}" y="${b.oy + (q.y - b.y) * k}" width="${q.w * k}" height="${q.h * k}" rx="1.500"/>`; }).join(''); look(); };
  const look = () => { if (!b) return; const s = ed.size(), c = ed.cam, x = -c.x / c.z, y = -c.y / c.z; v.setAttribute('x', b.ox + (x - b.x) * k); v.setAttribute('y', b.oy + (y - b.y) * k); v.setAttribute('width', s.w / c.z * k); v.setAttribute('height', s.h / c.z * k); };
  const go = e => { const r = el.getBoundingClientRect(); ed.camTo((e.clientX - r.left - b.ox) / k + b.x, (e.clientY - r.top - b.oy) / k + b.y); };
  el.addEventListener('pointerdown', e => { e.preventDefault(); el.setPointerCapture(e.pointerId); go(e); el.onpointermove = go; }); el.addEventListener('pointerup', () => { el.onpointermove = null; }); return { shape, look };
}
