/* The account: hello, plans, paying, settings, talking to a person. */
import { sheet } from '../../js/lib.js';
import * as look from './look.js';
import * as D from './desk.js';
await sheet('../app/account/account.css');
look.apply();
const PAGES = { welcome: () => import('./welcome.js'), hello: () => import('./hello.js'), pricing: () => import('./pricing.js'), pay: () => import('./pay.js'), settings: () => import('./settings.js'), contact: () => import('./contact.js') };
const NAMES = { welcome: 'What you can do', hello: 'Thank you', pricing: 'Plans', pay: 'Pay', settings: 'Settings', contact: 'Talk to us' };
export const title = (_, name) => NAMES[name];
export function render(el, arg, name) {
  let gone = false, stop = null; D.arrive(); D.heal();
  PAGES[name]().then(m => { if (gone) return; stop = m.render(el, arg); if (document.activeElement === document.body || !document.activeElement) el.querySelector('h1')?.focus({ preventScroll: true }); });
  return () => { gone = true; stop?.(); };
}
