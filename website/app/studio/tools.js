/* Seven things to do to one picture. #studio/image?tool=erase&on=<item>. The picture is really changed, on a canvas, in the page. */
import { $, $$, esc, icon, button, credits, toast, critter } from '../../js/lib.js';
import { PLANS } from '../../data/plans.js';
import { empty, picks, press, chooseFiles, open, tile, S } from '../ui.js';
import * as mk from './make.js';
import { glyph, ratio, needs } from './models.js';

export const TOOLS = [['bigger', 'Make it bigger', 'big'], ['erase', 'Erase a bit', 'x'], ['change', 'Change a bit', 'pen'], ['cut', 'Cut it out', 'crop'], ['extend', 'Stretch the edges', 'swap'], ['light', 'Move the light', 'eye'], ['move', 'Make it move', 'film']];
const ALSO = { upscale: 'bigger', 'remove-bg': 'cut', cutout: 'cut', resize: 'extend', expand: 'extend', relight: 'light', refine: 'change', animate: 'move', remove: 'erase' };
export const toolOf = n => { n = ALSO[n] || n; return TOOLS.some(t => t[0] === n) ? n : 'erase'; };
const BIG = { bigger: 'Bigger.', erase: 'Rub it out.', change: 'Not that. This.', cut: 'Cut it out.', extend: 'More room.', light: 'Move the light.' };
const COST = Math.ceil(PLANS.rate.picture);
const INK = { red: '#D8301F', blue: '#2F5FD0', green: '#2F9A4B', yellow: '#F5C400', pink: '#F07AAE', purple: '#7A45B8', orange: '#F07A1C', brown: '#7A4A28', teal: '#1C8C8C', gold: '#C99A2E', black: '#141414', white: '#F4F4F4', grey: '#8A8A8A', gray: '#8A8A8A' };
const LAMPS = [['sun', 'Sun', [255, 236, 200]], ['lamp', 'Lamp', [255, 176, 90]], ['moon', 'Moon', [150, 180, 255]], ['neon', 'Neon', [255, 90, 170]]];

