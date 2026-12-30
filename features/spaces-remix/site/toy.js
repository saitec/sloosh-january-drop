/* Toy: one small engine for every 3D object on Sloosh. The look is Zdog's (flat colour, no perspective, thick round lines), the drawing is ours.
   Zdog moves every point of every shape by hand, each frame. Here a flat face is drawn in one step, with the canvas bending it into place.
   Every object on the page shares one clock. Nothing runs off screen, in a hidden tab, or once it has come to rest.

   Toy(canvas, name, options)  puts an object in a canvas and returns { poke, set, el }
   options.on = 'yellow'       for an object that stands on yellow or paper
   Toy.make.name = o => ({ size, view: [x, y], root, frame(t, dt, me) })   return false from frame to rest
   Someone who asked for less motion gets one still, at `rest` seconds. */
(() => {
  const PI = Math.PI, calm = matchMedia('(prefers-reduced-motion: reduce)');
  const C = { y: '#FECC15', hi: '#FFE070', lip: '#AF8705', deep: '#7A5C00', ink: '#0A0A0A', carbon: '#171717', graphite: '#262626', grey: '#525252', mid: '#A3A3A3', paper: '#FAFAFA', red: '#E8502B', blue: '#2F6FE4', green: '#2E8B57', pink: '#F5A9C8' };

  /* on yellow or paper the bodies turn black and the marks turn yellow */
  const INK = { ...C }, DARK = { ...C, y: '#262626', hi: '#3A3A3A', lip: '#0A0A0A', deep: '#0A0A0A', ink: '#FECC15' };

  /* ---------- maths: a pose is [x axis, y axis, z axis, place], 12 numbers ---------- */
  const ROOT = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0];
  function pose(m, n) {
    const [rx, ry, rz] = n.turn, s = n.scale, cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry), cz = Math.cos(rz), sz = Math.sin(rz), [px, py, pz] = n.at;
    /* turn about z, then y, then x */
    const a = [cz * cy, sz * cx + cz * sy * sx, sz * sx - cz * sy * cx, -sz * cy, cz * cx - sz * sy * sx, cz * sx + sz * sy * cx, sy, -cy * sx, cy * cx], o = new Array(12);
    for (let i = 0; i < 3; i++) { const x = a[i * 3] * s, y = a[i * 3 + 1] * s, z = a[i * 3 + 2] * s; for (let k = 0; k < 3; k++) o[i * 3 + k] = m[k] * x + m[3 + k] * y + m[6 + k] * z; }
    for (let k = 0; k < 3; k++) o[9 + k] = m[k] * px + m[3 + k] * py + m[6 + k] * pz + m[9 + k];
    return o;
  }

  /* ---------- parts. Each one draws itself from a pose ---------- */
  const node = (o = {}, ...kids) => ({ at: [0, 0, 0], turn: [0, 0, 0], scale: 1, show: true, kids, ...o });
  const part = (draw, o) => node({ draw, ...o });
  const P = d => d instanceof Path2D ? d : new Path2D(d);
  const spot = (g, b, m, x = 0, y = 0, z = 0) => g.setTransform(b[0] * m[0], b[0] * m[1], b[0] * m[3], b[0] * m[4], b[1] + b[0] * (m[9] + m[0] * x + m[3] * y + m[6] * z), b[2] + b[0] * (m[10] + m[1] * x + m[4] * y + m[7] * z));
  /* a flat picture. `back` is its colour from behind; without one it is only seen from the front */
  const face = (d, fill, o = {}) => { const p = P(d); return part((g, b, m) => { const front = m[8] > 0; if (!front && !o.back) return; spot(g, b, m); if (fill) { g.fillStyle = front ? fill : o.back; g.fill(p); } if (o.line) { g.lineWidth = o.w || 4; g.strokeStyle = front ? o.line : o.back; g.stroke(p); } }, o); };
  const rr = (w, h, r = 0) => { r = Math.min(r, w / 2, h / 2); const x = w / 2, y = h / 2; return r ? `M${-x + r} ${-y}H${x - r}A${r} ${r} 0 0 1 ${x} ${-y + r}V${y - r}A${r} ${r} 0 0 1 ${x - r} ${y}H${-x + r}A${r} ${r} 0 0 1 ${-x} ${y - r}V${-y + r}A${r} ${r} 0 0 1 ${-x + r} ${-y}Z` : `M${-x} ${-y}H${x}V${y}H${-x}Z`; };
  const disc = r => `M${r} 0A${r} ${r} 0 1 1 ${-r} 0A${r} ${r} 0 1 1 ${r} 0Z`;
  const star = (R, k = 0) => { const W = R * .26, q = R * .21; return `M0 ${-R}C${q * .4} ${-W - q} ${W + q} ${-q * .4} ${R} 0C${W + q} ${q * .4} ${q * .4} ${W + q} 0 ${R}C${-q * .4} ${W + q} ${-W - q} ${q * .4} ${-R} 0C${-W - q} ${-q * .4} ${-q * .4} ${-W - q} 0 ${-R}Z`; };
  /* a slab: any outline with a thickness, cut from flat stock */
  const slab = (d, h, top, side, o = {}) => { const p = P(d), n = Math.max(2, Math.ceil(h / 2)); return part((g, b, m) => {
    const f = m[8] > 0 ? 1 : -1, tilt = Math.hypot(m[6], m[7]) * h * b[0], k = Math.max(1, Math.min(n * 2, Math.ceil(tilt / 1.6))); g.fillStyle = side; for (let i = 0; i < k; i++) { spot(g, b, m, 0, 0, f * h * (i / k - .5)); g.fill(p); } spot(g, b, m, 0, 0, f * h / 2); g.fillStyle = f > 0 ? top : o.back || top; g.fill(p); }, o); };
  /* a box. Colours: front, side, top; the unseen three copy them */
  const box = (w, h, d, c, o = {}) => { const col = { back: c.front, left: c.side, right: c.side, bottom: c.top, ...c }, F = [['front', 0, 1, 2, 1, w, h, d], ['back', 0, 1, 2, -1, w, h, d], ['right', 2, 1, 0, 1, d, h, w], ['left', 2, 1, 0, -1, d, h, w], ['bottom', 0, 2, 1, 1, w, d, h], ['top', 0, 2, 1, -1, w, d, h]];
    return part((g, b, m) => { for (const [k, u, v, n, s, a, e, t] of F) { if (!col[k] || m[n * 3 + 2] * s <= .001) continue; const q = s * t / 2; g.setTransform(b[0] * m[u * 3], b[0] * m[u * 3 + 1], b[0] * m[v * 3], b[0] * m[v * 3 + 1], b[1] + b[0] * (m[9] + m[n * 3] * q), b[2] + b[0] * (m[10] + m[n * 3 + 1] * q)); g.fillStyle = col[k]; g.fillRect(-a / 2 - .3, -e / 2 - .3, a + .6, e + .6); } }, o); };
  /* a round bar along z: coins, wheels, pots. r2 makes a cone. ribs draws lines down its side */
  const tube = (r, h, c, o = {}) => { const r2 = o.r2 ?? r; return part((g, b, m) => {
    const f = m[8] >= 0 ? 1 : -1, l = Math.hypot(m[6], m[7]), s = Math.hypot(m[0], m[1], m[2]); g.setTransform(b[0], 0, 0, b[0], b[1], b[2]); const X = q => m[9] + m[6] * h * q, Y = q => m[10] + m[7] * h * q;
    const ring = (q, R) => { const k = Math.min(1, Math.abs(m[8]) / s); g.beginPath(); g.ellipse(X(q), Y(q), R * s, Math.max(.01, R * s * k), l > 1e-4 ? Math.atan2(m[7], m[6]) + PI / 2 : 0, 0, 2 * PI); };
    if (l > 1e-4) { const x = -m[7] / l * s, y = m[6] / l * s; g.fillStyle = c.side; ring(-f / 2, f > 0 ? r : r2); g.fill(); g.beginPath(); g.moveTo(X(-.5) + x * r, Y(-.5) + y * r); g.lineTo(X(.5) + x * r2, Y(.5) + y * r2); g.lineTo(X(.5) - x * r2, Y(.5) - y * r2); g.lineTo(X(-.5) - x * r, Y(-.5) - y * r); g.closePath(); g.fill();
      if (o.ribs) { g.beginPath(); for (let i = 0; i < o.ribs; i++) { const a = i / o.ribs * 2 * PI, u = Math.cos(a) * r, v = Math.sin(a) * r; if (m[2] * u + m[5] * v < r * s * .06) continue; const px = m[0] * u + m[3] * v, py = m[1] * u + m[4] * v; g.moveTo(X(-.36) + px, Y(-.36) + py); g.lineTo(X(.36) + px, Y(.36) + py); } g.lineCap = 'butt'; g.lineWidth = o.ribw || 1.7; g.strokeStyle = c.rib; g.stroke(); } }
    g.fillStyle = f > 0 ? c.top : c.under || c.top; if (g.fillStyle) { ring(f / 2, f > 0 ? r2 : r); g.fill(); } }, o); };
  /* a thick round line through points in space; fill it for a soft solid */
  const limb = (pts, w, color, o = {}) => part((g, b, m) => { g.setTransform(b[0], 0, 0, b[0], b[1], b[2]); g.beginPath(); pts.forEach(([x, y, z = 0], i) => g[i ? 'lineTo' : 'moveTo'](m[0] * x + m[3] * y + m[6] * z + m[9], m[1] * x + m[4] * y + m[7] * z + m[10])); if (o.closed) g.closePath(); if (o.fill) { g.fillStyle = o.fill; g.fill(); } g.lineCap = g.lineJoin = 'round'; g.lineWidth = w * Math.hypot(m[0], m[1], m[2]); g.strokeStyle = color; g.stroke(); }, o);
  const ball = (r, color, o = {}) => part((g, b, m) => { const s = Math.hypot(m[0], m[1], m[2]); g.setTransform(b[0], 0, 0, b[0], b[1], b[2]); g.beginPath(); g.arc(m[9], m[10], r * s, 0, 2 * PI); g.fillStyle = color; g.fill(); if (o.shine) { g.beginPath(); g.arc(m[9] - r * s * .32, m[10] - r * s * .36, r * s * .2, 0, 2 * PI); g.fillStyle = o.shine; g.fill(); } if (o.line) { g.beginPath(); g.arc(m[9], m[10], r * s, 0, 2 * PI); g.lineWidth = o.w || 3; g.strokeStyle = o.line; g.stroke(); } }, o);

  /* far things first. A node marked `flat` keeps its parts in the order they were written, and sorts as one thing */
  function gather(n, m, out) { if (!n.show) return; const p = pose(m, n), z = p[11] + (n.near || 0); if (n.flat) { out.push([z, null, n, p]); return; } if (n.draw) out.push([z, n.draw, n, p]); for (const k of n.kids) gather(k, p, out); }
  function paint(g, b, n, m) { const out = []; gather(n, m, out); out.sort((x, y) => x[0] - y[0]); for (const [, d, k, p] of out) d ? d(g, b, p) : inOrder(g, b, k, p); }
  function inOrder(g, b, n, p) { n.draw?.(g, b, p); for (const k of n.kids) { if (!k.show) continue; const q = pose(p, k); inOrder(g, b, k, q); } }

  /* ---------- one clock for the page ---------- */
  const on = new Set(); let raf = 0, last = 0;
  const tick = t => { raf = on.size ? requestAnimationFrame(tick) : 0; const dt = (t - last) / 1000; if (dt < .0125) return; last = t; for (const o of on) if (!o.step(Math.min(.034, dt))) on.delete(o); };
  const run = o => { if (!o.seen || calm.matches) return; on.add(o); if (!raf) { last = performance.now() - 16; raf = requestAnimationFrame(tick); } };
  const eye = new IntersectionObserver(l => l.forEach(e => { const o = e.target._toy; if (!o) return; o.seen = e.isIntersecting; if (o.seen) { o.fit(); run(o); o.enter?.(); } else on.delete(o); }), { rootMargin: '40px' });
  const wide = new ResizeObserver(l => l.forEach(e => e.target._toy?.fit()));

  function Toy(el, name, opt = {}) {
    if (el._toy) return el._toy.api; const make = Toy.make[name], g = el.getContext?.('2d'); if (!make || !g) return null;
    Object.assign(C, opt.on === 'yellow' && name !== 'crate' ? DARK : INK); const m = make(opt); Object.assign(C, INK); const S = m.size || 300, view = m.view || [-.4, .5], cam = node({ turn: [view[0], view[1], 0] }, m.root); let t = m.start || 0, b = [1, 0, 0], tilt = [0, 0], want = [0, 0], pushed = [0, 0];
    const me = { poked: 0, over: false, el, opt, px: 0, py: 0 };
    const draw = () => { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, el.width, el.height); cam.turn[0] = view[0] + tilt[0]; cam.turn[1] = view[1] + tilt[1]; paint(g, b, cam, ROOT); };
    const o = {
      seen: false,
      fit() { const k = Math.min(devicePixelRatio || 1, 2), w = Math.round((el.clientWidth || S) * k), h = Math.round((el.clientHeight || el.clientWidth || S) * k); if (el.width === w && el.height === h && o.ready) return; el.width = w; el.height = h; const W = m.wide || S; b = [Math.min(w / W, h / S), w / 2, h / 2 + (m.lift || 0) * Math.min(w / W, h / S)]; o.ready = true; if (!on.has(o)) { if (calm.matches) m.frame?.(m.rest ?? 0, 0, me); draw(); } },
      step(dt) { t += dt; let move = false; for (let i = 0; i < 2; i++) { pushed[i] += ((want[i] - tilt[i]) * 90 - pushed[i] * 13) * dt; tilt[i] += pushed[i] * dt; if (Math.abs(pushed[i]) > .004 || Math.abs(want[i] - tilt[i]) > .002) move = true; } const more = m.frame ? m.frame(t, dt, me) !== false : false; draw(); if (!more && !move && m.again && o.seen && !calm.matches) { clearTimeout(o.later); o.later = setTimeout(() => { if (o.seen && !document.hidden) { m.poke(me); run(o); } }, m.again); } return more || move; }
    };
    o.enter = () => m.enter?.(me); el._toy = o; el._make = m;
    const hit = el.closest('[data-toybox]') || el, lean = m.lean ?? .3;
    if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
      hit.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); me.over = true; me.px = (e.clientX - r.left) / r.width * 2 - 1; me.py = (e.clientY - r.top) / r.height * 2 - 1; const q = v => Math.max(-1, Math.min(1, v)); want = [-q(me.py) * lean * .6, q(me.px) * lean]; run(o); });
      hit.addEventListener('pointerleave', () => { me.over = false; want = [0, 0]; run(o); });
    }
    const poke = () => { me.poked++; m.poke?.(me); if (calm.matches) { m.still?.(me); draw(); } else run(o); };
    if (m.poke) hit.addEventListener('click', e => { if (hit === el || !e.target.closest('a,button,input') || e.target.closest('[data-poke]')) poke(); });
    o.api = { poke, el, set: (...a) => { m.set?.(...a); if (calm.matches || !o.seen) { m.still?.(me); if (o.ready) draw(); } else run(o); }, wake: () => run(o), at: v => { m.frame?.(v, 0, me); o.fit(); draw(); } };
    eye.observe(el); wide.observe(el); o.fit(); return o.api;
  }
  /* small helpers for acts */
  const E = { clamp: (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), part: (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a))), out: p => 1 - (1 - p) ** 3, in: p => p * p, io: p => p < .5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2, hop: p => Math.sin(Math.min(1, Math.max(0, p)) * PI), back: p => 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2, spring(v = 0) { return { v, to: v, s: 0, go(dt, k = 180, d = 14) { this.s += ((this.to - this.v) * k - this.s * d) * dt; this.v += this.s * dt; return Math.abs(this.s) > .01 || Math.abs(this.to - this.v) > .001; } }; } };
  Object.assign(Toy, { make: {}, C, E, node, face, slab, box, tube, limb, ball, part, rr, disc, star, calm, draw(g, b, root, turn) { paint(g, b, node({ turn }, root), ROOT); }, count: () => on.size });
  window.Toy = Toy;
})();
