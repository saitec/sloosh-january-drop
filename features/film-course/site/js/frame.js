/* A picture you can point a camera at. Sizes and moves are real: the picture is bigger than the window and only transform changes. */
import { calm } from './lib.js'; import { MOVE, SIZE } from '../data/start.js';
export function camera(img, focus = [50, 50]) {
  let run = null, size = 0, move = 0, f = focus;
  const at = ([z, x, y]) => { const s = SIZE[size][2] * z, lim = (s - 1) / 2, px = Math.max(-lim, Math.min(lim, (.5 - f[0] / 100) * s * (SIZE[size][2] > 1 ? 1 : 0) + x)), py = Math.max(-lim, Math.min(lim, (.5 - f[1] / 100) * s * (SIZE[size][2] > 1 ? 1 : 0) + y)); return `translate(${(px * 100).toFixed(2)}%,${(py * 100).toFixed(2)}%) scale(${s.toFixed(3)})`; };
  function play() {
    run?.cancel(); run = null; const [, , a, b] = MOVE[move]; img.style.transform = at(b === 'shake' ? a : b);
    if (calm.matches || !img.animate || move === 0) return;
    const keys = b === 'shake' ? [[0, 0], [.006, -.004], [-.004, .005], [.005, .006], [-.006, -.003], [0, 0]].map(([x, y]) => ({ transform: at([a[0], x, y]) })) : [{ transform: at(a) }, { transform: at(b), offset: .82 }, { transform: at(b) }];
    run = img.animate(keys, { duration: b === 'shake' ? 2600 : 4200, iterations: Infinity, easing: b === 'shake' ? 'ease-in-out' : 'linear' });
  }
  return { set(o) { if (o.size != null) size = o.size; if (o.move != null) move = o.move; if (o.focus) f = o.focus; play(); }, stop() { run?.cancel(); } };
}
