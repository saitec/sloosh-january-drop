/* The January drop. Eight things, and each one works right here before you open it. */
import { $, $$, esc, icon, button, media, need, store, url } from './lib.js';
import { wakeSigns } from './words.js';
import { BRANDS, STATUS, ASKS } from '../data/drop.js';
import { SKILLS } from '../data/skills.js';
export const title = () => 'The January drop';

const PIECES = [['door', 'One way in'], ['spaces', 'Spaces'], ['chat', 'Any chat'], ['skills', '105 skills'], ['ware', 'Warehouse'], ['coins', 'Coins'], ['shell', 'Shell'], ['course', 'Film course']];
/* the course sits beside this folder in the repo, and on its own address everywhere else */
const COURSE = /\/website\//.test(location.pathname) ? '../features/film-course/site/index.html' : 'https://saitec.github.io/sloosh-january-drop/film-course/';
const REEL = [['popup', 'Pop-up book', .5625], ['jazz', 'Jazz', .5625], ['clay', 'Clay', .5625], ['race', 'Race', .5625]];
const go = (text, href, more = {}) => button('next', text, { href, size: 'xl', ...more });
const toggles = l => l.map(([h, b]) => `<details><summary class="t-title">${h}</summary><div class="t-body">${b}</div></details>`).join('');

export const html = () => `<section class="j-hero" data-theme="yellow"><div class="j-word" data-sign="boing" data-word="January." data-at="4">January.</div><h1 class="t-head" tabindex="-1">Eight new things. Press them all.</h1><nav class="j-nav" aria-label="The eight things">${PIECES.map(([k, n]) => `<button type="button" data-to="${k}">${n}</button>`).join('')}</nav></section>
<section class="j-door" data-theme="yellow" data-piece="door"><div class="j-t"><h2 class="t-shout">One<br>way in.</h2><p class="t-title">New or not. Two presses.</p>${button('next', 'Try the door', { act: 'door', size: 'xl', attrs: 'data-from="drop"' })}</div><button type="button" class="j-duck" data-duck aria-label="Press the animal"><img class="critter" src="kit/critters/cat-up.webp" alt="" draggable="false"></button></section>
<section class="j-reel" data-theme="dark" data-piece="spaces"><div class="j-t"><h2 class="t-shout">Start from something good.</h2>${go('See the Spaces', '#home')}</div><div class="j-films" data-films></div></section>
<section class="j-chat" data-theme="light" data-piece="chat"><div class="j-t"><h2 class="t-shout">Look first. Then make.</h2><p class="t-title">Sloosh, in the chat you already use.</p></div><div class="j-asks">${ASKS.map(a => `<a href="#chat/${a.k}">${esc(a.ask)}${icon('next')}</a>`).join('')}</div></section>
<section class="j-skill" data-theme="yellow" data-piece="skills"><p class="j-line" data-line aria-live="polite"></p><div class="j-t"><h2 class="t-title">That’s one of 105 skills.</h2><div class="duo">${go('See them all', '#skills')}${button('again', 'Show me another', { size: 'xl', variant: 'outline', attrs: 'data-another' })}</div></div></section>
<section class="j-ware" data-piece="ware" data-brand="northwind"><div class="j-t"><div class="j-brands" role="group" aria-label="Pick a brand">${BRANDS.map((b, i) => `<button type="button" data-brand-n="${i}" aria-pressed="${!i}">${b.short}</button>`).join('')}</div><h2 class="t-shout" data-brand-name>Northwind Apparel</h2><p class="t-title">The Warehouse dresses like your brand.</p>${go('Open the Warehouse', '#warehouse', { attrs: 'data-ware-go' })}</div><div class="j-cover" data-cover></div></section>
<section class="j-coins" data-theme="yellow" data-piece="coins"><div class="j-coin" data-coin><img src="coin/img/coin-hero.webp" alt="" loading="lazy"></div><div class="j-t"><h2 class="t-shout">Coins count people.</h2><p class="t-title">Someone new remixes your Space. One coin.</p>${go('Earn a few', '#coins')}</div></section>
<section class="j-shell" data-piece="shell" data-turn="brand"><div class="j-side" data-theme="light"><i class="lids"></i><b class="t-shout">You.</b></div><button type="button" class="j-swap" data-swap aria-label="Pass it over"><img src="${media('w-ad-muddy')}.webp" alt="An ad called Muddy is fine" loading="lazy" width="719" height="900"></button><div class="j-side" data-theme="light"><i class="lids"></i><b class="t-shout">Us.</b></div><div class="j-under" data-theme="light"><h2 class="t-title">Shell. One screen for both of you.</h2>${go('Open Shell', '#shell')}</div></section>
<section class="j-coins j-course" data-theme="yellow" data-piece="course"><a class="j-robot" href="${COURSE}" target="_blank" rel="noopener" aria-label="Open the film course"><img src="${media('course-robot')}.webp" alt="A small robot in a red scarf walking on ice at sunset" loading="lazy" width="1280" height="720"></a><div class="j-t"><h2 class="t-shout">Never made a film?</h2><p class="t-title">Five questions, one camera. That’s your first shot.</p>${button('next', 'Open the film course', { href: COURSE, size: 'xl', attrs: 'target="_blank" rel="noopener"' })}</div></section>
<section class="j-real" data-theme="dark"><h2 class="t-head">What’s real today</h2>${toggles(STATUS.map(([n, now, next]) => [n, `<p>${now}</p><p><b>Before it’s live:</b> ${next}</p>`]))}</section>`;

