/* The Sloosh coin, on the Toy engine (toy.js). It rests on the sparkle; the S from the wordmark is on the back.
   Coin(el)            a live coin: drag to spin, click to flip, turns by itself now and then, only while on screen
   Coin(el, { scroll: true })  the page turns it: scroll down and it twirls forward, scroll up and it comes back, stop and it lands on a side
   Coin(el, { busy: true })    never stops turning, for while something is being made
   The flat pictures (img/coin.svg, img/coin-strip.svg) come from tools/coin-svg.js. */
(() => {
  const PI = Math.PI, REST = .5 + Math.PI, { C, node, tube, face, disc } = Toy, HI = C.hi, calm = Toy.calm;
  const S = 'M-7.58 26.72C-8.87 27 -10.15 26.56 -10.8 25.55C-11.58 24.34 -11.95 22.96 -11.95 21.51L-11.97 6.03L-8.43 4.79L-6.17 4L-3.29 3.09L-1.13 2.43L-1.12 13.71C-1.12 13.98 -1.01 14.27 -0.9 14.47C0.08 14.66 0.84 13.69 0.84 12.76L0.83 3.76C0.83 3.13 0.55 2.43 0.02 2.05C-0.74 1.5 -1.61 1.15 -2.46 0.75L-4.59 -0.23C-6.17 -0.95 -7.74 -1.64 -9.14 -2.6C-11.03 -3.89 -11.98 -6.08 -11.98 -8.21L-11.97 -19.58C-11.97 -20.49 -11.75 -21.26 -11.41 -22.08C-10.73 -23.7 -9.46 -24.96 -7.72 -25.76C-6.14 -26.49 -4.43 -26.92 -2.62 -26.93L2.87 -26.99C4.45 -27 6 -26.96 7.52 -26.59C9.3 -26.15 10.74 -25.06 11.3 -23.49C11.52 -22.88 11.71 -22.23 11.71 -21.58L11.72 -12.8L7.51 -12.2L2.84 -11.42L0.84 -11.05L0.84 -19.11C0.84 -19.44 0.72 -19.83 0.48 -20.04C0.21 -20.26 -0.27 -20.22 -0.53 -20.04C-0.91 -19.79 -1.09 -19.39 -1.09 -18.95L-1.07 -12.51C-1.07 -11.39 -0.38 -10.62 0.65 -10.08L5.32 -7.65C6.67 -6.95 7.91 -6.25 9.11 -5.35C10.83 -4.07 11.94 -2.29 11.95 -0.22L11.97 9.49C11.98 11.01 11.63 12.47 11.02 13.85C9.66 16.98 6.54 19.34 3.4 21.09L-4.06 25.26C-5.18 25.88 -6.25 26.44 -7.58 26.72L-7.58 26.72Z', STAR = 'M0 -33C2.6 -15.6 15.6 -2.6 33 0C15.6 2.6 2.6 15.6 0 33C-2.6 15.6 -15.6 2.6 -33 0C-15.6 -2.6 -2.6 -15.6 0 -33Z';
  function model(cv) {
    const g = cv.getContext('2d'), side = (d, y) => { const lit = face(disc(50), HI), dim = face(disc(50), C.y); return Object.assign(node({ at: [0, 0, 0], turn: [0, y, 0], flat: true }, node({ at: [0, 0, 7.5], flat: true }, dim, lit, face(disc(41.5), null, { line: C.lip, w: 2.6 }), face(d, C.ink))), { lit, y }); };
    const faces = [side(S, 0), side(STAR, PI)], root = node({ flat: true }, tube(50, 15, { side: C.lip, top: C.lip, rib: C.deep }, { ribs: 48 }), ...faces);
    const draw = (ry, rx = -.14) => { if (!g) return; const k = Math.min(devicePixelRatio || 1, 2), w = Math.max(8, Math.round((cv.clientWidth || 120) * k)); if (cv.width !== w || cv.height !== w) cv.width = cv.height = w; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, w);
      /* flat shading: a face is a lighter yellow as it catches the light, just left of straight on */
      faces.forEach(f => { f.lit.show = Math.cos(ry + f.y + .35) > .965; }); draw.at = [ry, rx]; Toy.draw(g, [w / 120, w / 2, w / 2], root, [rx, ry, 0]); };
    new ResizeObserver(() => draw.at && draw(...draw.at)).observe(cv); return draw;
  }

  function Coin(el, o = {}) {
    if (el._coin) return el._coin;
    const svg = document.createElement('canvas'); svg.setAttribute('aria-hidden', 'true'); el.prepend(svg);
    const draw = model(svg);
    let a = REST, v = 0, x = -.14, goal = REST, raf = 0, last = 0, held = null, seen = false, timer = 0, moved = 0;
    const spark = () => { el.classList.remove('lit'); void el.offsetWidth; el.classList.add('lit'); };
    const step = t => {
      const dt = Math.min(.032, (t - last) / 1000 || .016); last = t;
      if (!held) { v += ((goal - a) * (o.scroll ? 60 : 26) - v * (o.scroll ? 9 : 5.2)) * dt; a += v * dt; x += ((o.scroll ? Math.max(-.62, Math.min(.34, -.14 - v * .035)) : -.14) - x) * Math.min(1, dt * 6); }
      draw(a, x); if (o.scroll) svg.style.transform = `rotate(${Math.max(-16, Math.min(16, v * 1.1)).toFixed(2)}deg)`;
      if (!held && Math.abs(v) < .02 && Math.abs(goal - a) < .004) { a = goal; v = 0; raf = 0; return; }
      raf = seen ? requestAnimationFrame(step) : 0;
    };
    const go = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); } };
    const spin = (n = 2) => { goal += PI * n; if (calm.matches) { a = goal; v = 0; draw(a, x); return; } go(); setTimeout(spark, 620); };
    const wait = () => { clearTimeout(timer); if (o.scroll) return; if (seen && !calm.matches) timer = setTimeout(() => { if (!held && !document.hidden) spin(); wait(); }, o.busy ? 700 : 5200); };
    new IntersectionObserver(e => { const now = e.at(-1).isIntersecting; if (now === seen) return; seen = now; if (now) { if (raf === 0 && Math.abs(goal - a) > .004) go(); setTimeout(() => seen && spin(), 260); } wait(); }, { threshold: .4 }).observe(el);
    el.addEventListener('pointerdown', e => { if (e.button) return; held = { x: e.clientX, y: e.clientY, a, x0: x, t: e.timeStamp }; moved = 0; el.setPointerCapture(e.pointerId); v = 0; });
    el.addEventListener('pointermove', e => { if (!held) return; const k = PI / Math.max(80, el.clientWidth), na = held.a + (e.clientX - held.x) * k, dt = Math.max(1, e.timeStamp - held.t) / 1000; moved = Math.max(moved, Math.abs(e.clientX - held.x)); v = v * .5 + (na - a) / dt * .5; held.t = e.timeStamp; a = na; x = Math.max(-.6, Math.min(.6, held.x0 - (e.clientY - held.y) * k * .5)); if (calm.matches) draw(a, x); else go(); });
    const drop = () => { if (!held) return; held = null; if (moved < 5) { v = 0; a = Math.abs(a - goal) < .3 ? a : goal; spin(1); } else { v = Math.max(-26, Math.min(26, v)); goal = Math.round((a + v * .22 - REST) / PI) * PI + REST; if (calm.matches) { a = goal; v = 0; draw(a, x = -.14); } else { go(); setTimeout(spark, 700); } } wait(); };
    el.addEventListener('pointerup', drop); el.addEventListener('pointercancel', drop); el.addEventListener('lostpointercapture', drop);
    if (o.scroll && !calm.matches) {
      let y = scrollY, rest = 0, dir = 1; const land = () => { if (held) return; goal = Math.round((goal - REST) / PI + dir * .38) * PI + REST; if (seen) { go(); setTimeout(spark, 260); } };
      const turn = () => { if (!el.isConnected) { removeEventListener('scroll', turn); return; } const d = scrollY - y; y = scrollY; if (!seen || held || Math.abs(d) > 900) return; if (d) dir = Math.sign(d); goal += d * .022; go(); clearTimeout(rest); rest = setTimeout(land, 150); };
      addEventListener('scroll', turn, { passive: true });
    }
    draw(a, x);
    return el._coin = { spin, get angle() { return a; } };
  }
  Coin.REST = REST;
  window.Coin = Coin;
})();
