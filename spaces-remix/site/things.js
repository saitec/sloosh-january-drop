/* Two more things made with Zdog, on canvas. Both hold still for people who asked for less motion, and stop drawing when nothing moves.
   Pile(canvas)   coins in stacks. pile.set(n) drops coins on or takes them off, one after another
   Crate(canvas)  an open crate. A logo, a colour card, a typeface and a photo hop into it: your brand, going into the Warehouse */
(() => {
  const PI = Math.PI, Y = '#FECC15', HI = '#FFE070', LIP = '#AF8705', DEEP = '#7A5C00', INK = '#0A0A0A', PAPER = '#FAFAFA', GRAPHITE = '#262626';
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const stage = (c, w, h, rotate) => { c.width = w; c.height = h; const ill = new Zdog.Illustration({ element: c, resize: false, rotate }); c.style.width = c.style.height = ''; return ill; };
  /* a loop that runs only while it's on screen and something moves */
  const loop = (c, frame) => {
    let seen = false, raf = 0, last = 0;
    const tick = t => { const dt = Math.min(.032, (t - last) / 1000 || .016); last = t; raf = c.isConnected && seen && frame(dt) ? requestAnimationFrame(tick) : 0; };
    const go = () => { if (!raf && seen) { last = performance.now(); raf = requestAnimationFrame(tick); } };
    new IntersectionObserver(e => { seen = e.at(-1).isIntersecting; go(); }).observe(c); return go;
  };
  const star = R => { const W = R * .26, k = R * .21, p = (x, y) => ({ x, y }); return [{ move: p(0, -R) }, { bezier: [p(k * .4, -W - k), p(W + k, -k * .4), p(R, 0)] }, { bezier: [p(W + k, k * .4), p(k * .4, W + k), p(0, R)] }, { bezier: [p(-k * .4, W + k), p(-W - k, k * .4), p(-R, 0)] }, { bezier: [p(-W - k, -k * .4), p(-k * .4, -W - k), p(0, -R)] }]; };

  function Pile(c, { most = 95, tall = 19 } = {}) {
    if (c._pile || !window.Zdog || !c.getContext('2d')) return c._pile;
    const ill = stage(c, 560, 250, { x: -.42 }), D = 84, H = 9.5, cols = Math.ceil(most / tall), coins = [];
    /* stacks from the middle out, so a small pile still sits in the middle */
    const order = Array.from({ length: cols }, (_, i) => (i % 2 ? 1 : -1) * Math.ceil(i / 2)), stacks = order.map((o, i) => new Zdog.Group({ addTo: ill, translate: { x: o * (D + 9), y: 84, z: -Math.abs(o) * 14 } }));
    for (let i = 0; i < most; i++) {
      const s = i % cols, n = Math.floor(i / cols), j = (Math.sin(i * 91.7) * 43758.5 % 1) * 5, a = new Zdog.Group({ addTo: stacks[s], translate: { x: j, y: -n * H }, rotate: { x: PI / 2, z: i * .7 }, visible: false });
      new Zdog.Cylinder({ addTo: a, diameter: D, length: H - 1, stroke: false, color: n % 2 ? LIP : '#C1950A', frontFace: Y, backface: Y });
      const top = { addTo: a, translate: { z: H / 2 } }; new Zdog.Ellipse({ ...top, diameter: D - 12, stroke: 2, color: LIP }); new Zdog.Shape({ ...top, path: star(24), stroke: false, fill: true, color: INK });
      coins.push({ a, y: -n * H, on: false, up: 0, v: 0, t: 0 });
    }
    const show = (o, v) => { const deep = x => { x.visible = v; x.children?.forEach(deep); }; deep(o.a); };
    coins.forEach(o => show(o, false));
    const go = loop(c, dt => {
      let busy = false; coins.forEach(o => { if (!o.on) return; if (o.t > 0) { o.t -= dt; busy = true; if (o.t <= 0) show(o, true); return; } if (o.up > 0 || o.v) { o.v += 1500 * dt; o.up -= o.v * dt; if (o.up <= 0) { o.up = 0; o.v = o.v > 170 ? -o.v * .22 : 0; } busy = true; } o.a.translate.y = o.y - o.up; });
      ill.updateRenderGraph(); return busy;
    });
    return c._pile = { set(n) { n = Math.max(0, Math.min(most, n)); let k = 0; coins.forEach((o, i) => { const on = i < n; if (on === o.on) return; o.on = on; if (on) { o.up = calm.matches ? 0 : 90; o.v = 0; o.t = calm.matches ? 0 : k++ * .014 + .001; if (calm.matches) show(o, true); } else show(o, false); }); ill.updateRenderGraph(); go(); } };
  }

  function Crate(c) {
    if (c._crate || !window.Zdog || !c.getContext('2d')) return c._crate;
    const ill = stage(c, 460, 460, { x: -.5, y: .62 }), W = 150, H = 92, T = 7, Z = Zdog;
    const box = new Z.Group({ addTo: ill, translate: { y: 92 } }), wall = (x, z, w, turn, color) => { const g = new Z.Anchor({ addTo: box, translate: { x, z }, rotate: { y: turn } }); return new Z.Box({ addTo: g, width: w, height: H, depth: T, stroke: false, color, topFace: '#525252', rightFace: color, leftFace: color, rearFace: color, frontFace: color, bottomFace: color }); };
    new Z.Rect({ addTo: box, width: W, height: W, stroke: false, fill: true, color: INK, translate: { y: H / 2 }, rotate: { x: PI / 2 } });
    wall(0, -W / 2, W, 0, '#1C1C1C'); wall(-W / 2, 0, W, PI / 2, INK);
    const held = new Z.Group({ addTo: box }); wall(W / 2, 0, W, PI / 2, INK); wall(0, W / 2, W, 0, GRAPHITE);
    const mark = new Z.Shape({ addTo: box, path: star(27), stroke: false, fill: true, color: Y, translate: { z: W / 2 + T } });
    const card = (w, h, color) => { const g = new Z.Group({ addTo: held }); new Z.RoundedRect({ addTo: g, width: w, height: h, cornerRadius: 9, stroke: 5, fill: true, color }); return g; }, on = (g, o) => ({ addTo: g, translate: { x: o.x || 0, y: o.y || 0, z: 4 } });
    const logo = card(74, 74, INK); new Z.Shape({ ...on(logo, {}), path: star(28), stroke: false, fill: true, color: Y });
    const paint = card(66, 86, PAPER); [['#E8502B', -20], ['#2F6FE4', 2], ['#0A0A0A', 24]].forEach(([color, y]) => new Z.RoundedRect({ ...on(paint, { y }), width: 46, height: 12, cornerRadius: 4, stroke: 3, fill: true, color }));
    const type = card(84, 72, PAPER); new Z.Shape({ ...on(type, { x: -14 }), path: [{ x: -16, y: 20 }, { x: 0, y: -20 }, { x: 16, y: 20 }], closed: false, stroke: 8, color: INK }); new Z.Shape({ ...on(type, { x: -14, y: 7 }), path: [{ x: -9 }, { x: 9 }], stroke: 7, color: INK }); new Z.Ellipse({ ...on(type, { x: 20, y: 9 }), diameter: 18, stroke: 8, color: INK }); new Z.Shape({ ...on(type, { x: 29, y: 9 }), path: [{ y: -9 }, { y: 11 }], stroke: 8, color: INK });
    const photo = card(92, 70, '#2F6FE4'); new Z.Ellipse({ ...on(photo, { x: 22, y: -14 }), diameter: 14, stroke: 4, fill: true, color: HI }); new Z.Shape({ ...on(photo, {}), path: [{ x: -42, y: 32 }, { x: -14, y: -10 }, { x: 8, y: 16 }, { x: 20, y: 4 }, { x: 42, y: 32 }], stroke: 4, fill: true, color: INK });
    const all = [[paint, -34, -.35], [photo, 30, .28], [type, -12, -.12], [logo, 10, .2]], T4 = 1.15, HOLD = 1.6, LONG = all.length * T4 + HOLD;
    const pose = t => { let hit = 0; all.forEach(([g, x, r], i) => { const p = Math.max(0, Math.min(1, (t - i * T4) / T4)), rest = t < all.length * T4 ? 0 : Math.max(0, (t - all.length * T4 - HOLD * .45) / (HOLD * .55)), lift = 1 - p;
        /* waits in the air, dips, then drops in */
        const y = p < .45 ? -214 - i * 6 + Math.sin(p / .45 * PI) * -14 : -214 + 168 * Math.min(1, ((p - .45) / .42) ** 2) , land = Math.max(0, 1 - Math.abs(p - .9) * 14); hit = Math.max(hit, land);
        const inn = t >= i * T4; g.translate.set({ x: x * (.55 + .45 * lift), y: inn ? y + 18 - i * 9 : -430, z: -30 + i * 20 }); g.rotate.set({ y: -.3, z: r * (.4 + lift) }); if (rest) g.translate.y += 0; });
      box.translate.y = 92 + hit * 7; mark.scale = 1 + hit * .12; ill.updateRenderGraph(); };
    let t = calm.matches ? LONG : 0; const go = loop(c, dt => { if (calm.matches) return pose(LONG), false; t = (t + dt) % LONG; pose(t); return true; }); pose(t);
    return c._crate = { at: v => pose(v), go };
  }
  window.Pile = Pile; window.Crate = Crate;
})();
