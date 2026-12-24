/* Small looping drawings for templates we hold no film of. Flat shapes on a 90 by 120 board, one shared clock, and only the ones on screen move. */
(() => {
  const K = '#0A0A0A', W = '#FAFAFA', Y = '#FECC15', G = '#AF8705', B = '#2F6BFF', R = '#F0532D', D = '#262626', M = '#A3A3A3', P = Math.PI * 2, sin = Math.sin, cos = Math.cos;
  const lerp = (a, b, t) => a + (b - a) * t, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = t => (t = cl(t), 1 - (1 - t) ** 3), io = t => (t = cl(t), t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
  let g; const fill = c => { g.fillStyle = c; g.fill(); };
  const rect = (x, y, w, h, c, r = 0) => { g.beginPath(); g.roundRect(x, y, w, h, r); fill(c); }, dot = (x, y, r, c) => { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, P); fill(c); };
  const poly = (p, c) => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); fill(c); };
  const path = (p, c, w = 3, close) => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); if (close) g.closePath(); g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.stroke(); };
  const text = (s, x, y, z, c, a = 'center') => { g.fillStyle = c; g.font = `800 ${z}px Outfit, sans-serif`; g.textAlign = a; g.textBaseline = 'middle'; g.fillText(s, x, y); };
  /* a running stick figure: f is where in the stride it is */
  const man = (x, y, s, f, c = K, w = 3) => { const L = (o, k) => { const a = sin(f + o) * k; return [[x, y - 14 * s], [x + sin(a) * 7 * s, y - 7 * s], [x + sin(a - (o ? .5 : .2)) * 11 * s - 2 * s * cl(-a), y - cl(cos(f + o)) * 4 * s]]; }, A = o => { const a = -sin(f + o) * .9; return [[x + s, y - 24 * s], [x + sin(a) * 7 * s, y - 18 * s], [x + sin(a) * 9 * s + 4 * s, y - 20 * s]]; }; path(L(0, .9), c, w); path(L(Math.PI, .9), c, w); path([[x, y - 14 * s], [x + 1.5 * s, y - 26 * s]], c, w); path(A(0), c, w); path(A(Math.PI), c, w); dot(x + 2.5 * s, y - 32 * s, 5.5 * s, c); };
  const stand = (x, y, s, c = K, w = 3, up = 0) => { path([[x - 4 * s, y], [x, y - 13 * s], [x + 4 * s, y]], c, w); path([[x, y - 13 * s], [x, y - 25 * s]], c, w); path([[x - 6 * s, y - (15 + up * 14) * s], [x, y - 23 * s], [x + 6 * s, y - (15 + up * 14) * s]], c, w); dot(x, y - 31 * s, 5.5 * s, c); };
  const cube = (x, y, s, a, b, c) => { const h = s * .5; poly([[x, y - h], [x + s, y], [x, y + h], [x - s, y]], a); poly([[x - s, y], [x, y + h], [x, y + h + s], [x - s, y + s]], b); poly([[x + s, y], [x, y + h], [x, y + h + s], [x + s, y + s]], c); };
  const gear = (x, y, r, n, a, c, hole) => { g.beginPath(); for (let i = 0; i < n * 4; i++) { const q = a + i / (n * 4) * P, k = i % 4 < 2 ? r : r * .8; g.lineTo(x + cos(q) * k, y + sin(q) * k); } g.closePath(); fill(c); dot(x, y, r * .32, hole); };
  const S = {
    stick(t) {
      rect(0, 0, 90, 120, W); path([[0, 92], [90, 92]], K, 3); const v = t * 34; for (let i = 0; i < 3; i++) { const x = ((i * 58 - v) % 174 + 174) % 174 - 30; rect(x, 76, 14, 16, Y); }
      let up = 0; for (let i = 0; i < 3; i++) { const x = ((i * 58 - v) % 174 + 174) % 174 - 30 + 7, d = Math.abs(x - 30) / 24; if (d < 1) up = Math.max(up, 1 - d * d); }
      man(30, 91 - up * 27, 1.15, up > .1 ? 1.1 : t * 11); const s = 1 + sin(t * 5) * .04; dot(94, 42, 25 * s, R); dot(84, 36, 4, W); dot(83, 36, 1.8, K); path([[78, 49], [83, 46], [87, 51], [92, 48]], K, 2.5); for (let i = 0; i < 4; i++) path([[8 + i * 11 - (v * 1.6 + i * 17) % 90 + 90, 104 + i % 2 * 7], [16 + i * 11 - (v * 1.6 + i * 17) % 90 + 90, 104 + i % 2 * 7]], M, 2);
    },
    build(t) {
      const c = 2.2 + t % 5.8, up = i => ease((c - .4 - i * .7) * 2.2) * (1 - ease((c - 7.4) * 2)); rect(0, 0, 90, 120, B); dot(72, 24, 9, Y); rect(0, 94, 90, 26, D); const drop = (i, f) => { const p = up(i); if (p <= 0) return; g.save(); g.translate(0, (1 - p) * -70); f(); g.restore(); };
      drop(0, () => rect(14, 90, 62, 7, M, 1)); drop(1, () => { rect(18, 56, 6, 34, G); rect(66, 56, 6, 34, G); }); drop(2, () => rect(24, 60, 42, 30, Y)); drop(3, () => rect(38, 70, 13, 20, K, 1)); drop(4, () => poly([[10, 58], [45, 32], [80, 58]], R)); drop(5, () => rect(60, 34, 8, 16, W)); drop(6, () => rect(54, 68, 8, 8, W, 1));
      if (up(6) > .9) for (let i = 0; i < 3; i++) dot(65 + sin(t * 2 + i) * 2, 28 - ((t * 8 + i * 7) % 21), 3 + ((t * 8 + i * 7) % 21) * .15, W);
    },
    twist(t) {
      const c = (t % 6) / 6, o = io(c * 3) * (1 - io((c - .86) * 8)); rect(0, 0, 90, 120, K); poly([[50, 88], [50 + 26 * o + .1, 88], [50 + 30 * o - 10 + 10 * (1 - o), 120], [50 - 60 * o, 120]], Y); rect(48, 26, 30, 62, D); rect(50, 28, 26, 60, o > .02 ? Y : '#404040');
      if (o > .05) { g.save(); g.beginPath(); g.rect(50, 28, 26 * o, 60); g.clip(); dot(64, 52, 9, K); rect(53, 58, 22, 40, K, 8); const b = c > .42 && c < .8; if (b) { const s = (t * 3 % 3) < .15 ? .2 : 1; g.save(); g.translate(0, 52 * (1 - s)); g.scale(1, s); dot(60.5, 52, 2, R); dot(67.5, 52, 2, R); g.restore(); } g.restore(); }
      poly([[50 + 26 * o, 28], [76, 28], [76, 88], [50 + 26 * o, 88 + 6 * o]], '#404040'); stand(20, 106, 1.05, W, 3, c > .5 && c < .86 ? .9 : 0);
    },
    history(t) {
      const c = .34 + (t % 7) / 7 * .66, yr = Math.round(lerp(1938, 2026, io(c * 1.15))); rect(0, 0, 90, 120, B); [3, 5, 8, 12, 17].forEach((n, i) => { const k = Math.round(n * ease(c * 3.4 - i * .42)); for (let j = 0; j < k; j++) { const x = 7 + i * 15.6, y = 98 - j * 3.7; rect(x, y, 13, 3, j === k - 1 ? W : Y, 1.4); } }); rect(0, 103, 90, 17, K); text(String(yr), 45, 112, 11, Y);
    },
    company(t) {
      const c = t % 7; rect(0, 0, 90, 120, D); const n = Math.min(6, Math.floor(c / .8) + 1), out = c > 6.2 ? ease((c - 6.2) * 1.4) * 60 : 0; for (let i = 0; i < n; i++) { const p = i === n - 1 ? ease((c - i * .8) * 3) : 1, y = 78 - i * 13 + (1 - p) * -30 + out * (i + 1) * .3; rect(44, y, 38, 12, i % 2 ? W : Y); for (let k = 0; k < 4; k++) rect(48 + k * 8.4, y + 3.4, 5, 5.2, (Math.floor(t * 2) + k + i) % 5 ? K : R); } rect(0, 92, 90, 28, K); stand(22, 108, 1.2, W, 3.2, sin(t * 3) * .5 + .5); rect(28, 98, 13, 9, Y, 1.5); path([[32, 98], [32, 95.5], [37, 95.5], [37, 98]], Y, 1.6);
    },
    charts(t) {
      rect(0, 0, 90, 120, K); const V = [0, 1, 2, 3, 4].map(i => 26 + 22 * (1 + sin(t * .55 + i * 1.9)) + i * 3), order = [...V.keys()].sort((a, b) => V[b] - V[a]); S._r = S._r || [0, 1, 2, 3, 4]; order.forEach((i, r) => { S._r[i] += (r - S._r[i]) * .12; }); [...order].reverse().forEach(i => { const y = 14 + S._r[i] * 19.5, v = V[i] * .8; rect(0, y - 2, 90, 18, K); rect(8, y, v, 14, [Y, B, R, W, G][i], 2); text(String(Math.round(V[i])), v + 11, y + 7.4, 8, W, 'left'); });
    },
    cutaway(t) {
      rect(0, 0, 90, 120, W); rect(12, 18, 66, 84, K, 9); rect(18, 24, 54, 72, D, 5); const a = t * 1.5; gear(36, 72, 17, 10, a, Y, D); gear(59, 55, 11, 6.5 | 0, -a * 1.66, W, D); const px = 36 + cos(a) * 9, py = 72 + sin(a) * 9, h = 34 + (sin(a) + 1) * 5; path([[px, py], [36, h + 6]], R, 4); rect(27, h, 18, 9, R, 2); rect(24, 24, 3, 24, M); rect(45, 24, 3, 24, M); dot(px, py, 2.6, K); poly([[78, 18], [90, 8], [90, 110], [78, 102]], M); for (let i = 0; i < 5; i++) dot(59 + i % 2 * 5, 90 - ((t * 14 + i * 9) % 24), 1.6, B);
    },
    sixty(t) {
      const c = (t % 10) / 10, n = 60 - Math.floor(c * 60); rect(0, 0, 90, 120, B); dot(45, 58, 33, W); g.beginPath(); g.moveTo(45, 58); g.arc(45, 58, 33, -P / 4, -P / 4 + P * (1 - c)); g.closePath(); fill(Y); dot(45, 58, 22, K); text(String(n), 45, 59, 21, W); rect(41, 16, 8, 8, K, 1); rect(36, 12, 18, 5, K, 2);
    },
    whatif(t) {
      const c = (t % 7) / 7, z = 9 + io(c) * 40; rect(0, 0, 90, 120, K); for (let i = 0; i < 26; i++) dot((i * 37) % 90, (i * 53) % 84, .5 + i % 3 * .35, W); dot(66 - io(c) * 14, 30 + io(c) * 8, z, Y); dot(66 - io(c) * 14 - z * .3, 30 + io(c) * 8 - z * .1, z * .2, G); dot(66 - io(c) * 14 + z * .32, 30 + io(c) * 8 + z * .34, z * .13, G); dot(66 - io(c) * 14 + z * .12, 30 + io(c) * 8 - z * .45, z * .1, G); const j = c > .6 ? sin(t * 40) * .8 : 0; dot(45 + j, 172, 82, B); dot(18 + j, 104, 9, W); dot(30 + j, 102, 6, W); stand(48 + j, 91.5, .75, W, 2.4, c > .5 ? 1 : 0);
    },
    infographic(t) {
      rect(0, 0, 90, 120, B); poly([[4, 30], [30, 16], [58, 22], [84, 12], [88, 58], [70, 74], [76, 104], [40, 112], [10, 100], [16, 66]], W); poly([[52, 21], [84, 12], [88, 58], [70, 74], [54, 62], [58, 42]], Y); const p = [[24, 92], [34, 76], [30, 58], [44, 46], [66, 38]], at = u => { const k = cl(u) * 4, i = Math.min(3, Math.floor(k)); return [lerp(p[i][0], p[i + 1][0], k - i), lerp(p[i][1], p[i + 1][1], k - i)]; }, c = (t % 6) / 5; for (let i = 0; i <= 22; i++) { const u = i / 22; if (u < c) { const q = at(u); dot(q[0], q[1], 1.2, R); } } for (let i = 0; i < 3; i++) { const q = at(c - i * .13); poly([[q[0] - 5, q[1] - 7], [q[0] + 5, q[1] - 7], [q[0] + 5, q[1]], [q[0], q[1] + 6], [q[0] - 5, q[1]]], i ? K : R); } path([[68, 36], [68, 22]], K, 2); const f = c > .96 ? R : K; poly([[68, 22], [80, 25 + sin(t * 5)], [68, 30]], f);
    },
    tech(t) {
      rect(0, 0, 90, 120, D); const L = [[[45, 60], [45, 14], [14, 14]], [[45, 60], [82, 60], [82, 22]], [[45, 60], [45, 106], [78, 106]], [[45, 60], [8, 60], [8, 98]], [[56, 60], [56, 96], [30, 96]]]; L.forEach((p, i) => { path(p, '#525252', 2.4); const [a, b, c] = p, d1 = Math.hypot(b[0] - a[0], b[1] - a[1]), d2 = Math.hypot(c[0] - b[0], c[1] - b[1]), k = ((t * 34 + i * 23) % (d1 + d2)), q = k < d1 ? [lerp(a[0], b[0], k / d1), lerp(a[1], b[1], k / d1)] : [lerp(b[0], c[0], (k - d1) / d2), lerp(b[1], c[1], (k - d1) / d2)]; dot(q[0], q[1], 3, i % 2 ? B : R); dot(c[0], c[1], 4, W); }); rect(25, 40, 40, 40, Y, 5); rect(32, 47, 26, 26, K, 3); const e = (t % 3) < .14 ? .3 : 2.6; rect(38, 60 - e, 3, e * 2, W, 1.5); rect(49, 60 - e, 3, e * 2, W, 1.5);
    },
    muscle(t) {
      const f = (1 - cos(t * 1.9)) / 2, a = lerp(.15, -2.05, f), ex = 60, ey = 76, hx = ex + cos(a) * 33, hy = ey + sin(a) * 33; rect(0, 0, 90, 120, Y); g.save(); g.translate(0, 26); g.scale(.78, .78); path([[4, 130], [18, 64]], K, 24); path([[18, 66], [ex, ey]], K, 17); g.save(); g.translate(38, 66); g.rotate(.24); g.beginPath(); g.ellipse(0, -1 - f * 5, 19 - f * 3, 5.5 + f * 7.5, 0, 0, P); fill(R); path([[-10, -3 - f * 6], [9, -3 - f * 6]], W, 1.4); g.restore(); path([[ex, ey], [hx, hy]], K, 13); dot(hx, hy, 8, K); g.save(); g.translate(hx, hy); g.rotate(a + P / 4); rect(-17, -2.5, 34, 5, W, 2); rect(-21, -9, 7, 18, D, 2); rect(14, -9, 7, 18, D, 2); g.restore(); g.restore();
    },
    quiz(t) {
      rect(0, 0, 90, 120, K); const c = Math.floor(t * 2.2) % 13; for (let i = 0; i < 12; i++) { const x = 18 + i % 4 * 18, y = 34 + Math.floor(i / 4) * 32, on = c === i, bad = i === 6 && c === 12; g.save(); if (bad) g.translate(sin(t * 40), 0); rect(x - 2.6, y - 16, 5.2, 8, on ? W : '#525252', 1); rect(x - 6, y - 9, 12, 20, bad ? R : on ? Y : '#404040', 3); rect(x - 3.6, y - 1, 7.2, 6, bad ? W : on ? K : '#525252', 1); g.restore(); } text(c === 12 ? '!' : '?', 81, 10, 15, Y);
    },
    path(t) {
      const c = t % 6, L = c < 3, o = ease((c % 3 - .6) * 1.4) * (1 - ease((c % 3 - 2.4) * 3)); rect(0, 0, 90, 120, D); poly([[45, 72], [90, 120], [0, 120]], '#404040'); [[8, 'A', L, Y], [50, 'B', !L, R]].forEach(([x, s, on, c2]) => { rect(x, 24, 32, 52, K, 3); if (on && o > .02) { rect(x + 3, 27, 26, 49, c2); poly([[x + 3, 76], [x + 29, 76], [x + 34, 84 + 10 * o], [x - 4, 84 + 10 * o]], c2); } const w = 26 * (on ? 1 - o * .8 : 1); rect(x + 3, 27, w, 49, W, 1); if (w > 14) text(s, x + 3 + w / 2, 48, 17, K); dot(x + w - .5, 55, 1.4, K); }); stand(45, 113, .95, W, 3, o);
    },
    survival(t) {
      const f = 1 + sin(t * 9) * .05 + sin(t * 23) * .03; rect(0, 0, 90, 120, K); dot(70, 22, 8, W); poly([[0, 78], [30, 66], [60, 72], [90, 60], [90, 120], [0, 120]], '#171717'); for (let i = 0; i < 4; i++) { const x = 90 - (t * 3 + i * 25) % 100, y = 70 + i % 2 * 3; g.save(); g.translate(x, y); g.rotate(sin(t * 2 + i) * .08); dot(0, -14, 3.6, '#525252'); rect(-3, -11, 6, 13, '#525252', 2); rect(-10, -9, 9, 2.4, '#525252', 1); g.restore(); dot(x - 1.4, y - 14.4, .8, R); } dot(34, 88, 27 * f, '#574203'); dot(34, 88, 17 * f, G); stand(26, 108, 1.1, W, 3.2, .75); path([[33, 82], [35, 95]], G, 3); g.beginPath(); g.moveTo(28.5, 82); g.quadraticCurveTo(29, 74, 33 + sin(t * 8) * 2, 67 / f); g.quadraticCurveTo(39, 75, 38, 82); g.closePath(); fill(Y); rect(0, 108, 90, 12, D);
    },
    blocky(t) {
      rect(0, 0, 90, 120, B); rect(8 + (t * 4) % 110 - 20, 14, 22, 6, W); rect(60 - (t * 3) % 100 + 40, 28, 16, 5, W); for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) { const x = 45 + (k - r) * 15, y = 66 + (k + r) * 7.5 + sin(t * 1.6 + r + k) * 1.3; cube(x, y, 15, (r + k) % 2 ? Y : '#FEE050', G, '#8A6A04'); } const h = Math.abs(sin(t * 3.2)) * 15, y = 62 - h; cube(45, y, 6.5, R, '#B73A1C', '#D24725'); cube(45, y - 13, 8, W, M, '#D4D4D4'); rect(46.6, y - 6.5, 2, 3, K); rect(50.2, y - 8.2, 2, 3, K); cube(76, 50, 6, '#5B8BFF', '#1B45B0', '#2457D6');
    }
  };
  const live = new Map(), calm = matchMedia('(prefers-reduced-motion: reduce)'); let raf = 0, last = 0;
  const one = (el, t) => { const d = Math.min(2, devicePixelRatio), w = el.clientWidth, h = el.clientHeight; if (!w) return; if (el.width !== Math.round(w * d) || el.height !== Math.round(h * d)) { el.width = Math.round(w * d); el.height = Math.round(h * d); } g = el.getContext('2d'); if (!g) return; const s = Math.max(el.width / 90, el.height / 120); g.setTransform(s, 0, 0, s, (el.width - 90 * s) / 2, (el.height - 120 * s) / 2); S[el.dataset.draw]?.(t); };
  const go = n => { raf = 0; if (n - last > 31) { last = n; live.forEach((o, el) => { if (!el.isConnected) return live.delete(el); if (o.on) one(el, o.t + n / 1000); }); } if ([...live.values()].some(o => o.on)) raf = requestAnimationFrame(go); };
  const eye = new IntersectionObserver(es => { es.forEach(e => { const o = live.get(e.target); if (o) o.on = e.isIntersecting; }); if (!raf) raf = requestAnimationFrame(go); });
  window.Draws = { names: Object.keys(S), mount(root) { root.querySelectorAll('canvas[data-draw]').forEach((el, i) => { if (live.has(el)) return; const t = 3.1 + i * .7; document.fonts.ready.then(() => one(el, t)); if (calm.matches) return new ResizeObserver(() => one(el, t)).observe(el); live.set(el, { t, on: false }); eye.observe(el); }); } };
})();
