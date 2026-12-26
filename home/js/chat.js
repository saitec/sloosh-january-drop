/* Sloosh in any chat: it looks in five places, shows what it found, asks, and only then makes. The credits are pretend. */
import { credits as has } from '../app/state.js';
import { $, $$, calm, esc, button, credits, media, store, log, icon } from './lib.js';
import { state } from './words.js';
import { ASKS, PLACES } from '../data/drop.js';
export const title = () => 'Any chat';
const wait = ms => new Promise(r => setTimeout(r, ms));
const START = 195; /* a Creator month, so the wallet starts somewhere true */
export function render(el, arg) {
  let turn = 0, left = has() || START;
  el.innerHTML = `<div class="ch"><section class="ch-a" data-theme="yellow"><h1 class="t-shout" tabindex="-1">Look first. Then make.</h1><div class="picks" role="group" aria-label="Ask for something">${ASKS.map(a => `<button type="button" data-ask="${a.k}"><span>${esc(a.ask)}</span></button>`).join('')}</div></section>
    <section class="ch-b" data-theme="light"><div class="ch-l" data-log role="log" aria-live="polite"><div class="ch-0"><p class="t-head">Ask for something.</p></div></div><p class="ch-w">${'<span data-left></span>'} left. Pretend ones.</p></section></div>`;
  const box = $('[data-log]', el), purse = () => { $('[data-left]', el).innerHTML = credits(+left.toFixed(2)); }; purse();
  const say = (cls, inner) => { const d = document.createElement('div'); d.className = 'ch-m ' + cls; d.innerHTML = inner; box.append(d); if (box.children.length > 1) requestAnimationFrame(down); return d; };
  /* the chat scrolls on a laptop; on a phone the page does */
  const down = () => getComputedStyle(box).overflowY === 'visible' ? box.lastElementChild?.scrollIntoView({ block: 'end', behavior: calm.matches ? 'instant' : 'smooth' }) : box.scrollTo({ top: box.scrollHeight, behavior: calm.matches ? 'instant' : 'smooth' });
  const pic = (k, r, alt) => `<span class="pic" style="--r:${r}"><img src="${media(k)}.webp" alt="${esc(alt || '')}"></span>`;
  async function ask(a) {
    const me = ++turn, on = () => me === turn && el.isConnected; box.innerHTML = ''; $$('[data-ask]', el).forEach(b => b.setAttribute('aria-pressed', b.dataset.ask === a.k)); log('chat_ask', { k: a.k });
    say('me', esc(a.ask)); await wait(350); if (!on()) return;
    const look = say('look', `<p class="t-title">Looking. This part is free.</p><ul>${PLACES.map(p => `<li>${p}</li>`).join('')}</ul>`);
    for (const li of $$('li', look)) { await wait(420); if (!on()) return; li.dataset.done = ''; }
    await wait(300); if (!on()) return;
    const found = say('found', `<p class="t-title">Found three. Pick one.</p><div class="ch-f">${a.finds.map(([k, n], i) => `<button type="button" data-find="${i}">${pic(k, a.r)}<b>${n}</b></button>`).join('')}</div>`); down();
    const i = await new Promise(ok => found.addEventListener('click', e => { const b = e.target.closest('[data-find]'); if (b) ok(+b.dataset.find); })); if (!on()) return;
    $$('[data-find]', found).forEach((b, n) => { b.setAttribute('aria-pressed', n === i); b.disabled = true; });
    say('me', esc(a.finds[i][1]) + '.'); await wait(300); if (!on()) return;
    const quote = say('quote', `<p class="ch-n">${credits(a.cost)}</p><p class="t-title">${a.what}</p><dl><dt>Taking</dt><dd>${a.take}</dd><dt>Leaving</dt><dd>${a.leave}</dd></dl><div class="duo">${button('wand', 'Make it', { attrs: 'data-yes' })}${button('x', 'Not that one', { variant: 'outline', attrs: 'data-no' })}</div><p class="t-small">Nothing is spent until you say yes.</p>`); down();
    const yes = await new Promise(ok => quote.addEventListener('click', e => { const b = e.target.closest('button'); if (b) ok('yes' in b.dataset); })); if (!on()) return; $('.duo', quote).remove(); $('.t-small', quote).remove();
    if (!yes) { say('me', 'Not that one.'); await wait(250); if (on()) { say('it', 'Fine. It cost you nothing.'); say('it', button('again', 'Look again', { attrs: `data-ask="${a.k}"`, variant: 'secondary' })); } return; }
    say('me', 'Make it.'); const sign = say('sign', '<div></div>'); state($('div', sign), 'make', 'Making it.'); down();
    await wait(2600); if (!on()) return; $('div', sign)._sign?.destroy(); sign.remove(); left = left < a.cost ? START : left; left -= a.cost; purse();
    const order = a.film ? a.out : [a.out[i], ...a.out.filter((_, n) => n !== i)];
    say('out', a.film ? `<video src="${media(a.film)}.mp4" poster="${media(a.out[0])}.webp" muted loop playsinline controls autoplay style="aspect-ratio:${a.r}"></video>` : `<div class="ch-o">${order.map(k => pic(k, a.r)).join('')}</div>`);
    say('it', 'Done. It’s in your Warehouse, next to why.'); say('it', button('box', 'Open the Warehouse', { href: '#warehouse', variant: 'secondary' })); await wait(120); down();
  }
  const press = e => { const b = e.target.closest('[data-ask]'); if (b) { clearTimeout(auto); ask(ASKS.find(a => a.k === b.dataset.ask)); } };
  el.addEventListener('click', press); const first = ASKS.find(a => a.k === arg); const auto = setTimeout(() => ask(first || ASKS[0]), first ? 0 : 900);
  return () => { clearTimeout(auto); turn++; el.removeEventListener('click', press); };
}
