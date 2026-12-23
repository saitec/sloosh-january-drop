/* Sloosh critters. Four springy solids with real eyes, drawn live with Zdog (MIT, zzz.dog).
   Critter(canvas, { who: 'dot', mood: 'idle', skin: 'gold', grab: true })
     .set('happy')     change the mood        .set('happy', 2)  go back after two seconds
     .be('spark')      turn into another shape, on springs
     .look(x, y)       point the eyes, -1 to 1. look() lets go
     .fill(0.6)        with the mood 'fill': how full it is, 0 to 1
     .poke(x, y) .jump(power) .turn(times)
   With grab, `handle` can be a bigger element that takes the pointer, so the canvas can spill over its neighbours
   Critter.still({ who, mood, skin, size })   one picture, as a canvas
   <canvas data-critter="dot" data-mood="idle">  then Critter.mount()

   How it works
   Body   an outline of 120 points, pushed back into a thick black side with stripes. No shading: the depth is real.
          It wobbles on five springs, so every push shows.
   Eye    a white ball, a black dot and two heavy lids. It can leave the face on a coil spring.
   Mood   says where the eyes and body want to be, and when to push. The springs do the acting.
   The joke is always the same: the body goes wild and the face does not care. */
(() => {
  const Z = window.Zdog, PI = Math.PI, TAU = PI * 2, N = 120, H = 19, INK = '#0A0A0A';
  const { sin, cos, abs, max, min, hypot, atan2, round, floor, sqrt, exp } = Math, clamp = (v, a = 0, b = 1) => max(a, min(b, v)), mix = (a, b, k) => a + (b - a) * k, ease = k => k * k * (3 - 2 * k);
  const SKINS = {
    gold: { face: '#FECC15', side: INK, stripe: '#FECC15', line: '#FECC15', lid: '#FECC15', edge: INK, ball: '#FFFFFF', mark: INK, empty: '#262626' },
    ink: { face: INK, side: INK, stripe: '#FECC15', line: '#FECC15', lid: '#333333', edge: INK, ball: '#FFFFFF', mark: '#FECC15', empty: '#FEE070' }
  };

  /* ---------- the four outlines, with points spread evenly along the edge ---------- */
  const outline = f => { const a = Array.from({ length: 720 }, (_, i) => { const t = i / 720 * TAU, r = f(t); return [cos(t) * r, sin(t) * r]; }), d = [0]; for (let i = 1; i <= 720; i++) d.push(d[i - 1] + hypot(a[i % 720][0] - a[i - 1][0], a[i % 720][1] - a[i - 1][1])); let j = 0; return Array.from({ length: N }, (_, i) => { const w = i / N * d[720]; while (d[j + 1] < w) j++; const k = (w - d[j]) / (d[j + 1] - d[j]), p = a[j], q = a[(j + 1) % 720]; return [mix(p[0], q[0], k), mix(p[1], q[1], k)]; }); };
  /* flat sides with soft corners: how far the edge is in any direction, from the sides it faces */
  const sides = (d, p, ...dirs) => a => d / Math.pow(dirs.reduce((n, q) => n + max(0, cos(a - q)) ** p, 0), 1 / p);
  const CAST = {
    dot: { name: 'Dot', shape: outline(() => 62), ex: 20.5, ey: -8, er: 20, fit: 142, foot: 62 },
    box: { name: 'Box', shape: outline(sides(57, 9, 0, PI / 2, PI, -PI / 2)), ex: 21, ey: -10, er: 20.5, fit: 136, foot: 57 },
    tri: { name: 'Tri', shape: outline(sides(46, 8.5, PI / 2, PI * 7 / 6, -PI / 6)), ex: 18.5, ey: 6, er: 18, fit: 150, foot: 46 },
    star: { name: 'Star', shape: outline(a => 50 + 28 * Math.pow((1 + cos(5 * (a + PI / 2))) / 2, 1.25)), ex: 18.5, ey: -3, er: 18, fit: 156, foot: 64 }
  };
  const STAR = Array.from({ length: 48 }, (_, i) => { const t = i / 48 * TAU, r = 7 + 23 * Math.pow((1 + cos(4 * t)) / 2, 3.2); return [cos(t) * r, sin(t) * r]; });

  /* a Zdog part that only carries its own axes. Everything on it is worked out from those four points */
  const Part = Z.Anchor.subclass({ draw: null, bias: 0 }), P = Part.prototype, AX = [{}, { x: 1 }, { y: 1 }, { z: 1 }];
  P.create = function (o) { Z.Anchor.prototype.create.call(this, o); this.a = AX.map(p => new Z.Vector(p)); };
  P.reset = function () { this.renderOrigin.set(this.origin); this.a.forEach((v, i) => v.set(AX[i])); };
  P.transform = function (t, r, s) { this.renderOrigin.transform(t, r, s); this.a.forEach(v => v.transform(t, r, s)); this.children.forEach(c => c.transform(t, r, s)); };
  P.updateSortValue = function () { this.sortValue = this.a[0].z + this.bias; };
  P.render = function (c) { const [o, x, y, z] = this.a; this.draw(c, { o, x: [x.x - o.x, x.y - o.y, x.z - o.z], y: [y.x - o.x, y.y - o.y, y.z - o.z], z: [z.x - o.x, z.y - o.y, z.z - o.z] }); };

  /* ---------- where a mood wants things. L, R: upper lids, 0 wide open, 1 shut. low: lower lids. gx, gy: gaze ---------- */
  /* L, R: lids. xL yL xR yR: how far each eye has wandered from its place. pL, pR: how far it sticks out, 1 is a whole spring */
  const REST = { L: .55, R: .63, low: 0, slant: 0, gx: 0, gy: .1, cross: .04, pupil: 1, sL: 1, sR: 1, xL: 0, yL: 0, xR: 0, yR: 0, pL: 0, pR: 0, yaw: .42, pitch: -.14, roll: 0, sq: 0, sag: 0 };
  const breath = t => sin(t * 1.7) * .012;
  const MOODS = {
    idle: { at: t => ({ sq: breath(t) }) },
    /* it waves with an eye */
    hello: { every: 3, beats: [[.3, r => r.kick(2, .05)]], at: t => { const c = t % 3, up = c > .3 && c < 2; return { yR: up ? -46 : 0, xR: up ? 10 + sin(c * 13) * 15 : 0, pR: up ? .8 : 0, R: up ? .4 : .63, L: .55, gy: 0, yaw: .2, sq: breath(t) }; } },
    /* a full flip. The face does not change */
    happy: { every: 2.6, beats: [[.16, r => { r.jump(400); r.turn(1); }]], at: t => { const c = t % 2.6; return { sq: c < .16 ? -.26 : 0, yaw: .3, gy: 0 }; } },
    wow: { sym: 'star', every: 3, beats: [[0, r => { r.kick(2, .14); r.v.pL = 14; r.v.pR = 14; }]], at: t => { const o = t % 3 < 1.9 ? 1 : 0; return { pL: o, pR: o, xL: -14 * o, xR: 14 * o, yL: -8 * o, yR: -8 * o, sL: 1 + .2 * o, sR: 1 + .2 * o, L: .42, R: .42, gy: 0, yaw: .3, pupil: 1.2, sq: .03 }; } },
    love: { sym: 'heart', every: 1.1, beats: [[0, r => r.kick(2, .035)], [.2, r => r.kick(2, .025)]], at: t => { const c = t % 1.1, b = exp(-c * 9) + .7 * exp(-abs(c - .2) * 14); return { L: .48, R: .48, pupil: 1.1 + b * .34, gy: .12, yaw: .24, pL: b * .12, pR: b * .12 }; } },
    /* the pupils are Sloosh coins. It has seen money before */
    paid: { sym: 'coin', every: 2.2, beats: [[0, r => r.kick(2, .06)]], at: t => ({ L: .42, R: .42, gy: .06, pupil: 1.1, yaw: .3 + sin(t * 1.4) * .16, sq: breath(t) }) },
    /* one eye goes up like a periscope and has a look round */
    curious: { every: 5, beats: [[.3, r => r.kick(2, .04)], [4.2, r => r.kick(2, -.05)]], at: t => { const c = t % 5, up = c > .3 && c < 4.2, g = c < 1.6 ? .9 : c < 2.8 ? -.9 : 0; return { yL: up ? -58 : 0, xL: up ? 4 : 0, pL: up ? .5 : 0, L: up ? .34 : .55, R: .66, gx: up ? g : 0, gy: 0, yaw: .34, sq: up ? .03 : 0 }; } },
    /* the eyes swap places, slowly, and swap back */
    think: { every: 3.6, beats: [], at: t => { const c = t % 3.6, a = PI * (floor(t / 3.6) + ease(clamp((c - .5) / 1.5))); return { orb: a, gx: sin(t * .9) * .5, gy: -.62, L: .4, R: .5, yaw: .3, pitch: .06, sq: breath(t) }; } },
    /* stares. Looks away. Stares again. One slow blink, one eye at a time */
    wait: { every: 7, beats: [[1.4, r => r.kick(2, -.04)]], at: t => { const c = t % 7, a = { L: .6, R: .66, sq: c < 1.4 ? .07 * ease(c / 1.4) : breath(t) }; if (c > 2 && c < 3.8) return { ...a, gx: .95, gy: .05, yaw: .62 }; if (c > 4.6 && c < 5.3) a.L = 1; if (c > 5 && c < 5.8) a.R = 1; return { ...a, gx: 0, gy: .1, yaw: .1 }; } },
    sly: { every: 4.4, beats: [], at: t => { const s = clamp(cos(t / 4.4 * TAU) * 1.7, -1, 1); return { L: .56, R: .56, low: .52, gx: s * .95, gy: .02, yaw: s * .5, pupil: .9 }; } },
    /* very still. Then one lid twitches */
    cross: { every: 2.6, beats: [[1.6, r => { r.v.L = 9; }], [1.75, r => { r.v.L = 7; }]], at: t => ({ L: .58, R: .58, low: .2, slant: -.4, gy: .06, pupil: .7, yaw: .08, pitch: -.2, sq: -.05 }) },
    /* both eyes fall out, hang there, and get reeled back in */
    oops: { every: 5, beats: [[0, r => { r.jump(190); r.kick(2, .18); r.kick(3, .1); }], [.3, r => r.kick(4, .05)], [3.7, r => r.kick(2, .1)]], at: t => { const c = t % 5; return c < .3 ? { L: -.1, R: -.1, sL: 1.2, sR: 1.2, pupil: .5, gy: 0, pL: 1.2, pR: 1.2, yaw: .2 } : c < 3.7 ? { xL: -9, xR: 9, yL: 50 + sin(t * 3) * 3, yR: 62 - sin(t * 3) * 3, pL: .7, pR: .7, L: c > 1.5 ? .55 : .1, R: c > 1.5 ? .6 : .1, gx: c > 2.4 ? 0 : .5, gy: c > 2.4 ? -.6 : .5, pupil: .8, yaw: .26 } : { yaw: .3, gy: .1 }; } },
    /* the eyes slide down the face. One tear, no fuss */
    sad: { every: 5, beats: [[2.6, r => { r.tear = 0; }], [4.4, r => r.kick(2, .04)]], at: t => { const c = t % 5, k = c < 4.4 ? ease(clamp(c / 2.2)) : 0; return { yL: 20 * k, yR: 26 * k, slant: .3, L: .6, R: .66, gy: c > 3 && c < 4.4 ? -.1 : .55, sag: k, sq: -.09 * k, yaw: .22, pitch: -.22 }; } },
    dizzy: { sym: 'spiral', every: 60, beats: [], at: t => { const k = exp(-t * .4), a = t * 6; return { xL: cos(a) * 9 * k, yL: sin(a) * 9 * k, xR: -cos(a) * 9 * k, yR: -sin(a) * 9 * k, L: .3, R: .4, gy: 0, pupil: 1.2, roll: sin(t * 4) * .22 * k, yaw: .2 + cos(t * 4) * .4 * k, pitch: sin(t * 4) * .24 * k }; } },
    /* sleeps with one eye checking on you */
    asleep: { every: 6, beats: [], at: t => { const c = t % 6, b = sin(t * 1.25), peek = c > 3.6 && c < 5.3; return { L: 1, R: peek ? .5 : 1, low: .56, gx: peek ? (c < 4.4 ? -.5 : .6) : 0, yaw: .22, pitch: -.24, roll: .1, sq: -.05 + b * .05, sag: .6 + b * .3 }; } },
    /* loading. shift: each shape turns into the next. orbit: the eyes go round. fill: it fills up. wobble: a plate that never settles */
    shift: { every: 1.15, beats: [[.13, r => { r.jump(235); r.turn(1); }], [.3, r => r.next()]], at: t => ({ sq: t % 1.15 < .13 ? -.2 : 0, yaw: .3, gy: .05 }) },
    orbit: { every: 60, beats: [], at: t => { const a = t * 3.1 + sin(t * 3.1) * .5; return { orb: a, wide: 1.36, L: .5, R: .5, gy: .05, yaw: .24, pitch: -.06, sq: breath(t * 2) }; } },
    fill: { every: 1.5, beats: [[0, r => { r.vslosh += 1.6 * (r.side = -(r.side || 1)); }]], at: (t, r) => ({ gy: clamp(-r.level * 1.9 + .95, -.7, .9), yaw: .3 + sin(t * 2.1) * .2, roll: sin(t * 4.19) * .05, sq: breath(t) }) },
    wobble: { every: 60, beats: [], at: t => { const a = t * 7.4; return { yaw: cos(a) * .62, pitch: sin(a) * .52, gx: -cos(a) * .7, gy: sin(a) * .6 }; } }
  };
  const STILL = { idle: 0, hello: .84, happy: 2, wow: 1, love: .02, paid: .5, curious: 1, think: .2, wait: 3, sly: .4, cross: 1, oops: 3, sad: 3.1, dizzy: .2, asleep: 4, shift: .9, orbit: .5, fill: .5, wobble: .3 };
  /* stiffness and drag for each thing that moves. Eyes jump, lids snap, bodies swing */
  const FEEL = { gx: [900, 52], gy: [900, 52], L: [900, 46], R: [900, 46], low: [420, 30], slant: [220, 22], pupil: [230, 12], cross: [120, 20], sL: [300, 13], sR: [300, 13], xL: [210, 9], yL: [210, 9], xR: [190, 8.4], yR: [190, 8.4], pL: [240, 9], pR: [220, 8.4], yaw: [92, 11.5], pitch: [92, 11.5], roll: [120, 9], sq: [260, 13], sag: [60, 12] };

  function Rig(who, skin) {
    const R = this; R.c = CAST[who]; R.from = R.c; R.m = 1; R.vm = 0; R.S = SKINS[skin] || SKINS.gold; R.p = { ...REST }; R.v = {}; R.level = 0; R.fillTo = 0; R.slosh = R.vslosh = 0; R.vroll = 0;
    R.x = R.y = R.vx = R.vy = 0; R.spin = R.vspin = R.spinTo = 0; R.hold = null; R.modes = [2, 3, 4, 5].map((n, i) => ({ n, a: 0, v: 0, ang: 0, w: [15, 23, 31, 39][i], d: [3.4, 4.4, 5.6, 7][i] })); R.dent = { a: 0, v: 0, ang: 0 }; R.sym = R.want = 'round'; R.symK = 1; R.vsymK = 0; R.tear = 9;
    R.pts = R.c.shape.map(p => [...p]); R.nor = R.pts.map(() => [0, 0]); R.root = new Z.Anchor();
    R.body = new Part({ addTo: R.root, draw: (c, b) => R.drawBody(c, b) }); R.eyes = [-1, 1].map(s => new Part({ addTo: R.body, bias: 26, draw: (c, b) => R.drawEye(c, b, s) }));
  }
  const R = Rig.prototype;
  R.kick = function (n, a, ang = 0) { const m = this.modes.find(m => m.n === n); if (m) { m.v += a * m.w; m.ang = ang; } };
  R.jump = function (v) { if (this.y > -2) this.vy = -v; };
  R.turn = function (n = 1) { this.spinTo += n; };
  R.become = function (who) { if (this.c === CAST[who]) return; this.from = { shape: this.base().map(p => [...p]), ex: this.mid('ex'), ey: this.mid('ey'), er: this.mid('er'), foot: this.mid('foot'), fit: this.mid('fit') }; this.c = CAST[who]; this.m = 0; this.vm = 5; this.kick(2, .06); };
  R.next = function () { const k = Object.keys(CAST); this.become(k[(k.findIndex(n => CAST[n] === this.c) + 1) % k.length]); };
  R.mid = function (k) { return mix(this.from[k], this.c[k], clamp(this.m, -.2, 1.25)); };
  R.base = function () { const a = this.from.shape, b = this.c.shape, k = this.m; return k === 1 ? b : b.map((p, i) => [mix(a[i][0], p[0], k), mix(a[i][1], p[1], k)]); };
  const spring = (o, x, v, goal, k, d, dt) => { o[v] += ((goal - o[x]) * k - o[v] * d) * dt; o[x] += o[v] * dt; };

  R.step = function (dt, t, before, mood, over) {
    const M = MOODS[mood], R = this, p = R.p, v = R.v, goal = { ...REST, ...M.at(t, R), ...over }, n = Math.ceil(dt / .006), h = dt / n;
    (M.beats || []).forEach(([at, f]) => { const a = floor((before - at) / M.every), b = floor((t - at) / M.every); if (b > a && t >= at) f(R); });
    for (let i = 0; i < n; i++) {
      for (const k in FEEL) { const [s, d] = FEEL[k]; let q = v[k] || 0; if (k === 'roll' && R.vroll) { q += R.vroll; R.vroll = 0; } q += ((goal[k] - p[k]) * s - q * d) * h; p[k] += q * h; v[k] = q; }
      /* in the hand, in the air, or on the floor */
      if (R.hold) { spring(R, 'x', 'vx', R.hold.x, 420, 26, h); spring(R, 'y', 'vy', R.hold.y, 420, 26, h); }
      else { spring(R, 'x', 'vx', 0, 130, 8.5, h); if (R.y < 0 || R.vy < 0) { R.vy += 1500 * h; R.y += R.vy * h; if (R.y >= 0) { const hit = R.vy; R.y = 0; R.vy = hit > 130 ? -hit * .24 : 0; v.sq = (v.sq || 0) - hit * .0075; R.kick(2, hit * .00016); R.kick(4, hit * .00009); v.yL = (v.yL || 0) + hit * .55; v.yR = (v.yR || 0) + hit * .7; } } else if (R.y > 0) spring(R, 'y', 'vy', 0, 260, 13, h); }
      spring(R, 'spin', 'vspin', R.spinTo, 74, 11, h); R.m === 1 && !R.vm || spring(R, 'm', 'vm', 1, 230, 13, h); if (abs(1 - R.m) < .002 && abs(R.vm) < .02) { R.m = 1; R.vm = 0; }
      R.modes.forEach(m => { m.v += (-m.a * m.w * m.w - m.v * m.d) * h; m.a += m.v * h; }); spring(R.dent, 'a', 'v', 0, 380, 9, h);
      spring(R, 'level', 'vlevel', R.fillTo, 40, 9, h); spring(R, 'slosh', 'vslosh', 0, 46, 2.2, h);
    }
    R.orb = goal.orb; R.wide = goal.wide || 1; R.tear += dt;
    /* a pupil never cuts to a new shape: it closes to a point and opens as the next one */
    R.want = M.sym || 'round'; if (R.want !== R.sym) { R.symK -= dt * 9; if (R.symK <= 0) { R.sym = R.want; R.symK = 0; R.vsymK = 9; } } else for (let i = 0; i < n; i++) spring(R, 'symK', 'vsymK', 1, 300, 14, h);
  };
  R.vlevel = 0;
  R.snap = function (mood, t, over) { Object.assign(this.p, REST, MOODS[mood].at(t, this), over); this.v = {}; this.x = this.y = this.vx = this.vy = 0; this.spin = this.spinTo = 0; this.m = 1; this.sym = MOODS[mood].sym || 'round'; this.symK = 1; this.t = t; const g = MOODS[mood].at(t, this); this.orb = g.orb; this.wide = g.wide || 1; this.tear = mood === 'sad' ? .42 : 9; };

  /* the outline as it is right now: shape, wobble, dent and pull */
  R.shape = function () {
    const R = this, b = R.base(), pull = hypot(R.x, R.y > 0 || R.hold ? R.y : 0), pa = atan2(R.hold || R.y > 0 ? R.y : 0, R.x || 1e-6), st = R.hold ? min(.34, pull / 150) : clamp(hypot(R.vx, R.vy) / 2600, 0, .22), sa = R.hold ? pa : atan2(R.vy, R.vx || 1e-6), ca = cos(sa), si = sin(sa), al = 1 + st, ac = 1 / sqrt(al), sag = R.p.sag;
    R.warp = (x, y) => { const a = x * ca + y * si, o = -x * si + y * ca, A = a * al, O = o * ac; return [A * ca - O * si, A * si + O * ca]; };
    for (let i = 0; i < N; i++) { let [x, y] = b[i]; const a = atan2(y, x); let k = 1; for (const m of R.modes) k += m.a * cos(m.n * (a - m.ang)); if (R.dent.a) { const d = abs(((a - R.dent.ang + PI * 3) % TAU) - PI); k -= R.dent.a * exp(-d * d * 3.2); } x *= k; y *= k; if (sag) x *= 1 + sag * .1 * (y / 60); const w = R.warp(x, y); R.pts[i][0] = w[0]; R.pts[i][1] = w[1]; }
    for (let i = 0; i < N; i++) { const a = R.pts[(i + N - 1) % N], q = R.pts[(i + 1) % N], dx = q[0] - a[0], dy = q[1] - a[1], l = hypot(dx, dy) || 1; R.nor[i][0] = dy / l; R.nor[i][1] = -dx / l; }
  };

  R.drawBody = function (c, B) {
    const { o, x: X, y: Y, z: ZZ } = B, S = this.S, pts = this.pts, nor = this.nor, tiny = this.tiny, px = (x, y, z) => o.x + x * X[0] + y * Y[0] + z * ZZ[0], py = (x, y, z) => o.y + x * X[1] + y * Y[1] + z * ZZ[1], f = ZZ[2] > 0 ? 1 : -1, side = new Path2D(), stripe = new Path2D(), d = nor.map(n => n[0] * X[2] + n[1] * Y[2]);
    const quad = (path, i, j, z0, z1) => { const a = pts[i], b = pts[j]; path.moveTo(px(a[0], a[1], z0), py(a[0], a[1], z0)); path.lineTo(px(b[0], b[1], z0), py(b[0], b[1], z0)); path.lineTo(px(b[0], b[1], z1), py(b[0], b[1], z1)); path.lineTo(px(a[0], a[1], z1), py(a[0], a[1], z1)); path.closePath(); };
    const ring = z => { const p = new Path2D(); pts.forEach((a, i) => i ? p.lineTo(px(a[0], a[1], z), py(a[0], a[1], z)) : p.moveTo(px(a[0], a[1], z), py(a[0], a[1], z))); p.closePath(); return p; };
    const back = ring(-f * H), face = ring(f * H); c.lineJoin = 'round';
    /* the back edge is a yellow line, so the thickness shows on black too */
    c.lineWidth = tiny ? 4 : 3; c.strokeStyle = S.line; c.stroke(back); c.fillStyle = S.side; c.fill(back);
    for (let i = 0; i < N; i++) if (d[i] > -.08) { quad(side, i, (i + 1) % N, H, -H); if (!tiny && i % 5 < 2 && d[i] > .02) quad(stripe, i, (i + 1) % N, H, -H); }
    c.strokeStyle = S.side; c.lineWidth = .8; c.fill(side); c.stroke(side); c.fillStyle = S.stripe; c.fill(stripe);
    c.fillStyle = this.filling ? S.empty : S.face; c.strokeStyle = S.edge; c.lineWidth = tiny ? 3 : 2.6; c.stroke(face); if (S === SKINS.ink) { c.strokeStyle = S.line; c.lineWidth = tiny ? 4 : 2.6; c.stroke(face); } c.fill(face);
    if (this.filling || f < 0) { c.save(); c.clip(face); c.transform(X[0], X[1], Y[0], Y[1], px(0, 0, f * H), py(0, 0, f * H)); if (this.filling) this.liquid(c); if (f < 0) { c.fillStyle = S.mark; c.beginPath(); STAR.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fill(); } c.restore(); }
  };
  /* liquid that tips and slops as the body moves */
  R.liquid = function (c) { const y = mix(72, -80, this.level), t = this.t || 0, tip = this.slosh * 26 - this.p.roll * 50; c.fillStyle = this.S === SKINS.ink ? INK : '#FECC15'; c.beginPath(); c.moveTo(-90, 100); for (let x = -90; x <= 90; x += 6) c.lineTo(x, y + x / 90 * tip + sin(x * .06 + t * 4.4) * (2.6 + abs(this.slosh) * 7)); c.lineTo(90, 100); c.closePath(); c.fill(); };

  const heart = (c, r) => { c.moveTo(0, r * .92); c.bezierCurveTo(-r * 1.5, -r * .1, -r * .78, -r * 1.16, 0, -r * .42); c.bezierCurveTo(r * .78, -r * 1.16, r * 1.5, -r * .1, 0, r * .92); };
  const star = (c, r, a = 0) => { for (let i = 0; i <= 40; i++) { const t = i / 40 * TAU, q = r * (.5 + .55 * Math.pow((1 + cos(5 * t)) / 2, 1.6)); c[i ? 'lineTo' : 'moveTo'](cos(t - PI / 2 + a) * q, sin(t - PI / 2 + a) * q); } };
  R.drawEye = function (c, B, s) {
    const { o, x: X, y: Y, z: ZZ } = B; if (ZZ[2] < .04) return; const p = this.p, S = this.S, tiny = this.tiny, r = this.mid('er') * (s < 0 ? p.sL : p.sR) * (tiny ? 1.12 : 1), at = (x, y, z) => [x * X[0] + y * Y[0] + z * ZZ[0], x * X[1] + y * Y[1] + z * ZZ[1]], t = this.t || 0;
    const slant = s * p.slant, cs = cos(slant), sn = sin(slant), E = r + .6, UP = 1.45, L = s < 0 ? p.L : p.R, W = tiny ? 3.4 : 2.5;
    let up = mix(-UP, .62, L), lo = mix(UP, -.52, p.low); if (up > lo) up = lo = L > .8 ? lo : (up + lo) / 2; const shut = lo - up < .12;
    const edge = (a, n = 16) => Array.from({ length: n + 1 }, (_, i) => { const q = i / n * PI, x = -cos(q) * E, y = sin(q) * sin(a) * E, z = sin(q) * cos(a) * E * .5; return at(x * cs - y * sn, x * sn + y * cs, z); });
    const trace = q => q.forEach((k, i) => i ? c.lineTo(k[0], k[1]) : c.moveTo(k[0], k[1])), disc = (col, x, y, q) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, max(0, q), 0, TAU); c.fill(); };
    c.save(); c.translate(o.x, o.y); c.lineCap = c.lineJoin = 'round';
    /* the coil, from the hole in the face to the back of the eye */
    const h = this.home[s < 0 ? 0 : 1], b = at(...h), len = hypot(b[0], b[1]), out = hypot(h[0], h[1], h[2]);
    if (!tiny && out > 14) { disc(S.edge === S.face ? '#333333' : S.edge, b[0], b[1], r * .5); const nx = -b[1] / (len || 1), ny = b[0] / (len || 1), turns = 5, w = r * .3, coil = new Path2D(); for (let i = 0; i <= 80; i++) { const k = i / 80, a = k * turns * TAU, u = b[0] * (1 - k), v = b[1] * (1 - k), sx = cos(a) * w, sy = sin(a) * w * .4; coil.lineTo(u + nx * sx + (len ? b[0] / len : 0) * sy, v + ny * sx + (len ? b[1] / len : 0) * sy); } c.strokeStyle = INK; c.lineWidth = 6; c.stroke(coil); c.strokeStyle = '#FFFFFF'; c.lineWidth = 2.4; c.stroke(coil); }
    /* the ball has a black side too, the same way the body does */
    const bk = at(0, 0, tiny ? -4 : -9); c.strokeStyle = S.edge; c.lineWidth = (r + W) * 2; c.beginPath(); c.moveTo(bk[0], bk[1]); c.lineTo(0, 0); c.stroke();
    disc(S.ball, 0, 0, r);
    if (!shut) {
      c.save(); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.clip();
      const gx = clamp(p.gx - s * p.cross * 1.6, -1.1, 1.1) * .8, gy = p.gy * .72, d = [sin(gx) * cos(gy), sin(gy), cos(gx) * cos(gy)], dx = d[0] * X[0] + d[1] * Y[0] + d[2] * ZZ[0], dy = d[0] * X[1] + d[1] * Y[1] + d[2] * ZZ[1], dz = max(.3, d[0] * X[2] + d[1] * Y[2] + d[2] * ZZ[2]), a = atan2(dy, dx), sym = this.sym, K = clamp(this.symK, 0, 1.3), q = r * .7 * K * p.pupil;
      c.translate(dx * r * .66, dy * r * .66); c.rotate(a); c.scale(dz, 1); c.rotate(-a); c.fillStyle = c.strokeStyle = INK;
      if (sym === 'round') disc(INK, 0, 0, r * (tiny ? .46 : .36) * p.pupil * K);
      else if (sym === 'star') { c.beginPath(); star(c, q * .9, sin(t * 2.4) * .2); c.fill(); }
      else if (sym === 'heart') { c.beginPath(); heart(c, q * .84); c.fill(); }
      else if (sym === 'spiral') { c.lineWidth = r * .12; c.beginPath(); for (let i = 0; i <= 64; i++) { const k = i / 64, w = k * 5.4 * PI - t * 7 * s; c.lineTo(cos(w) * k * q, sin(w) * k * q); } c.stroke(); }
      else if (sym === 'coin') { const f = cos(t * 3.4), w = max(.08, abs(f)), g = q * .92; c.lineWidth = r * .13; c.fillStyle = '#FECC15'; c.beginPath(); c.ellipse(0, 0, g * w, g, 0, 0, TAU); c.stroke(); c.fill(); c.scale(w, 1); c.fillStyle = INK; const m = window.Coin && Coin.marks; if (m) { c.scale(g * .021, g * .021); c.fill(f > 0 ? m.s : m.star); } else { c.beginPath(); star(c, g * .6); c.fill(); } }
      c.restore();
    }
    /* the lids: flat, heavy, with one hard line. Nothing else */
    const cap = (q, top) => { const a = q[0], b = q[q.length - 1]; c.fillStyle = S.lid; c.beginPath(); trace(q); c.arc(0, 0, r + .4, atan2(b[1], b[0]), atan2(a[1], a[0]), top); c.closePath(); c.fill(); }, U = edge(up);
    if (p.low > .06 || shut) { const V = edge(lo); cap(V, false); if (!shut) { c.strokeStyle = S.edge; c.lineWidth = W; c.beginPath(); trace(V); c.stroke(); } }
    if (up > -1.3) { cap(U, true); c.strokeStyle = shut && S === SKINS.ink ? '#FFFFFF' : S.edge; c.lineWidth = W * (shut ? 1.5 : 1.35); c.beginPath(); trace(U); c.stroke(); }
    c.restore();
    /* one tear */
    if (!tiny && this.tear < 1.3 && s > 0) { const k = this.tear / 1.3, w = r * .2 * min(1, k * 6) * (1 - max(0, k - .85) * 6), q = at(r * .2, r * .95 + k * k * 46, 4); c.save(); c.translate(o.x + q[0], o.y + q[1]); c.fillStyle = '#FFFFFF'; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -w * 2); c.quadraticCurveTo(w * .7, -w * .8, w, 0); c.arc(0, 0, max(0, w), 0, PI); c.quadraticCurveTo(-w * .7, -w * .8, 0, -w * 2); c.closePath(); if (w > .3) { c.stroke(); c.fill(); } c.restore(); }
  };

  /* the box is `box` wide. The shape stands two thirds down it */
  R.paint = function (c, w, tiny, box = 200, t = 0) {
    const R = this, p = R.p; R.tiny = tiny; R.t = t; R.shape(); const s = w / (tiny ? R.mid('fit') : box), q = clamp(1 + p.sq, .55, 1.5), foot = R.mid('foot');
    R.body.rotate.set({ x: p.pitch * .9, y: -p.yaw * (tiny ? .7 : 1) - R.spin * TAU, z: 0 });
    R.home = [];
    R.eyes.forEach((e, i) => { const k = i ? 1 : -1, ex = R.mid('ex') * (tiny ? 1.1 : 1), ey = R.mid('ey'), W = R.wide || 1, off = i ? [p.xR, p.yR, p.pR] : [p.xL, p.yL, p.pL], m = tiny ? .4 : 1; let bx = k * ex, by = ey; if (R.orb !== undefined) { bx = k * ex * W * cos(R.orb); by = (W > 1 ? 0 : ey) + k * ex * W * sin(R.orb); } const [x, y] = R.warp(bx * (1 + R.modes[0].a), by * (1 - R.modes[0].a)), z = H + 5 + max(-.1, off[2]) * 34 * m; e.translate.set({ x: x + off[0] * m, y: y + off[1] * m, z }); R.home.push([-off[0] * m, -off[1] * m, H - z]); });
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, c.canvas.width, c.canvas.height); c.translate(w / 2 + R.x * s, w / 2 + (tiny ? 0 : box * .06 * s) + s * foot + R.y * s * (tiny ? .4 : 1)); c.rotate(p.roll + clamp(R.vx * .0005, -.3, .3)); c.scale(s / sqrt(q), s * q); c.translate(0, -foot);
    R.root.updateGraph(); R.root.flatGraph.forEach(o => o.render(c));
  };

  /* ---------- live critters: one clock for the whole page. Only what is on screen is drawn ---------- */
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), live = new Set(), stats = { on: 0, ms: 0, fps: 0 }; let raf = 0, last = 0, pointer = null;
  const tick = now => {
    raf = 0; const gap = now - last, dt = clamp(gap / 1000, .001, .04); last = now; if (gap > 0 && gap < 200) stats.fps += (1000 / gap - stats.fps) * .04; const t0 = performance.now(); let n = 0;
    live.forEach(c => { if (c.seen) { n++; c.frame(dt); } }); stats.on = n; stats.ms += (performance.now() - t0 - stats.ms) * .06; if (n) wake();
  };
  const wake = () => { if (!raf && !document.hidden && !calm.matches) raf = requestAnimationFrame(tick); };
  document.addEventListener('visibilitychange', () => { last = performance.now(); wake(); });
  ['pointermove', 'pointerdown'].forEach(e => addEventListener(e, v => { pointer = { x: v.clientX, y: v.clientY, touch: v.pointerType === 'touch', at: performance.now() }; }, { passive: true }));
  document.documentElement.addEventListener('pointerleave', () => { pointer = null; });
  const seen = new IntersectionObserver(es => es.forEach(e => { const c = e.target._critter; if (!c) return; c.seen = e.isIntersecting; if (c.seen) { c.size(); c.paint(); last = performance.now(); wake(); } }), { rootMargin: '30px' });
  const sized = new ResizeObserver(es => es.forEach(e => { const c = e.target._critter; if (c && c.size()) c.paint(); }));

  function Critter(el, o = {}) {
    if (el._critter) return el._critter;
    const c = el._critter = { el, who: o.who || 'dot', mood: o.mood || 'idle', skin: o.skin || 'gold', tiny: !!o.tiny, box: o.box || 200, follow: o.follow !== false, t: Math.random() * 2, seen: false };
    const x = el.getContext('2d'), rig = c.rig = new Rig(c.who, c.skin); let blink = 1.5 + Math.random() * 4, twice = false, back = 0, home = 'idle', aim = null, glance = { x: .1, y: 0, next: 1 + Math.random() * 2 }, held = null;
    c.size = () => { const w = round(el.clientWidth * min(2, devicePixelRatio || 1)); if (!w || w === el.width) return false; el.width = el.height = w; return true; };
    c.paint = () => { if (el.width) { rig.filling = c.mood === 'fill'; rig.paint(x, el.width, c.tiny, c.box, c.t); } };
    c.frame = dt => {
      const was = c.t; c.t += dt; const over = {}, free = c.mood === 'idle'; let to = null;
      if (held) { to = { x: clamp(-rig.x / 40, -1, 1), y: clamp(-rig.y / 40, -1, 1) }; Object.assign(over, { pupil: .8, gx: -to.x * .8, gy: -to.y * .8, yaw: -to.x * .5, pitch: to.y * .4 }); }
      else if (free) {
        if (aim) to = aim; else if (c.follow && pointer && (!pointer.touch || performance.now() - pointer.at < 2500)) { const b = el.getBoundingClientRect(), dx = pointer.x - b.left - b.width / 2, dy = pointer.y - b.top - b.height * .5, d = hypot(dx, dy) || 1, k = min(1, d / max(50, b.width * .5)); to = { x: dx / d * k, y: dy / d * k, near: clamp(1 - d / (b.width * .5)) }; }
        /* eyes never sit still: small jumps, and now and then a glance somewhere else */
        if ((glance.next -= dt) < 0) { const away = Math.random() < .4; glance = { x: away ? (Math.random() < .5 ? -.75 : .75) : (Math.random() - .5) * .16, y: away ? (Math.random() - .5) * .6 : (Math.random() - .5) * .1, next: away ? .5 + Math.random() * .7 : .7 + Math.random() * 2.2, away }; }
        const g = to ? { x: to.x + (glance.away ? 0 : glance.x * .5), y: to.y + (glance.away ? 0 : glance.y * .5) } : glance; Object.assign(over, { gx: clamp(g.x, -1, 1) * .85, gy: clamp(g.y, -1, 1) * .85, yaw: to ? to.x * .6 + (abs(to.x) < .3 ? .2 : 0) : .42 + g.x * .2, pitch: -.12 - g.y * .3, cross: to && to.near ? .06 + to.near * .4 : .06, pupil: 1 });
        /* a big jump of the eyes comes with a blink */
        if (abs(over.gx - (c.gx || 0)) > 1 && blink > .3) blink = .02; c.gx = over.gx;
      }
      if ((blink -= dt) < 0 && !held) { if (blink < -.17) { twice = !twice && Math.random() < .25; blink = twice ? .12 : 2.6 + Math.random() * 4.5; } else if (!['asleep', 'oops', 'wow', 'dizzy', 'wait'].includes(c.mood)) { over.L = 1; if (blink < -.05) over.R = 1; } }
      if (back && c.t > back) { back = 0; c.set(home); return; }
      rig.step(dt, c.t, was, c.mood, over); c.paint();
    };
    c.pose = () => { rig.snap(c.mood, STILL[c.mood], c.mood === 'idle' && aim ? { gx: aim.x * .8, gy: aim.y * .8, yaw: aim.x * .5 } : {}); rig.level = rig.fillTo; c.size(); c.paint(); };
    c.set = (m, secs) => { if (!MOODS[m]) return c; if (secs && !back) home = c.mood; c.mood = m; c.t = 0; back = secs || 0; if (calm.matches) { c.pose(); if (secs) { back = 0; setTimeout(() => { c.mood = home; c.pose(); }, secs * 1000); } } return c; };
    c.be = (who, skin) => { if (skin) { c.skin = skin; rig.S = SKINS[skin]; } if (who && who !== c.who) { c.who = who; rig.become(who); if (calm.matches) rig.m = 1; } c.paint(); return c; };
    c.look = (px, py) => { aim = px === undefined ? null : { x: clamp(px, -1, 1), y: clamp(py || 0, -1, 1) }; if (calm.matches) c.pose(); return c; };
    c.fill = v => { rig.fillTo = clamp(v); if (calm.matches) c.pose(); return c; };
    c.jump = v => { rig.jump(v || 320); return c; }; c.turn = n => { rig.turn(n); return c; };
    c.poke = (px, py) => { rig.dent.ang = atan2(py, px); rig.dent.v += 6.5; rig.kick(3, .05, rig.dent.ang); rig.v.yaw = (rig.v.yaw || 0) - px * 5; rig.v.pitch = (rig.v.pitch || 0) + py * 4; rig.v.L = (rig.v.L || 0) + 22; rig.v.R = (rig.v.R || 0) + 22; return c; };
    c.remove = () => { live.delete(c); seen.unobserve(el); sized.unobserve(el); delete el._critter; };
    /* pull it, poke it, throw it */
    if (o.grab) {
      const hit = o.handle || el;
      hit.style.touchAction = 'pan-y'; hit.style.cursor = 'grab';
      const unit = () => c.box / el.clientWidth;
      hit.addEventListener('pointerdown', e => { if (e.button || calm.matches) return; held = { x: e.clientX, y: e.clientY, far: 0 }; hit.setPointerCapture(e.pointerId); hit.style.cursor = 'grabbing'; });
      hit.addEventListener('pointermove', e => { if (!held) return; const k = unit(), dx = (e.clientX - held.x) * k, dy = (e.clientY - held.y) * k, d = hypot(dx, dy), l = 62 * (1 - exp(-d / 62)); held.far = max(held.far, d); if (held.far > 5) rig.hold = { x: d ? dx / d * l : 0, y: d ? dy / d * l : 0 }; });
      const drop = e => { if (!held) return; const far = held.far, b = el.getBoundingClientRect(); held = null; hit.style.cursor = 'grab'; if (far <= 5) { c.poke((e.clientX - b.left) / b.width * 2 - 1, (e.clientY - b.top) / b.height * 2 - 1); if (o.onpoke) o.onpoke(c); } else { const pull = hypot(rig.x, rig.y); rig.hold = null; rig.vx -= rig.x * 9; if (rig.y > 4) rig.vy = -rig.y * 9; rig.kick(2, pull * .0028, atan2(rig.y, rig.x)); rig.kick(3, pull * .0014); if (pull > 44) { rig.turn(rig.x > 0 ? -2 : 2); c.set('dizzy', 3.4); } } };
      hit.addEventListener('pointerup', drop); hit.addEventListener('pointercancel', () => { held = rig.hold = null; });
    }
    /* the first picture is drawn at once, so nothing pops in */
    c.pose(); live.add(c); seen.observe(el); sized.observe(el); return c;
  }
  Critter.still = ({ who = 'dot', mood = 'idle', skin = 'gold', size = 256, tiny, box, t } = {}) => { const el = document.createElement('canvas'), g = new Rig(who, skin); el.width = el.height = size; g.filling = mood === 'fill'; g.level = .55; g.snap(mood, t === undefined ? STILL[mood] : t); g.paint(el.getContext('2d'), size, tiny, box, 1); return el; };
  Critter.mount = (root = document) => root.querySelectorAll('canvas[data-critter]').forEach(el => Critter(el, { who: el.dataset.critter, mood: el.dataset.mood, skin: el.dataset.skin, box: +el.dataset.box || 200, tiny: 'tiny' in el.dataset, grab: 'grab' in el.dataset, follow: el.dataset.follow !== 'off' }));
  Object.assign(Critter, { cast: Object.keys(CAST), moods: Object.keys(MOODS), stats }); window.Critter = Critter; window.Critters = { Rig, CAST, MOODS, STILL, SKINS };
})();
