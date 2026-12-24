/* Three people use Sloosh from their first visit to coming back a week later: a creator, an agency and a brand.
   EXE=<chrome> PW=<playwright-core> node tools/journeys.cjs [baseURL] [signUpURL]
   Each keeps one browser for the whole story, so what they left behind is really there when they return. Runs on a laptop and a phone. */
const { chromium } = require(process.env.PW || 'playwright-core');
const base = process.argv[2] || 'http://localhost:4702/', door = process.argv[3]; let n = 0, bad = 0;
const w = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch({ executablePath: process.env.EXE, args: ['--use-angle=metal', '--autoplay-policy=no-user-gesture-required'] });
  const person = async (name, size, story) => {
    const phone = size === 'phone', c = await b.newContext({ viewport: phone ? { width: 390, height: 844 } : { width: 1366, height: 768 }, isMobile: phone, hasTouch: phone, permissions: ['clipboard-read', 'clipboard-write'] });
    await c.route(/^https:\/\/((www\.)?sloosh\.ai|memory\.sloosh\.ai|claude\.ai|chatgpt\.com|cursor\.com)/, r => r.fulfill({ contentType: 'text/html', body: 'ok' }));
    const errs = [], ok = (t, v, x = '') => { n++; if (!v) { bad++; console.log(`FAIL ${name}, ${size}: ${t}`, x); } };
    const watch = p => { p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && !/Failed to load/.test(m.text()) && errs.push(m.text())); p.on('response', r => r.status() === 404 && errs.push('missing ' + r.url())); p.setDefaultTimeout(6000); p.setDefaultNavigationTimeout(20000); return p; };
    let p = watch(await c.newPage());
    const $e = (f, a) => p.evaluate(f, a), to = async (h, ms = 900) => { await $e(h => { location.hash = h; }, h); await w(ms); }, press = async s => { try { await p.click(s); } catch (e) { ok('can press ' + s, 0, e.message.split('\n')[0]); } await w(500); };
    const text = s => $e(s => document.querySelector(s)?.innerText || '', s), dlg = () => text('dialog[open]'), fits = async t => ok('fits: ' + t, await $e(() => document.documentElement.scrollWidth <= innerWidth + 1));
    const pop = async s => { const [q] = await Promise.all([p.waitForEvent('popup'), p.click(s)]); await q.waitForLoadState().catch(() => {}); const u = q.url(); await q.close(); await w(300); return u; };
    /* a real return: the tab is closed and opened again */
    const back = async (hash = '') => { await p.close(); p = watch(await c.newPage()); await p.goto(base + '?v=a' + hash); await w(1800); await p.keyboard.press('Escape'); await w(200); };
    const joined = plan => $e(v => localStorage.setItem('sloosh-plan', JSON.stringify(v)), plan);
    await p.goto(base + '?v=a'); await w(2600); await p.keyboard.press('Escape'); await w(200);
    await story({ ok, to, press, text, dlg, fits, pop, back, joined, phone, $e, page: () => p });
    ok('no errors all the way', !errs.length, errs.slice(0, 3).join(' | ')); await c.close();
  };

  const creator = async ({ ok, to, press, text, dlg, fits, pop, back, joined, $e, page }) => {
    ok('first screen shows work and one way in', await $e(() => document.querySelectorAll('.tile').length >= 9 && [...document.querySelectorAll('.bar [data-new]')].some(x => x.offsetWidth && /Continue/.test(x.textContent)))); await fits('home');
    ok('nobody is offered a log in', !/log ?in|sign ?in/i.test(await text('body')));
    await to('#templates'); await press('.tpg canvas'); await w(900); ok('a template says what to do, then what you get', await $e(() => document.querySelectorAll('.kl li').length >= 4 && !!document.querySelector('.kl .got') && document.querySelectorAll('.wild a').length > 0)); await fits('template');
    const k = await $e(() => SLOOSH_TEMPLATES.items.find(t => t.run).k); await to('#space-' + k, 1100); await press('[data-runb]'); ok('a run is where they join', /free credits/i.test(await dlg())); ok('no number of free credits', !/\d+ free credits/i.test(await dlg()));
    ok('joining goes to sign up', /sloosh\.ai\/sign-up/.test(await $e(() => { return document.querySelector('dialog [data-act=signup]')?.href; }))); await page().keyboard.press('Escape');
    await joined('free'); await back('#space-' + k); ok('back where they were, now with credits', await $e(k => location.hash === '#space-' + k && !!document.querySelector('[data-credits]').offsetWidth, k));
    const free = await $e(() => SLOOSH_TEMPLATES.items.filter(t => t.run).sort((a, b) => (a.run.secs || 0) - (b.run.secs || 0))[0].k); await to('#space-' + free, 1200); await press('[data-runb]'); ok('price before the press', /\d+\s*credits/.test(await dlg())); ok('free credits are enough to make something', await $e(() => !!document.querySelector('dialog [data-act=make], dialog [data-act=shorter]')), await dlg()); await press('dialog [data-act=make], dialog [data-act=shorter]'); await w(1200); ok('it shows progress', await $e(() => RUN.busy().length === 1 && !!document.querySelector('[role=progressbar]')));
    await w(8500); ok('done, with a next step', /Here it is/.test(await dlg()) && /Refine with/.test(await dlg())); await page().keyboard.press('Escape');
    if (!(await $e(() => (window.SLOOSH_ADD || []).length))) {
      await $e(() => document.querySelector('[data-menu] [data-act=share]').click()); await w(400); await press('dialog [type=submit]'); ok('an empty form says what is missing', /Add a picture or video first/.test(await dlg()));
      await page().setInputFiles('#sh-file', { name: 'a.png', mimeType: 'image/png', buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64') }); await w(400); await page().fill('#sh-name', 'My first one'); await page().fill('#sh-prompt', 'A slow pan over a kettle'); await press('dialog [type=submit]'); await w(900); ok('their Space opens', /My first one/.test(await text('main h1')));
      await back(); ok('a week later it is still theirs', await $e(() => [...document.querySelectorAll('.tile')].some(t => /My first one/.test(t.innerHTML))));
    } else await back();
    ok('coming back skips the opening', await $e(() => !document.querySelector('.intro')));
  };

  const agency = async ({ ok, to, press, text, dlg, fits, pop, back, joined, phone, $e, page }) => {
    await joined('free'); await back('#discover'); ok('newest model first', await $e(() => !!document.querySelector('.ln-t h2, [data-ln-t] h2')?.textContent)); await fits('discover');
    await press('[data-by=refs]'); ok('models sort by what they need', await $e(() => { const r = [...document.querySelectorAll('.mt-r .mt-n.on')].map(x => parseInt(x.textContent) || 0); return r.every((v, i) => !i || r[i - 1] >= v); }));
    await press('.mt-r'); await w(500); ok('a model opens', await $e(() => /^#model-/.test(location.hash) && document.querySelector('main h1').offsetHeight > 0)); await fits('model');
    await to('#templates-ads'); await press('.tpg a'); await w(900); await press('.dock-up'); await press('[data-act=agent][data-v=chatgpt]'); ok('their own agent', /ChatGPT/.test(await text('[data-go]')));
    await press('[data-go]'); await page().fill('#bf-w', 'Northwind Apparel, winter boots, dry humour'); await page().fill('#bf-l', 'https://example.com/look'); const u = await pop('[data-go2]'); ok('the brief goes with it', /^https:\/\/chatgpt\.com/.test(u) && decodeURIComponent(u).includes('Northwind Apparel') && decodeURIComponent(u).includes('example.com/look'), u.slice(0, 80));
    await to('#kind-techniques', 1300); ok('techniques join into one film', await $e(() => document.querySelectorAll('.clip').length === 3)); await fits('techniques');
    await to('#plans'); await $e(() => { for (const [s, v] of [['#pf', 50], ['#pp', 200]]) { const e = document.querySelector(s); if (e) { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); } } }); await w(200); ok('a big team is shown the big plan', /Get Max/.test(await text('main'))); ok('prices are real numbers', !/NaN|undefined/.test(await text('main'))); await fits('plans');
    await back('#space-dancer'); ok('a week later their agent is remembered', /ChatGPT/.test(await text('[data-go]')));
    await press('[aria-label="Back"]'); await w(700); ok('back works on a shared link', await $e(() => /^#?(home)?$/.test(location.hash)));
  };

  const brand = async ({ ok, to, press, text, dlg, fits, pop, back, joined, phone, $e, page }) => {
    await to('#apps'); ok('Warehouse is the first thing to do', await $e(() => /Warehouse/.test(document.querySelector('.starts .st-k').textContent))); await fits('apps');
    const u = await pop('.starts .st-k .sl-btn, .starts a.st-k'); ok('and it opens', /sloosh\.ai/.test(u), u);
    if (phone) await press('[data-act=find]'); await page().focus('.find input'); await page().fill('.find input', 'food').catch(() => {}); await w(600); ok('search by what they sell', await $e(() => document.querySelectorAll('.tile').length > 0));
    await page().fill('.find input', 'qqqq').catch(() => {}); await w(500); ok('nothing found still helps', await $e(() => /Nothing for that/.test(document.querySelector('main').textContent) && !!document.querySelector('[data-act=clear]')));
    await joined('free'); await back('#home'); const dear = await $e(() => SLOOSH_TEMPLATES.items.filter(t => t.run?.secs).sort((a, b) => b.run.secs - a.run.secs)[0].k); await to('#space-' + dear, 1100); await press('[data-runb]');
    ok('too dear: says how short, and where to go', /short|5 second/.test(await dlg()) && !/-\d/.test(await dlg()) && !!(await $e(() => document.querySelector('dialog a[href="#plans"]'))), await dlg()); await press('dialog a[href="#plans"]'); await w(700); ok('plans open, dialog gone', await $e(() => location.hash === '#plans' && !document.querySelector('dialog[open]')));
    ok('checkout is on Sloosh', await $e(() => [...document.querySelectorAll('[data-act=checkout]')].every(a => new URL(a.href).host.endsWith('sloosh.ai'))));
    await joined('creator'); await back(); ok('a paid return shows credits, not an offer', await $e(() => /\d/.test(document.querySelector('[data-credits]').textContent)));
    await to('#space-clay', 1000); await $e(() => RUN.use({ start: async () => { throw new Error('x'); } })); await press('[data-runb]'); await press('[data-act=make]'); await w(600); ok('a broken run costs nothing and says so', /cost you nothing/.test(await dlg()) && /Try again/.test(await dlg())); await page().keyboard.press('Escape');
    await to('#space-nope'); ok('a dead link has a way out', await $e(() => document.querySelectorAll('main a[href^="#"], main button').length > 0)); await fits('dead link');
  };

  /* the states nobody plans for */
  const edges = async () => {
    const ok = (t, v, x = '') => { n++; if (!v) { bad++; console.log('FAIL edges: ' + t, x); } };
    const open = async (o, init, hash = '') => { const c = await b.newContext({ viewport: { width: 1280, height: 800 }, ...o }), p = await c.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); if (init) await p.addInitScript(init); await p.goto(base + hash); await w(1500); return p; };
    let p = await open({}, "const D=Date;const t=new D('2027-03-01T10:00:00').getTime()-D.now();window.Date=class extends D{constructor(...a){a.length?super(...a):super(D.now()+t)}static now(){return D.now()+t}}"); ok('the sale strip leaves with the sale', await p.evaluate(() => { const s = document.querySelector('.sale'); return !s || !s.offsetHeight; })); await p.context().close();
    p = await open({ reducedMotion: 'reduce' }, '', '#discover'); ok('less motion: films wait', await p.evaluate(() => [...document.querySelectorAll('video')].every(v => v.paused))); ok('less motion: nothing loops', await p.evaluate(() => document.getAnimations().filter(a => a.playState === 'running' && a.effect.getTiming().iterations === Infinity).length) === 0, await p.evaluate(() => document.getAnimations().filter(a => a.playState === 'running' && a.effect.getTiming().iterations === Infinity).map(a => a.effect.target?.className?.baseVal ?? a.effect.target?.className).slice(0, 5).join())); await p.context().close();
    p = await open({}, '', '#home'); await p.keyboard.press('Escape'); await p.keyboard.press('Tab'); let seen = 0, lost = []; for (let i = 0; i < 14; i++) { const r = await p.evaluate(() => { const a = document.activeElement, s = getComputedStyle(a), r = a.getBoundingClientRect(); return [a.tagName, r.width > 0, s.outlineStyle !== 'none' || s.boxShadow !== 'none' || !!a.closest('.find')]; }); if (r[1] && r[2]) seen++; else lost.push(r[0]); await p.keyboard.press('Tab'); } ok('keyboard focus can always be seen', seen >= 13, lost.join()); await p.context().close();
    p = await open({}, '', '#home'); await p.route(/media\//, r => r.abort()); await p.evaluate(() => { location.hash = 'templates'; }); await w(1200); ok('pictures that never load leave names behind', await p.evaluate(() => [...document.querySelectorAll('.tpg a')].every(a => a.innerText.trim().length > 3))); await p.context().close();
    p = await open({ viewport: { width: 1280, height: 800 } }, '', '#home'); const small = await p.evaluate(async () => { const out = []; for (const h of ['home', 'discover', 'templates', 'apps', 'plans']) { location.hash = h; await new Promise(r => setTimeout(r, 900)); for (const e of document.querySelectorAll('main p, main span, main a, main button, main h2, main h3')) { if (!e.offsetWidth || ![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue; const z = parseFloat(getComputedStyle(e).fontSize); if (z < 12) out.push(h + ':' + e.className + ':' + z); } } return [...new Set(out)]; }); ok('no text under 12 px', !small.length, small.slice(0, 5).join(' '));
    const yellow = await p.evaluate(async () => { const out = []; for (const h of ['home', 'discover', 'templates', 'apps', 'plans', 'space-dancer']) { location.hash = h; await new Promise(r => setTimeout(r, 900)); for (const e of document.querySelectorAll('body *')) { const r = e.getBoundingClientRect(); if (r.width * r.height < 40000 || e.closest('svg')) continue; if (getComputedStyle(e).backgroundColor === 'rgb(254, 204, 21)') out.push(`${h}:${e.className}:${Math.round(r.width)}x${Math.round(r.height)}`); } } return out; }); ok('yellow is only ever small', !yellow.length, yellow.join(' ')); await p.context().close();
    if (door) { p = await open({}, '', ''); await p.goto(door); await w(2500); const t = await p.evaluate(() => document.body.innerText); ok('the door: one word for everyone', /Continue/.test(t) && !/log ?in\b/i.test(t)); ok('the door has no errors', !p.errs.length, p.errs[0]); await p.context().close(); }
  };
  /* every picture fills its place and no icon runs wild, on every kind of page */
  const whole = async size => { const c = await b.newContext({ viewport: size }), p = await c.newPage(); await p.goto(base + '?v=a'); await w(1500); await p.keyboard.press('Escape');
    const hs = await p.evaluate(() => ['home', 'discover', 'templates', 'apps', 'plans', 'feed', 'learn', ...['draw', 'film'].map(x => 'space-' + SLOOSH_TEMPLATES.items.find(t => t[x]).k), 'space-dancer', 'model-happywan']);
    for (const h of hs) { await p.evaluate(h => { location.hash = h; }, h); await w(1100); const r = await p.evaluate(() => { const out = []; const m = document.querySelector('.stage .media'), k = m?.querySelector('canvas,video,img'); if (m && k && (k.offsetWidth < m.offsetWidth - 2 || k.offsetHeight < m.offsetHeight - 2)) out.push('stage not filled');
      document.querySelectorAll('svg').forEach(s => { const r = s.getBoundingClientRect(); if (r.width > 64 && !s.closest('.ob,.nil,.mark')) out.push('huge icon ' + Math.round(r.width) + ' in ' + (s.parentElement.className.baseVal ?? s.parentElement.className)); });
      document.querySelectorAll('.st-k h2, .st-k p').forEach(t => { const r = t.getBoundingClientRect(), o = t.closest('.st-k').querySelector('.ob')?.getBoundingClientRect(); if (o && o.top < r.bottom - 1 && o.left < r.left + t.textContent.length * 7 && innerWidth < 700) out.push('object over words'); }); return out; }); n++; if (r.length) { bad++; console.log(`FAIL ${size.width} ${h}:`, r.slice(0, 3).join(', ')); } }
    await c.close(); };
  await Promise.all([{ width: 1440, height: 900 }, { width: 390, height: 844 }, { width: 820, height: 1100 }].map(whole));
  await Promise.all([person('creator', 'laptop', creator), person('agency', 'laptop', agency), person('brand', 'laptop', brand)]);
  await Promise.all([person('creator', 'phone', creator), person('agency', 'phone', agency), person('brand', 'phone', brand)]);
  await edges();
  console.log(`${n - bad} of ${n} passed`); await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('STOP', e.stack.slice(0, 700)); process.exit(1); });
