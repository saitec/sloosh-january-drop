/* The thing you can play with on every page for a person or a search. PLAY[kind](stage, controls, options) draws into both
   and returns { stop, now } : now() says what is showing, so Run makes that. */
import { $, $$, esc, icon, calm } from '../../js/lib.js';
import { cmp, cmpKeys } from './demos.js';
const pick = (list, now = 0) => `<div class="wh-pick" role="group">${list.map((n, i) => `<button type="button" data-i="${i}" aria-pressed="${i === now}">${n}</button>`).join('')}</div>`;
const mark = (box, i) => $$('[data-i]', box).forEach(b => b.setAttribute('aria-pressed', +b.dataset.i === i));
const press = (box, f) => { box.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) { mark(box, +b.dataset.i); f(+b.dataset.i); } }); box.addEventListener('keydown', e => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key], b = e.target.closest('[data-i]'); if (!d || !b) return; e.preventDefault(); const l = $$('[data-i]', box), n = l[(l.indexOf(b) + d + l.length) % l.length]; n.focus(); n.click(); }); };
const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
const ratio = (stage, i) => stage.style.setProperty('--r', (i.naturalWidth || i.videoWidth) / (i.naturalHeight || i.videoHeight));
const film = (m, more = '') => calm.matches ? `<img src="media/${m}.webp" alt="">` : `<video src="media/${m}.mp4" poster="media/${m}.webp" muted loop playsinline ${more}></video>`;

