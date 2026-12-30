/* The Sloosh coin. A real 3D model drawn as SVG with Zdog (MIT, zzz.dog). It rests on the sparkle; the S from the wordmark is on the back.
   Coin(el)            a live coin: drag to spin, click to flip, turns by itself now and then, only while on screen
   Coin(el, { scroll: true })  the page turns it: scroll down and it twirls forward, scroll up and it comes back, stop and it lands on a side
   Coin(el, { busy: true })    never stops turning, for while something is being made
   Coin.frame(angle)   one still as SVG text. tools/coin.cjs uses it to make img/coin.svg and img/coin-strip.svg */
(() => {
  const PI = Math.PI, REST = .5 + Math.PI, D = 100, L = 15, Y = '#FECC15', HI = '#FFE070', LIP = '#AF8705', DEEP = '#7A5C00', INK = '#0A0A0A';
  const S = [{move:{x:-7.58,y:26.72}},{bezier:[{x:-8.87,y:27.0},{x:-10.15,y:26.56},{x:-10.8,y:25.55}]},{bezier:[{x:-11.58,y:24.34},{x:-11.95,y:22.96},{x:-11.95,y:21.51}]},{line:{x:-11.97,y:6.03}},{line:{x:-8.43,y:4.79}},{line:{x:-6.17,y:4.0}},{line:{x:-3.29,y:3.09}},{line:{x:-1.13,y:2.43}},{line:{x:-1.12,y:13.71}},{bezier:[{x:-1.12,y:13.98},{x:-1.01,y:14.27},{x:-0.9,y:14.47}]},{bezier:[{x:0.08,y:14.66},{x:0.84,y:13.69},{x:0.84,y:12.76}]},{line:{x:0.83,y:3.76}},{bezier:[{x:0.83,y:3.13},{x:0.55,y:2.43},{x:0.02,y:2.05}]},{bezier:[{x:-0.74,y:1.5},{x:-1.61,y:1.15},{x:-2.46,y:0.75}]},{line:{x:-4.59,y:-0.23}},{bezier:[{x:-6.17,y:-0.95},{x:-7.74,y:-1.64},{x:-9.14,y:-2.6}]},{bezier:[{x:-11.03,y:-3.89},{x:-11.98,y:-6.08},{x:-11.98,y:-8.21}]},{line:{x:-11.97,y:-19.58}},{bezier:[{x:-11.97,y:-20.49},{x:-11.75,y:-21.26},{x:-11.41,y:-22.08}]},{bezier:[{x:-10.73,y:-23.7},{x:-9.46,y:-24.96},{x:-7.72,y:-25.76}]},{bezier:[{x:-6.14,y:-26.49},{x:-4.43,y:-26.92},{x:-2.62,y:-26.93}]},{line:{x:2.87,y:-26.99}},{bezier:[{x:4.45,y:-27.0},{x:6.0,y:-26.96},{x:7.52,y:-26.59}]},{bezier:[{x:9.3,y:-26.15},{x:10.74,y:-25.06},{x:11.3,y:-23.49}]},{bezier:[{x:11.52,y:-22.88},{x:11.71,y:-22.23},{x:11.71,y:-21.58}]},{line:{x:11.72,y:-12.8}},{line:{x:7.51,y:-12.2}},{line:{x:2.84,y:-11.42}},{line:{x:0.84,y:-11.05}},{line:{x:0.84,y:-19.11}},{bezier:[{x:0.84,y:-19.44},{x:0.72,y:-19.83},{x:0.48,y:-20.04}]},{bezier:[{x:0.21,y:-20.26},{x:-0.27,y:-20.22},{x:-0.53,y:-20.04}]},{bezier:[{x:-0.91,y:-19.79},{x:-1.09,y:-19.39},{x:-1.09,y:-18.95}]},{line:{x:-1.07,y:-12.51}},{bezier:[{x:-1.07,y:-11.39},{x:-0.38,y:-10.62},{x:0.65,y:-10.08}]},{line:{x:5.32,y:-7.65}},{bezier:[{x:6.67,y:-6.95},{x:7.91,y:-6.25},{x:9.11,y:-5.35}]},{bezier:[{x:10.83,y:-4.07},{x:11.94,y:-2.29},{x:11.95,y:-0.22}]},{line:{x:11.97,y:9.49}},{bezier:[{x:11.98,y:11.01},{x:11.63,y:12.47},{x:11.02,y:13.85}]},{bezier:[{x:9.66,y:16.98},{x:6.54,y:19.34},{x:3.4,y:21.09}]},{line:{x:-4.06,y:25.26}},{bezier:[{x:-5.18,y:25.88},{x:-6.25,y:26.44},{x:-7.58,y:26.72}]},{line:{x:-7.58,y:26.72}}];
  const R = 33, W = 8.6, STAR = [{ move: { x: 0, y: -R } }, { bezier: [{ x: 2.6, y: -W - 7 }, { x: W + 7, y: -2.6 }, { x: R, y: 0 }] }, { bezier: [{ x: W + 7, y: 2.6 }, { x: 2.6, y: W + 7 }, { x: 0, y: R }] }, { bezier: [{ x: -2.6, y: W + 7 }, { x: -W - 7, y: 2.6 }, { x: -R, y: 0 }] }, { bezier: [{ x: -W - 7, y: -2.6 }, { x: -2.6, y: -W - 7 }, { x: 0, y: -R }] }];
  const NS = 'http://www.w3.org/2000/svg', calm = matchMedia('(prefers-reduced-motion: reduce)');

  function model(svg) {
    const Z = window.Zdog, ill = new Z.Illustration({ element: svg, resize: false }), g = new Z.Group({ addTo: ill });
    new Z.Cylinder({ addTo: g, diameter: D, length: L, stroke: false, color: LIP, frontFace: LIP, backface: LIP });
    const ridges = Array.from({ length: 48 }, (_, i) => { const a = i / 48 * 2 * PI, x = Math.cos(a) * D / 2, y = Math.sin(a) * D / 2; const r = new Z.Shape({ addTo: g, path: [{ x, y, z: -L / 2 + 2.4 }, { x, y, z: L / 2 - 2.4 }], stroke: 1.7, color: DEEP }); r.a = a; return r; });
    const faces = [0, PI].map(ry => {
      const f = new Z.Group({ addTo: g, rotate: { y: ry } }), z = L / 2, o = { addTo: f, backface: false, translate: { z } };
      return { ry, rim: new Z.Ellipse({ ...o, diameter: D, stroke: false, fill: true, color: Y }), ring: new Z.Ellipse({ ...o, diameter: D - 17, stroke: 2.6, fill: false, color: LIP }), s: new Z.Shape({ ...o, path: ry ? STAR : S, stroke: false, fill: true, color: INK }) };
    });
    svg.setAttribute('stroke-linecap', 'butt');
    return (ry, rx = -.14) => {
      ill.rotate.set({ x: rx, y: ry });
      ridges.forEach(r => { r.visible = Math.cos(r.a) * Math.sin(ry) * Math.cos(rx) + Math.sin(r.a) * Math.sin(rx) > .06; if (r.svgElement) r.svgElement.style.display = r.visible ? '' : 'none'; });
      /* flat shading: a face is a lighter yellow as it catches the light, just left of straight on */
      faces.forEach(f => { const up = Math.cos(ry + f.ry) > .02, lit = Math.cos(ry + f.ry + .35) > .965; f.rim.color = lit ? HI : Y; [f.rim, f.ring, f.s].forEach(p => { p.visible = up; if (p.svgElement) p.svgElement.style.display = up ? '' : 'none'; }); });
      ill.updateRenderGraph();
    };
  }
  const box = () => { const s = document.createElementNS(NS, 'svg'); s.setAttribute('width', 120); s.setAttribute('height', 120); s.setAttribute('viewBox', '-60 -60 120 120'); s.setAttribute('aria-hidden', 'true'); return s; };

  function Coin(el, o = {}) {
    if (el._coin || !window.Zdog) return el._coin;
    const svg = box(); el.prepend(svg); svg.setAttribute('viewBox', '-60 -60 120 120');
    const draw = model(svg); svg.setAttribute('viewBox', '-60 -60 120 120'); svg.removeAttribute('width'); svg.removeAttribute('height');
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
  Coin.frame = ry => { const s = box(); document.body.append(s); model(s)(ry); s.querySelectorAll('[style*="none"]').forEach(n => n.remove()); const h = s.innerHTML; s.remove(); return h.replace(/-?\d+\.\d{2,}/g, n => (+n).toFixed(1)); };
  Coin.REST = REST;
  window.Coin = Coin;
})();
