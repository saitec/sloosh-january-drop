/* The design system, shown by using it. One thing wakes at a time: the logo when you arrive, the rest as you reach it. */
import { $, $$, esc, button, icon, credits, copy, calm, need, sheet, idle, url, clock } from './lib.js';
import * as films from './films.js';
import { row } from './feed.js';
import { signs } from './words.js';
import PARTS from '../data/parts.js';
import { DATE, TOKENS, EYES, RUNGS, WORDS, LOOPS, SPEED, STORIES, NOTES } from '../data/system.js';

export const title = () => 'The design system';
const LID = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M3 9.500c3 6 15 6 18 0M12 14.500v3.600M6.600 13l-2 3M17.400 13l2 3"/></svg>';
const cell = i => `background-position:${(i % 5) * 25}% ${(i / 5 | 0) * 50}%`;
const shot = i => `background-position:${(i % 4) * 100 / 3}% ${(i / 4 | 0) * 50}%`, gif = i => `https://github.com/saitec/Sloosh-Warehouse/blob/main/design-system/loops/${LOOPS[i][4]}.gif`;
const toggles = (l, open) => l.map(([h, b]) => `<details><summary class="t-title">${h}</summary><div class="t-body">${b}</div></details>`).join('');

export const html = () => `
<section class="s-hero" data-theme="yellow">
  <div class="s-top"><h1 class="t-title" tabindex="-1">The Sloosh design system</h1><p class="t-title">${DATE}</p><nav class="s-jump" aria-label="On this page">${[['eyes', 'Logo'], ['loops', 'Loops'], ['cols', 'Colour'], ['type', 'Type'], ['parts', 'Parts'], ['offer', 'School']].map(([k, n]) => `<button type="button" data-jump="s-${k}">${n}</button>`).join('')}</nav></div>
  <div class="big" data-logo><img src="kit/sloosh-wordmark-ink.svg" width="1603" height="714" alt="Sloosh"></div>
  <div class="s-hero-b"><p class="t-head" data-rung aria-live="polite">Press it.</p>
    <div class="s-rungs" role="group" aria-label="How hard you press">${RUNGS.map((r, i) => `<button type="button" data-rung-n="${i + 1}" aria-label="${i + 1}, ${r}">${LID}</button>`).join('')}</div>
    <div class="s-grounds" role="group" aria-label="Ground">${[['yellow', 'Yellow'], ['dark', 'Black'], ['light', 'White']].map(([k, n], i) => `<button type="button" data-ground="${k}" aria-pressed="${!i}"><i></i>${n}</button>`).join('')}</div></div>
</section>
<section class="s-eyes" data-theme="yellow"><button type="button" class="s-cut" data-cut aria-label="Cut through the eyes"><img src="logo/eyes/classic.webp" width="576" height="453" alt=""></button>
  <div class="s-eyes-b"><h2 class="t-shout">Same O.<br>New eyes.</h2><div class="s-pick" role="group" aria-label="Pick the eyes">${EYES.map((e, i) => `<button type="button" data-eye-n="${e}" aria-label="${e}" aria-pressed="false" style="${cell(i)}"></button>`).join('')}</div></div></section>
<section class="s-two">
  <div class="s-lights" data-lights-tile><h2 class="t-shout" data-lights-word>Open means on.</h2><button type="button" data-slot="switch" role="switch" aria-checked="false" data-state="unchecked" aria-label="Lights" data-lights><span data-slot="switch-thumb"></span></button><p class="t-title" data-lights-say>Closed means off. Turn the lights on.</p></div>
  <div class="s-coin" data-theme="dark"><h2 class="t-shout">Shiny.</h2><div class="s-coin-l" data-coin><img src="coin/img/coin-hero.webp" alt="" loading="lazy"></div><div class="s-coin-b"><p class="t-title">Credits are a coin. Everywhere.</p>${button('wand', 'Spend some', { attrs: 'data-spend', end: `<span class="n">${credits(12)}</span>` })}</div></div>
</section>
<section class="s-say" data-theme="yellow"><div class="s-sign" data-stage>Looking.</div><div class="s-words" role="group" aria-label="Pick a word">${WORDS.map(([k, w], i) => `<button type="button" data-word-n="${k}" aria-pressed="${!i}">${w}</button>`).join('')}</div></section>
<section class="s-loops" data-theme="${LOOPS[0][3] ? 'dark' : 'yellow'}"><div class="s-loops-h"><h2 class="t-shout">All it can do.</h2><p class="t-title">Twelve loops, ready to post.</p></div>
  <button type="button" class="s-film" data-loop-play aria-label="Pause" style="${shot(0)}"><video muted loop playsinline preload="none" aria-hidden="true" tabindex="-1"></video></button>
  <div class="s-loops-b"><div aria-live="polite"><p class="t-head" data-loop-name>${LOOPS[0][1]}</p><p class="t-title" data-loop-use>${LOOPS[0][2]}</p></div>${button('out', 'Get the GIF', { href: gif(0), size: 'xl', attrs: 'data-gif target="_blank" rel="noopener"' })}</div>
  <div class="s-strip" role="group" aria-label="Pick a loop">${LOOPS.map(([, w], i) => `<button type="button" data-loop-n="${i}" aria-label="${w.replace(/\.$/, '')}" aria-pressed="${!i}" style="${shot(i)}"></button>`).join('')}</div></section>
<section class="s-cols" aria-label="Colour"><button type="button" data-hex="#FECC15" data-theme="yellow"><b class="t-shout">Yellow.</b><span class="t-title">#FECC15${icon('copy')}</span></button><button type="button" data-hex="#0A0A0A" data-theme="dark"><b class="t-shout">Ink.</b><span class="t-title">#0A0A0A${icon('copy')}</span></button><button type="button" data-hex="#FAFAFA" data-theme="light"><b class="t-shout">Paper.</b><span class="t-title">#FAFAFA${icon('copy')}</span></button><div class="s-toks" role="group" aria-label="The quiet ones">${TOKENS.map(([t, a, b]) => `<button type="button" data-hex="var(--${t})"><i style="--a:${a};--b:${b}"></i><b>${t}${icon('copy')}</b><span>${a}</span><span>${b}</span></button>`).join('')}</div></section>
<section class="s-type"><p class="t-shout">Shout once.</p><p class="t-head">Then say it.</p><p class="t-title">Then explain it.</p><p class="t-body">Then stop. One typeface, Outfit. Five sizes. Eight words a line.</p><p class="t-small">And a small one, for the small things.</p></section>
<section class="s-parts" id="parts"><h2 class="t-shout">Every part.</h2><p class="t-title">The whole shadcn/ui set, in our clothes.</p><p class="t-body">Yellow is for the one main button. Ink is for the quieter ask beside it.</p><div style="display:flex;flex-wrap:wrap;gap:8px;margin:14px 0 26px;padding:0 var(--pad)">${button('', 'Make it for me', { act: 'none' })}${button('', 'Get my three', { act: 'none', variant: 'ink' })}</div><div class="s-find"><label class="vh" for="s-find">Find a part</label><div class="s-find-i">${icon('search')}<input id="s-find" type="search" placeholder="Find a part" autocomplete="off" spellcheck="false"></div><div class="s-names" data-short role="group" aria-label="All the parts">${Object.keys(PARTS).map(k => `<button type="button" data-part="${k}">${k.replaceAll('-', ' ')}</button>`).join('')}<button type="button" class="s-all" data-all>Show all</button></div><p class="t-body" data-none hidden>Not in the box. Try a shorter word.</p></div><div data-parts></div></section>
<section class="s-offer"><h2 class="t-shout">Get the tool.<br>Or get the people.</h2><p class="t-title">Agents can make anything. Sloosh knows what’s worth making.</p></section>
<section class="s-people"><a href="#school" data-theme="yellow"><div data-sign="boing" data-word="Train your eye." data-tall="Train&#10;your&#10;eye."></div><p class="t-title">Sloosh School turns creatives into creative engineers.</p></a><a href="#hire" data-theme="yellow"><div data-sign="peek" data-word="Borrow our eyes." data-tall="Borrow&#10;our eyes."></div><p class="t-title">Then they join your team. Every token earns its keep.</p></a></section>
<section class="s-site"><div class="s-site-h"><h2 class="t-shout">Go on, use it.</h2>${button('eye', 'Open the new site', { href: '#home', size: 'xl' })}</div><div data-feed></div></section>
<section class="s-fast" data-theme="light"><h2 class="t-shout">Quick.</h2><dl>${SPEED.map(([n, a, b, u, k]) => `<div><dt class="t-title">${n}</dt><dd><i style="--w:1"></i><span>${a.toLocaleString('en-US')}${u}</span></dd><dd class="new"><i style="--w:${(b / a).toFixed(3)}"></i><b>${b.toLocaleString('en-US')}${u}</b></dd></div>`).join('')}</dl><p class="t-body">Grey is the January drop as it was. Yellow is this one. Measured on a computer with no graphics chip.</p></section>
<section class="s-more"><h2 class="t-head">Who does what</h2>${toggles(STORIES)}<h2 class="t-head">The small print</h2>${toggles(NOTES)}</section>`;

