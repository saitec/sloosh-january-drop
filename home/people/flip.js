/* Stop motion for the animals that stand on a page. Pictures of the 3D sculpts, held and then cut, eight a second at most, on the same clock as the signs.
   const c = Flip(img)  ->  {pose(name), poke(), destroy()}     img is a still from kit/critters. It breathes, blinks, moves its tail, looks towards the pointer and minds being poked.
   Nothing is drawn between two pictures: no canvas, no 3D, no frame loop. One timer wakes for the next cut and sleeps again. */
const BEAT = 125;
/* width, height, and the spot each one stands on, so a new picture lands on the same paws. From kit/critters3d/bake/stills.py. */
const ROOT = { cat: [343, 363, 236.1, 350.6], 'cat-b': [307, 363, 200.6, 350.6], 'cat-blink': [190, 160, 60, 322.6], 'cat-down': [420, 313, 255.3, 300.6], 'cat-down-blink': [145, 132, -29.7, 233.6], 'cat-go': [382, 334, 194.2, 325.9], 'cat-go-blink': [146, 139, -62.8, 245.9], 'cat-go2': [379, 338, 192.6, 336], 'cat-rest': [362, 225, 182.3, 203.6], 'cat-settle': [351, 373, 162.1, 366.1], 'cat-settle-b': [335, 366, 146.8, 358.7], 'cat-settle-blink': [137, 134, -70.9, 177.1], 'cat-shy': [369, 356, 236.5, 343.5], 'cat-shy-blink': [168, 151, 11.5, 290.5], 'cat-turn': [234, 361, 106.2, 348.5], 'cat-up': [343, 355, 236.4, 342.8], 'cat-up-b': [307, 355, 200.7, 342.8], 'cat-up-blink': [197, 161, 92.4, 350.8], 'cat-wow': [278, 375, 165, 379.4], 'cat-wow-b': [264, 375, 150.6, 379.4], 'cat-wow-blink': [153, 141, 25, 373.4], dog: [319, 340, 150.1, 327.2], 'dog-b': [319, 339, 150.5, 326.2], 'dog-blink': [138, 124, -45.9, 290.2], 'dog-down': [370, 294, 172.8, 281.1], 'dog-down-b': [372, 294, 174.8, 281.1], 'dog-down-blink': [132, 112, -74.2, 213.1], 'dog-go': [342, 321, 168.4, 335.6], 'dog-go-blink': [132, 119, -52.6, 300.6], 'dog-go2': [316, 321, 137.2, 312.6], 'dog-rest': [348, 247, 166.3, 233.2], 'dog-settle': [323, 331, 137.8, 318.3], 'dog-settle-blink': [115, 111, -67.2, 249.3], 'dog-shy': [338, 328, 158, 315.1], 'dog-shy-blink': [123, 116, -75, 257.1], 'dog-turn': [319, 337, 168.7, 323.9], 'dog-up': [330, 332, 150.1, 319.3], 'dog-up-b': [330, 331, 150.4, 318.3], 'dog-up-blink': [128, 123, -34.9, 314.3], 'dog-wow': [250, 400, 122.2, 396.4], hen: [353, 330, 173.6, 326.4], 'hen-b': [350, 330, 170.6, 326.7], 'hen-blink': [106, 92, -16.4, 242.4] };
const FAMILY = { cat: { up: 'cat-up', down: 'cat-down', back: 'cat-turn', shy: 'cat-shy', wow: 'cat-wow' }, dog: { up: 'dog-up', down: 'dog-down', back: 'dog-turn', shy: 'dog-shy', wow: 'dog-wow' }, hen: {} };
const rnd = (a, b) => a + Math.random() * (b - a) | 0, all = new Set, nameOf = i => /critters\/([a-z0-9-]+)\.webp/.exec(i.getAttribute('src') || '')?.[1];
let px = null, py = null, moved = 0, timer = 0, wakeAt = 0, wired;
export const canFlip = i => { const n = nameOf(i); return n in ROOT && n.split('-')[0] in FAMILY; };
function plan() { let t = Infinity; for (const c of all) if (c._due < t && c._seen()) t = c._due; if (timer && t >= wakeAt) return; clearTimeout(timer); timer = 0; if (t < Infinity && !document.hidden) { wakeAt = t; timer = setTimeout(beat, Math.max(0, t - performance.now())); } }
function beat() { timer = 0; const now = performance.now(); for (const c of all) if (c._seen() && c._due <= now + 4) c._step(now); plan(); }
function wire() {
  wired = 1; const nudge = () => { const now = performance.now(); for (const c of all) c._look(now); plan(); };
  addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; px = e.clientX; py = e.clientY; const n = performance.now(); if (n - moved > BEAT) { moved = n; nudge(); } }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { px = null; nudge(); });
  document.addEventListener('visibilitychange', plan);
}
export function Flip(img) {
  let base = nameOf(img), cut, box, seen = false, gone, film = [], shown = '', second = 0, steps = 0, blinkAt = 0, lock = 0, pokes = 0, lastPoke = 0, mirror = 1, was = '';
  const pics = {}, clan = base.split('-')[0], kin = FAMILY[clan], src = img.src.replace(/[^/]+\.webp.*$/, '');
  const pic = k => { if (!(k in ROOT)) return null; let i = pics[k]; if (!i) { i = pics[k] = new Image; i.alt = ''; i.draggable = false; i.decoding = 'async'; i.src = src + k + '.webp'; i.ok = false; i.decode().then(() => { i.ok = true; }, () => {}); i.style.cssText = 'position:absolute;max-width:none;max-height:none;margin:0;padding:0;border:0;visibility:hidden'; put(k, i); box.append(i); } return i; };
  const put = (k, i) => { const a = ROOT[base], b = ROOT[k], pc = v => (v * 100).toFixed(3) + '%'; i.style.left = pc((a[2] - b[2]) / a[0]); i.style.top = pc((a[3] - b[3]) / a[1]); i.style.width = pc(b[0] / a[0]); i.style.height = pc(b[1] / a[1]); };
  /* right over the still, whatever the page does to it */
  function stand() {
    const s = getComputedStyle(img), p = ['Left', 'Top', 'Right', 'Bottom'].map(d => parseFloat(s['padding' + d]) || 0), w = img.offsetWidth - p[0] - p[2], h = img.offsetHeight - p[1] - p[3], l = img.offsetLeft + p[0], t = img.offsetTop + p[1], o = s.transformOrigin.split(' ').map(parseFloat), key = [l, t, w, h, s.transform, s.translate, s.rotate, s.scale, s.zIndex].join(); if (key === was) return; was = key;
    cut.style.cssText = `position:absolute;box-sizing:border-box;margin:0;padding:0;pointer-events:none;inset:auto;left:${l}px;top:${t}px;width:${w}px;height:${h}px;max-width:none;max-height:none;z-index:${s.zIndex};transform:${s.transform};translate:${s.translate};rotate:${s.rotate};scale:${s.scale};transform-origin:${o[0] - p[0]}px ${o[1] - p[1]}px`;
    mirror = /^matrix\(-/.test(s.transform) || s.scale.startsWith('-') ? -1 : 1;
  }
  function show(k, { x = 0, y = 0, r = 0, sx = 1, sy = 1, f = 0, shut = 0 } = {}) {
    if (!pic(k)?.ok) k = shown || base; const lid = shut ? pic(k + '-blink') : null;
    for (const n in pics) pics[n].style.visibility = n === k || (lid && lid.ok && n === k + '-blink') ? 'visible' : 'hidden';
    if (lid) box.append(lid);
    const a = ROOT[base]; box.style.transformOrigin = `${a[2] / a[0] * 100}% ${a[3] / a[1] * 100}%`; box.style.transform = x || y || r || f || sx !== 1 || sy !== 1 ? `translate(${x * 100}%,${y * 100}%) rotate(${r}deg) scale(${f ? -sx : sx},${sy})` : ''; shown = k; stand();
  }
  /* which way is the pointer, seen from its eyes */
  function towards() {
    if (px == null || !kin.up || /rest|go|settle|wow/.test(base)) return base; const b = img.getBoundingClientRect(), x = (px - b.left - b.width / 2) / b.width * mirror, y = (py - b.top - b.height * .3) / b.height;
    if (x < -.45) return kin.back; if (y < -.45) return kin.up; if (y > .55) return kin.down; return x > .45 ? kin.shy : clan;
  }
  /* standing up on its back legs must not cover the word above it */
  const tall = () => kin.wow && (/go/.test(base) || ROOT[kin.wow][3] - ROOT[base][3] > 70);
  const still = { rest: /rest/.test(base) };
  const api = {
    get name() { return base; },
    pose(n) { if (!(n in ROOT) || n === base) return api; base = n; still.rest = /rest/.test(n); for (const k in pics) put(k, pics[k]); shown = ''; film = []; second = 0; pic(n); api._due = 0; plan(); return api; },
    poke() {
      const now = performance.now(), n = pokes = now - lastPoke < 1600 ? pokes + 1 : 1, w = tall() ? kin.up : kin.wow || base, at = still.rest ? w : clan; lastPoke = now;
      film = n === 1 ? [[w, { y: -.09 }, 1], [w, {}, 5]] : n === 2 ? [[w, { y: -.2, sy: 1.05 }, 1], [w, { y: -.12, f: 1 }, 1], [w, { f: 1 }, 4]]
        : n === 3 ? [1, -1, 1, -1, 1].map(k => [kin.shy || base, { r: 5 * k }, 1]).concat([[kin.shy || base, {}, 6]])
        : n === 4 ? [[at, { sy: .84, sx: 1.08 }, 1], [w, { y: -.26, sy: 1.06 }, 1], [w, { y: -.42, f: 1 }, 1], [w, { y: -.42 }, 1], [w, { y: -.24, f: 1 }, 1], [at, { sy: .82, sx: 1.1 }, 1], [at, {}, 5]] : [[kin.down || base, {}, 14]];
      if (still.rest) film.push([base, { sy: .88, sx: 1.05 }, 1], [base, { sy: 1.03 }, 1]); if (n > 4) pokes = 0; api._due = 0; plan(); return api;
    },
    destroy() { gone = true; all.delete(api); io.disconnect(); ro.disconnect(); cut?.remove(); img.style.removeProperty('object-position'); },
    _due: Infinity, _seen: () => seen && !gone && !!cut,
    _look(now) { if (film.length || !cut || towards() === (shown || '').replace(/-b$/, '')) return; api._due = Math.min(api._due, Math.max(now, lock)); },
    _step(now) {
      const next = b => { api._due = now + b * BEAT; };
      if (film.length) { const [k, o, b] = film.shift(); show(k, o); return next(b); }
      const p = towards(); if (p !== (shown || base).replace(/-b$|2$/, '')) { second = 0; lock = now + BEAT * 3; show(p); return next(6); }
      if (now >= blinkAt && ROOT[p + '-blink']) { blinkAt = now + rnd(16, 44) * BEAT; show(p, { shut: 1 }); return next(1); }
      if (ROOT[p + '2']) { steps = (steps + 1) % 11; second = steps < 8 && steps % 2; show(second ? p + '2' : p, { y: steps < 8 && steps % 2 ? -.03 : 0 }); return next(steps < 8 ? 2 : 5); }
      second = !second; if (ROOT[p + '-b']) show(second ? p + '-b' : p); else show(p, { sy: second ? 1.03 : 1 }); next(still.rest ? 9 : rnd(4, 9));
    }
  };
  const io = new IntersectionObserver(es => { seen = es.at(-1).isIntersecting; if (seen) build(); plan(); }, { rootMargin: '60px' }), ro = new ResizeObserver(() => { if (cut) stand(); });
  async function build() {
    if (cut || gone || !img.offsetWidth) return; const s = getComputedStyle(img); if (s.objectFit === 'contain' && Math.abs(img.offsetWidth / img.offsetHeight / (ROOT[base][0] / ROOT[base][1]) - 1) > .02) return;
    cut = document.createElement('span'); cut.className = 'critter-live'; cut.setAttribute('aria-hidden', 'true'); box = document.createElement('span'); box.style.cssText = 'position:absolute;inset:0;display:block'; cut.append(box); stand();
    const first = pic(base); await first.decode().catch(() => {}); if (gone) return; img.after(cut); show(base); img.style.setProperty('object-position', '-99999px 0', 'important'); blinkAt = performance.now() + rnd(8, 26) * BEAT; api._due = performance.now() + rnd(3, 8) * BEAT; plan();
    /* the rest of its pictures come once the page has nothing better to do */
    setTimeout(() => { if (gone) return; for (const k of [base + '-b', base + '-blink', base + '2', tall() ? kin.up : kin.wow, ...(still.rest || !matchMedia('(hover:hover)').matches || /go|settle|wow/.test(base) ? [] : [clan, kin.up, kin.down, kin.back])]) if (k) pic(k); }, 900);
  }
  if (!wired) wire(); all.add(api); io.observe(img); ro.observe(img); return api;
}
