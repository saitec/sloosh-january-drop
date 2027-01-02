/* The animal signs: an animal does something to one word, in waiting, empty and broken states. The films come from people/signs.js;
   until it arrives (or if it never does) the word stands there on its own. */
import { url, $$ } from './lib.js';
/* brings the signs to life; also used for waiting, empty and broken states */
let lib; export const signs = () => lib ??= (document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: url('../people/signs.css') })), import('../people/signs.js').then(m => m.Sign).catch(() => null));
export async function wakeSigns(root) { const l = $$('[data-sign]', root); if (!l.length) return; const Sign = await signs(); if (Sign) l.forEach(e => e.isConnected && !e._sign && Sign(e)); }
export async function state(el, k, word) { el.textContent = word; const Sign = await signs(); if (!Sign || !el.isConnected) return; el._sign?.destroy(); Sign.state(el, k, { word }); }
