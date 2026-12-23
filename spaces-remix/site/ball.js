/* The disco ball: Sloosh's sign for Spaces. Flat colour only. Every mirror shows what it would really reflect:
   a dark room, one bright lamp up and to the left, a second one low on the right. So bands of light roll over it as it turns,
   and a mirror that looks straight into the lamp throws a star.
   Ball(canvas, { rings, hang, light: canvas2 })  draws it turning. The second canvas gets its light, landing on the wall behind it.
   Scrolling and dragging push it. It stops when off screen, and is a still for people who asked for less motion. */
(() => {
  const PI = Math.PI, INK = '#0A0A0A', TONES = ['#241B00', '#4A3800', '#7A5C00', '#AF8705', '#DDAE0E', '#FECC15', '#FFDE5C', '#FFF0AE', '#FAFAFA'], calm = matchMedia('(prefers-reduced-motion: reduce)');
  const unit = v => { const l = Math.hypot(...v); return v.map(c => c / l); }, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], KEY = unit([-.5, -.62, .6]), LOW = unit([.86, .3, .1]), rnd = (i, k) => { const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };
  /* Rings of mirrors in straight columns. The count only steps down near the poles, in fours, so a quarter turn looks the same again. */
  const make = rings => { const l = [], full = Math.max(8, Math.round(rings / 2) * 4); for (let r = 0; r < rings; r++) { const a = -PI / 2 + PI * (r + .5) / rings, c = Math.cos(a), n = c > .8 ? full : Math.max(4, Math.round(full * c / 4) * 4); for (let i = 0; i < n; i++) { const q = i % (n / 4), k = r * 41 + q * 7; l.push({ a, h: PI / rings, b: i / n * 2 * PI, w: 2 * PI / n, ja: (rnd(k, 1) - .5) * .13, jb: (rnd(k, 2) - .5) * .13 }); } } return l; };
  const star = (g, x, y, r) => { const q = r * .07; g.beginPath(); for (let i = 0; i < 8; i++) { const t = i * PI / 4 - PI / 2, d = i % 2 ? q * 1.5 : r; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(t) * d, y + Math.sin(t) * d); } g.fill(); };
  /* `size` is the canvas; the ball leaves room around itself for the stars and, with hang, for its cord */
  function paint(g, size, tiles, turn, hang, bare) {
    const R = size * (hang ? .4 : .46), X = size / 2, Y = hang ? size * .56 : X, tilt = -.2, ct = Math.cos(tilt), st = Math.sin(tilt), stars = []; g.clearRect(0, 0, size, size);
    const at = (a, b) => { const x = Math.cos(a) * Math.sin(b), y = Math.sin(a), z = Math.cos(a) * Math.cos(b); return [x, y * ct - z * st, y * st + z * ct]; };
    if (hang) { const w = R * .13; g.fillStyle = '#525252'; g.fillRect(X - R * .012, 0, R * .024, Y - R); g.fillStyle = '#737373'; g.fillRect(X - w, Y - R * 1.07, w * 2, R * .16); g.fillStyle = '#A3A3A3'; g.fillRect(X - w, Y - R * 1.07, w * .7, R * .16); }
    g.fillStyle = INK; g.beginPath(); g.arc(X, Y, R, 0, 2 * PI); g.fill();
    const gap = Math.min(.47, .5 - .55 / (R * PI / Math.sqrt(tiles.length * PI / 4)));
    for (const t of tiles) {
      const b = t.b + turn, m = at(t.a, b); if (m[2] < .03) continue;
      const v = at(t.a + t.ja, b + t.jb), z2 = 2 * v[2], r = [z2 * v[0], z2 * v[1], z2 * v[2] - 1], key = dot(r, KEY), low = dot(r, LOW);
      let l = .24 + .5 * Math.max(0, dot(m, KEY)) ** 1.3 + (key > .955 ? .62 : key > .8 ? .22 : 0) + (low > .9 ? .5 : low > .7 ? .24 : 0) + .13 * Math.sign(Math.sin(r[0] * 5.2 - r[1] * 7.4 + 1)) * (.4 + .6 * m[2]);
      g.fillStyle = TONES[Math.max(0, Math.min(8, Math.round(l * 7.6)))]; g.beginPath();
      [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([u, w], i) => { const c = at(t.a + w * t.h * gap, b + u * t.w * gap); g[i ? 'lineTo' : 'moveTo'](X + c[0] * R, Y + c[1] * R); }); g.fill();
      if (!bare && key > .965) stars.push([(key - .965) / .035, m]); else if (!bare && low > .985) stars.push([(low - .985) / .03, m]);
    }
    g.fillStyle = '#FAFAFA'; stars.sort((a, b) => b[0] - a[0]).slice(0, 3).forEach(([k, m], i) => star(g, X + m[0] * R, Y + m[1] * R, R * (i ? .22 : .5) * Math.sin(Math.min(1, k) * PI / 2)));
  }
  /* Where its light lands: each mirror sends a beam to a flat wall behind the ball, so the squares sit on long curves and grow as they leave it. */
  const beams = Array.from({ length: 11 * 36 }, (_, i) => { const r = Math.floor(i / 36), c = i % 36, k = r * 9 + c % 9; return { a: (r - 5) * .2 + (rnd(k, 5) - .5) * .07, b: (c + r % 2 / 2 + (rnd(k, 8) - .5) * .5) / 36 * 2 * PI, on: rnd(k, 6), s: rnd(k, 7) }; });
  function shine(g, W, H, cx, cy, turn, far, no) {
    g.clearRect(0, 0, W, H); const hit = (a, b) => { const X = Math.cos(a) * Math.sin(b), Y = Math.sin(a), Z = Math.cos(a) * Math.cos(b), y = Y * .94 - Z * .34, z = Y * .34 + Z * .94; return z < .12 ? null : [cx + X / z * far, cy + y / z * far]; };
    for (const p of beams) {
      if (p.on < .3) continue; const b = ((p.b + turn + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI, q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => hit(p.a + v * .017, b + u * .018)); if (q.includes(null)) continue;
      const [x, y] = q[0]; if (x < -90 || x > W + 90 || y < -90 || y > H + 90 || no && x > no[0] - 40 && x < no[2] + 26 && y > no[1] - 34 && y < no[3] + 20) continue;
      g.fillStyle = p.s > .93 ? '#FECC15' : p.s > .72 ? '#7A5C00' : p.s > .36 ? '#3D2E00' : '#211900'; g.beginPath(); q.forEach((c, i) => g[i ? 'lineTo' : 'moveTo'](...c)); g.fill();
    }
  }
  function Ball(el, o = {}) {
    if (el._ball) return el._ball;
    const g = el.getContext('2d'); if (!g) return; const tiles = make(o.rings || 16), lc = o.light, lg = lc?.getContext('2d'); let at0 = null, words = null, turn = .3, v = .35, raf = 0, last = 0, on = false, size = 0, W = 0, H = 0, held = null;
    const fit = () => { const d = Math.min(2, devicePixelRatio || 1); size = Math.round(el.clientWidth * d); if (el.width !== size) el.width = el.height = size; if (lc) { W = lc.clientWidth; H = lc.clientHeight; if (lc.width !== W || lc.height !== H) { lc.width = W; lc.height = H; } at0 = words = null; } };
    /* the light never crosses the words */
    const throwLight = () => { if (!lg) return; const [cx, cy, r] = at0 ||= o.from?.() || [W / 2, H / 2]; words ||= o.avoid?.() || null; shine(lg, W, H, cx, cy, turn, (r || 100) * 1.5, words); };
    const draw = () => { if (!size) fit(); if (size) { paint(g, size, tiles, turn, o.hang, o.bare); throwLight(); } };
    const step = t => { raf = 0; if (!on || !el.isConnected) return; const dt = Math.min(.04, (t - last) / 1000 || .016); last = t; if (!held) { v += (.35 - v) * Math.min(1, dt * 1.6); turn += v * dt; } draw(); raf = requestAnimationFrame(step); };
    const go = () => { if (on && !raf && !calm.matches) { last = performance.now(); raf = requestAnimationFrame(step); } };
    new IntersectionObserver(e => { on = e.at(-1).isIntersecting; if (on) { fit(); draw(); go(); } }).observe(el);
    new ResizeObserver(() => { fit(); draw(); }).observe(lc || el);
    let y = scrollY; addEventListener('scroll', () => { const d = scrollY - y; y = scrollY; if (on && Math.abs(d) < 400) v = Math.max(-7, Math.min(7, v + d * .02)); }, { passive: true });
    el.addEventListener('pointerdown', e => { held = { x: e.clientX, t: turn, at: e.timeStamp }; el.setPointerCapture(e.pointerId); });
    el.addEventListener('pointermove', e => { if (!held) return; const n = held.t + (e.clientX - held.x) / el.clientWidth * PI; v = v * .6 + (n - turn) / Math.max(.008, (e.timeStamp - held.at) / 1000) * .4; held.at = e.timeStamp; turn = n; held.t = n; held.x = e.clientX; if (calm.matches) draw(); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(k => el.addEventListener(k, () => { if (held) { held = null; v = Math.max(-9, Math.min(9, v)); } }));
    return el._ball = { push: n => { v += n; }, draw, get turn() { return turn; }, set turn(n) { turn = n; draw(); } };
  }
  window.Ball = Object.assign(Ball, { make, paint, shine });
})();
