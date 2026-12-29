/* The disco ball: Sloosh's sign for Spaces. Flat colour only: every mirror is one of four tones, picked by where it faces.
   Ball(canvas, { light: canvas2 })  draws it turning, and throws hard-edged squares of light on the second canvas.
   Scrolling and dragging push it. It stops when off screen, and is a still for people who asked for less motion. */
(() => {
  const PI = Math.PI, TONES = ['#7A5C00', '#AF8705', '#FECC15', '#FFE070'], WHITE = '#FAFAFA', calm = matchMedia('(prefers-reduced-motion: reduce)');
  /* rings of mirrors: fewer near the poles so each stays square */
  const make = rings => { const l = []; for (let r = 0; r < rings; r++) { const a = -PI / 2 + PI * (r + .5) / rings, n = Math.max(4, Math.round(2 * rings * Math.cos(a))); for (let i = 0; i < n; i++) l.push({ a, h: PI / rings, b: i / n * 2 * PI, w: 2 * PI / n, s: ((r * 73 + i * 151) % 97) / 97 }); } return l; };
  function paint(g, size, tiles, turn) {
    const R = size / 2, tilt = -.22, ct = Math.cos(tilt), st = Math.sin(tilt); g.clearRect(0, 0, size, size);
    const at = (a, b) => { const x = Math.cos(a) * Math.sin(b), y = Math.sin(a), z = Math.cos(a) * Math.cos(b); return [x, y * ct - z * st, y * st + z * ct]; };
    g.fillStyle = '#0A0A0A'; g.beginPath(); g.arc(R, R, R - .5, 0, 2 * PI); g.fill();
    for (const t of tiles) {
      const b = t.b + turn, m = at(t.a, b); if (m[2] < .04) continue;
      /* the light sits up and to the left; each mirror is set a hair off true, so they catch it one by one */
      const l = -m[0] * .52 - m[1] * .58 + m[2] * .62 + (t.s - .5) * .5, flash = l > 1.04 && t.s > .55;
      g.fillStyle = flash ? WHITE : TONES[l > .82 ? 3 : l > .42 ? 2 : l > .05 ? 1 : 0];
      const p = .46, q = .45; g.beginPath();
      [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([u, v], i) => { const c = at(t.a + v * t.h * q, b + u * t.w * p); g[i ? 'lineTo' : 'moveTo'](R + c[0] * (R - 1), R + c[1] * (R - 1)); });
      g.fill();
    }
  }
  function Ball(el, o = {}) {
    if (el._ball) return el._ball;
    const g = el.getContext('2d'); if (!g) return; const tiles = make(o.rings || 15), lc = o.light, lg = lc?.getContext('2d'); let at0 = null, words = null, turn = .3, v = .35, raf = 0, last = 0, on = false, size = 0, W = 0, H = 0, held = null;
    const fit = () => { const d = Math.min(2, devicePixelRatio || 1); size = Math.round(el.clientWidth * d); if (el.width !== size) el.width = el.height = size; if (lc) { W = lc.clientWidth; H = lc.clientHeight; if (lc.width !== W || lc.height !== H) { lc.width = W; lc.height = H; } at0 = words = null; } };
    /* spots: a square per third mirror, thrown out from the ball and sliding as it turns */
    const rnd = (i, k) => { const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };
    const spots = lc ? Array.from({ length: 64 }, (_, i) => ({ b: i / 64 * 2 * PI + rnd(i, 1) * .5, a: rnd(i, 2) * 2 - 1, r: .24 + rnd(i, 3) * .5, w: 7 + rnd(i, 4) * 15, s: Math.floor(rnd(i, 5) * 5) })) : [];
    /* the light never crosses the words */
    const throwLight = () => { if (!lg) return; lg.clearRect(0, 0, W, H); const [cx, cy] = at0 ||= o.from?.() || [W / 2, H / 2]; words ||= o.avoid?.() || [0, 0, 0, 0]; spots.forEach(p => { const b = p.b + turn * .5, z = Math.cos(b); if (z < -.1) return; const x = cx + Math.sin(b) * W * p.r, y = cy + p.a * H * .62; if (x > words[0] - 26 && x < words[2] + 26 && y > words[1] - 20 && y < words[3] + 20) return; const k = .55 + .45 * Math.abs(Math.sin(b)); lg.fillStyle = p.s === 0 ? WHITE : p.s < 3 ? '#FECC15' : '#7A5C00'; const w = p.w * (1 + k * .7), h = p.w; lg.save(); lg.translate(x, y); lg.transform(1, p.a * .16, Math.sin(b) * -.28, 1, 0, 0); lg.fillRect(-w / 2, -h / 2, w, h); lg.restore(); }); };
    const draw = () => { if (!size) fit(); if (size) { paint(g, size, tiles, turn); throwLight(); } };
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
  window.Ball = Ball;
})();
