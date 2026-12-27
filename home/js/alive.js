/* Wakes the cat, the dog and the hen. Each still picture of them comes to life where it stands: it breathes, blinks, watches your pointer, and minds being poked.
   Small ones stay stills, and so does everything without a graphics chip, with less motion asked for, or on a saving connection. */
const ROLE = { cat: ['cat', 'idle'], 'cat-shy': ['cat', 'shy'], 'cat-down': ['cat', 'down'], 'cat-up': ['cat', 'up'], 'cat-turn': ['cat', 'idle', 1], 'cat-rest': ['curl', 'idle'], 'cat-go': ['prowl', 'go'], 'cat-settle': ['prowl', 'settle'], 'cat-wow': ['prowl', 'wow'],
  dog: ['dog', 'idle'], 'dog-shy': ['dog', 'shy'], 'dog-down': ['dog', 'down'], 'dog-up': ['dog', 'up'], 'dog-turn': ['dog', 'idle', 1], 'dog-rest': ['dog', 'rest'], 'dog-go': ['dog', 'go'], 'dog-settle': ['dog', 'settle'], 'dog-wow': ['dog', 'fright'], hen: ['hen', 'idle'] };
const SMALL = 90, live = new Map();
const role = i => ROLE[/critters\/([a-z-]+)\.webp/.exec(i.getAttribute('src') || '')?.[1]];
let Critter;
const eye = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && e.boundingClientRect.height >= SMALL) { eye.unobserve(e.target); wake(e.target); } }), { rootMargin: '80px' });
async function wake(i) {
  const r = role(i); if (!r || live.has(i) || i.closest('[data-still]')) return; live.set(i, null);
  Critter ||= (await import('../kit/critters3d/critters3d.js')).Critter; if (!i.isConnected) return live.delete(i);
  const c = Critter(i, { who: r[0], pose: r[1], flip: !!r[2] }); c.flip = !!r[2]; live.set(i, c); i.addEventListener('pointerdown', poke);
}
const poke = e => live.get(e.currentTarget)?.poke();
let due = 0; const look = () => { due = 0; for (const [i, c] of live) if (!i.isConnected) { c?.destroy(); live.delete(i); } document.querySelectorAll('img.critter').forEach(i => { if (role(i) && !live.has(i)) eye.observe(i); }); };
new MutationObserver(ms => {
  for (const m of ms) if (m.type === 'attributes' && live.has(m.target)) { const c = live.get(m.target), r = role(m.target); if (c && r && r[0] === c.who && !!r[2] === c.flip) c.pose(r[1]); else { c?.destroy(); live.delete(m.target); } }
  due ||= setTimeout(look, 60);
}).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['src'] });
look();
