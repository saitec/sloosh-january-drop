/* Every page beyond the first set. name -> how to load it. An address is #name/arg?state */
const area = (load, ...names) => Object.fromEntries(names.map(n => [n, load]));
export default {
  ...area(() => import('./studio/page.js'), 'studio'),
  ...area(() => import('./spaces/page.js'), 'spaces', 'run', 'runs', 'share'),
  ...area(() => import('./editor/page.js'), 'new-space'),
  ...area(() => import('./library/page.js'), 'library', 'projects', 'project'),
  ...area(() => import('./account/page.js'), 'welcome', 'settings', 'pay', 'pricing', 'contact', 'hello'),
  ...area(() => import('./make/page.js'), 'influencer', 'avatar', 'calypso', 'tools', 'plugins'),
  ...area(() => import('./explore/page.js'), 'templates', 'models', 'search', 'contests', 'creator', 'events'),
  ...area(() => import('./docs/page.js'), 'docs', 'blog', 'about', 'legal', 'for', 'vs', 'uses'),
  ...area(() => import('./map.js'), 'map', 'lost', 'broken')
};