/* one stage, several pictures or films */
function swap(stage, ctl, o) {
  let at = 0, turn = 0;
  const show = async i => { at = i; const me = ++turn, [n, m, f] = o.set[i], img = await load(`media/${m}.webp`); if (me !== turn) return; ratio(stage, img); stage.innerHTML = f ? film(f, 'autoplay') : `<img src="media/${m}.webp" alt="${esc(n)}">`; if (!calm.matches && i !== first) stage.firstElementChild.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' }); first = -1; };
  let first = 0; ctl.innerHTML = pick(o.set.map(x => x[0])); press(ctl, show); show(0);
  return { now: () => { const [n, m, f] = o.set[at]; return { title: n, src: `media/${m}.webp`, film: f ? `media/${f}.mp4` : null }; } };
}
const films = (s, c, o) => swap(s, c, { ...o, set: o.set.map(([n, m]) => [n, m, m]) });

/* the hat on any colour */
const DYES = [['#D8402B', 'Red'], ['#2F6FE0', 'Blue'], ['#1F8A5B', 'Green'], ['#F3E9DC', 'Cream'], ['#FFFFFF', 'White'], ['#0A0A0A', 'Black']];
function hat(stage, ctl) {
  let c = DYES[0]; stage.style.setProperty('--r', 1); stage.classList.add('is-hat'); stage.innerHTML = '<img src="media/tool-hat.webp" alt="A wool hat">'; stage.style.setProperty('--c', c[0]);
  ctl.innerHTML = `<div class="dots" role="group" aria-label="Backdrop">${DYES.map((d, i) => `<button type="button" style="--c:${d[0]}" data-i="${i}" aria-label="${d[1]}" aria-pressed="${!i}"></button>`).join('')}<label class="wh-any" aria-label="Any colour">${icon('plus')}<input type="color" value="#7A3FF2" aria-label="Any colour"></label></div>`;
  press(ctl, i => { c = DYES[i]; stage.style.setProperty('--c', c[0]); }); $('input', ctl).oninput = e => { c = [e.target.value, 'Your colour']; mark(ctl, -1); stage.style.setProperty('--c', c[0]); };
  return { now: () => bake(stage, 1000, 1000, (x, img) => { x.fillStyle = c[0]; x.fillRect(0, 0, 1000, 1000); const w = 760, h = w * img.naturalHeight / img.naturalWidth; x.drawImage(img, (1000 - w) / 2, (1000 - h) / 2, w, h); }, `Hat on ${c[1].toLowerCase()}`) };
}
/* a real picture out of what is on the stage, small enough to remember */
function bake(stage, w, h, f, title) { const c = Object.assign(document.createElement('canvas'), { width: w, height: h }); f(c.getContext('2d'), $('img', stage)); return { title, src: c.toDataURL('image/webp', .8), film: null, r: w / h }; }

/* write the ad */
const ADS = [['Yellow', '#E5AE30', '#0A0A0A'], ['Red', '#D8402B', '#FAFAFA'], ['Blue', '#2F6FE0', '#FAFAFA'], ['Cream', '#F3E9DC', '#0A0A0A']];
function headline(stage, ctl) {
  let a = ADS[0], t = 'Bring the hat'; stage.style.setProperty('--r', .8); stage.classList.add('is-ad'); stage.innerHTML = '<b></b><img src="media/tool-hat.webp" alt="A wool hat">';
  const draw = () => { const b = $('b', stage); b.textContent = t || 'Say something'; stage.style.setProperty('--c', a[1]); stage.style.color = a[2]; b.style.fontSize = Math.max(7, Math.min(21, 118 / Math.max(5, ...(t || 'something').split(/\s+/).map(w => w.length)) , 74 / Math.sqrt(Math.max(8, t.length)))) + 'cqw'; };
  ctl.innerHTML = `<label class="wh-line"><span class="vh">Your line</span><input value="${t}" maxlength="42" data-slot="input" autocomplete="off"></label>${pick(ADS.map(x => x[0]))}`;
  $('input', ctl).oninput = e => { t = e.target.value.trim(); draw(); }; press(ctl, i => { a = ADS[i]; draw(); }); draw();
  return { now: () => bake(stage, 800, 1000, (x, img) => { x.fillStyle = a[1]; x.fillRect(0, 0, 800, 1000); x.fillStyle = a[2]; const s = parseFloat($('b', stage).style.fontSize) * 8; x.font = `800 ${s}px Outfit`; x.letterSpacing = -s * .05 + 'px'; let y = 56 + s * .8, line = ''; for (const w of (t || '').split(/\s+/)) { const n = line ? line + ' ' + w : w; if (x.measureText(n).width > 688 && line) { x.fillText(line, 52, y); y += s * .92; line = w; } else line = n; } x.fillText(line, 52, y); const w = 640; x.drawImage(img, 80, 1000 - w * .92, w, w * img.naturalHeight / img.naturalWidth); }, t || 'An ad') };
}
/* change client */
const CLIENTS = [['Northwind', ['w-coast-walk', 'w-pack', 'w-jacket', 'w-bottle']], ['Harbor', ['w-harbor-sofa', 'w-jug', 'w-linen-light', 'w-sun']], ['Juniper', ['w-kidrain', 'w-juniper-boots', 'w-kidcaps', 'w-kidtees']]];
function brands(stage, ctl) {
  let at = 0; stage.style.setProperty('--r', .8); stage.classList.add('is-four'); const show = i => { at = i; stage.innerHTML = CLIENTS[i][1].map(m => `<img src="media/${m}.webp" alt="">`).join(''); if (!calm.matches) $$('img', stage).forEach((m, n) => m.animate([{ opacity: 0, scale: .9 }, { opacity: 1, scale: 1 }], { duration: 240, delay: n * 45, fill: 'backwards', easing: 'cubic-bezier(.2,.8,.2,1)' })); };
  ctl.innerHTML = pick(CLIENTS.map(x => x[0])); press(ctl, show); show(0); return { now: () => ({ title: `${CLIENTS[at][0]} set`, src: `media/${CLIENTS[at][1][0]}.webp`, r: .8 }) };
}
/* order the shots, then watch */
const BOARD = [['c-board-1', 'Down the steps'], ['c-board-3', 'Over the bin'], ['c-board-4', 'Along the pier'], ['c-board-5', 'The jump'], ['c-board-6', 'On the boat']];
function shots(stage, ctl) {
  let l = [3, 0, 4, 2, 1], from = -1, t; stage.style.setProperty('--r', 1.45); stage.classList.add('is-board');
  const draw = () => { const ok = l.every((x, i) => x === i); stage.innerHTML = l.map((x, i) => `<button type="button" data-s="${i}" draggable="true" aria-pressed="${from === i}" aria-label="Shot ${i + 1}: ${BOARD[x][1]}"><img src="media/${BOARD[x][0]}.webp" alt="" draggable="false"></button>`).join(''); $('p', ctl).textContent = ok ? 'That’s the film. Here it is.' : from > -1 ? 'Now press where it goes.' : 'Press two to swap them.'; if (ok) { t = setTimeout(() => { stage.classList.remove('is-board'); stage.classList.add('is-tall'); stage.style.setProperty('--r', .5626); stage.innerHTML = film('ferry', 'autoplay'); $('[data-again]', ctl).hidden = false; }, calm.matches ? 0 : 700); } };
  ctl.innerHTML = `<p class="t-title" role="status"></p><button type="button" data-slot="button" data-variant="secondary" data-size="default" data-again hidden>${icon('undo')}<span>Mix them up</span></button>`;
  const swap2 = (a, b) => { [l[a], l[b]] = [l[b], l[a]]; from = -1; draw(); $(`[data-s="${b}"]`, stage)?.focus({ preventScroll: true }); };
  stage.addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (!b) return; const i = +b.dataset.s; if (from < 0) { from = i; draw(); $(`[data-s="${i}"]`, stage).focus({ preventScroll: true }); } else if (from === i) { from = -1; draw(); } else swap2(from, i); });
  stage.addEventListener('keydown', e => { const b = e.target.closest('[data-s]'), d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!b || !d) return; e.preventDefault(); const n = +b.dataset.s + d; if (n >= 0 && n < 5) swap2(+b.dataset.s, n); });
  let drag = -1; stage.addEventListener('dragstart', e => { drag = +(e.target.closest('[data-s]')?.dataset.s ?? -1); }); stage.addEventListener('dragover', e => e.preventDefault()); stage.addEventListener('drop', e => { const b = e.target.closest('[data-s]'); if (b && drag > -1 && +b.dataset.s !== drag) { e.preventDefault(); swap2(drag, +b.dataset.s); } drag = -1; });
  $('[data-again]', ctl).onclick = e => { e.currentTarget.hidden = true; l = [2, 4, 1, 0, 3]; stage.classList.add('is-board'); stage.classList.remove('is-tall'); stage.style.setProperty('--r', 1.45); draw(); }; draw();
  return { stop: () => clearTimeout(t), now: () => ({ title: 'The chase', src: 'media/ferry.webp', film: 'media/ferry.mp4', r: .5626 }) };
}
/* paint one part of a real photo. The shapes were traced by hand, in hundredths of the picture. */
const TRACE = {
  'w-harbor-sofa': { blue: 1, ref: 60, on: [[15.2, 60.5, 17.1, 59.9, 17, 56.6, 19.8, 56.4, 19.6, 54, 22.2, 53, 39, 52, 55, 51, 56.2, 51.6, 57, 53, 64.5, 56.6, 72, 56.8, 73.3, 58, 73.2, 65.3, 68.5, 65.5, 68.4, 67, 64.5, 68.3, 57.3, 70.3, 57, 74.8, 49, 77.5, 43.5, 78.6, 36.5, 80.8, 33, 80.3, 27.7, 78.6, 27.7, 66, 28.2, 65, 22.7, 63.9, 15.4, 63.5], [17.4, 68.4, 26.1, 67.1, 26.1, 77.6, 17.4, 76]], off: [[26.4, 55.2, 30.8, 54.9, 32.4, 53.7, 34.2, 54.6, 36.4, 57.5, 37.9, 61.9, 35, 61, 32, 60, 28.4, 60], [36, 55.6, 38.6, 55.6, 39.8, 55.1, 42.5, 57.5, 45.8, 62.5, 43, 63.3, 39.3, 62.9, 37.2, 59], [46.6, 55.8, 53, 56.2, 59.6, 54.9, 62, 61, 48.5, 62.4], [52.8, 52.4, 58, 53.5, 64.4, 52.6, 66.4, 60.2, 62, 60.8, 53.5, 56]] },
  'w-chair': { ref: 172, on: [[0, 0, 92.6, 0, 91.6, 20, 90.2, 45, 88.6, 60, 88, 75.7, 76, 73.4, 29.6, 74.6, 24, 90, 0, 92.8], [29.3, 83.6, 38.6, 87.6, 29.2, 89]], off: [[18.2, 28.4, 22.8, 28.1, 29.7, 75.4, 29.3, 100, 23.4, 100, 23.8, 76], [22.6, 30, 31, 28.8, 34.8, 28.7, 32, 34.9, 23.4, 35.1], [24.6, 43.5, 28.2, 43.2, 25.5, 49.6], [26.4, 57, 36.4, 55.3, 36.4, 61.3, 27.2, 62.1], [34.7, 28.2, 44, 27.6, 49, 28, 55, 27, 59.2, 27.2, 64.2, 34, 71.8, 48.6, 69, 50.2, 68.6, 51.3, 65, 53.6, 68.1, 62.5, 70.1, 66, 72.6, 69.2, 77.1, 72.6, 75.6, 73.6, 62, 74.8, 45, 75.8, 41, 76.6, 37.3, 73, 36.6, 69, 35.9, 60, 36, 54.9, 34, 54.7, 32.4, 53.1, 25.1, 49.9, 28.4, 42, 32.3, 34.2], [29.3, 74.7, 37.4, 73.3, 77, 73.2, 95, 77, 95, 80, 49, 87, 29, 83]] }
};
function paint(stage, ctl, o) {
  let at = 0, canvas, src, mask, W, H, gone = false; stage.innerHTML = '<canvas role="img" aria-label="The room"></canvas>'; canvas = $('canvas', stage);
  ctl.innerHTML = `${pick(o.set.map(x => x[0]))}<label class="wh-any is-row">${icon('pen')}<span>Any colour</span><input type="color" value="#6C5CE0" aria-label="Any colour"></label>`;
  const T = TRACE[o.img], draw = hex => {
    if (!src) return; const x = canvas.getContext('2d'), d = new ImageData(new Uint8ClampedArray(src.data), W, H), p = d.data; if (hex) { const c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
      for (let i = 0; i < p.length; i += 4) { let m = mask[i / 4]; if (!m) continue; if (T.blue) m *= Math.max(0, Math.min(1, (p[i + 2] - p[i] + 5) / 11)); const L = (p[i] * .3 + p[i + 1] * .59 + p[i + 2] * .11) / T.ref; for (let k = 0; k < 3; k++) p[i + k] = p[i + k] * (1 - m) + Math.min(255, c[k] * L + (T.blue ? 6 : 0)) * m; } } x.putImageData(d, 0, 0); canvas.setAttribute('aria-label', hex ? `The ${o.part}, painted` : 'The room as it is'); };
  load(`media/${o.img}.webp`).then(img => { if (gone) return; W = canvas.width = img.naturalWidth; H = canvas.height = img.naturalHeight; ratio(stage, img); const x = canvas.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0); src = x.getImageData(0, 0, W, H);
    const c = Object.assign(document.createElement('canvas'), { width: W, height: H }), y = c.getContext('2d'); y.filter = 'blur(.8px)'; const poly = l => { y.beginPath(); for (let i = 0; i < l.length; i += 2) y.lineTo(l[i] * W / 100, l[i + 1] * H / 100); y.fill(); }; T.on.forEach(poly); y.globalCompositeOperation = 'destination-out'; T.off.forEach(poly); const a = y.getImageData(0, 0, W, H).data; mask = new Float32Array(W * H); for (let i = 0; i < mask.length; i++) mask[i] = a[i * 4 + 3] / 255; draw(o.set[at][1]); if (!at) { mark(ctl, 1); at = 1; draw(o.set[1][1]); } });
  press(ctl, i => { at = i; draw(o.set[i][1]); }); $('input', ctl).oninput = e => { at = -1; mark(ctl, -1); draw(e.target.value); };
  return { stop: () => { gone = true; }, now: () => ({ title: at < 0 ? 'Your colour' : o.set[at][0], src: canvas.toDataURL('image/webp', .75), r: W / H }) };
}
/* a drawing found in the photo itself, then the photo */
function lines(stage, ctl, o) {
  let gone = false; ctl.innerHTML = '<p class="t-title">Drag the eye across.</p>';
  load(`media/${o.img}.webp`).then(img => { if (gone) return; ratio(stage, img); const W = img.naturalWidth, H = img.naturalHeight, c = Object.assign(document.createElement('canvas'), { width: W, height: H }), x = c.getContext('2d'); x.filter = 'blur(1px)'; x.drawImage(img, 0, 0); const d = x.getImageData(0, 0, W, H), g = new Float32Array(W * H); for (let i = 0; i < g.length; i++) g[i] = d.data[i * 4] * .3 + d.data[i * 4 + 1] * .59 + d.data[i * 4 + 2] * .11; for (let y = 1; y < H - 1; y++) for (let X = 1; X < W - 1; X++) { const i = y * W + X, a = g[i + 1 - W] + 2 * g[i + 1] + g[i + 1 + W] - g[i - 1 - W] - 2 * g[i - 1] - g[i - 1 + W], b = g[i + W - 1] + 2 * g[i + W] + g[i + W + 1] - g[i - W - 1] - 2 * g[i - W] - g[i - W + 1], v = 250 - Math.max(0, Math.min(1, (Math.hypot(a, b) - 34) / 90)) * 235; d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = v; } x.filter = 'none'; x.putImageData(d, 0, 0); x.fillStyle = '#FAFAFA'; x.fillRect(0, 0, W, 2); x.fillRect(0, 0, 2, H); x.fillRect(0, H - 2, W, 2); x.fillRect(W - 2, 0, 2, H); stage.innerHTML = cmp(o.img, o.img, W / H, 'Drawing or photo'); $('.b4', stage).src = c.toDataURL('image/webp', .8); $('.b4', stage).alt = 'The same room as a line drawing'; }); cmpKeys(stage);
  return { stop: () => { gone = true; }, now: () => ({ title: 'Room, from a drawing', src: `media/${o.img}.webp` }) };
}
/* the same photo, a hard fifty years later */
function old(stage, ctl, o) {
  ctl.innerHTML = '<p class="t-title">Drag the eye across.</p>'; load(`media/${o.img}.webp`).then(i => { ratio(stage, i); stage.classList.add('is-old'); stage.innerHTML = cmp(o.img, o.img, i.naturalWidth / i.naturalHeight); $('.b4', stage).outerHTML = `<span class="b4"><img src="media/${o.img}.webp" alt="The photo, faded and scratched"><svg viewBox="0 0 150 100" preserveAspectRatio="none" aria-hidden="true"><path d="M31 0 34 44 30 100M96 0 92 30 97 61 93 100M0 63 50 60 88 64 150 59M12 12l9 7M66 20l3 15M120 80l14 6M44 82l-6 11M132 14l-8 11"/></svg></span>`; }); cmpKeys(stage);
  return { now: () => ({ title: 'Mended photo', src: `media/${o.img}.webp` }) };
}
/* press and hold and it wakes up */
function wake(stage, ctl, o) {
  ctl.innerHTML = `<button type="button" class="wh-hold" aria-pressed="false">${icon('play')}<span>Hold to wake it</span></button>`; stage.classList.add('is-wake'); load(`media/${o.img}.webp`).then(i => ratio(stage, i)); stage.innerHTML = `<video src="media/${o.img}.mp4" poster="media/${o.img}.webp" muted loop playsinline preload="auto" aria-label="An old photo that starts to move"></video>`;
  const v = $('video', stage), b = $('.wh-hold', ctl), go = on => { stage.toggleAttribute('data-on', on); b.setAttribute('aria-pressed', on); $('span', b).textContent = on ? 'There she goes' : 'Hold to wake it'; on ? v.play().catch(() => {}) : v.pause(); };
  for (const t of [b, stage]) { t.addEventListener('pointerdown', e => { e.preventDefault(); b.focus(); go(true); }); } const up = () => go(false); addEventListener('pointerup', up); addEventListener('pointercancel', up); b.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); go(b.getAttribute('aria-pressed') !== 'true'); } });
  return { stop: () => { removeEventListener('pointerup', up); removeEventListener('pointercancel', up); }, now: () => ({ title: 'The photo that moved', src: `media/${o.img}.webp`, film: `media/${o.img}.mp4` }) };
}
const slide = (id, label, v = 0) => `<label class="sl" for="${id}"><span>${label}</span><output></output><span data-slot="slider"><span data-slot="slider-track"><span data-slot="slider-range"></span></span><span data-slot="slider-thumb"></span><input type="range" id="${id}" min="0" max="100" value="${v}" style="--v:0"></span></label>`;
const slider = (ctl, f) => { const i = $('input[type=range]', ctl), go = () => { i.parentElement.style.setProperty('--v', i.value / 100); f(+i.value / 100); }; i.addEventListener('input', go); go(); };
/* drag to walk through a film */
function scrub(stage, ctl, o) {
  let gone = false; load(`media/${o.img}.webp`).then(i => ratio(stage, i)); stage.innerHTML = `<img src="media/${o.img}.webp" alt="A long corridor"><video muted playsinline preload="auto"></video>`; ctl.innerHTML = slide('walk', o.ask); const v = $('video', stage); let want = 0, busy = false;
  fetch(`media/${o.img}.mp4`).then(r => r.blob()).then(b => { if (!gone) v.src = URL.createObjectURL(b); }).catch(() => {}); /* held in memory so every step of the slider lands */
  const seek = () => { if (busy || !v.duration) return; busy = true; v.currentTime = want * (v.duration - .1); }; v.addEventListener('seeked', () => { busy = false; v.classList.add('on'); if (Math.abs(v.currentTime - want * (v.duration - .1)) > .06) seek(); }); v.addEventListener('loadedmetadata', seek); slider(ctl, x => { want = x; seek(); });
  return { stop: () => { gone = true; if (v.src) URL.revokeObjectURL(v.src); }, now: () => ({ title: 'Back in the room', src: `media/${o.img}.webp`, film: `media/${o.img}.mp4` }) };
}
/* two photos walk towards each other */
function hug(stage, ctl) {
  stage.style.setProperty('--r', .92); stage.classList.add('is-hug'); stage.innerHTML = '<img src="media/photog1.webp" alt="Someone now"><img src="media/vlog.webp" alt="Someone else, then"><img src="media/ginger.webp" alt="A gingerbread man hugging a jar">'; ctl.innerHTML = slide('closer', 'Bring them together') + '<p class="t-body" role="status"></p>';
  slider(ctl, x => { stage.style.setProperty('--x', x); stage.toggleAttribute('data-on', x > .94); $('p', ctl).textContent = x > .94 ? 'This one’s a biscuit and a jar. Yours will be better.' : ''; });
  return { now: () => ({ title: 'A hug', src: 'media/ginger.webp', r: 860 / 1282 }) };
}
/* the doorbell camera, and the film it wanted to be */
function cctv(stage, ctl, o) {
  ctl.innerHTML = '<p class="t-title">Drag the eye across.</p>'; stage.classList.add('is-cctv'); stage.style.setProperty('--r', 620 / 1102); stage.innerHTML = `<div class="cmp" style="--x:50%;aspect-ratio:620/1102">${film(o.img, 'autoplay')}<span class="b4">${film(o.img, 'autoplay')}</span><i aria-hidden="true"></i><input type="range" min="0" max="100" value="50" aria-label="Doorbell or film"></div>`; cmpKeys(stage);
  const [a, b] = $$('video', stage), t = setInterval(() => { if (a && b && Math.abs(a.currentTime - b.currentTime) > .08) b.currentTime = a.currentTime; }, 500);
  return { stop: () => clearInterval(t), now: () => ({ title: 'Doorbell, the film', src: `media/${o.img}.webp`, film: `media/${o.img}.mp4`, r: 620 / 1102 }) };
}
/* a tidy room with some unlikely things left in it */
const MESS = [['tool-hat', 'hat', 24, 73, 17], ['raccoon', 'raccoon', 44, 60, 22], ['tool-hat', 'hat', 63, 77, 20], ['tool-hat', 'hat', 5, 81, 24], ['tool-hat', 'hat', 41, 85, 15]];
function tidy(stage, ctl) {
  const gone = new Set(); stage.classList.add('is-mess'); load('media/w-harbor-sofa.webp').then(i => ratio(stage, i));
  const draw = () => { stage.innerHTML = `<img src="media/w-harbor-sofa.webp" alt="A living room">${MESS.map(([m, n, x, y, w], i) => gone.has(i) ? '' : `<button type="button" data-m="${i}" aria-label="Clear the ${n}" style="left:${x}%;top:${y}%;width:${w}%"><img src="media/${m}.webp" alt="" draggable="false"></button>`).join('')}`; ctl.innerHTML = `<p class="t-title" role="status">${gone.size === MESS.length ? 'Lovely. Ready for the listing.' : gone.size ? `${MESS.length - gone.size} to go.` : 'Press what shouldn’t be there.'}</p>${gone.size ? `<button type="button" data-slot="button" data-variant="secondary" data-size="default" data-mess>${icon('undo')}<span>Mess it up again</span></button>` : ''}`; };
  const out = b => { const i = +b.dataset.m, end = () => { gone.add(i); draw(); ($('[data-m]', stage) || $('[data-mess]', ctl))?.focus({ preventScroll: true }); }; if (calm.matches) return end(); b.style.pointerEvents = 'none'; b.animate([{ transform: 'none' }, { transform: 'scale(1.1,.8)', offset: .3 }, { transform: 'scale(0)' }], { duration: 230, easing: 'ease-in', fill: 'forwards' }).onfinish = end; };
  stage.addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (b) out(b); }); ctl.addEventListener('click', e => { if (e.target.closest('[data-mess]')) { gone.clear(); draw(); } }); draw();
  return { now: () => ({ title: 'Tidy room', src: 'media/w-harbor-sofa.webp', r: 575 / 720 }) };
}
export const PLAY = { swap, films, hat, headline, brands, shots, paint, lines, old, wake, scrub, hug, cctv, tidy };
