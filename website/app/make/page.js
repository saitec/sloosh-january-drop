/* The bigger makers and the quick tools. Each is its own file, fetched when you go there. */
import { sheet } from '../../js/lib.js';
await sheet('../app/make/make.css');
const M = { influencer: await0(() => import('./influencer.js')), avatar: await0(() => import('./avatar.js')), calypso: await0(() => import('./calypso.js')), tools: await0(() => import('./tools.js')), plugins: await0(() => import('./plugins.js')) };
function await0(f) { let p; return () => p ??= f().catch(e => { p = null; throw e; }); }
const NAMES = { influencer: 'Influencer', avatar: 'Avatar', calypso: 'Calypso', tools: 'Quick tools', plugins: 'Plugins' };
export const title = (arg, name) => NAMES[name];
export function render(el, arg, name) {
  let gone = false, stop; el.innerHTML = '<div class="a-page mk-wait" aria-busy="true"></div>';
  M[name]().then(m => { if (!gone) { stop = m.render(el, arg || ''); el.querySelector('h1')?.focus({ preventScroll: true }); } }).catch(e => { console.error(e); if (!gone) location.hash = 'broken'; });
  return () => { gone = true; stop?.(); };
}
