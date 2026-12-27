/* Wakes the cat, the dog and the hen where they stand, in stop motion (people/flip.js).
   Small ones stay stills, and so does every one of them with less motion asked for or on a saving connection. */
import { Flip, canFlip } from '../people/flip.js';
const SMALL = 90, live = new Map(), calm = matchMedia('(prefers-reduced-motion: reduce)');
const eye = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && e.boundingClientRect.height >= SMALL) { eye.unobserve(e.target); wake(e.target); } }), { rootMargin: '80px' });
function wake(i) { if (calm.matches || !canFlip(i) || live.has(i) || i.closest('[data-still]')) return; live.set(i, Flip(i)); i.addEventListener('pointerdown', poke); }
const poke = e => live.get(e.currentTarget)?.poke(), drop = i => { live.get(i)?.destroy(); live.delete(i); };
const nameOf = i => /critters\/([a-z0-9-]+)\.webp/.exec(i.getAttribute('src') || '')?.[1];
let due = 0; const look = () => { due = 0; for (const i of live.keys()) if (!i.isConnected) drop(i); document.querySelectorAll('img.critter').forEach(i => { if (canFlip(i) && !live.has(i)) eye.observe(i); }); };
new MutationObserver(ms => {
  for (const m of ms) if (m.type === 'attributes' && live.has(m.target)) { const i = m.target, c = live.get(i), n = nameOf(i); if (n !== c.name) { if (canFlip(i) && n.split('-')[0] === c.name.split('-')[0]) c.pose(n); else drop(i); } }
  due ||= setTimeout(look, 60);
}).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['src'] });
calm.addEventListener('change', () => { if (calm.matches) [...live.keys()].forEach(drop); look(); });
look();
