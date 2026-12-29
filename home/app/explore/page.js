/* Explore: looks, models, search, contests, people, events. Each lives in its own file and loads when it is opened. */
import { $, sheet, store } from '../../js/lib.js';
import { look, model, contest, EVENTS } from './data.js';
await sheet('../app/explore/explore.css');
const FILE = { templates: () => import('./looks.js'), models: () => import('./models.js'), search: () => import('./search.js'), contests: () => import('./contests.js'), creator: () => import('./creator.js'), events: () => import('./events.js') };
export const title = (arg, name) => ({ templates: () => look(arg)?.name || 'Templates', models: () => /^compare/.test(arg) ? 'Side by side' : model(arg)?.name || 'Models', search: () => arg ? `“${arg}”` : 'Search', contests: () => contest(arg.split('/')[0])?.name || 'Contests', creator: () => arg === 'me' ? 'Your page' : arg || 'People', events: () => EVENTS.find(e => e.k === arg)?.name || 'Events' })[name]();
/* a wall is where you left it when you come back from something on it */
const left = {}; let last = '';
export function render(el, arg, name) {
  let off = null, gone = false; const at = name + '/' + arg, from = last; last = at;
  FILE[name]().then(m => { if (gone) return; off = m.render(el, arg, name) || null; if (!arg && from.startsWith(name + '/') && from !== at && left[at]) scrollTo({ top: left[at], behavior: 'instant' }); else $('h1', el)?.focus({ preventScroll: true }); });
  const mark = () => { if (!gone && el.isConnected && scrollY) left[at] = scrollY; }; addEventListener('scroll', mark, { passive: true });
  return () => { gone = true; removeEventListener('scroll', mark); off?.(); };
}
