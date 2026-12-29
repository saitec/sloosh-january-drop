/* The Sloosh coin. One of the O's from the logo: an eye on the front, the S on the back. Ray traced once (bake/),
   turned by a sprite sheet. The pupil, the lid and the blink are live, cut out of the same ray tracing, so they shine too.

   const c = Coin(el, {size, busy, scroll, face})   drag to spin, tap to flip. It comes back to the eye
     size    CSS px. Leave it out to fill el          busy    keeps turning, while something is being made
     scroll  the page turns it                        face    'eye' or 's', the side it rests on
     tap     false: only a picture, no hand on it     follow  false: it doesn't watch the pointer
   c.spin(n) n turns   c.flip()   c.toss()   c.blink()   c.wide()   c.spend()   c.earn()
   c.look(x, y) a point in the window; c.look() to go back to the pointer   c.busy = true|false   c.remove()
   Coin.icon(16)   Coin.pile(canvas).set(12)   Coin.count(el, 120, 80)   */
(() => {
  const PI = Math.PI, TAU = PI * 2, N = 48, STEP = TAU / N, CELL = 256, SPAN = 2.1, TILT = .16, REST = -3 * STEP, K = CELL / SPAN;
  const EYE = { a: .412, b: .622, z: .06, h: .215 }, CROP = [66, 42, 124, 172], AHEAD = [.055, .03], ST = Math.sin(TILT), CT = Math.cos(TILT);
  const src = (document.currentScript || {}).src || location.href, calm = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, near = (v, to) => Math.abs(v - to) < 1e-3;
  const make = (tag, css, into) => { const e = document.createElement(tag); e.style.cssText = css; if (into) into.append(e); return e; };
  const url = f => new URL('img/' + f, Coin.base || src).href;
  const files = {}, load = f => files[f] || (files[f] = (() => { const i = new Image(); i.src = url(f); return i.decode().then(() => files[f].img = i, () => { delete files[f]; }); })());
  const got = f => files[f] && files[f].img;

  /* ---- the eye: a point on the white of it, out to the picture. Same numbers as bake/coin3d.py */
  const unit = (n, f) => Array.from({ length: n }, (_, i) => f(i / n * TAU));
  const OVAL = unit(44, t => [Math.cos(t), Math.sin(t)]);
  const at = (x, y, sa, ca) => {
    const z = EYE.z + EYE.h * Math.sqrt(Math.max(0, 1 - (x / EYE.a) ** 2 - (y / EYE.b) ** 2));
    return [(x * ca + z * sa) * K + CELL / 2, CELL / 2 - (y * CT - (z * ca - x * sa) * ST) * K];
  };
  const trace = (g, pts, sa, ca) => { g.beginPath(); pts.forEach((p, i) => { const q = at(p[0], p[1], sa, ca); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); };

  /* s: a turn, x y where it looks, w how wide, l how shut */
  function paint(g, px, s) {
    const turn = got('turn.webp'), eye = got('eye.webp'), hi = px > 170 && got('rest.webp'); if (!turn || !eye) return false;
    const u = ((s.a % TAU) + TAU) % TAU, p = u / STEP, i = Math.round(p) % N, still = Math.abs(p - Math.round(p)) < .02, front = i === N - 3, big = still && hi && (front || i === N / 2 - 3);
    g.setTransform(px / CELL, 0, 0, px / CELL, 0, 0); g.imageSmoothingQuality = 'high'; g.clearRect(0, 0, CELL, CELL);
    const cell = (k, o) => { g.globalAlpha = o; g.drawImage(turn, k % 8 * CELL, (k >> 3) * CELL, CELL, CELL, 0, 0, CELL, CELL); g.globalAlpha = 1; };
    if (big) g.drawImage(hi, front ? 0 : 512, 0, 512, 512, 0, 0, CELL, CELL);
    else if (still || Math.abs(s.v) > 5) cell(i, 1);
    else { const k = Math.floor(p); cell(k % N, 1); cell((k + 1) % N, p - k); }                     /* between two frames, a bit of both */
    const e = i > N / 2 ? i - N : i; if (Math.abs(e) > 11) return true;
    const a = u > PI ? u - TAU : u, sa = Math.sin(a), ca = Math.cos(a), [cx, cy, cw, ch] = CROP;
    const layer = lid => { const n = e + 11 + (lid ? 23 : 0); big ? g.drawImage(hi, lid ? cw * 2 : 0, 512, cw * 2, ch * 2, cx, cy, cw, ch) : g.drawImage(eye, n % 12 * cw, (n / 12 | 0) * ch, cw, ch, cx, cy, cw, ch); };
    if (s.l < .96) {
      const rx = .205 * s.w, ry = .235 * s.w * (1 - .12 * s.l);
      g.save(); trace(g, OVAL.map(o => [s.x + o[0] * rx, s.y + o[1] * ry]), sa, ca); g.clip(); layer(0); g.restore();
      if (Math.abs(a) < 1.2) {                                                                       /* the catchlight is our sparkle */
        const c = at(s.x + rx * .34, s.y + ry * .38, sa, ca), r = .088 * s.w * K, h = r * Math.max(.2, ca); g.beginPath(); g.moveTo(c[0] + h, c[1]);
        [[0, 1], [-1, 0], [0, -1], [1, 0]].forEach((d, q, all) => { const b = all[(q + 3) % 4]; g.bezierCurveTo(c[0] + (b[0] * .3 + d[0] * .06) * h, c[1] + (b[1] * .3 + d[1] * .06) * r, c[0] + (d[0] * .3 + b[0] * .06) * h, c[1] + (d[1] * .3 + b[1] * .06) * r, c[0] + d[0] * h, c[1] + d[1] * r); });
        g.fillStyle = '#fff'; g.fill();
      }
    }
    if (s.l > .01) {
      /* two lids that meet a little below the middle, in a contented curve */
      const A = EYE.a * 1.05, B = EYE.b * 1.05, meet = -.2, top = B + (meet - B) * s.l, low = -B + (meet + B) * s.l, line = (y, bow) => Array.from({ length: 15 }, (_, i) => { const x = i / 7 - 1; return [x * A, y - bow * (1 - x * x)]; });
      const T = line(top, .1 * s.l + .02), Lw = line(low, .1 * s.l), arc = up => unit(28, t => [Math.cos(t / 2) * A, Math.sin(t / 2) * B * up]);
      [[T.concat(arc(1)), T], [Lw.concat(arc(-1)), Lw]].forEach(([shape, edge]) => {
        g.save(); trace(g, shape, sa, ca); g.clip(); layer(1); g.restore();
        g.save(); trace(g, OVAL.map(o => [o[0] * EYE.a, o[1] * EYE.b]), sa, ca); g.clip(); trace(g, edge, sa, ca); g.strokeStyle = 'rgba(122,62,0,.8)'; g.lineWidth = 2.6; g.stroke(); g.restore();
      });
    }
    return true;
  }

  /* ---- one pointer, one clock and one watcher for every coin on the page */
  const awake = new Set(), live = new Set(); let raf = 0, last = 0, mouse = null;
  const beat = t => { const dt = clamp((t - last) / 1000, 0, .034); last = t; awake.forEach(c => { if (!c(dt)) awake.delete(c); }); raf = awake.size ? requestAnimationFrame(beat) : 0; };
  const wake = c => { awake.add(c); if (!raf) { last = performance.now(); raf = requestAnimationFrame(beat); } };
  addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; mouse = [e.clientX, e.clientY]; live.forEach(c => c.follow()); }, { passive: true });
  ['scroll', 'resize'].forEach(n => addEventListener(n, () => live.forEach(c => c.moved()), { passive: true, capture: true }));
  document.addEventListener('visibilitychange', () => live.forEach(c => c.rest()));

  function Coin(el, o = {}) {
    if (el._coin) return el._coin;
    const cv = make('canvas', `display:block;width:${o.size ? o.size + 'px' : '100%'};aspect-ratio:1;background:url("${url('still.webp')}") center/100% no-repeat;transform-origin:50% 100%`, el), g = cv.getContext('2d');
    const home = o.face === 's' ? REST + PI : REST, s = { a: home, v: 0, x: AHEAD[0], y: AHEAD[1], w: 1, l: 0 };
    let goal = home, tx = AHEAD[0], ty = AHEAD[1], tw = 1, vw = 0, seen = false, near_ = false, px = 0, box = null, fixed = null, held = null, blinkAt = -1, wideTill = 0, back = 0, idle = 0, hop = 0, vh = 0, sq = 0, vs = 0, tl = 0, busy = !!o.busy, rolling = 0, first = true;
    cv.setAttribute('aria-hidden', 'true'); if (o.face === 's') cv.style.backgroundImage = 'none';
    const front = v => home + Math.round((v - home) / TAU) * TAU;                                    /* the nearest time the resting side comes round */
    const draw = () => { if (px && paint(g, px, s) && first) { first = false; cv.style.background = 'none'; } };
    const lean = () => { cv.style.transform = hop || sq || tl ? `translateY(${(-hop).toFixed(2)}px) rotate(${tl.toFixed(2)}deg) scale(${(1 + sq * .6).toFixed(4)},${(1 - sq).toFixed(4)})` : ''; };
    const tick = dt => {
      if (!near_) return false; let more = false; const n = dt > .017 ? 2 : 1, h = dt / n;
      for (let q = 0; q < n; q++) {
        if (held) s.v *= .8; else if (busy) { s.v += (4.6 - s.v) * Math.min(1, h * 5); s.a += s.v * h; goal = front(s.a + PI); }
        else { s.v += ((goal - s.a) * 42 - s.v * 8.6) * h; s.a += s.v * h; }
        vw += ((tw - s.w) * 420 - vw * 22) * h; s.w += vw * h;
        if (hop > 0 || vh > 0) { vh -= 3400 * h; hop += vh * h; if (hop <= 0) { sq = Math.min(.16, -vh / 7000); vs = 0; vh = vh < -260 ? -vh * .3 : 0; hop = 0; if (!vh) el.dispatchEvent(new CustomEvent('coinland', { bubbles: true })); } more = true; }
        vs += (-sq * 620 - vs * 24) * h; sq += vs * h; tl += ((hop > 0 ? -14 : 0) - tl) * Math.min(1, h * 9);
      }
      const e = 1 - Math.exp(-dt * 15); s.x += (tx - s.x) * e; s.y += (ty - s.y) * e;
      if (blinkAt >= 0) { blinkAt += dt; const t = blinkAt; s.l = t < .07 ? t / .07 : t < .12 ? 1 : t < .27 ? 1 - (t - .12) / .15 : 0; if (t >= .27) blinkAt = -1; else more = true; }
      if (tw !== 1 && performance.now() > wideTill) { tw = 1; } if (tw !== 1) more = true;
      if (!held && !busy && !rolling && near(s.a, goal) && Math.abs(s.v) < .02) { s.a = goal; s.v = 0; } else if (!held) more = true;
      if (!near(s.x, tx) || !near(s.y, ty) || !near(s.w, tw) || Math.abs(vw) > .02) more = true; else { s.x = tx; s.y = ty; s.w = tw; vw = 0; }
      if (Math.abs(sq) > 4e-4 || Math.abs(vs) > .02 || Math.abs(tl) > .05) more = true; else sq = vs = tl = 0;
      draw(); lean(); return more && seen;
    };
    /* with motion turned down, everything goes straight to where it was going */
    const go = () => { if (!near_) return; if (calm.matches) { s.a = goal; s.v = 0; s.x = tx; s.y = ty; s.w = 1; s.l = 0; hop = sq = tl = 0; draw(); lean(); } else if (seen) wake(tick); };
    const size = () => { const w = Math.round((o.size || el.clientWidth || 96) * Math.min(2, devicePixelRatio || 1)); if (w === px) return; px = w; cv.width = cv.height = px; if (px > 170) load('rest.webp').then(go); draw(); };
    const self = {
      el, canvas: cv,
      spin(n = 1) { clearTimeout(back); goal = front(goal) + TAU * n; go(); return self; },
      flip() { clearTimeout(back); goal = front(goal) + PI; go(); back = setTimeout(() => { goal = front(goal + .1); go(); }, 2600); return self; },
      toss() { if (!calm.matches) { vh = Math.sqrt(6800 * clamp(cv.clientHeight * .75, 14, 150)); } return self.spin(2); },
      blink() { if (blinkAt < 0 && !calm.matches) { blinkAt = 0; go(); } return self; },
      wide(ms = 900) { tw = 1.3; wideTill = performance.now() + ms; go(); return self; },
      spend() { vs = 2.6; self.blink(); return self; },
      earn() { self.wide(1100); if (!calm.matches && hop <= 0) vh = Math.sqrt(6800 * clamp(cv.clientHeight * .16, 4, 34)); go(); return self; },
      look(x, y) { fixed = x == null ? null : [x, y]; self.follow(); return self; },
      follow() {
        const p = fixed || (o.follow === false ? null : mouse); if (!seen || (calm.matches && !fixed)) return;
        if (!p) { tx = AHEAD[0]; ty = AHEAD[1]; } else {
          box = box || el.getBoundingClientRect(); const dx = p[0] - box.left - box.width / 2, dy = box.top + box.height / 2 - p[1], d = Math.hypot(dx, dy) || 1, r = Math.min(1, d / (box.width * .9 + 60));
          tx = clamp(dx / d * r * .175 + .03, -.17, .18); ty = clamp(dy / d * r * .31, -.31, .31);
        }
        if (!near(tx, s.x) || !near(ty, s.y)) go();
      },
      moved() { box = null; },
      rest() { clearTimeout(idle); if (!seen || document.hidden || calm.matches) return; idle = setTimeout(() => { self.blink(); self.rest(); }, 3500 + Math.random() * 4500); },
      get busy() { return busy; }, set busy(b) { busy = !!b; if (!busy) goal = front(s.a + PI); go(); },
      get seen() { return seen; },
      remove() { io.disconnect(); ro.disconnect(); live.delete(self); awake.delete(tick); clearTimeout(idle); clearTimeout(back); removeEventListener('scroll', onScroll); cv.remove(); delete el._coin; }
    };
    const io = new IntersectionObserver(l => { const e = l.at(-1);
      if (e.isIntersecting && !near_) { near_ = true; size(); Promise.all([load('turn.webp'), load('eye.webp')]).then(() => { draw(); go(); }); }
      const now = e.isIntersecting && e.intersectionRatio > 0 && e.boundingClientRect.bottom > 0 && e.boundingClientRect.top < innerHeight; box = null;
      if (now !== seen) { seen = now; seen ? live.add(self) : live.delete(self); self.rest(); if (seen) go(); }
    }, { rootMargin: '300px', threshold: [0, .01, .3, .6, 1] }); io.observe(cv);
    const ro = new ResizeObserver(() => near_ && size()); ro.observe(el);

    /* a hand on it */
    if (o.tap !== false) {
      const inside = el.closest('a,button,[role=button]'); el.style.touchAction = 'pan-y'; el.style.userSelect = 'none'; cv.style.cursor = 'grab';
      if (!inside) { el.tabIndex = 0; el.setAttribute('role', 'button'); if (!el.hasAttribute('aria-label')) el.setAttribute('aria-label', 'Flip the coin'); el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); self.flip(); } }); }
      el.addEventListener('pointerdown', e => { if (e.button) return; clearTimeout(back); held = { x: e.clientX, x0: e.clientX, t: e.timeStamp, v: 0, d: 0, w: cv.clientWidth }; });
      el.addEventListener('pointermove', e => {
        if (!held) return; const dx = e.clientX - held.x, dt = Math.max(1, e.timeStamp - held.t) / 1000; held.d = Math.max(held.d, Math.abs(e.clientX - held.x0)); if (held.d < 5) return;
        if (!held.on) { held.on = 1; try { el.setPointerCapture(e.pointerId); } catch {} cv.style.cursor = 'grabbing'; }
        const da = dx / held.w * 2.6; s.a += da; goal = s.a; held.v = held.v * .6 + da / dt * .4; held.x = e.clientX; held.t = e.timeStamp; go();
      });
      const drop = e => { if (!held) return; const h = held; held = null; cv.style.cursor = 'grab'; if (!h.on) { goal = front(s.a); if (e.type === 'pointerup' && !inside) self.flip(); return; } if (e.timeStamp - h.t > 90) h.v = 0; s.v = clamp(h.v, -40, 40); goal = front(s.a + s.v * .42); go(); };
      el.addEventListener('pointerup', drop); el.addEventListener('pointercancel', drop);
    }
    /* the page is a hand too */
    let sy = scrollY; const onScroll = () => { const d = scrollY - sy; sy = scrollY; if (!seen) return; goal += clamp(d, -240, 240) * .011; clearTimeout(rolling); rolling = setTimeout(() => { rolling = 0; goal = front(goal); go(); }, 130); go(); };
    if (o.scroll) addEventListener('scroll', onScroll, { passive: true });
    return el._coin = self;
  }

  /* ---- the same coin, drawn. Fewer parts the smaller it gets */
  Coin.icon = (size = 20) => {
    const big = size >= 28, mid = size >= 19, w = Math.max(.7, 13 / size);
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 32 32" fill="none" aria-hidden="true">` +
      '<path fill="#C97300" d="M15.3 1h2.3C25.4 1 31.4 7.7 31.4 16s-6 15-13.8 15h-2.3z"/><circle cx="15.3" cy="16" r="15" fill="#C97300"/>' +
      (big ? '<path stroke="#8A4A00" stroke-width=".9" d="M25.8 5.8h1.5M28 9.3h1.4M29.2 12.6h1.3M29.5 16h1.4M29.2 19.4h1.3M28 22.7h1.4M25.8 26.2h1.5"/>' : '') +
      `<circle cx="15.1" cy="16" r="${(14.8 - w).toFixed(2)}" fill="#FECC15"/>` +
      (big ? '<circle cx="15.1" cy="16" r="12.2" stroke="#F0A800" stroke-width=".9"/>' : '') +
      (mid ? '<path stroke="#FFF3B8" stroke-width="1.4" stroke-linecap="round" d="M4.6 9.6A12.3 12.3 0 0 1 10.6 4.5"/>' : '') +
      `<ellipse cx="15.1" cy="16" rx="8" ry="11" fill="#0A0A0A"/><ellipse cx="15.3" cy="16" rx="${mid ? 6.7 : 6.3}" ry="${mid ? 9.7 : 9.3}" fill="#fff"/>` +
      `<ellipse cx="16.6" cy="15.6" rx="4" ry="4.5" fill="#0A0A0A"/>` + (mid ? '<path fill="#fff" d="M17.8 11.6q.3 2.1 2.4 2.4q-2.1 .3-2.4 2.4q-.3-2.1-2.4-2.4q2.1-.3 2.4-2.4z"/>' : '<circle cx="17.9" cy="13.9" r="1.450" fill="#fff"/>') + '</svg>';
  };

  /* ---- a pile. pile.set(n) and coins drop in or hop out, 0 to 40. Nothing runs once they lie still */
  Coin.pile = (cv, o = {}) => {
    if (cv._pile) return cv._pile;
    const g = cv.getContext('2d'), CP = 176, ux = 1.72, slots = [], EL = 48 * PI / 180, SE = Math.sin(EL), CE = Math.cos(EL); let W = 0, H = 0, mid = 0, foot = 1, R = 0, dpr = 1, seen = false, want = 0, next = 0, clock = 0, shade = null; const on = [];
    const rnd = i => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
    [[0, 0, 0], [ux / 2, .42, .3], [-.2, -.1, 0], [.3, .2, .2], [0, 0, 0]].forEach(([ox, od], l) => { const rows = [3, 2, 2, 1, 1][l], half = [3, 2.5, 2, 1.5, 1][l]; for (let r = -rows; r <= rows; r++) for (let c = -half; c <= half; c++) {
      const i = slots.length, x = c * ux + (r & 1 ? ux / 2 : 0) * (l % 2 ? -1 : 1) + (rnd(i) - .5) * .34, d = r * 1.12 + od * .3 + (rnd(i + 90) - .5) * .24, far = Math.hypot(x * .82, d * 1.25); if (far > [3.7, 2.9, 2.3, 1.6, .9][l]) continue;
      slots.push({ x, y: -d * SE - l * .47 * CE - (l ? .04 : 0), key: l * .47 * SE - d * CE, cost: far + l * .82, tilt: (rnd(i + 7) - .5) * .5, k: Math.floor(rnd(i + 31) * 8) });
    } });
    slots.sort((a, b) => a.cost - b.cost); slots.length = Math.min(40, slots.length); slots.forEach((s, i) => { if (i < 3) s.k = [0, 1, 3][i]; else if (s.k === slots[i - 1].k) s.k = (s.k + 3) % 8; if (s.cost > 2.9 && i % 6 === 0) s.k = 8 + i % 2; });
    const size = () => { const b = cv.clientWidth, h = cv.clientHeight; dpr = Math.min(2, devicePixelRatio || 1); W = b * dpr; H = h * dpr; cv.width = W; cv.height = H; R = Math.min(W / 10.4, H / 7); shade = document.createElement('canvas'); shade.width = shade.height = 64; const q = shade.getContext('2d'), f = q.createRadialGradient(32, 32, 14, 32, 32, 32); f.addColorStop(0, 'rgba(120,52,0,.62)'); f.addColorStop(1, 'rgba(120,52,0,0)'); q.fillStyle = f; q.fillRect(0, 0, 64, 64); };
    const draw = () => {
      const im = got('pile.webp'); if (!im || !W) return; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); const by = H - R * (1.06 + foot), S = R * SPAN;
      on.slice().sort((a, b) => a.s.key - b.s.key).forEach(c => { const x = W / 2 + (c.s.x - mid) * R, y = by + (c.s.y - c.y) * R;
        if (c.y < 1.2) { g.globalCompositeOperation = 'source-atop'; g.globalAlpha = (1 - c.y / 1.2) * c.k; g.drawImage(shade, x - R * 1.2, y - R * .78, R * 2.6, R * 2.1); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }   /* shade falls on coins, never on the page */
        g.setTransform(c.k, 0, 0, c.k, x, y); g.rotate(c.s.tilt * .3 + c.r); g.drawImage(im, c.s.k % 5 * CP, (c.s.k / 5 | 0) * CP, CP, CP, -S / 2, -S / 2, S, S); g.setTransform(1, 0, 0, 1, 0, 0); });
    };
    const middle = () => want ? slots.slice(0, want).reduce((a, s) => a + s.x, 0) / want : mid, low = () => want ? Math.max(...slots.slice(0, want).map(s => s.y)) : foot;
    const tick = dt => {
      clock += dt; let more = false; const gap = Math.max(.02, .075 - Math.abs(want - on.length) * .0016);
      if (on.length < want && clock >= next) { const s = slots[on.length]; on.push({ s, y: (H / R) + 1 + s.y, v: 0, r: (rnd(on.length) - .5) * .9, k: 1, in: 1 }); next = clock + gap; }
      for (let i = on.length - 1; i >= 0; i--) { const c = on[i];
        if (i >= want) { if (!c.out) { c.out = 1; c.v = 9 + rnd(i) * 3; } c.y += c.v * dt; c.v -= 26 * dt; c.k -= dt * 4.6; if (c.k <= .02) on.splice(i, 1); more = true; continue; }
        if (c.out) { c.out = 0; } c.k = Math.min(1, c.k + dt * 8);
        if (c.y > 0 || c.v) { c.v -= 62 * dt; c.y += c.v * dt; c.r *= 1 - Math.min(1, dt * 7);
          if (c.y <= 0) { const hit = -c.v; c.y = 0; c.v = hit > 2.2 ? hit * .27 : 0; if (c.in) { c.in = 0; on.forEach(b => { if (b !== c && !b.v && !b.y) { const f = 1.7 - Math.hypot(b.s.x - c.s.x, b.s.y - c.s.y); if (f > 0) b.v = f * hit * .055; } }); cv.dispatchEvent(new CustomEvent('coinland', { bubbles: true })); } if (!c.v) c.r = 0; }
          more = true; } }
      const m = middle(); f = low(), e = Math.min(1, dt * 7); mid += (m - mid) * e; foot += (f - foot) * e; if (Math.abs(m - mid) + Math.abs(f - foot) > .004) more = true;
      draw(); return seen && (more || on.length !== want);
    };
    const go = () => { if (!got('pile.webp') || !W) return; if (calm.matches) { on.length = 0; slots.slice(0, want).forEach(s => on.push({ s, y: 0, v: 0, r: 0, k: 1 })); mid = middle(); foot = low(); draw(); } else if (seen) wake(tick); };
    const io = new IntersectionObserver(l => { seen = l.at(-1).isIntersecting; if (seen) { if (!W) size(); load('pile.webp').then(go); go(); } }, { rootMargin: '120px' }); io.observe(cv);
    new ResizeObserver(() => { if (W) { size(); draw(); } }).observe(cv);
    return cv._pile = { max: slots.length, get n() { return want; }, set(n) { want = clamp(Math.round(n), 0, slots.length); go(); return this; } };
  };

  /* ---- a number that rolls, next to its coin. The coin winks when it goes down and lights up when it goes up */
  Coin.count = (el, from, to, o = {}) => {
    let c = el._count;
    if (!c) {
      el.textContent = ''; el.style.cssText += ';display:inline-flex;align-items:center;gap:.18em;line-height:1;white-space:nowrap'; el.setAttribute('role', 'img');
      const spot = make('span', 'display:block;width:1em;height:1em;flex:none', el), row = make('span', 'display:flex;letter-spacing:0;font-variant-numeric:tabular-nums', el); row.setAttribute('aria-hidden', 'true'); c = el._count = { coin: o.coin === false ? spot.remove() : Coin(spot, { tap: false }), row, n: from ?? 0 };
    }
    const a = from ?? c.n, up = to >= a, A = String(Math.abs(Math.round(a))), Bt = String(Math.abs(Math.round(to))), len = Math.max(A.length, Bt.length); c.n = to; el.setAttribute('aria-label', Math.round(to).toLocaleString('en') + ' credits');
    c.row.textContent = '';
    for (let i = 0; i < len; i++) {
      const p = len - 1 - i, was = +(A[A.length - 1 - p] || 0), is = +(Bt[Bt.length - 1 - p] || 0), blank = p >= Bt.length;
      if (p >= Bt.length && calm.matches) continue;
      const slot = make('span', 'display:block;height:1.1em;overflow:hidden;width:.65em;text-align:center', c.row), reel = make('span', 'display:block;will-change:transform', slot);
      const start = up ? was : was + 10, end = up ? is + (is < was || (p < 1 && a !== to && is <= was) ? 10 : 0) : is + (is > was ? 0 : 10);
      for (let d = 0; d < 20; d++) make('span', 'display:block;height:1.1em;line-height:1.1em' + (((p >= A.length && d === start) || (blank && d === end)) && d % 10 === 0 ? ';opacity:0' : ''), reel).textContent = d % 10;
      const y = d => `translateY(${-d * 5}%)`; reel.style.transform = y(end);
      const m = calm.matches || start === end ? 0 : reel.animate([{ transform: y(start) }, { transform: y(end) }], { duration: 520 + p * 110, easing: 'cubic-bezier(.2,.9,.25,1)' }); 
      if (m) m.onfinish = () => { reel.style.willChange = ''; if (blank) slot.remove(); }; else { reel.style.willChange = ''; if (blank) slot.remove(); }
      if (p && p % 3 === 0 && !blank) make('span', 'display:block;height:1.1em;line-height:1.1em', c.row).textContent = ',';
    }
    if (c.coin && a !== to) up ? c.coin.earn() : c.coin.spend();
    return c;
  };
  window.Coin = Coin;
})();