/* films play only while you can see them */
export const playInView = (box, bin) => { const io = new IntersectionObserver(l => l.forEach(e => { const v = e.target; if (e.isIntersecting) { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); } else v.pause(); }), { threshold: .2 }); $$('video', box).forEach(v => io.observe(v)); bin.push(() => io.disconnect()); };
export const calmFilm = matchMedia('(prefers-reduced-motion: reduce)');

export function render(el, arg, name, ready) {
  const bin = []; let gone = false, coin = null; if (!ready) el.innerHTML = html();
  const near = (sel, f, m = '500px') => { const io = new IntersectionObserver(e => { if (e.at(-1).isIntersecting) { io.disconnect(); if (!gone) f($(sel, el)); } }, { rootMargin: m }); io.observe($(sel, el)); bin.push(() => io.disconnect()); };
  const root = document.documentElement, top = new IntersectionObserver(e => root.classList.toggle('on-yellow', e.at(-1).isIntersecting), { rootMargin: '-10px 0px -90% 0px' }); top.observe($('.j-hero', el)); bin.push(() => { top.disconnect(); root.classList.remove('on-yellow'); });
  wakeSigns(el);
  near('[data-films]', box => { box.innerHTML = REEL.map(([k, n, r]) => `<a href="#space/${k}" data-k="${k}" aria-label="${n}"><span class="pic" style="--r:${r}">${calmFilm.matches ? `<img src="${media(k)}.webp" alt="">` : `<video muted loop playsinline preload="none" poster="${media(k)}.webp" data-src="${media(k)}-loop.mp4"></video>`}</span></a>`).join(''); playInView(box, bin); });
  const shuffled = [...SKILLS].filter(s => s[2].length < 62).sort(() => Math.random() - .5); let at = 0;
  const line = () => { const s = shuffled[at++ % shuffled.length], p = $('[data-line]', el); p.textContent = s[2]; if (!calmFilm.matches) p.animate([{ transform: 'translateY(.18em) scale(1,.86)' }, { transform: 'translateY(-.04em) scale(1,1.04)', offset: .6 }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.3,.7,.3,1)' }); }; line();
  const dress = i => { const b = BRANDS[i], s = $('.j-ware', el); s.dataset.brand = b.k; $('[data-brand-name]', s).textContent = b.name; $('[data-cover]', s).innerHTML = `<img src="${media(b.cover)}.webp" alt="" loading="lazy">`; $$('[data-brand-n]', s).forEach((x, n) => x.setAttribute('aria-pressed', n === i)); store.set('brand', b.k); }; dress(Math.max(0, BRANDS.findIndex(b => b.k === store.get('brand'))));
  near('.j-coins', async () => { if (await need('../coin/coin.min.js') && !gone) { const c = $('[data-coin]', el); c.innerHTML = ''; coin = window.Coin(c); } });
  const FACES = ['cat-up', 'dog-shy', 'mouse-up', 'bird-shy', 'cat-shy', 'mouse-wow']; let face = 0, busy = false;
  const press = e => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.to) $(`[data-piece="${t.dataset.to}"]`, el).scrollIntoView({ behavior: calmFilm.matches ? 'instant' : 'smooth' });
    if ('duck' in t.dataset && !busy) { const img = $('img', t), src = url(`../kit/critters/${FACES[++face % FACES.length]}.webp`), nx = new Image(); nx.src = src; busy = true; const a = calmFilm.matches ? null : img.animate({ transform: ['none', 'translateY(8%)', 'translateY(105%)'] }, { duration: 200, easing: 'ease-in', fill: 'forwards' }); Promise.all([nx.decode().catch(() => {}), a?.finished]).then(() => { img.src = src; a?.cancel(); if (a) img.animate({ transform: ['translateY(105%)', 'translateY(-4%)', 'none'] }, { duration: 280, easing: 'cubic-bezier(.2,.8,.3,1)' }); busy = false; }); }
    if ('another' in t.dataset) line();
    if (t.dataset.brandN) dress(+t.dataset.brandN);
    if ('swap' in t.dataset) { const s = $('.j-shell', el); s.dataset.turn = s.dataset.turn === 'brand' ? 'team' : 'brand'; }
  };
  el.addEventListener('click', press);
  return () => { gone = true; coin?.remove?.(); bin.forEach(f => f()); el.removeEventListener('click', press); $$('[data-sign]', el).forEach(e => e._sign?.destroy()); };
}
