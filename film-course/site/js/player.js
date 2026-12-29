/* The film, its strip, and the named moments. Gaps in the strip are the real cuts. Arrow keys move a second, comma and full stop move a frame. */
import { $, $$, esc, icon, calm, clock } from './lib.js';
const F = 1 / 24, H = () => innerWidth < 861 ? 64 : 84;
export function player(stage, el, l) {
  const v = $('video', stage), tall = l.r < 1, N = tall ? 24 : 12; let len = l.len, W = 0, cur = -1, held = false, was = false, raf = 0, whole = null, dead = false, want = null, part = null;
  el.innerHTML = `<div class="tl" role="slider" tabindex="0" aria-label="Move through the film" aria-valuemin="0" aria-valuemax="${Math.round(len)}" aria-valuenow="0"><div class="tl-f" aria-hidden="true"></div><i class="tl-h" aria-hidden="true"></i></div><div class="tl-b"><div class="ctl">${[['p', 'pause', 'Pause'], ['s', 'mute', 'Sound on'], ['b', 'back', 'Back one frame'], ['f', 'next', 'On one frame']].map(([k, ic, t]) => `<button type="button" data-slot="button" data-variant="secondary" data-size="icon" data-c="${k}" aria-label="${t}">${icon(ic)}</button>`).join('')}</div><div class="moments">${l.at.map(([t, n]) => `<button type="button" data-t="${t}"><time>${t.toFixed(1)}</time>${esc(n)}</button>`).join('')}</div></div>`;
  const tl = $('.tl', el), cells = $('.tl-f', el), head = $('.tl-h', el), names = $$('.moments button', el), C = k => $(`[data-c=${k}]`, el);
  const say = (b, ic, t) => { b.innerHTML = icon(ic); b.setAttribute('aria-label', t); };
  const btns = () => { v.paused ? say(C('p'), 'play', 'Play') : say(C('p'), 'pause', 'Pause'); v.muted ? say(C('s'), 'mute', 'Sound on') : say(C('s'), 'sound', 'Sound off'); };
  const paint = t => { head.style.transform = `translateX(${t / len * W}px)`; let i = l.at.length - 1; while (i > 0 && t < l.at[i][0] - .02) i--; if (i !== cur) { cur = i; names.forEach((b, j) => { b.toggleAttribute('data-on', j === i); j === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'); }); } };
  const tick = () => { raf = 0; if (dead) return; if (part && !held && (v.currentTime >= part.b - .02 || v.currentTime < part.a - .3)) seek(part.a); else if (!held && want == null) paint(v.currentTime); if (!v.paused) raf = requestAnimationFrame(tick); };
  const canJump = () => v.seekable.length && v.seekable.end(0) > len - 1;
  /* Some hosts can't send part of a file, so a film can't jump. Then we fetch it whole, once, and jump in that. */
  async function seek(t) {
    want = Math.min(len - .05, Math.max(0, t)); paint(want); tl.setAttribute('aria-valuenow', Math.round(want)); tl.setAttribute('aria-valuetext', `${clock(want)}, ${l.at[cur][1]}`);
    if (v.readyState < 1) await new Promise(ok => v.addEventListener('loadedmetadata', ok, { once: true }));
    if (!canJump()) { whole ??= fetch(v.currentSrc || v.src).then(r => r.blob()).then(b => new Promise(ok => { const go = !v.paused, rate = v.playbackRate; v.src = URL.createObjectURL(b); v.addEventListener('loadedmetadata', () => { v.playbackRate = rate; if (go) v.play().catch(() => {}); ok(); }, { once: true }); })); await whole; }
    if (dead || want == null) return; v.currentTime = want; want = null;
  }
  function build() {
    W = tl.clientWidth; if (!W) return; const h = H(), w = l.r * h, n = Math.max(1, Math.round(W / w));
    cells.innerHTML = Array.from({ length: n }, (_, i) => `<i style="background-position:${-Math.min(N - 1, Math.floor(i / n * N)) * w}px 0"></i>`).join('') + l.cuts.map(m => `<u style="left:${m / len * 100}%"></u>`).join('');
    cells.style.setProperty('--img', `url("${new URL(`media/${l.id}-strip.webp`, document.baseURI)}")`); cells.style.setProperty('--rows', `auto ${h}px`); paint(v.currentTime);
  }
  const at = e => { const r = tl.getBoundingClientRect(); return (e.clientX - r.left) / r.width * len; };
  const free = () => { if (part) { part = null; v.playbackRate = 1; api.onfree?.(); } };
  tl.addEventListener('pointerdown', e => { if (e.button) return; free(); held = true; was = !v.paused; v.pause(); tl.setPointerCapture(e.pointerId); seek(at(e)); });
  tl.addEventListener('pointermove', e => { if (held && !v.seeking) seek(at(e)); });
  const up = () => { if (!held) return; held = false; if (was) v.play().catch(() => {}); }; tl.addEventListener('pointerup', up); tl.addEventListener('pointercancel', up);
  const step = d => { v.pause(); seek((want ?? v.currentTime) + d * F); };
  const keys = e => { if (e.target.closest('input,textarea,[contenteditable],dialog') || e.metaKey || e.ctrlKey || e.altKey) return; if (e.key === ',' || e.key === '.') { e.preventDefault(); free(); step(e.key === ',' ? -1 : 1); } };
  document.addEventListener('keydown', keys);
  tl.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1, ArrowUp: 1, ArrowDown: -1, PageUp: 5, PageDown: -5 }[e.key]; if (d == null && !['Home', 'End', ' '].includes(e.key)) return; e.preventDefault(); if (e.key === ' ') return toggle(); free(); seek(e.key === 'Home' ? 0 : e.key === 'End' ? len - .1 : v.currentTime + d); });
  names.forEach(b => b.addEventListener('click', () => { free(); seek(+b.dataset.t + .03); }));
  const toggle = () => { v.paused ? v.play().catch(() => {}) : v.pause(); };
  C('p').onclick = toggle; C('s').onclick = () => { v.muted = !v.muted; }; C('b').onclick = () => { free(); step(-1); }; C('f').onclick = () => { free(); step(1); };
  v.addEventListener('play', () => { btns(); raf ||= requestAnimationFrame(tick); }); v.addEventListener('pause', btns); v.addEventListener('volumechange', btns); v.addEventListener('seeked', () => !held && paint(v.currentTime));
  const io = new IntersectionObserver(es => { if (es.at(-1).isIntersecting) { if (v._off) { v._off = 0; v.play().catch(() => {}); } } else if (!v.paused) { v._off = 1; v.pause(); } }); io.observe(stage);
  const ro = new ResizeObserver(() => { if (Math.abs(tl.clientWidth - W) > 1) build(); }); ro.observe(tl);
  btns(); if (!calm.matches) v.play().catch(() => {});
  const api = {
    part(p) { part = p; v.playbackRate = p?.rate || 1; if (p && p.mute != null) v.muted = p.mute; if (p) { seek(p.a); v.play().catch(() => {}); } },
    stop() { dead = true; document.removeEventListener('keydown', keys); io.disconnect(); ro.disconnect(); cancelAnimationFrame(raf); v.pause(); if (v.src.startsWith('blob:')) URL.revokeObjectURL(v.src); v.removeAttribute('src'); v.load(); }
  };
  return api;
}
