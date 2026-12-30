/* Every state, measured against the Sloosh Design System rules (Warehouse, v6.1).
   EXE=<chrome> PW=<playwright-core> node tools/audit.cjs [baseURL] [laptop|phone] [folder for pictures] */
const { chromium } = require(process.env.PW || 'playwright-core');
const base = process.argv[2] || 'http://localhost:4702/', size = process.argv[3] || 'laptop', dir = process.argv[4], phone = size === 'phone', w = ms => new Promise(r => setTimeout(r, ms));
const J = k => p => p.evaluate(k => localStorage.setItem('sloosh-plan', JSON.stringify(k)), k);
const click = s => async p => { await p.evaluate(s => { const e = [...document.querySelectorAll(s)].find(e => e.offsetWidth) || document.querySelector(s); if (!e) throw Error('nothing at ' + s); e.click(); }, s); await w(600); };
/* name, address, what to do there, plan */
const STATES = [
  ['home', '#home'], ['home, free plan', '#home', null, 'free'], ['home, 3D', '#drop-3d'], ['home, animation', '#drop-animation'], ['home, ads', '#home', p => click('.chip[data-v=Ads]')(p)],
  ['discover', '#discover'], ['apps', '#apps'], ['templates', '#templates'], ['prompt sheets', '#learn'], ['plans', '#plans'], ['plans, yearly', '#plans', click('[data-act=bill]')], ['plans, on Pro', '#plans', null, 'pro'],
  ['space, film', '#space-street'], ['space, advert', '#space-ugc-ad'], ['space, free plan', '#space-street', null, 'free'], ['missing space', '#space-nope'], ['missing page', '#nowhere'],
  ['search, empty', '#search'], ['search, found', '#search', async p => { await p.evaluate(() => { const q = document.querySelector('#q'); q.value = 'food'; q.dispatchEvent(new Event('input', { bubbles: true })); }); await w(700); }],
  ['search, nothing', '#search', async p => { await p.evaluate(() => { const q = document.querySelector('#q'); q.value = 'zzqqx'; q.dispatchEvent(new Event('input', { bubbles: true })); }); await w(700); }],
  ['menu', '#home', async p => { await p.evaluate(() => document.querySelector('#pop-menu').showPopover()); await w(500); }], ['agents', '#space-street', async p => { await p.evaluate(() => document.querySelector('#pop-agent').showPopover()); await w(500); }],
  ['join first', '#space-street', click('[data-runb]')], ['run, ask', '#space-street', click('[data-runb]'), 'pro'], ['run, short of credits', '#space-street', async p => { await p.evaluate(() => { }); await click('[data-runb]')(p); }, 'free'],
  ['brief', '#space-street', click('[data-act=go]'), 'free'], ['share', '#home', p => p.evaluate(() => document.querySelector('[data-menu] [data-act=share]').click()).then(() => w(600)), 'free'],
  ['coins', '#home', async p => { const e = await p.evaluate(() => !!document.querySelector('[data-act=coins]')); if (e) await click('[data-act=coins]')(p); }]
];
/* a run held at one point: the preview backend swapped for one that stops where it is told */
const HOLD = { making: "u => { u({ state: 'making', p: .4 }); return new Promise(() => {}); }", done: "async u => { u({ state: 'making', p: 1 }); u({ state: 'done' }); }", failed: "async () => { throw Error('x'); }" };
const run = how => async p => { await p.evaluate(f => RUN.use({ watch: (id, u) => (0, eval)('(' + f + ')')(u) }), HOLD[how]); await click('[data-runb]')(p); await click('[data-act=make]')(p); await w(900); };
const type = v => async p => { await p.evaluate(v => { const q = document.querySelector('#q'); q.value = v; q.dispatchEvent(new Event('input', { bubbles: true })); }, v); await w(700); };
const down = s => async p => { await p.evaluate(s => document.querySelector(s).scrollIntoView({ block: 'center', behavior: 'instant' }), s); await w(900); };
STATES.push(
  ['run, making', '#space-street', run('making'), 'pro'], ['run, done', '#space-street', run('done'), 'pro'], ['run, failed', '#space-street', run('failed'), 'pro'], ['run, too dear', '#space-ferry', click('[data-runb]'), 'free'],
  ['space, template', '#space-tp-stick'], ['space, post', '#kind-from-x', click('main .tile a')], ['space, technique', '#space-t-loud'], ['space, recipe open', '#space-street', click('[data-act=recipe]')],
  ['lesson', '#learn', async p => { await click('main a[href^="#lesson-"]')(p); await w(900); }], ['creator', '#by-manish'], ['model', '#model-seedance-2-5'], ['templates, ads', '#templates-ads'], ['posts', '#kind-from-x'],
  ['add a post', '#kind-from-x', click('[data-act=add-post]'), 'free'], ['add a post, wrong link', '#kind-from-x', async p => { await click('[data-act=add-post]')(p); await click('dialog [type=submit]')(p); }, 'free'],
  ['share, nothing added', '#home', async p => { await p.evaluate(() => document.querySelector('[data-menu] [data-act=share]').click()); await w(400); await click('dialog [type=submit]')(p); }, 'free'],
  ['apps drawer', '#home', async p => { if (!phone) await p.evaluate(() => document.querySelector('[data-apps]').click()); await w(700); }], ['offer closed', '#home', click('[data-act=no-sale]')], ['toast', '#space-street', async p => { await click('.dock-up')(p); await click('[data-agents] [data-v=codex]')(p); await click('[data-go]')(p); await click('[data-go2]')(p); }],
  ['plans, team', '#plans', click('[data-act=who][data-v="1"]')], ['plans, find yours', '#plans', down('.pf')], ['plans, compare', '#plans', async p => { await click('[data-act=cmp-more]')(p); await down('.cmp-t')(p); }], ['plans, questions', '#plans', async p => { await click('[data-act=to-faq]')(p); }],
  ['discover, player', '#discover', down('.pt')], ['discover, models', '#discover', down('.mt')], ['home, creators', '#home', async p => { for (let i = 0; i < 9; i++) { await p.evaluate(() => scrollBy(0, 1600)); await w(250); } await p.evaluate(() => document.querySelector('.makers')?.scrollIntoView({ block: 'center' })); await w(700); }], ['apps, all', '#apps', p => p.evaluate(() => scrollTo(0, 900)).then(() => w(700))], ['search, model', '#search', type('kling')]
);
const measure = () => {
  const out = [], add = (rule, e, x) => { const r = e.getBoundingClientRect(); out.push([rule, `${e.tagName.toLowerCase()}.${String(e.className?.baseVal ?? e.className).split(' ').slice(0, 2).join('.')}`, x, (e.innerText || '').replace(/\s+/g, ' ').slice(0, 40), Math.round(r.top + scrollY)]); };
  const top = document.querySelector('dialog[open]') || document.querySelector('[popover]:popover-open') || document.body;
  const vis = e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && !e.closest('.vh,[aria-hidden=true]'); };
  const rgb = s => { const m = s.match(/[\d.]+/g); return m ? m.map(Number) : [0, 0, 0, 0]; }, lum = c => { const f = v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); };
  const RAD = new Set([0, 2, 4, 6, 8, 10, 12, 14, 18, 20, 24, 32]);
  for (const e of top.querySelectorAll('*')) { if (!vis(e) || e.closest('svg')) continue; const c = getComputedStyle(e), r = e.getBoundingClientRect(), own = [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()), fs = parseFloat(c.fontSize);
    if (own) {
      if (!/Outfit|JetBrains/.test(c.fontFamily.split(',')[0])) add('type: Outfit only', e, c.fontFamily.split(',')[0]);
      if (fs < 12) add('type: nothing under 12', e, fs); if (fs > 40.5) add('type: titles 40 or less', e, fs); if (c.textTransform === 'uppercase') add('type: no uppercase', e, '');
      if (![12, 13, 14, 15, 16, 17, 18, 20, 22, 23, 24, 26, 28, 30, 32, 36, 40].includes(Math.round(fs))) add('type: off the scale', e, fs);
      let b = e, media = false, bg = null; while (b && !bg) { const k = getComputedStyle(b); if (k.backgroundImage !== 'none') { media = true; break; } const q = rgb(k.backgroundColor); if (q.length < 4 || q[3] > .9) bg = q; b = b.parentElement; }
      if (bg && !media && !e.closest('.pic,.tile a,.st,.lc,.ad')) { const f = rgb(c.color), L = [lum(f), lum(bg)].sort((a, b) => b - a), k = (L[0] + .05) / (L[1] + .05); if (k < 4.5 && !e.closest('[disabled],s,del')) add('contrast 4.5', e, k.toFixed(2)); if (lum(f) > .8 && bg[0] > 240 && bg[2] < 90) add('no white on yellow', e, ''); }
    }
    if (/blur/.test(c.backdropFilter || '')) add('no glass blur', e, c.backdropFilter); if (/gradient/.test(c.backgroundImage) && !e.closest('.sl-btn--primary')) add('no gradient', e, c.backgroundImage.slice(0, 50));
    const sh = c.boxShadow.match(/(-?[\d.]+)px (-?[\d.]+)px ([\d.]+)px/); if (sh && +sh[3] > 0 && !e.closest('dialog,[popover],.toasts')) add('no soft shadow', e, c.boxShadow.slice(0, 60));
    const rad = parseFloat(c.borderTopLeftRadius); if (!/%/.test(c.borderTopLeftRadius) && rad && !RAD.has(rad) && rad < Math.min(r.width, r.height) / 2 - .5) add('radius off the scale', e, c.borderTopLeftRadius);
    if (e.matches('.sl-btn')) { if (!e.querySelector('svg,.coin,i')) add('button with no icon', e, ''); if (e.scrollWidth > e.clientWidth + 1) add('button label cut', e, `${e.scrollWidth}>${e.clientWidth}`); const h = e.offsetHeight; if (![28, 32, 36, 40, 44, 48].includes(h)) add('button height off the scale', e, h); }
    if (e.matches('p') && own && r.height > 5 * parseFloat(c.lineHeight || fs * 1.4)) add('wall of text', e, Math.round(r.height));
    if (e.matches('button,a,[role=button],summary') && innerWidth < 500 && Math.min(r.width, r.height) < 28) add('small to tap', e, `${Math.round(r.width)}x${Math.round(r.height)}`);
    if (r.right > innerWidth + 2 && r.left < innerWidth && !e.closest('.row,.chips,.shelf,[data-row],.mt-s,.pt-l,.tl,.pic,canvas') && getComputedStyle(e.parentElement).overflowX === 'visible' && document.documentElement.scrollWidth > innerWidth + 1) add('spills sideways', e, Math.round(r.right));
  }
  const prim = [...top.querySelectorAll('.sl-btn--primary')].filter(e => vis(e) && getComputedStyle(e).backgroundColor === 'rgb(254, 204, 21)' && e.getBoundingClientRect().top < innerHeight && e.getBoundingClientRect().bottom > 0); if (prim.length > 1) add('more than one yellow button in view', prim[1], prim.map(e => e.innerText.trim().split('\n')[0]).join(' + '));
  for (const i of top.querySelectorAll('img')) if (vis(i) && i.complete && !i.naturalWidth) add('picture missing', i, i.src);
  return { out, h: document.documentElement.scrollHeight, fam: [...new Set([...top.querySelectorAll('*')].filter(vis).map(e => getComputedStyle(e).fontSize))].length };
};
(async () => {
  const b = await chromium.launch({ executablePath: process.env.EXE, args: ['--use-angle=metal'] }), all = {}; let q = STATES.filter((_, i) => !process.argv[5] || i % 2 === +process.argv[5]);
  await Promise.all([0, 1, 2, 3].map(async () => { while (q.length) { const [name, hash, act, plan] = q.shift(); const c = await b.newContext({ viewport: phone ? { width: 390, height: 844 } : { width: 1383, height: 900 }, isMobile: phone, hasTouch: phone, reducedMotion: 'reduce' }), p = await c.newPage(); p.setDefaultTimeout(8000); p.setDefaultNavigationTimeout(20000);
    p.on('pageerror', e => console.log('ERROR', name, e.message));
    try { await p.goto(base + '?v=a'); if (plan) await J(plan)(p); await p.evaluate(() => sessionStorage.setItem('x', 1)); await p.goto(base + '?v=a&s=1' + (/POST$/.test(hash) ? '' : hash)); await w(1500); if (/POST$/.test(hash)) { await p.evaluate(() => { location.hash = 'space-' + posts()[0].k; }); await w(1200); } if (act) await act(p);
      const m = await p.evaluate(measure); for (const [rule, el, x, t, y] of m.out) { const k = rule + ' | ' + el + ' | ' + x; (all[k] ??= { n: 0, t, in: new Set() }).n++; all[k].in.add(name); }
      if (dir) await p.screenshot({ path: `${dir}/${size}-${name.replace(/\W+/g, '-')}.png` }); } catch (e) { console.log('COULD NOT', name, e.message.split('\n')[0]); } await c.close(); } }));
  await b.close(); const l = Object.entries(all).sort(); for (const [k, v] of l) console.log(`${v.n}x ${k} | "${v.t}" | ${[...v.in].slice(0, 4).join(', ')}${v.in.size > 4 ? ' +' + (v.in.size - 4) : ''}`);
  console.log(`${size}: ${STATES.length / (process.argv[5] ? 2 : 1)} states, ${l.length} kinds of slip`);
})();
