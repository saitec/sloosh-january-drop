/* Something to do while a film is being made. One dog, one button: jump the cans, take the coins. */
import { $, calm, store, url } from '../../js/lib.js';
const pics = {}; const pic = k => pics[k] ??= Object.assign(new Image(), { src: url(`../kit/critters/${k}.webp`) });
export function game(box, { onend } = {}) {
  box.innerHTML = `<canvas role="img" aria-label="A dog that runs. Press space to jump."></canvas><p class="st-g-w" role="status"></p>`; const c = $('canvas', box), x = c.getContext('2d'), w = $('p', box); pic('dog-go'); pic('dog-wow'); pic('dog');
  let W = 0, H = 0, on = false, over = false, y = 0, v = 0, t = 0, sp = 0, got = 0, far = 0, things = [], raf = 0, last = 0, best = store.get('dog', 0), next = 0, gone = false, seen = true;
  const size = () => { const d = Math.min(2, devicePixelRatio || 1); W = c.clientWidth; H = c.clientHeight; c.width = W * d; c.height = H * d; x.setTransform(d, 0, 0, d, 0, 0); paint(); };
  const D = () => Math.min(120, H * .34), floor = () => H - Math.max(18, H * .1);
  const say = t => { w.textContent = t; };
  const reset = () => { on = true; over = false; y = v = t = far = got = 0; sp = Math.max(230, W * .36); things = []; next = 1.1; say(''); last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(step); };
  const jump = () => { if (!on) return reset(); if (y === 0) v = Math.sqrt(2 * 2300 * H * .4); };
  const coin = (a, b, r) => { x.fillStyle = '#C97300'; x.beginPath(); x.arc(a + r * .16, b, r, 0, 7); x.fill(); x.fillStyle = '#FECC15'; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.ellipse(a, b, r * .45, r * .66, 0, 0, 7); x.fill(); x.fillStyle = '#0A0A0A'; x.beginPath(); x.arc(a + r * .1, b, r * .26, 0, 7); x.fill(); };
  function step(n) {
    if (gone || !on) return; const dt = Math.min(.034, (n - last) / 1000); last = n; if (!seen) { raf = requestAnimationFrame(step); return; } t += dt; far += sp * dt; sp += dt * 7; v -= 2300 * dt; y = Math.max(0, y + v * dt); if (y === 0) v = 0; next -= dt; const d = D(), X = W * .13;
    if (next <= 0) { const h = d * (.36 + Math.random() * .3); things.push({ x: W + 40, w: d * .3, h }); if (Math.random() < .75) things.push({ x: W + 40 + d * .15, coin: 1, b: h + d * .75 }); else things.push({ x: W + 40 + sp * .55, coin: 1, b: d * .35 }); next = 1.05 + Math.random() * .75; }
    for (const o of things) { o.x -= sp * dt; if (o.coin) { if (!o.got && Math.abs(o.x - (X + d * .5)) < d * .5 && Math.abs(o.b - (y + d * .4)) < d * .5) { o.got = 1; got++; } } else if (o.x < X + d * .78 && o.x + o.w > X + d * .24 && y < o.h * .82) return end(); }
    things = things.filter(o => o.x > -60 && !o.got); paint(); raf = requestAnimationFrame(step);
  }
  function end() { on = false; over = true; best = Math.max(best, got); store.set('dog', best); say(`${got ? `${got} ${got > 1 ? 'coins' : 'coin'}.` : 'Ouch.'} Best ${best}. Press to go again.`); paint(); onend?.(); }
  function paint() {
    x.clearRect(0, 0, W, H); const f = floor(), d = D(), X = W * .13, ink = getComputedStyle(c).color; x.fillStyle = ink; x.fillRect(0, f, W, 4); for (let i = 0; i < 7; i++) { const a = W - ((far * 1 + i * W / 6) % (W + 60)); x.fillRect(a, f + 11, 26, 3); }
    for (const o of things) if (o.coin) coin(o.x, f - o.b, d * .15); else { x.beginPath(); x.roundRect(o.x, f - o.h, o.w, o.h + 2, [d * .06, d * .06, 0, 0]); x.fillStyle = ink; x.fill(); x.fillStyle = getComputedStyle(c).getPropertyValue('--muted-foreground'); x.fillRect(o.x, f - o.h * .66, o.w, o.h * .3); }
    const p = pic(over ? 'dog-wow' : on ? 'dog-go' : 'dog'); if (p.complete && p.naturalWidth) { const h = over || !on ? d : d * .86, ww = h * p.naturalWidth / p.naturalHeight, bob = on && !y && !calm.matches ? Math.abs(Math.sin(t * 15)) * d * .06 : 0; x.save(); x.translate(X + ww / 2, f - y - bob - h / 2 + 3); if (on) x.rotate(y ? -v / 6500 : Math.sin(t * 15) * .03); x.drawImage(p, -ww / 2, -h / 2, ww, h); x.restore(); } else p.onload = paint;
    if (on || got) { x.font = `800 ${Math.min(96, H * .3)}px Outfit`; x.letterSpacing = '-4px'; x.textAlign = 'right'; x.fillText(got, W - 20, Math.min(96, H * .3) * .9 + 8); }
  }
  const key = e => { if (e.repeat || !/^( |ArrowUp)$/.test(e.key) || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || document.querySelector('dialog[open]') || e.target.closest?.('button,a') && !box.contains(e.target)) return; e.preventDefault(); jump(); }, tap = e => { e.preventDefault(); jump(); };
  addEventListener('keydown', key); box.addEventListener('pointerdown', tap); const ro = new ResizeObserver(size); ro.observe(c); const io = new IntersectionObserver(e => { seen = e.at(-1).isIntersecting; }); io.observe(c); say(matchMedia('(pointer:coarse)').matches ? 'Tap to jump.' : 'Press space to jump.'); document.fonts?.ready.then(() => gone || paint());
  return { get on() { return on; }, stop: () => { gone = true; cancelAnimationFrame(raf); removeEventListener('keydown', key); ro.disconnect(); io.disconnect(); } };
}
