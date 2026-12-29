/* School and Hire. The real pages live in ../people; this brings their styles, shows them, or says the short version if they are missing. */
import { button, sheet } from './lib.js';
export const title = (_, name) => name === 'school' ? 'Sloosh School' : 'Hire a creative';
const SHORT = {
  school: ['Train your eye.', 'Sloosh School turns creatives into creative engineers.', 'bird-up'],
  hire: ['Borrow our eyes.', 'A creative engineer joins your team. Every token earns its keep.', 'cat']
};
export function render(el, arg, name) {
  let gone = false, main = null;
  Promise.all([import('../people/people.js'), sheet('../people/signs.css'), sheet('../people/people.css')]).then(([m]) => {
    if (gone) return; main = m.render('#' + name); main.setAttribute('role', 'presentation'); el.replaceChildren(main);
    const h = main.querySelector('h1,h2'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
  }).catch(() => { if (gone) return; const [h, p, c] = SHORT[name]; el.innerHTML = `<div class="nil" data-theme="yellow"><h1 class="t-shout" tabindex="-1">${h}</h1><p class="t-title">${p}</p><img class="critter" src="kit/critters/${c}.webp" alt="">${button('eye', 'See the work', { href: '#home' })}</div>`; });
  return () => { gone = true; main?.destroy(); };
}
