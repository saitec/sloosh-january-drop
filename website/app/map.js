/* Every page and every state in one place, and the two pages nobody means to visit. */
import { button, esc } from '../js/lib.js';
import { head, empty } from './ui.js';
export const title = (a, name) => ({ lost: 'Lost', broken: 'Broken' })[name] || 'Map';
export const AREAS = ['frame', 'site', 'studio', 'spaces', 'editor', 'library', 'account', 'make', 'explore', 'docs'];
/* each area lists its own: export default { name, states: [['Words for a person', '#address?as=free&sim=failed']] } */
export const load = () => Promise.all(AREAS.map(a => import(`./${a}/states.js`).then(m => m.default).catch(() => null))).then(l => l.filter(Boolean));
export async function render(el, arg, name) {
  if (name === 'lost') { el.innerHTML = `<div class="a-page">${empty('squirrel', 'That page isn’t here.', button('eye', 'See everything', { href: '#home' })).replace('<h2', '<h1 tabindex="-1"').replace('</h2', '</h1')}</div>`; return; }
  if (name === 'broken') { el.innerHTML = `<div class="a-page">${empty('cat-wow', 'That was us, not you.', button('again', 'Try again', { act: 'back' })).replace('<h2', '<h1 tabindex="-1"').replace('</h2', '</h1')}</div>`; return; }
  el.innerHTML = `<div class="a-page">${head('Everything in here', { line: 'Every page, in every state it can be in.', act: button('again', 'Start fresh', { act: 'fresh', variant: 'secondary' }) })}<div class="map"></div></div>`;
  el.addEventListener('click', e => { if (e.target.closest('[data-act=fresh]')) import('./state.js').then(s => s.reset()); });
  const l = await load(); el.querySelector('.map').innerHTML = l.map(a => `<section><h2 class="t-title">${a.name}</h2>${a.states.map(([n, h]) => `<a href="${esc(h)}">${n}</a>`).join('')}</section>`).join('');
}
