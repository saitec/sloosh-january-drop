/* A film and the strip that moves it. The strip is the film itself, with a gap at every cut and the steps written under their moments. */
import { $, $$, esc, icon, calm, clock } from './lib.js';
export function film(stage, el, s) {
  const v = $('video', stage), H = 84; let len = s.len || 6, marks = [0], held = false, raf = 0, whole = null, dead = false, strip = null;
  stage.insertAdjacentHTML('beforeend', `<div class="ctl"><button type="button" data-slot="button" data-variant="secondary" data-size="icon" data-p></button>${s.sound ? '<button type="button" data-slot="button" data-variant="secondary" data-size="icon" data-s></button>' : ''}</div>`);
  el.innerHTML = `<div class="tl" role="slider" tabindex="0" aria-label="Move through the film" aria-valuemin="0" aria-valuemax="${Math.round(len)}"><div class="tl-f" aria-hidden="true"></div><i class="tl-h" aria-hidden="true"></i></div><div class="tl-s"></div>`;
  const tl = $('.tl', el), cells = $('.tl-f', el), head = $('.tl-h', el), names = $('.tl-s', el), P = $('[data-p]', stage), S = $('[data-s]', stage); let W = 0, cur = -1;
  const btns = () => { P.innerHTML = icon(v.paused ? 'play' : 'pause'); P.setAttribute('aria-label', v.paused ? 'Play' : 'Pause'); if (S) { S.innerHTML = icon(v.muted ? 'mute' : 'sound'); S.setAttribute('aria-label', v.muted ? 'Sound on' : 'Sound off'); } };
  const paint = t => { head.style.transform = `translateX(${t / len * W}px)`; let i = marks.length - 1; while (i > 0 && t < marks[i] - .02) i--; if (i !== cur) { cur = i; $$('button', names).forEach((b, j) => b.toggleAttribute('data-on', j === i)); } };
  const tick = () => { raf = 0; if (dead) return; if (!held) paint(v.currentTime); if (!v.paused) raf = requestAnimationFrame(tick); };
  /* Some hosts can't send part of a file, so a film can't jump. Then we fetch it whole, once, and jump in that. */
  const canJump = () => v.seekable.length && v.seekable.end(0) > len - 1;
  let want = null;
  async function seek(t) {
    want = Math.min(len - .05, Math.max(0, t)); paint(want); tl.setAttribute('aria-valuenow', Math.round(want)); tl.setAttribute('aria-valuetext', clock(want));
    if (!canJump()) { whole ??= fetch(v.currentSrc || v.src).then(r => r.blob()).then(b => new Promise(ok => { const was = !v.paused; v.src = URL.createObjectURL(b); v.addEventListener('loadedmetadata', () => { if (was) v.play().catch(() => {}); ok(); }, { once: true }); })); await whole; }
    if (dead || want == null) return; v.currentTime = want; want = null;
  }
  function build() {
    W = tl.clientWidth; if (!W || !strip) return; const [sheet, y, fw] = strip, w = fw * H / 96, n = Math.max(1, Math.round(W / w));
    cells.innerHTML = Array.from({ length: n }, (_, i) => `<i style="background-position:${-Math.min(11, Math.floor(i / n * 12)) * w}px ${-y * H}px"></i>`).join('') + marks.slice(1).map(m => `<u style="left:${m / len * 100}%"></u>`).join('');
    cells.style.setProperty('--img', `url(${new URL(`media/strip-${sheet}.webp`, document.baseURI)})`); cells.style.setProperty('--rows', `auto ${rowsIn(sheet) * H}px`); paint(v.currentTime);
  }
  const rowsIn = n => n < 4 ? 8 : 5;
  const at = e => { const r = tl.getBoundingClientRect(); return (e.clientX - r.left) / r.width * len; };
  let was = false;
  tl.addEventListener('pointerdown', e => { if (e.button) return; held = true; was = !v.paused; v.pause(); tl.setPointerCapture(e.pointerId); seek(at(e)); });
  tl.addEventListener('pointermove', e => { if (held && !v.seeking) seek(at(e)); });
  const up = () => { if (!held) return; held = false; if (was) v.play().catch(() => {}); }; tl.addEventListener('pointerup', up); tl.addEventListener('pointercancel', up);
  tl.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1, ArrowUp: 1, ArrowDown: -1, PageUp: 5, PageDown: -5 }[e.key]; if (d == null && e.key !== 'Home' && e.key !== 'End') return; e.preventDefault(); seek(e.key === 'Home' ? 0 : e.key === 'End' ? len - .1 : v.currentTime + d); });
  names.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { seek(+b.dataset.t + .03); if (!calm.matches) v.play().catch(() => {}); } });
  P.onclick = () => { v.paused ? v.play().catch(() => {}) : v.pause(); }; if (S) S.onclick = () => { v.muted = !v.muted; };
  v.addEventListener('play', () => { btns(); raf ||= requestAnimationFrame(tick); }); v.addEventListener('pause', btns); v.addEventListener('volumechange', btns);
  v.addEventListener('loadedmetadata', () => { if (isFinite(v.duration) && Math.abs(v.duration - len) > .2) { len = v.duration; build(); } });
  const io = new IntersectionObserver(es => { if (es.at(-1).isIntersecting) { if (v._off) { v._off = 0; v.play().catch(() => {}); } } else if (!v.paused) { v._off = 1; v.pause(); } }); io.observe(stage);
  const ro = new ResizeObserver(() => { if (Math.abs(tl.clientWidth - W) > 1) build(); }); ro.observe(tl);
  btns(); if (!calm.matches) v.play().catch(() => {});
  return {
    steps(r, say) {
      strip = r.strip; const shots = r.shots || (r.cuts || []).map(t => [t, '']); if (shots.length) marks = shots.map(x => x[0]);
      names.innerHTML = r.shots ? r.shots.map(([t, n], i) => `<button type="button" data-t="${t}" style="--w:${((marks[i + 1] ?? len) - t).toFixed(2)}"><time>${clock(t)}</time>${esc(n)}</button>`).join('') : ''; cur = -1; build(); paint(v.currentTime);
      if (!r.shots) el.insertAdjacentHTML('beforeend', say);
    },
    stop() { dead = true; io.disconnect(); ro.disconnect(); cancelAnimationFrame(raf); v.pause(); if (v.src.startsWith('blob:')) URL.revokeObjectURL(v.src); v.removeAttribute('src'); v.load(); }
  };
}
