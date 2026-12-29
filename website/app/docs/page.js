/* Docs, blog, about, legal, and the pages for one person or one search. Each part loads when someone asks for it. */
import { sheet } from '../../js/lib.js';
await Promise.all(['docs', 'who', 'blog'].map(f => sheet(`../app/docs/${f}.css`)));
const PART = { docs: () => import('./docs.js'), blog: () => import('./blog.js'), about: () => import('./words.js'), legal: () => import('./words.js'), for: () => import('./who.js'), vs: () => import('./who.js'), uses: () => import('./who.js') };
import { NAMES } from './data/names.js';
export const title = (arg, name) => NAMES[`${name}/${arg}`] || NAMES[name] || 'Docs';
export function render(el, arg, name) {
  let gone = false, end = null; el.innerHTML = '<div class="a-page dc-wait" aria-busy="true" aria-label="Loading"><div data-slot="skeleton"></div><div data-slot="skeleton"></div><div data-slot="skeleton"></div></div>';
  PART[name]().then(m => { if (!gone) end = m.render(el, arg, name) || null; }).catch(e => { console.error(e); if (!gone) location.hash = 'broken'; });
  return () => { gone = true; end?.(); };
}
