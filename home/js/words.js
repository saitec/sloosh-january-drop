/* The flat tiles between the work. An animal does something to one word. The films come from people/signs.js; until it
   arrives (or if it never does) the word stands there on its own. r is width over height. */
import { critter, button, url, $$ } from './lib.js';
const sign = (scene, word, r) => () => `<div class="t w w-sign" data-theme="yellow" style="--r:${r}"><div data-sign="${scene}" data-word="${word}">${word}</div></div>`;
export const WORD_TILES = {
  late: sign('nap', 'Late.', 1.35),
  again: sign('chase', 'Again.', 1.5),
  deep: sign('deep', 'Ooh.', 1.4),
  mine: sign('mine', 'Mine.', 1.3),
  lunch: sign('nothing', 'Lunch.', 1.25),
  seen: () => '<div class="t w w-seen" data-theme="light" style="--r:1.1"><b>Seen<br>anything<br>you like?</b></div>',
  /* only ears and eyes, at the bottom edge */
  eyes: () => `<a class="t w w-eyes" data-theme="yellow" style="--r:1.15" href="#hire"><b>Borrow<br>our eyes.</b>${critter('cat')}</a>`,
  join: () => `<div class="t w w-join" data-theme="yellow" data-join style="--r:.8"><b>Your first credits are free.</b>${critter('squirrel-coin')}${button('next', 'Continue', { act: 'door', attrs: 'data-from="card"' })}</div>`
};
/* brings the signs to life; also used for waiting, empty and broken states */
let lib; export const signs = () => lib ??= (document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: url('../people/signs.css') })), import('../people/signs.js').then(m => m.Sign).catch(() => null));
export async function wakeSigns(root) { const l = $$('[data-sign]', root); if (!l.length) return; const Sign = await signs(); if (Sign) l.forEach(e => e.isConnected && !e._sign && Sign(e)); }
export async function state(el, k, word) { el.textContent = word; const Sign = await signs(); if (!Sign || !el.isConnected) return; el._sign?.destroy(); Sign.state(el, k, { word }); }
