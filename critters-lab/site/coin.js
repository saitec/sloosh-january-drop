/* The Sloosh coin, now with two sides. The S is one side, the sparkle is the other. Same coin.
   Drawn with Zdog (MIT, zzz.dog). Look, size and spring come from the first coin in sign-up/site/coin.js.
   Coin(el, { face })           a live coin: drag to spin, press to turn it over. .spin(n) .show('s' | 'sparkle') .toss()
   Coin.pile(canvas)            coins that drop and stack. .set(12) .add() .clear()
   Coin.icon(size, face)        a small flat coin as SVG text, for 16 to 32 px */
(() => {
  const Z = window.Zdog, PI = Math.PI, REST = .5, D = 100, L = 15, Y = '#FECC15', HI = '#FFE070', LIP = '#AF8705', DEEP = '#7A5C00', INK = '#0A0A0A';
  const S = [{move:{x:-7.58,y:26.72}},{bezier:[{x:-8.87,y:27.0},{x:-10.15,y:26.56},{x:-10.8,y:25.55}]},{bezier:[{x:-11.58,y:24.34},{x:-11.95,y:22.96},{x:-11.95,y:21.51}]},{line:{x:-11.97,y:6.03}},{line:{x:-8.43,y:4.79}},{line:{x:-6.17,y:4.0}},{line:{x:-3.29,y:3.09}},{line:{x:-1.13,y:2.43}},{line:{x:-1.12,y:13.71}},{bezier:[{x:-1.12,y:13.98},{x:-1.01,y:14.27},{x:-0.9,y:14.47}]},{bezier:[{x:0.08,y:14.66},{x:0.84,y:13.69},{x:0.84,y:12.76}]},{line:{x:0.83,y:3.76}},{bezier:[{x:0.83,y:3.13},{x:0.55,y:2.43},{x:0.02,y:2.05}]},{bezier:[{x:-0.74,y:1.5},{x:-1.61,y:1.15},{x:-2.46,y:0.75}]},{line:{x:-4.59,y:-0.23}},{bezier:[{x:-6.17,y:-0.95},{x:-7.74,y:-1.64},{x:-9.14,y:-2.6}]},{bezier:[{x:-11.03,y:-3.89},{x:-11.98,y:-6.08},{x:-11.98,y:-8.21}]},{line:{x:-11.97,y:-19.58}},{bezier:[{x:-11.97,y:-20.49},{x:-11.75,y:-21.26},{x:-11.41,y:-22.08}]},{bezier:[{x:-10.73,y:-23.7},{x:-9.46,y:-24.96},{x:-7.72,y:-25.76}]},{bezier:[{x:-6.14,y:-26.49},{x:-4.43,y:-26.92},{x:-2.62,y:-26.93}]},{line:{x:2.87,y:-26.99}},{bezier:[{x:4.45,y:-27.0},{x:6.0,y:-26.96},{x:7.52,y:-26.59}]},{bezier:[{x:9.3,y:-26.15},{x:10.74,y:-25.06},{x:11.3,y:-23.49}]},{bezier:[{x:11.52,y:-22.88},{x:11.71,y:-22.23},{x:11.71,y:-21.58}]},{line:{x:11.72,y:-12.8}},{line:{x:7.51,y:-12.2}},{line:{x:2.84,y:-11.42}},{line:{x:0.84,y:-11.05}},{line:{x:0.84,y:-19.11}},{bezier:[{x:0.84,y:-19.44},{x:0.72,y:-19.83},{x:0.48,y:-20.04}]},{bezier:[{x:0.21,y:-20.26},{x:-0.27,y:-20.22},{x:-0.53,y:-20.04}]},{bezier:[{x:-0.91,y:-19.79},{x:-1.09,y:-19.39},{x:-1.09,y:-18.95}]},{line:{x:-1.07,y:-12.51}},{bezier:[{x:-1.07,y:-11.39},{x:-0.38,y:-10.62},{x:0.65,y:-10.08}]},{line:{x:5.32,y:-7.65}},{bezier:[{x:6.67,y:-6.95},{x:7.91,y:-6.25},{x:9.11,y:-5.35}]},{bezier:[{x:10.83,y:-4.07},{x:11.94,y:-2.29},{x:11.95,y:-0.22}]},{line:{x:11.97,y:9.49}},{bezier:[{x:11.98,y:11.01},{x:11.63,y:12.47},{x:11.02,y:13.85}]},{bezier:[{x:9.66,y:16.98},{x:6.54,y:19.34},{x:3.4,y:21.09}]},{line:{x:-4.06,y:25.26}},{bezier:[{x:-5.18,y:25.88},{x:-6.25,y:26.44},{x:-7.58,y:26.72}]},{line:{x:-7.58,y:26.72}}];
  /* four points, sides pulled in. The same star Sloosh already uses for sparkles, a little rounder */
  const R = 33, W = 8.6, STAR = [{ move: { x: 0, y: -R } }, { bezier: [{ x: 2.6, y: -W - 7 }, { x: W + 7, y: -2.6 }, { x: R, y: 0 }] }, { bezier: [{ x: W + 7, y: 2.6 }, { x: 2.6, y: W + 7 }, { x: 0, y: R }] }, { bezier: [{ x: -2.6, y: W + 7 }, { x: -W - 7, y: 2.6 }, { x: -R, y: 0 }] }, { bezier: [{ x: -W - 7, y: -2.6 }, { x: -2.6, y: -W - 7 }, { x: 0, y: -R }] }];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  /* one model, drawn as many times as needed */
  let made = null;
  function model() {
    if (made) return made;
    const root = new Z.Anchor(), g = new Z.Group({ addTo: root });
    new Z.Cylinder({ addTo: g, diameter: D, length: L, stroke: false, color: LIP, frontFace: LIP, backface: LIP });
    const ridges = Array.from({ length: 48 }, (_, i) => { const a = i / 48 * 2 * PI, x = Math.cos(a) * D / 2, y = Math.sin(a) * D / 2; return new Z.Shape({ addTo: g, path: [{ x, y, z: -L / 2 + 2.4 }, { x, y, z: L / 2 - 2.4 }], stroke: 1.7, color: DEEP }); });
    const faces = [[0, S], [PI, STAR]].map(([ry, path]) => { const f = new Z.Group({ addTo: g, rotate: { y: ry } }), o = { addTo: f, backface: false, translate: { z: L / 2 } }; return { rim: new Z.Ellipse({ ...o, diameter: D, stroke: false, fill: true, color: Y }), ring: new Z.Ellipse({ ...o, diameter: D - 17, stroke: 2.6, fill: false, color: LIP }), mark: new Z.Shape({ ...o, path, stroke: false, fill: true, color: INK }) }; });
    const light = new Z.Vector({ x: -.34, y: 0, z: .94 });
    return made = (c, ry, rx = -.14, rz = 0) => {
      g.rotate.set({ x: 0, y: ry, z: rz }); root.rotate.set({ x: rx }); root.updateGraph();
      ridges.forEach(r => { const a = r.pathCommands[0].endRenderPoint, b = r.pathCommands[1].endRenderPoint; r.visible = (a.z + b.z) / 2 > 3; });
      /* flat shading: a face is a lighter yellow as it catches the light, just left of straight on */
      faces.forEach(f => { const n = f.rim.renderNormal, k = -(n.x * light.x + n.y * light.y + n.z * light.z); f.rim.color = k > .965 ? HI : Y; f.rim.visible = f.ring.visible = f.mark.visible = n.z < -.02; });
      c.lineCap = 'butt'; root.renderGraphCanvas(c);
    };
  }
  const fit = el => { const d = Math.min(3, devicePixelRatio || 1), w = Math.round(el.clientWidth * d), h = Math.round(el.clientHeight * d); if (el.width !== w || el.height !== h) { el.width = w; el.height = h; } return d; };

  function Coin(el, o = {}) {
    if (el._coin) return el._coin;
    const cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true'); el.prepend(cv); const c = cv.getContext('2d'), paint = model();
    /* the canvas is bigger than the coin, so a toss has room */
    let a = o.face === 'sparkle' ? REST + PI : REST, v = 0, x = -.14, goal = a, y = 0, vy = 0, tip = 0, land = 0, raf = 0, last = 0, held = null, seen = false, timer = 0, moved = 0;
    const draw = () => { if (!cv.width) return; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); const s = Math.min(cv.width, cv.height * (o.room || 1)) / 120; c.setTransform(s, 0, 0, s * (1 - land * .12), cv.width / 2, cv.height - s * 60 + y * s + land * 6 * s); paint(c, a, x + tip); };
    const step = t => {
      const dt = Math.min(.032, (t - last) / 1000 || .016); last = t; if (!cv.width) fit(cv);
      if (!held) { v += ((goal - a) * 26 - v * 5.2) * dt; a += v * dt; x += (-.14 - x) * Math.min(1, dt * 6); }
      if (y < 0 || vy < 0) { vy += 1150 * dt; y += vy * dt; tip += 2 * PI * dt / fly; if (y >= 0) { y = 0; tip = 0; land = Math.min(1, vy / 420); vy = vy > 200 ? -vy * .22 : 0; fly = 1e9; api.onland && api.onland(); } }
      land += (0 - land) * Math.min(1, dt * 14);
      draw(); const f = Math.round((a - REST) / PI) & 1; if (f !== api.f) { api.f = f; el.dispatchEvent(new CustomEvent('coinface', { detail: f ? 'sparkle' : 's' })); }
      if (!held && y === 0 && vy === 0 && land < .01 && Math.abs(v) < .02 && Math.abs(goal - a) < .004) { a = goal; v = land = 0; draw(); raf = 0; return; }
      raf = seen ? requestAnimationFrame(step) : 0;
    };
    let fly = 1e9; const go = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); } };
    const still = () => { a = goal; v = 0; api.f = Math.round((a - REST) / PI) & 1; draw(); el.dispatchEvent(new CustomEvent('coinface', { detail: api.f ? 'sparkle' : 's' })); };
    const spin = (n = 2) => { goal += PI * n; calm.matches ? still() : go(); wait(); };
    const wait = () => { clearTimeout(timer); if (o.auto !== false && seen && !calm.matches) timer = setTimeout(() => { if (!held && !document.hidden) spin(1); }, 4200); };
    const toss = () => { if (calm.matches) return spin(1); if (y < 0) return; vy = -(o.lift || 330); y = -.01; fly = 2 * (o.lift || 330) / 1150; goal += PI; go(); wait(); };
    new IntersectionObserver(e => { seen = e.at(-1).isIntersecting; if (seen) { fit(cv); draw(); if (Math.abs(goal - a) > .004) go(); } wait(); }, { threshold: .1 }).observe(el);
    new ResizeObserver(() => { fit(cv); draw(); }).observe(cv);
    el.addEventListener('pointerdown', e => { if (e.button) return; held = { x: e.clientX, y: e.clientY, a, x0: x, t: e.timeStamp }; moved = 0; el.setPointerCapture(e.pointerId); v = 0; });
    el.addEventListener('pointermove', e => { if (!held) return; const k = PI / Math.max(80, el.clientHeight), na = held.a + (e.clientX - held.x) * k, dt = Math.max(1, e.timeStamp - held.t) / 1000; moved = Math.max(moved, Math.abs(e.clientX - held.x)); v = v * .5 + (na - a) / dt * .5; held.t = e.timeStamp; a = na; x = Math.max(-.6, Math.min(.6, held.x0 - (e.clientY - held.y) * k * .5)); calm.matches ? draw() : go(); });
    const drop = () => { if (!held) return; held = null; if (moved < 5) { v = 0; a = Math.abs(a - goal) < .3 ? a : goal; spin(1); } else { v = Math.max(-26, Math.min(26, v)); goal = Math.round((a + v * .22 - REST) / PI) * PI + REST; calm.matches ? still() : go(); } wait(); };
    el.addEventListener('pointerup', drop); el.addEventListener('pointercancel', drop); el.addEventListener('lostpointercapture', drop);
    el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); spin(1); } });
    const api = el._coin = { spin, toss, f: o.face === 'sparkle' ? 1 : 0, show: f => { if ((f === 'sparkle' ? 1 : 0) !== (Math.round((goal - REST) / PI) & 1)) spin(1); }, get face() { return api.f ? 'sparkle' : 's'; } };
    fit(cv); draw(); return api;
  }

  /* ---------- a pile. Each coin falls flat onto the last one ---------- */
  Coin.pile = (cv, o = {}) => {
    const c = cv.getContext('2d'), paint = model(), per = o.per || 6, list = []; let raf = 0, last = 0, seen = true;
    const spots = o.spots || [0, -1, 1, -2, 2], T = 1.12, TH = L * Math.sin(T) * 1.02;
    const at = i => { const s = Math.floor(i / per) % spots.length; return { x: spots[s] * 92 + Math.sin(i * 12.9) * 3, y: -(i % per) * TH, z: s }; };
    const draw = () => { if (!cv.width) fit(cv); if (!cv.width) return; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); const s = Math.min(cv.width / ((spots.length) * 96), cv.height / (per * TH + 90)); list.forEach(k => { const p = at(k.i); c.setTransform(s, 0, 0, s * (1 - k.sq * .16), cv.width / 2 + p.x * s, cv.height - s * 34 + (p.y - k.h) * s); paint(c, k.f ? PI : 0, T + k.w, k.r); }); };
    const step = t => { const dt = Math.min(.03, (t - last) / 1000 || .016); last = t; let busy = false;
      list.forEach(k => { if (k.wait > 0) { k.wait -= dt; busy = true; return; } if (k.h > 0 || k.v) { k.v += 1500 * dt; k.h -= k.v * dt; if (k.h <= 0) { k.h = 0; if (k.v > 160) { k.sq = 1; o.onland && o.onland(k.i + 1); } k.v = 0; } busy = true; } if (k.sq > .01) { k.sq += -k.sq * Math.min(1, dt * 13); busy = true; } k.w = k.h > 0 ? Math.sin(k.h * .06) * .2 : 0; });
      draw(); raf = busy && seen ? requestAnimationFrame(step) : 0; };
    const go = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); } };
    const put = (i, wait = 0) => list.push({ i, h: calm.matches ? 0 : 230, v: 0, sq: 0, w: 0, wait, f: i % 2, r: Math.sin(i * 7.7) * .5 });
    new IntersectionObserver(e => { seen = e.at(-1).isIntersecting; if (seen) go(); }).observe(cv); new ResizeObserver(() => { fit(cv); draw(); }).observe(cv);
    return { add: () => { put(list.length); go(); return list.length; }, set: (n, gap = .09) => { while (list.length > n) list.pop(); let w = 0; while (list.length < n) put(list.length, (w += gap)); go(); }, still: n => { list.length = 0; for (let i = 0; i < n; i++) { put(i); list[i].h = 0; } draw(); }, clear: () => { list.length = 0; draw(); }, get count() { return list.length; } };
  };

  /* ---------- tiny. The ring and ridges go, the marks get bigger ---------- */
  const d = p => p.map(q => q.move ? `M${q.move.x} ${q.move.y}` : q.line ? `L${q.line.x} ${q.line.y}` : 'C' + q.bezier.map(b => `${b.x} ${b.y}`).join(' ')).join('') + 'Z';
  Coin.icon = (size = 20, face = 's') => `<svg class="coin-i" width="${size}" height="${size}" viewBox="-50 -50 100 100" aria-hidden="true"><circle cy="5" r="45" fill="${LIP}"/><circle cy="-4" r="45" fill="${Y}"/><path transform="translate(0 -4) scale(${face === 's' ? 1.16 : 1.02})" d="${d(face === 's' ? S : STAR)}" fill="${INK}"/></svg>`;
  /* the same small coin with both sides, for a number that can turn over. Add the class "over" to turn it */
  Coin.both = (size = 20) => `<span class="coin-2" style="--c:${size}px">${Coin.icon(size, 's')}${Coin.icon(size, 'sparkle')}</span>`;
  Coin.marks = { s: new Path2D(d(S)), star: new Path2D(d(STAR)) }; Coin.model = model; window.Coin = Coin;
})();
