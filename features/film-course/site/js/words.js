/* Film words, plainly. The ones about cameras can be tried on a picture. */
import { $, $$, esc, icon } from './lib.js'; import { WORDS, MOVE } from '../data/start.js'; import { camera } from './frame.js';
export const inPrompt = t => WORDS.filter(w => w[3].test(t)).slice(0, 4);
export default function (el) {
  const kinds = [...new Set(WORDS.map(w => w[0]))];
  el.innerHTML = `<section class="wd"><div class="wd-l" data-theme="yellow"><h1 class="t-shout">Say it like a director.</h1><div class="wd-v"><div class="view"><img src="media/pick/robot2.webp" width="1280" height="720" alt="A small robot walking on ice at sunset"></div><p class="t-title" aria-live="polite">Press a word with an eye.</p></div></div>
    <div class="wd-r">${kinds.map(k => `<h2 class="t-title">${k}</h2><dl>${WORDS.filter(w => w[0] === k).map(w => { const i = WORDS.indexOf(w); return `<div><dt>${w[5] ? `<button type="button" aria-pressed="false" data-w="${i}"><i class="eye"></i>${esc(w[1])}</button>` : esc(w[1])}</dt><dd>${esc(w[2])} <a href="#lesson-${w[4]}">See it in lesson ${w[4]}</a></dd></div>`; }).join('')}</dl>`).join('')}</div></section>`;
  const cam = camera($('.view img', el), [69, 46]);
  el.onclick = e => { const b = e.target.closest('[data-w]'); if (!b) return; const w = WORDS[b.dataset.w], n = +w[5][1]; $$('[data-w]', el).forEach(x => x.setAttribute('aria-pressed', x === b)); cam.set(w[5][0] === 'm' ? { size: 0, move: n } : { size: n, move: 0 }); $('.wd-v p', el).textContent = `${w[1]}.`; };
  return () => { cam.stop(); el.onclick = null; };
}
