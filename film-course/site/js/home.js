import { $, $$, esc, button, store, icon, calm } from './lib.js';
import { LESSONS, CATS, nextUp, done, FIRST, lesson } from './data.js'; import { rows } from './tile.js'; import { sign } from './sign.js'; import * as films from './films.js'; import { READ } from '../data/start.js';
const STUCK = [1, 4, 7, 24];
export default function (el) {
  const l = nextUp(), any = done.all().length, all = any === 24;
  el.innerHTML = `<section class="hero h-home" data-theme="yellow"><h1 class="h-sign" data-sg>Direct it.</h1>
    <div class="hero-t"><p class="t-head">${all ? 'All 24. Now make one.' : any ? 'Good to see you again.' : 'Never made an AI film? Start here.'}</p>${all ? button('film', 'Plan your film', { href: '#film', size: 'xl' }) : any ? button('play', `Carry on with lesson ${l.n}`, { href: `#lesson-${l.n}`, size: 'xl' }) : button('next', 'Make your first shot', { href: '#start', size: 'xl' })}</div></section>
  <section class="read"><div class="read-f"><video muted playsinline loop preload="none" poster="media/l01.webp" width="1274" height="720" aria-label="A pirate ship in a storm, made from the words beside it"></video></div><div class="read-w"><h2 class="t-title">Somebody typed this.</h2><p data-say>${esc(READ[0][1])}</p><div class="read-b"><button type="button" data-slot="button" data-variant="secondary" data-size="icon-lg" data-r="play" aria-label="Pause">${icon('pause')}</button><button type="button" data-slot="button" data-variant="secondary" data-size="icon-lg" data-r="sound" aria-label="Sound on">${icon('mute')}</button>${button('eye', 'See how it works', { href: '#lesson-1', variant: 'secondary' })}</div></div></section>
  <h2 class="t-shout wall-h">24 films, taken apart.</h2>
  <nav class="words" aria-label="Kinds of lesson">${CATS.map(([k, t]) => `<button type="button" data-w="${k}">${t}</button>`).join('')}</nav>
  <div id="feed"></div>
  <section class="stuck"><div class="stuck-a" data-theme="yellow"><h2 class="t-shout">Gone wrong?</h2><img class="critter" src="kit/critters/dog-shy.webp" alt="" loading="lazy">${button('wand', 'Find the fix', { href: '#fix' })}</div>
    <div class="stuck-b">${STUCK.map(n => `<a href="#fix-${n}">${esc(LESSONS[n - 1].q)}</a>`).join('')}</div></section>`;
  const feed = $('#feed', el); let k = store.get('cat', '');
  const show = () => { films.forget(feed); feed.innerHTML = rows(k === 'first' ? FIRST.map(lesson) : LESSONS.filter(x => !k || x.cat === k)); films.watch(feed); $$('[data-w]', el).forEach(b => { const on = b.dataset.w === k; b.toggleAttribute('data-on', on); b.setAttribute('aria-pressed', on); }); };
  $('.words', el).onclick = e => { const b = e.target.closest('[data-w]'); if (!b) return; k = b.dataset.w; store.set('cat', k); show(); };
  show();
  /* the film and the words that made it, together */
  const v = $('.read video', el), say = $('[data-say]', el), B = r => $(`[data-r=${r}]`, el); let at = 0, mine = false;
  const face = () => { B('play').innerHTML = icon(v.paused ? 'play' : 'pause'); B('play').setAttribute('aria-label', v.paused ? 'Play' : 'Pause'); B('sound').innerHTML = icon(v.muted ? 'mute' : 'sound'); B('sound').setAttribute('aria-label', v.muted ? 'Sound on' : 'Sound off'); };
  const load = () => { if (!v.src) v.src = 'media/l01-home.mp4'; };
  v.ontimeupdate = () => { let i = READ.length - 1; while (i && v.currentTime < READ[i][0] - .05) i--; if (i !== at) { at = i; say.textContent = READ[i][1]; if (!calm.matches) say.animate([{ opacity: 0, transform: 'translateY(.25em)' }, { opacity: 1, transform: 'none' }], { duration: 180, easing: 'ease-out' }); } };
  v.onplay = v.onpause = v.onvolumechange = face; face();
  B('play').onclick = () => { load(); mine = !v.paused; v.paused ? v.play().catch(() => {}) : v.pause(); }; B('sound').onclick = () => { load(); v.muted = !v.muted; };
  const io = new IntersectionObserver(es => { const on = es.at(-1).isIntersecting; if (on && !mine && !calm.matches && !navigator.connection?.saveData) { load(); v.play().catch(() => {}); } else if (!on) v.pause(); }, { threshold: .7 }); io.observe(v);
  const bye = sign($('[data-sg]', el), store.get('scene', 'climb'), innerWidth < 600 ? 'Direct\nit.' : 'Direct it.', {});
  return () => { io.disconnect(); v.onpause = null; v.pause(); v.removeAttribute('src'); v.load(); bye(); };
}