export function render(el, arg, name, ready) {
  if (!ready) el.innerHTML = html();
  const bin = [], on = (t, n, f, o) => { t.addEventListener(n, f, o); bin.push(() => t.removeEventListener(n, f, o)); }, root = document.documentElement;
  let gone = false, L = null, sign = null, parts = null, cutting = 0, eye = 0, held = false, n = 0, shown = 0;

  /* things wake as you get near them, once */
  const near = (sel, f, margin = '500px') => { const x = $(sel, el), io = new IntersectionObserver(e => { if (e.at(-1).isIntersecting) { io.disconnect(); if (!gone) f(x); } }, { rootMargin: margin }); io.observe(x); bin.push(() => io.disconnect()); };
  const seen = (sel, f) => { const io = new IntersectionObserver(e => f(e.at(-1).isIntersecting), { threshold: .15 }); io.observe($(sel, el)); bin.push(() => io.disconnect()); };

  /* the logo: each press is worse than the last, and the row of eyes counts them */
  const hero = $('.s-hero', el), big = $('[data-logo]', el), marks = $$('[data-rung-n]', el), say = $('[data-rung]', el);
  const climb = k => { n = k; say.textContent = RUNGS[k - 1] + '.'; marks.forEach((m, i) => m.toggleAttribute('data-on', i < k)); };
  const live = () => !!$('canvas', big), flat = () => { climb(n % 10 + 1); if (!calm.matches) flop(n); };
  const flop = k => {
    const up = Math.min(k, 9);
    big.animate([{ transform: 'none' }, { transform: `scale(${1 + up * .012},${1 - up * .035})`, offset: .16 }, { transform: `translateY(${-up * 1.1}%) rotate(${k % 2 ? up * .7 : -up * .7}deg) scale(${1 - up * .006},${1 + up * .02})`, offset: .42 }, { transform: `rotate(${k % 2 ? -up * .4 : up * .4}deg)`, offset: .7 }, { transform: 'none' }], { duration: 300 + up * 60, easing: 'cubic-bezier(.3,.7,.3,1)' });
    if (hero.dataset.theme !== 'yellow') return; $('.s-pair', big)?.remove();
    const e = Object.assign(new Image(), { className: 's-pair', alt: '', src: url(`../logo/eyes/${EYES[k % 10 ? k : 1]}.webp`) }); big.append(e); setTimeout(() => e.remove(), 900 + up * 60);
  };
  const wake = async () => { if (L || gone) return; await need('../logo/sloosh-logo.js'); if (gone || L || !window.SlooshLogo) return; try { L = window.SlooshLogo(big, { tone: hero.dataset.theme === 'yellow' ? 'ink' : 'yellow' }); } catch {} };
  if (calm.matches) on(big, 'click', flat); else { const c = navigator.connection; if (c?.saveData || /2g|3g/.test(c?.effectiveType || '')) on(big, 'pointerdown', wake, { once: true }); else (document.readyState === 'complete' ? Promise.resolve() : new Promise(r => addEventListener('load', r, { once: true }))).then(() => idle(wake)); on(big, 'pointerup', () => setTimeout(() => { if (!live()) return flat(); const r = L?.state?.().rung; climb(r ? r : n % 10 + 1); })); }
  let still = 0, inView = true; seen('.s-hero', v => { inView = v; v ? L?.play?.() : L?.pause?.(); });
  on(window, 'scroll', () => { if (!inView && !still) return; if (!still) L?.pause?.(); clearTimeout(still); still = setTimeout(() => { still = 0; if (inView) L?.play?.(); }, 260); }, { passive: true });

  /* the match cut: one round of every pair, three a second, then it rests until you press it */
  const pic = $('[data-cut] img', el), picks = $$('[data-eye-n]', el);
  const show = (i, tell) => { eye = i; pic.src = url(`../logo/eyes/${EYES[i]}.webp`); if (tell) { picks.forEach((p, j) => p.setAttribute('aria-pressed', j === i)); L?.eyes?.(EYES[i]); } };
  const cut = go => { clearInterval(cutting); cutting = 0; if (!go || calm.matches || held) return; let beat = 0; cutting = setInterval(() => { if (document.hidden) return; show((eye + 1) % EYES.length); if (++beat >= EYES.length) { clearInterval(cutting); cutting = 0; } }, 350); };
  near('.s-eyes', () => Promise.all(EYES.map(e => { const i = new Image(); i.src = url(`../logo/eyes/${e}.webp`); return i.decode().catch(() => {}); })).then(() => { if (!gone) seen('.s-cut', v => cut(v && !shown++)); }));

  /* lights: one switch turns the whole page */
  const lights = $('[data-lights]', el);
  const light = v => { root.dataset.theme = v ? 'light' : 'dark'; lights.setAttribute('aria-checked', v); lights.dataset.state = v ? 'checked' : 'unchecked'; $('[data-lights-word]', el).textContent = v ? 'Oh, hello.' : 'Open means on.'; $('[data-lights-say]', el).textContent = v ? 'Open means on. Lights off?' : 'Closed means off. Turn the lights on.'; };
  light(root.dataset.theme === 'light'); bin.push(() => window.THEME?.refresh());

  near('.s-coin', async () => { if (await need('../coin/coin.min.js') && !gone) { const c = $('[data-coin]', el); c.innerHTML = ''; el._coin = window.Coin(c); bin.push(() => el._coin?.remove?.()); } });
  const stage = $('[data-stage]', el), word = async k => { const Sign = await signs(); if (!Sign || gone) return; sign?.destroy(); sign = Sign(stage, { scene: k, word: WORDS.find(w => w[0] === k)[1] }); };
  near('.s-say', () => word(WORDS[0][0]));

  /* the loops: one player, so one loop at a time. It rests off screen, and waits for a press when motion is off. */
  const box = $('.s-loops', el), stageB = $('[data-loop-play]', el), film = $('video', stageB); let loop = 0, rest = calm.matches, inLoops = false;
  const roll = () => { const go = inLoops && !rest; stageB.setAttribute('aria-label', rest ? 'Play' : 'Pause'); if (!go) return film.pause(); if (film.dataset.n !== '' + loop) { film.dataset.n = loop; film.src = url(`../media/loop-${LOOPS[loop][0]}.mp4`); } film.play().catch(() => {}); };
  const pickLoop = i => { loop = i; const [, w, use, dark] = LOOPS[i]; box.dataset.theme = dark ? 'dark' : 'yellow'; film.pause(); film.removeAttribute('src'); film.load(); film.dataset.n = ''; box.style.background = ''; stageB.style.cssText = shot(i); $('[data-loop-name]', el).textContent = w; $('[data-loop-use]', el).textContent = use; $('[data-gif]', el).href = gif(i); $$('[data-loop-n]', el).forEach((x, j) => x.setAttribute('aria-pressed', j === i)); roll(); };
  /* browsers paint a film's yellow a hair off the page's, so the ground takes its colour from the film and no edge shows */
  on(film, 'playing', () => { try { const c = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d'); c.drawImage(film, 0, 0, 8, 8, 0, 0, 1, 1); box.style.background = `rgb(${[...c.getImageData(0, 0, 1, 1).data].slice(0, 3)})`; } catch {} });
  seen('.s-film', v => { inLoops = v; roll(); }); bin.push(() => { film.pause(); film.removeAttribute('src'); film.load(); });
  near('.s-people', async x => { const Sign = await signs(); if (Sign && !gone) $$('[data-sign]', x).forEach(s => { const g = Sign(s, { quiet: true }); bin.push(() => g.destroy()); }); });
  near('[data-feed]', x => { x.innerHTML = [['race', 'clay']].map(r => row(r)).join(''); films.sleep(false); films.watch(x); bin.push(() => films.forget(x)); });
  let boarding; const board = () => boarding ??= (async x => { await sheet('../ui/dist/parts.css').catch(() => {}); if (await need('../ui/dist/parts.js') && !gone) parts = window.SlooshParts?.mount(x, { kit: url('../kit/'), themes: false }); await new Promise(r => setTimeout(r, 350)); })($('[data-parts]', el));
  near('[data-parts]', board, '700px');

  /* a part's name copies its line and takes you to it */
  const ODD = { combobox: '[role=combobox]', sonner: '[data-slot=button]', calendar: '.sp-show-cal', chart: '[data-slot=chart]' };
  const jump = async k => {
    await board(); const q = $('#s-find', el); q.value = ''; q.dispatchEvent(new Event('input')); const tile = $('.sp-' + PARTS[k].toLowerCase(), el); if (!tile) return;
    const x = $$(ODD[k] || `[data-slot="${k}"],[data-slot^="${k}-trigger"],[data-slot^="${k}"]`, k === 'calendar' ? el : tile).find(e => e.offsetParent && e.offsetWidth > 8) || tile; for (const t of [0, 120, 500]) setTimeout(() => gone || x.scrollIntoView({ block: x.offsetHeight > innerHeight * .7 ? 'start' : 'center', behavior: 'instant' }), t); /* pictures above it are still finding their size */ x.setAttribute('data-here', ''); setTimeout(() => x.removeAttribute('data-here'), 2600);
  };
  on($('#s-find', el), 'input', e => { if (e.target.value) $('.s-names', el).removeAttribute('data-short'); const v = e.target.value.trim().toLowerCase().replace(/[\s-]+/g, ' '); let any = false; $$('[data-part]', el).forEach(b => { const hit = b.textContent.includes(v); b.hidden = !hit; any ||= hit; }); $('[data-none]', el).hidden = any; });
  on($('#s-find', el), 'keydown', e => { if (e.key === 'Enter') $$('[data-part]', el).find(b => !b.hidden)?.click(); });

  on(el, 'click', e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.rungN) { const k = +d.rungN; climb(k); live() ? L?.rung?.(k, [0, 1, 5, 4, 0, 1, 3, 0, 2, 3][k - 1]) : L || calm.matches ? calm.matches || flop(k) : wake().then(() => setTimeout(() => live() ? L.rung(k, 0) : flop(k), 60)); }
    else if (d.jump) $('.' + d.jump, el).scrollIntoView({ behavior: calm.matches ? 'instant' : 'smooth' });
    else if ('all' in d) $('.s-names', el).removeAttribute('data-short');
    else if (d.part) { copy(`npx shadcn@latest add ${d.part}`, 'Copied. Paste it in your project.'); jump(d.part); }
    else if (d.ground) { hero.dataset.theme = d.ground; L?.tone?.(d.ground === 'yellow' ? 'ink' : 'yellow'); $('img', big).src = url(`../kit/sloosh-wordmark${d.ground === 'yellow' ? '-ink' : ''}.svg`); $$('[data-ground]', el).forEach(x => x.setAttribute('aria-pressed', x === b)); yellow(true); }
    else if ('cut' in d) { if (cutting) { cut(false); show(eye, true); } else if (calm.matches) show((eye + 1) % EYES.length, true); else { held = false; picks.forEach(p => p.setAttribute('aria-pressed', false)); cut(true); } }
    else if (d.eyeN) { held = true; cut(false); show(EYES.indexOf(d.eyeN), true); }
    else if ('lights' in d) light(b.getAttribute('aria-checked') !== 'true');
    else if ('spend' in d) el._coin?.spend?.();
    else if (d.wordN) { $$('[data-word-n]', el).forEach(x => x.setAttribute('aria-pressed', x === b)); word(d.wordN); }
    else if (d.loopN) pickLoop(+d.loopN);
    else if ('loopPlay' in d) { rest = !rest; roll(); }
    else if (d.hex) copy(d.hex, d.hex + ' copied.');
  });
  return () => { gone = true; clearInterval(cutting); clearTimeout(still); bin.forEach(f => f()); L?.destroy?.(); sign?.destroy(); parts?.unmount(); };
}