/* ---------- pixels ---------- */
/* Fill a hole: the slow colour comes from its edges, the fine grain from the nearest matching patch. */
function heal(c, mask) {
  const k = Math.min(1, 260 / Math.max(c.width, c.height)), w = Math.max(8, c.width * k | 0), h = Math.max(8, c.height * k | 0), s = mk.canvas(w, h), sx = s.getContext('2d', { willReadFrequently: true }); sx.drawImage(c, 0, 0, w, h);
  const m = mk.canvas(w, h), mx = m.getContext('2d', { willReadFrequently: true }); mx.filter = 'blur(1.500px)'; mx.drawImage(mask, 0, 0, w, h); const P = sx.getImageData(0, 0, w, h), a = P.data, M = mx.getImageData(0, 0, w, h).data, hole = new Uint8Array(w * h); for (let i = 0; i < w * h; i++) hole[i] = M[i * 4 + 3] > 14;
  /* where to borrow grain: the shift whose surroundings look most like ours */
  let x0 = w, x1 = 0, y0 = h, y1 = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (hole[y * w + x]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } if (x1 < x0) return c;
  const rim = []; for (let y = Math.max(0, y0 - 4); y <= Math.min(h - 1, y1 + 4); y += 2) for (let x = Math.max(0, x0 - 4); x <= Math.min(w - 1, x1 + 4); x += 2) if (!hole[y * w + x]) rim.push([x, y]);
  let best = null; for (let n = 0; n < 260; n++) { const dx = (Math.random() - .5) * w * 1.6 | 0, dy = (Math.random() - .5) * h * 1.6 | 0; if (x0 + dx < 0 || x1 + dx >= w || y0 + dy < 0 || y1 + dy >= h) continue; let bad = 0, e = 0, q = 0; for (let y = y0; y <= y1 && bad < 5; y += 3) for (let x = x0; x <= x1; x += 3) if (hole[y * w + x] && hole[(y + dy) * w + x + dx]) bad++; if (bad >= 5) continue; for (const [x, y] of rim) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const i = (y * w + x) * 4, j = (Y * w + X) * 4; e += Math.abs(a[i] - a[j]) + Math.abs(a[i + 1] - a[j + 1]) + Math.abs(a[i + 2] - a[j + 2]); q++; } if (q && (!best || e / q < best.e)) best = { e: e / q, dx, dy }; }
  /* peel inwards, then smooth */
  const left = hole.slice(); for (let guard = 0; guard < Math.max(w, h); guard++) { const ring = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (!left[i]) continue; let R = 0, G = 0, B = 0, n = 0; for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) { const X = x + u, Y = y + v; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const j = Y * w + X; if (left[j]) continue; R += a[j * 4]; G += a[j * 4 + 1]; B += a[j * 4 + 2]; n++; } if (n) ring.push([i, R / n, G / n, B / n]); } if (!ring.length) break; for (const [i, R, G, B] of ring) { a[i * 4] = R; a[i * 4 + 1] = G; a[i * 4 + 2] = B; left[i] = 0; } }
  for (let n = 0; n < 90; n++) for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; if (hole[i]) for (let z = 0; z < 3; z++) a[i * 4 + z] = (a[(i - 1) * 4 + z] + a[(i + 1) * 4 + z] + a[(i - w) * 4 + z] + a[(i + w) * 4 + z]) / 4; }
  sx.putImageData(P, 0, 0);
  const W = c.width, H = c.height, base = mk.canvas(W, H), bx = base.getContext('2d', { willReadFrequently: true }); bx.imageSmoothingQuality = 'high'; bx.drawImage(s, 0, 0, W, H);
  if (best) { const sh = mk.canvas(W, H), hx = sh.getContext('2d', { willReadFrequently: true }), DX = Math.round(best.dx / k), DY = Math.round(best.dy / k); hx.drawImage(c, -DX, -DY); const sharp = hx.getImageData(0, 0, W, H).data; const bl = mk.canvas(W, H), lx = bl.getContext('2d', { willReadFrequently: true }); lx.filter = `blur(${Math.max(W, H) / 110}px)`; lx.drawImage(sh, 0, 0); const soft = lx.getImageData(0, 0, W, H).data, D = bx.getImageData(0, 0, W, H), b = D.data; for (let i = 0; i < b.length; i += 4) if (sharp[i + 3] > 250 && soft[i + 3] > 250) for (let z = 0; z < 3; z++) b[i + z] += sharp[i + z] - soft[i + z]; bx.putImageData(D, 0, 0); }
  return over(c, base, mask, Math.max(W, H) / 160);
}
/* b shows through c where the mask is */
function over(c, b, mask, soft = 3) { const o = mk.canvas(c.width, c.height), x = o.getContext('2d'), t = mk.canvas(c.width, c.height), g = t.getContext('2d'); g.filter = `blur(${soft}px)`; g.drawImage(mask, 0, 0, t.width, t.height); g.filter = 'none'; g.drawImage(t, 0, 0); g.globalCompositeOperation = 'source-in'; g.drawImage(b, 0, 0); x.drawImage(c, 0, 0); x.drawImage(t, 0, 0); return o; }
function recolour(c, mask, words) {
  /* when the thing under the brush is clear, the paint stays inside it */
  { const t = mk.canvas(160, 160), g = t.getContext('2d', { willReadFrequently: true }), sum = () => { const p = g.getImageData(0, 0, 160, 160).data; let n = 0; for (let i = 3; i < p.length; i += 4) n += p[i]; return n; }; g.drawImage(mask, 0, 0, 160, 160); const all = sum(), thing = cutOut(c); g.globalCompositeOperation = 'destination-in'; g.drawImage(thing, 0, 0, 160, 160); const k = sum() / (all || 1); if (k > .2 && k < .97) { const m = mk.canvas(c.width, c.height), x = m.getContext('2d'); x.drawImage(mask, 0, 0); x.globalCompositeOperation = 'destination-in'; x.drawImage(thing, 0, 0); mask = m; } }
  const name = Object.keys(INK).find(k => new RegExp(`\\b${k}\\b`, 'i').test(words)), b = mk.canvas(c.width, c.height), x = b.getContext('2d');
  if (!name) { x.filter = 'hue-rotate(140deg) saturate(1.2) contrast(1.08)'; x.drawImage(c, 0, 0); return over(c, b, mask); }
  if (name === 'black' || name === 'white') { x.filter = name === 'black' ? 'grayscale(1) brightness(.32) contrast(1.1)' : 'grayscale(1) brightness(1.7) contrast(.75)'; x.drawImage(c, 0, 0); return over(c, b, mask); }
  x.drawImage(c, 0, 0); x.globalCompositeOperation = 'color'; x.fillStyle = INK[name]; x.fillRect(0, 0, b.width, b.height); x.globalCompositeOperation = 'soft-light'; x.globalAlpha = .4; x.fillRect(0, 0, b.width, b.height); return over(c, b, mask);
}
/* Everything the edge of the picture can reach without crossing a clear line is background. */
function cutOut(c) {
  const k = Math.min(1, 420 / Math.max(c.width, c.height)), w = c.width * k | 0, h = c.height * k | 0, s = mk.canvas(w, h), sx = s.getContext('2d', { willReadFrequently: true }); sx.filter = 'blur(.8px)'; sx.drawImage(c, 0, 0, w, h); const a = sx.getImageData(0, 0, w, h).data, out = new Uint8Array(w * h), q = [], edge = [];
  for (let x = 0; x < w; x++) edge.push(x, (h - 1) * w + x); for (let y = 0; y < h; y++) edge.push(y * w, y * w + w - 1); let step = 0; for (let i = 3; i < edge.length; i++) step += Math.abs(a[edge[i] * 4] - a[edge[i - 2] * 4]); const near = Math.min(20, 6 + step / edge.length * 1.6), mean = [0, 1, 2].map(z => edge.reduce((t, i) => t + a[i * 4 + z], 0) / edge.length), sd = Math.sqrt(edge.reduce((t, i) => t + [0, 1, 2].reduce((u, z) => u + (a[i * 4 + z] - mean[z]) ** 2, 0), 0) / edge.length), far = 42 + sd * 1.9;
  const off = i => Math.hypot(a[i * 4] - mean[0], a[i * 4 + 1] - mean[1], a[i * 4 + 2] - mean[2]); for (const i of edge) if (!out[i] && off(i) < far) { out[i] = 1; q.push(i); }
  while (q.length) { const i = q.pop(), x = i % w; for (const j of [x ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) { if (j < 0 || j >= w * h || out[j]) continue; if (Math.abs(a[i * 4] - a[j * 4]) + Math.abs(a[i * 4 + 1] - a[j * 4 + 1]) + Math.abs(a[i * 4 + 2] - a[j * 4 + 2]) < near * 1.7 && off(j) < far) { out[j] = 1; q.push(j); } } }
  /* a hair tighter than the line, so no old colour shows around it */
  for (let n = 0; n < 2; n++) { const was = out.slice(); for (let i = 0; i < w * h; i++) if (!was[i] && (was[i - 1] || was[i + 1] || was[i - w] || was[i + w])) out[i] = 1; }
  const m = sx.createImageData(w, h); for (let i = 0; i < w * h; i++) { m.data[i * 4 + 3] = out[i] ? 0 : 255; } sx.filter = 'none'; sx.putImageData(m, 0, 0); const o = mk.canvas(c.width, c.height), x = o.getContext('2d'), t = mk.canvas(c.width, c.height), g = t.getContext('2d'); g.imageSmoothingQuality = 'high'; g.filter = `blur(${Math.max(1, .7 / k)}px) contrast(1.6)`; g.drawImage(s, 0, 0, t.width, t.height); x.drawImage(c, 0, 0); x.globalCompositeOperation = 'destination-in'; x.drawImage(t, 0, 0); return o;
}
function light(c, { x: px, y: py, lamp, dark }) {
  const o = mk.canvas(c.width, c.height), x = o.getContext('2d'), rgb = LAMPS.find(l => l[0] === lamp)[2], R = Math.max(o.width, o.height) * .72; x.filter = `brightness(${1 - dark * .82}) saturate(${1 - dark * .3})`; x.drawImage(c, 0, 0); x.filter = 'none';
  const t = mk.canvas(c.width, c.height), g = t.getContext('2d'); g.filter = 'brightness(1.3) contrast(1.06)'; g.drawImage(c, 0, 0); g.filter = 'none'; g.globalCompositeOperation = 'multiply'; g.fillStyle = `rgb(${rgb})`; g.fillRect(0, 0, t.width, t.height); g.globalCompositeOperation = 'destination-in'; const q = g.createRadialGradient(px * t.width, py * t.height, 0, px * t.width, py * t.height, R); q.addColorStop(0, '#000'); q.addColorStop(.3, 'rgb(0 0 0/.85)'); q.addColorStop(1, 'rgb(0 0 0/0)'); g.fillStyle = q; g.fillRect(0, 0, t.width, t.height); x.drawImage(t, 0, 0); return o;
}
function enlarge(c, most) { const k = most / Math.max(c.width, c.height), o = mk.canvas(c.width * k, c.height * k), x = o.getContext('2d'); x.imageSmoothingQuality = 'high'; x.filter = 'contrast(1.05) saturate(1.04)'; x.drawImage(c, 0, 0, o.width, o.height); return o; }

/* ---------- the page ---------- */
export function render(el, want, id) {
  const name = toolOf(want), it = id && S.item(id), off = [];
  if (name === 'move' && it) { location.replace('#studio/video?on=' + id); return () => {}; }
  if (!it || it.film && it.kind !== 'image' || it.kind === 'audio') return pickOne(el, name, id && !it);
  let base = null, mask = null, strokes = [], brush = .07, words = '', size = '2K', shape = it.r > 1.2 ? '9:16' : '16:9', lamp = 'lamp', at = { x: .25, y: .25 }, dark = .6, job = null, under = '', gone = false, cur = { x: .5, y: .5 };
  const strip = `<nav class="a-tabs st-tools" aria-label="What to do">${TOOLS.map(([k, n]) => `<a href="#studio/image?tool=${k}&on=${id}"${k === name ? ' aria-current="page"' : ''}>${n}</a>`).join('')}</nav>`;
  el.innerHTML = `<div class="a-page st-tool"><div class="st-tool-h"><a class="a-back" href="#studio/image" aria-label="Back to pictures">${icon('back')}</a>${strip}</div><div class="st-tool-b"><div class="st-stage"><div class="st-cv" style="--r:${it.r || 1}"><canvas tabindex="0" aria-label="${esc(it.title)}"></canvas></div></div><aside class="st-side-t"></aside></div></div>`;
  $('.st-tools [aria-current]', el).scrollIntoView({ inline: 'center', block: 'nearest' }); const cv = $('canvas', el), wrap = $('.st-cv', el), side = $('aside', el), ctx = cv.getContext('2d'), paints = ['erase', 'change'].includes(name); wrap.dataset.tool = name;
  const slider = (k, label, v) => `<label class="sl" for="t-${k}"><span>${label}</span><span></span><span data-slot="slider" style="--v:${v}"><span data-slot="slider-track"><span data-slot="slider-range"></span></span><span data-slot="slider-thumb"></span><input type="range" id="t-${k}" min="0" max="1" step=".01" value="${v}"></span></label>`;
  const why = () => paints && !strokes.length ? 'Paint over it first.' : name === 'change' && !words.trim() ? 'Say what goes there.' : '';
  function panel() {
    if (gone) return; const j = job; let h = '', b = '';
    if (j && ['waiting', 'making'].includes(j.state)) { h = `<h1 class="t-head" tabindex="-1">${j.state === 'waiting' ? 'In line.' : j.late ? 'Still going.' : 'On it.'}</h1><div data-slot="progress" role="progressbar" aria-label="Working" aria-valuenow="${Math.round(j.p * 100)}"><div data-slot="progress-indicator" style="width:${j.p * 100}%;transform:none"></div></div>`; b = button('x', 'Stop', { variant: 'secondary', attrs: 'data-t="stop"' }); }
    else if (j?.state === 'failed') { h = '<h1 class="t-head" tabindex="-1">That broke.</h1><p class="t-body">Your credits are back.</p>'; b = button('again', 'Try again', { attrs: 'data-t="retry"' }) + button('pen', 'Change it first', { variant: 'secondary', attrs: 'data-t="again"' }); }
    else if (j?.state === 'done') { const n = j.made[0]; h = `<h1 class="t-head" tabindex="-1">There.</h1>${name === 'cut' ? picks([['none', 'See-through'], ['white', 'White'], ['yellow', 'Yellow']], under || 'none', 'under', 'Behind it') : ''}`; b = button('eye', 'Open it', { attrs: 'data-t="open"' }) + button('pen', 'Do more to it', { href: `#studio/image?tool=${name === 'bigger' ? 'light' : name}&on=${n.id}`, variant: 'secondary' }) + button('undo', 'Back to the old one', { variant: 'ghost', attrs: 'data-t="again"' }); }
    else {
      const px = s => { const k = (s === '4K' ? 3840 : 2048) / Math.max(base?.width || 1, base?.height || 1); return base ? `${Math.round(base.width * k)} × ${Math.round(base.height * k)}` : ''; };
      h = `<h1 class="t-head" tabindex="-1">${BIG[name]}</h1>` + ({
        bigger: () => `${picks([['2K', '2K'], ['4K', '4K']], size, 'size', 'How big')}<p class="t-title">${px(size)}</p>`,
        erase: () => slider('brush', 'Brush', brush * 5) + tail(), change: () => slider('brush', 'Brush', brush * 5) + tail() + `<input data-slot="input" data-h="lg" id="t-words" placeholder="A red one" aria-label="What goes there" value="${esc(words)}" maxlength="200" autocomplete="off">`,
        cut: () => '', extend: () => `<div class="st-shapes">${picks(['1:1', '4:5', '3:4', '9:16', '4:3', '3:2', '16:9', '21:9'].map(s => [s, glyph(s) + s]), shape, 'shape', 'New shape')}</div>`,
        light: () => picks(LAMPS.map(l => [l[0], l[1]]), lamp, 'lamp', 'Kind of light') + slider('dark', 'Darkness', dark)
      })[name]();
      const w = why(); b = `<p class="t-body st-why" role="status"></p><button type="button" data-slot="button" data-variant="default" data-size="lg" data-t="go"${w ? ' data-held aria-disabled="true"' : ''}>${icon(TOOLS.find(t => t[0] === name)[2])}<span>${TOOLS.find(t => t[0] === name)[1]}</span><b class="n">${S.signedIn() ? credits(COST) : ''}</b></button>`;
    }
    side.innerHTML = `<div class="st-side-c">${h}</div><div class="duo">${b}</div>`;
  }
  const tail = () => `<div class="st-tail">${button('undo', 'Undo', { variant: 'secondary', size: 'default', attrs: `data-t="undo"${strokes.length ? '' : ' disabled'}` })}${button('x', 'Clear', { variant: 'ghost', size: 'default', attrs: `data-t="clear"${strokes.length ? '' : ' disabled'}` })}</div>`;
  const redoMask = () => { const g = mask.getContext('2d'); g.clearRect(0, 0, mask.width, mask.height); g.lineCap = g.lineJoin = 'round'; for (const s of strokes) { g.lineWidth = s.w * Math.max(mask.width, mask.height); g.beginPath(); s.p.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x * mask.width, y * mask.height)); if (s.p.length === 1) g.lineTo(s.p[0][0] * mask.width + .1, s.p[0][1] * mask.height); g.stroke(); } };
  function paint() {
    if (!base) return; let r = base.width / base.height, src = base; if (name === 'extend') r = ratio(shape);
    if (name === 'extend') { const w = Math.max(base.width, base.height * r), h = w / r; cv.width = w; cv.height = h; ctx.fillStyle = '#262626'; ctx.fillRect(0, 0, w, h); ctx.drawImage(base, (w - base.width) / 2, (h - base.height) / 2); }
    else { if (name === 'light') src = light(base, { ...at, lamp, dark }); if (cv.width !== base.width || cv.height !== base.height) { cv.width = base.width; cv.height = base.height; } ctx.globalAlpha = 1; ctx.drawImage(src, 0, 0); }
    if (paints && strokes.length) { const t = mk.canvas(base.width, base.height), g = t.getContext('2d'); g.drawImage(mask, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#FECC15'; g.fillRect(0, 0, t.width, t.height); g.globalCompositeOperation = 'source-atop'; g.strokeStyle = '#0A0A0A'; const gap = Math.max(t.width, t.height) / 36; g.lineWidth = gap / 2.6; g.beginPath(); for (let i = -t.height; i < t.width; i += gap) { g.moveTo(i, t.height); g.lineTo(i + t.height, 0); } g.stroke(); ctx.globalAlpha = .62; ctx.drawImage(t, 0, 0); ctx.globalAlpha = 1; }
    if (name === 'light') { const R = Math.max(cv.width, cv.height) * .035; ctx.beginPath(); ctx.arc(at.x * cv.width, at.y * cv.height, R, 0, 7); ctx.fillStyle = '#FECC15'; ctx.fill(); ctx.lineWidth = R * .22; ctx.strokeStyle = '#0A0A0A'; ctx.stroke(); }
    if (paints && document.activeElement === cv && cv.matches(':focus-visible')) { ctx.beginPath(); ctx.arc(cur.x * cv.width, cur.y * cv.height, brush * Math.max(cv.width, cv.height) / 2, 0, 7); ctx.lineWidth = 3; ctx.strokeStyle = '#FECC15'; ctx.stroke(); }
    wrap.style.setProperty('--r', cv.width / cv.height);
  }
  /* pointing: painting, or carrying the light */
  const spot = e => { const r = cv.getBoundingClientRect(); return [Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)), Math.max(0, Math.min(1, (e.clientY - r.top) / r.height))]; }; let down = false;
  cv.addEventListener('pointerdown', e => { if (!base || job || !(paints || name === 'light')) return; down = true; cv.setPointerCapture(e.pointerId); const p = spot(e); if (paints) strokes.push({ w: brush, p: [p] }); else at = { x: p[0], y: p[1] }; if (paints) redoMask(); paint(); });
  cv.addEventListener('pointermove', e => { if (paints && !job) { const r = cv.getBoundingClientRect(); wrap.style.setProperty('--bx', e.clientX - r.left + 'px'); wrap.style.setProperty('--by', e.clientY - r.top + 'px'); wrap.style.setProperty('--bw', brush * Math.max(r.width, r.height) + 'px'); } if (!down) return; const p = spot(e); if (paints) { strokes.at(-1).p.push(p); redoMask(); } else at = { x: p[0], y: p[1] }; paint(); });
  const up = () => { if (!down) return; down = false; if (paints) panel(); }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('focus', paint); cv.addEventListener('blur', paint);
  cv.addEventListener('keydown', e => { if (job) return; const s = { ArrowLeft: [-.03, 0], ArrowRight: [.03, 0], ArrowUp: [0, -.03], ArrowDown: [0, .03] }[e.key], o = name === 'light' ? at : cur; if (s && (paints || name === 'light')) { e.preventDefault(); o.x = Math.max(0, Math.min(1, o.x + s[0])); o.y = Math.max(0, Math.min(1, o.y + s[1])); paint(); } if (e.key === ' ' && paints) { e.preventDefault(); strokes.push({ w: brush, p: [[cur.x, cur.y]] }); redoMask(); paint(); panel(); } });

  async function go() {
    const w = why(); if (w) { $('.st-why', side).textContent = w; (name === 'change' && strokes.length ? $('#t-words', side) : cv).focus(); return; } if (name === 'bigger' && needs(size) && !S.allow(needs(size), size, { then: () => go() })) return; if (!S.gate(COST, { why: 'This', then: () => go() })) return;
    if (document.documentElement.hasAttribute('data-offline')) { $('.st-why', side).textContent = 'You’re offline. Your marks are safe.'; return; }
    const make = [{ kind: 'image', src: it.src, r: it.r, title: it.title, prompt: name === 'change' ? words : it.prompt || '', model: 'Sloosh', edited: it.id }];
    job = S.start({ where: `studio/image?tool=${name}&on=${id}`, title: it.title, cost: COST, secs: 3, make }); if (!job) return; panel();
    setTimeout(() => { /* the work, while the bar fills */
      const o = { bigger: () => enlarge(base, size === '4K' ? 3840 : 2048), erase: () => heal(base, mask), change: () => recolour(base, mask, words), cut: () => cutOut(base), extend: () => mk.widen(base, ratio(shape)), light: () => light(base, { ...at, lamp, dark }) }[name]();
      let d = mk.pack(o, name === 'bigger' ? .66 : .84, name === 'cut'); if (d.length > 1.2e6) d = mk.pack(mk.draw(o, 2048), .7); make[0].src = mk.fit(d); make[0].r = o.width / o.height;
    }, 60);
  }
  /* before and after, with a line you can drag */
  function show() {
    const n = job.made[0], same = Math.abs(n.r - base.width / base.height) < .02; wrap.dataset.done = ''; wrap.style.setProperty('--r', n.r); wrap.style.setProperty('--v', .5); wrap.dataset.under = 'none'; $$('.st-new,.st-old,.st-line', wrap).forEach(x => x.remove());
    wrap.insertAdjacentHTML('beforeend', `<img class="st-new" src="${n.src}" alt="After">${same ? `<img class="st-old" src="${it.src}" alt="Before"><span class="st-line" data-slot="slider"><span data-slot="slider-thumb"></span><input type="range" min="0" max="1" step=".005" value=".5" aria-label="Before and after"></span>` : ''}`);
    $('.st-line input', wrap)?.addEventListener('input', e => wrap.style.setProperty('--v', e.target.value));
  }
  const reset = () => { if (job) S.forget(job.id); job = null; delete wrap.dataset.done; $$('.st-new,.st-old,.st-line', wrap).forEach(x => x.remove()); paint(); panel(); };
  el.addEventListener('click', press1); function press1(e) {
    const q = s => e.target.closest(s), t = q('[data-t]')?.dataset.t; if (t === 'go') go(); if (t === 'stop') { S.stop(job.id); reset(); toast('Stopped. Your credits are back.'); } if (t === 'again') reset(); if (t === 'retry') { S.enter(''); reset(); go(); } if (t === 'undo') { strokes.pop(); redoMask(); paint(); panel(); } if (t === 'clear') { const was = strokes; strokes = []; redoMask(); paint(); panel(); toast('Clean again.', ['Undo', () => { strokes = was; redoMask(); paint(); panel(); }]); } if (t === 'open') open(job.made[0].id);
    if (q('[data-size]:not([data-slot=button])')) { size = q('[data-size]').dataset.size; panel(); } if (q('[data-shape]')) { shape = q('[data-shape]').dataset.shape; press(side, 'shape', shape); paint(); } if (q('[data-lamp]')) { lamp = q('[data-lamp]').dataset.lamp; press(side, 'lamp', lamp); paint(); } if (q('[data-under]:not(.st-cv)')) { under = q('[data-under]').dataset.under; press(side, 'under', under); wrap.dataset.under = under; }
  }
  const typed = e => { const t = e.target; if (t.type === 'range' && t.id) { t.parentElement.style.setProperty('--v', t.value); if (t.id === 't-brush') brush = Math.max(.012, t.value / 5); if (t.id === 't-dark') { dark = +t.value; paint(); } } if (t.id === 't-words') { words = t.value; const g = $('[data-t=go]', side), w = why(); g.toggleAttribute('data-held', !!w); g.setAttribute('aria-disabled', !!w); $('.st-why', side).textContent = ''; } }; el.addEventListener('input', typed);
  const key = e => { if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && !job && !$('dialog[open]')) { e.preventDefault(); go(); } if ((e.metaKey || e.ctrlKey) && e.key === 'z' && strokes.length && !job && e.target.tagName !== 'INPUT') { e.preventDefault(); strokes.pop(); redoMask(); paint(); panel(); } }; addEventListener('keydown', key); off.push(() => removeEventListener('keydown', key));
  let st = ''; off.push(S.on('jobs', j => { if (!job || j?.id !== job.id) return; const now = j.state + !!j.late; if (now === st) { const b = $('[data-slot=progress]', side); if (b) { b.setAttribute('aria-valuenow', Math.round(j.p * 100)); b.firstElementChild.style.width = j.p * 100 + '%'; } return; } st = now; if (j.state === 'done') show(); panel(); if (j.state === 'done' || j.state === 'failed') $('h1', side).focus({ preventScroll: true }); }));
  mk.loadPic(it.src).then(i => { if (gone) return; base = mk.draw(i, 1200); mask = mk.canvas(base.width, base.height); paint(); panel(); if (S.sim() && !paints) go(); }).catch(() => { if (!gone) el.innerHTML = `<div class="a-page">${empty('dog-wow', 'That picture won’t open.', button('back', 'Pick another', { href: `#studio/image?tool=${name}` }))}</div>`; });
  panel(); return () => { gone = true; el.removeEventListener('click', press1); el.removeEventListener('input', typed); off.forEach(f => f()); if (job && ['done', 'failed', 'stopped'].includes(job.state)) S.forget(job.id); };
}
function pickOne(el, name, lost) {
  const l = S.items({ kind: ['image', 'upload'] }).filter(i => i.src && (i.kind === 'image' || !i.film)); el.innerHTML = `<div class="a-page"><header class="a-head"><a class="a-back" href="#studio/image" aria-label="Back to pictures">${icon('back')}</a><div><h1 class="t-head" tabindex="-1">${lost ? 'That one is gone. Pick another.' : name === 'move' ? 'Which one moves?' : 'Which picture?'}</h1></div><div class="a-act">${button('add', 'Upload one', { attrs: 'data-up' })}</div></header>${l.length ? `<div class="a-wall">${l.map(i => tile(i, { href: `#studio/image?tool=${name}&on=${i.id}` })).join('')}</div>` : empty('bird-wow', 'No pictures yet.', button('add', 'Upload one', { attrs: 'data-up' }))}</div>`;
  const f = async e => { if (!e.target.closest('[data-up]')) return; if (!S.signedIn()) return S.gate(0, { then: () => $('[data-up]', el)?.click() }); const [p] = await chooseFiles({ max: 1 }); if (!p) return; const k = await mk.keep(p.src), i = S.add({ kind: 'upload', of: 'image', title: p.title, src: mk.fit(k.src), r: k.r }); location.hash = `studio/image?tool=${name}&on=${i.id}`; }; el.addEventListener('click', f); return () => el.removeEventListener('click', f);
}
