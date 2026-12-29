/* Creator coins. A new person remixes your Space, you earn a coin. The same person again doesn't count. */
import { $, esc, button, media, need, calm } from './lib.js';
export const title = () => 'Creator coins';
const WHO = ['Jules', 'Nina', 'Leo', 'Sam'];
export function render(el) {
  let gone = false, coin = null; const got = [];
  el.innerHTML = `<div class="co" data-theme="yellow"><section class="co-a"><h1 class="t-shout" tabindex="-1" data-say aria-live="polite">You made this.</h1><div class="co-w"><img src="${media('popup')}.webp" alt="Your Space, a pop-up book"></div></section><section class="co-b"><div class="co-c" data-coin><img src="coin/img/coin-hero.webp" alt=""></div><p class="t-head"><span data-n>0</span> earned</p><p class="t-title">Who remixes it next?</p><div class="co-p">${WHO.map(w => button('again', w + ' remixes it', { attrs: `data-w="${w}"`, variant: 'outline' })).join('')}</div></section></div>
    <section class="co-r" data-theme="dark"><p class="t-head">New person, one coin.</p><p class="t-head">Same person, no coin.</p><p class="t-head">Credits make things. Coins count people.</p></section>`;
  need('../coin/coin.min.js').then(ok => { if (ok && !gone) { const c = $('[data-coin]', el); c.innerHTML = ''; coin = window.Coin(c); } });
  const press = e => {
    const b = e.target.closest('[data-w]'); if (!b) return; const w = b.dataset.w, say = $('[data-say]', el), again = got.includes(w);
    if (again) { say.textContent = `${esc(w)} again. No coin.`; coin?.blink?.(); }
    else { got.push(w); $('[data-n]', el).textContent = got.length; say.textContent = got.length === WHO.length ? 'Everyone. Go make another.' : `${w} is new. One coin.`; coin?.earn?.(); if (!calm.matches) b.animate({ transform: ['none', 'scale(.96)', 'none'] }, 180); $('span', b).textContent = `${w}, again`; }
  };
  el.addEventListener('click', press);
  return () => { gone = true; coin?.remove?.(); el.removeEventListener('click', press); };
}
