/* How a Sloosh critter moves when you press it. No library.
   Critter.swap(box, img, next)  the critter ducks out of sight, and next (an <img>) springs up in its place
   Critter.jump(img)             the same critter crouches, leaps and lands
   Critter.shake(img)            no
   Each one can be pressed again halfway through. Reduced motion gets a plain swap. */
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), OUT = 'cubic-bezier(.23,1,.32,1)', IN = 'cubic-bezier(.5,0,.85,.4)', IO = 'cubic-bezier(.45,0,.4,1)';
  const t = (y, sx = 1, sy = 1, r = 0) => `translateY(${y}%) rotate(${r}deg) scale(${sx},${sy})`;
  const stop = el => el.getAnimations().forEach(a => a.id === 'critter' && a.cancel());
  const run = (el, frames, duration, more) => { const a = el.animate(frames, { duration, fill: 'none', ...more }); a.id = 'critter'; return a; };
  let side = 1;
  const rise = lean => [
    { transform: t(104, .84, 1.18, lean * 5), easing: OUT },
    { transform: t(-4, .95, 1.05, lean * -4), offset: .36, easing: IO },
    { transform: t(0, 1.09, .9, lean * 1.5), offset: .56, easing: IO },
    { transform: t(-2.5, .98, 1.03, lean * -1), offset: .76, easing: IO },
    { transform: t(0) }];
  const disc = el => { if (!el) return; stop(el); run(el, [{ transform: 'scale(1)' }, { transform: 'scale(.93)', offset: .3, easing: OUT }, { transform: 'scale(1.035)', offset: .62, easing: IO }, { transform: 'scale(1)' }], 640); };
  window.Critter = {
    up(img, d) { if (calm.matches) return; stop(img); disc(d); run(img, rise(side = -side), 640); },
    swap(box, img, next) {
      const d = box.querySelector('i'), old = box._out; if (old) old.remove(); box._out = null; stop(img);
      next.alt = ''; img.after(next); const ready = next.decode().catch(() => {});
      if (calm.matches) { ready.then(() => img.remove()); return next; }
      const lean = side = -side; box._out = img; next.style.visibility = 'hidden'; disc(d);
      const gone = run(img, [{ transform: t(0), easing: OUT }, { transform: t(3, 1.07, .9, lean * -2), offset: .36, easing: IN }, { transform: t(108, .9, 1.1, lean * 4) }], 210, { fill: 'forwards' }).finished.catch(() => {});
      Promise.all([gone, ready]).then(() => { if (box._out === img) { img.remove(); box._out = null; } next.style.visibility = ''; if (next.isConnected) run(next, rise(lean), 640); });
      return next;
    },
    jump(img, d) { if (calm.matches) return; const lean = side = -side; stop(img); disc(d); run(img, [{ transform: t(0), easing: OUT }, { transform: t(2, 1.12, .84), offset: .16, easing: OUT }, { transform: t(-26, .92, 1.1, lean * 9), offset: .44, easing: IN }, { transform: t(0, 1.12, .86, lean * -2), offset: .64, easing: OUT }, { transform: t(-4, .98, 1.03, lean), offset: .8, easing: IO }, { transform: t(0) }], 660); },
    shake(img) { if (calm.matches) return; stop(img); run(img, [0, -7, 7, -5, 3, 0].map(r => ({ transform: t(0, 1, 1, r), easing: IO })), 420); }
  };
})();
