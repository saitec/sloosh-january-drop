/* Uses the site like a visitor and says in one sentence what broke. node tools/check.mjs, or give it a live address. */
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { serve } from './serve.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const live = process.argv[2], base = '/sloosh-january-drop/film-course/', server = live ? null : await serve(4719, base), url = live || `http://localhost:4719${base}`, site = path.resolve(import.meta.dirname, '../site'), bad = [];
const ok = (yes, say) => { if (!yes) bad.push(say); };
const L = JSON.parse(fs.readFileSync(site + '/data/lessons.json'));
/* files */
ok(L.length === 24, `There should be 24 lessons, and there are ${L.length}.`);
for (const l of L) for (const f of [`${l.id}.webp`, `${l.id}-s.webp`, ...(l.still ? [] : [`${l.id}.mp4`, `${l.id}-loop.mp4`, `${l.id}-strip.webp`])]) ok(fs.existsSync(`${site}/media/${f}`), `Lesson ${l.n} is missing media/${f}.`);
for (const l of L) for (const [t] of l.at || []) ok(t < l.len, `Lesson ${l.n} names a moment at ${t} seconds, but the film is ${l.len} seconds long.`);
const text = ['index.html', 'data/lessons.json', 'data/start.js', ...fs.readdirSync(site + '/js').map(f => 'js/' + f)]; for (const f of text) ok(!fs.readFileSync(`${site}/${f}`, 'utf8').includes('\u2014'), `${f} has an em dash in it.`);
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]); for (const f of walk(site)) ok(fs.statSync(f).size < 32 << 20, `${path.relative(site, f)} is over 32 MB.`);

const b = await chromium.launch(), page = async (o = {}) => { const c = await b.newContext({ viewport: { width: 1440, height: 900 }, permissions: ['clipboard-read', 'clipboard-write'], ...o }), p = await c.newPage(); p.setDefaultTimeout(8000); p.on('pageerror', e => ok(false, `The page broke: ${e.message}`)); p.on('response', r => r.status() >= 400 && ok(false, `Not found: ${r.url()}`)); return p; };
const step = async (name, f) => { try { await f(); console.log('ok   ' + name); } catch (e) { ok(false, `${name}: ${e.message.split('\n')[0]}`); console.log('FAIL ' + name); } };
const must = (x, say) => { if (!x) throw Error(say); };

await Promise.all([
  step('A new person can write a first shot and send it on', async () => {
    const p = await page(); await p.goto(url); await p.click('.hero-t a'); 
    for (let i = 0; i < 5; i++) { await p.locator('.st-c button').first().click(); await p.click('[data-act=next]'); }
    await p.click('[data-size="1"]'); await p.click('[data-move="1"]'); await p.click('.mk1 [data-act=copy]'); const t = await p.evaluate(() => navigator.clipboard.readText()); must(/^Medium shot\. .*closer\. One continuous shot/.test(t), 'the copied prompt was wrong: ' + t);
    must(decodeURIComponent(await p.getAttribute('[data-agent] a', 'href')).includes(t), 'the agent link does not carry the prompt');
    await p.click('[data-act=three]'); await p.goto(url + '#film'); await p.waitForSelector('.fm li'); must(await p.locator('.fm li').count() === 3, 'three shots were not added'); await p.reload(); await p.waitForSelector('.fm li'); must(await p.locator('.fm li').count() === 3, 'the shots were gone after a reload');
  }),
  step('Lessons play, jump and step', async () => {
    const p = await page(); await p.goto(url + '#lesson-1'); await p.waitForSelector('.moments button'); const t = () => p.evaluate(() => document.querySelector('.stage video').currentTime);
    await p.click('.moments button:nth-child(3)'); await p.waitForFunction(() => document.querySelector('.stage video').currentTime > 11); await p.click('[data-c=p]'); await p.waitForTimeout(250); const a = await t(); await p.click('[data-c=f]'); await p.waitForTimeout(500); must(Math.abs(await t() - a - 1 / 24) < .025, 'one frame on was not one frame');
    await p.click('.after .t'); await p.waitForFunction(() => document.querySelector('h1')?.innerText.startsWith('Get the still')); await p.goBack(); await p.waitForFunction(() => document.querySelector('h1')?.innerText.startsWith('One sentence'));
  }),
  step('Search finds things, and says so when it can’t', async () => { const p = await page(); await p.goto(url); await p.waitForSelector('#feed .t'); must(await p.locator('#feed .t').count() === 24, 'the wall does not have 24 films'); await p.fill('#q', 'rain'); await p.waitForSelector('.fd .t'); await p.fill('#q', 'zzzz'); await p.waitForFunction(() => document.querySelector('#page').innerText.includes('Try a plainer word')); }),
  ...[360, 900].map(w => step(`Nothing scrolls sideways at ${w} wide`, async () => { const p = await page({ viewport: { width: w, height: 800 } }); for (const h of ['lessons', 'start', 'words', 'prompts', 'fix', 'film', 'shelf', 'credits', ...L.filter(l => l.n % 3 === 0).map(l => 'lesson-' + l.n)]) { await p.goto(url + '#' + h); await p.waitForTimeout(250); const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); must(over <= 0, `#${h} is ${over} pixels too wide`); } })),
  step('With less motion, nothing plays by itself', async () => { const p = await page({ reducedMotion: 'reduce' }); for (const h of ['lessons', 'lesson-5']) { await p.goto(url + '#' + h); await p.waitForTimeout(900); must(!await p.evaluate(() => [...document.querySelectorAll('video')].some(v => !v.paused)), `a film started on #${h}`); } }),
]);
await step('The first screen stays light', async () => { const p = await page({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' }), c = await p.context().newCDPSession(p); let n = 0; await c.send('Network.enable'); c.on('Network.loadingFinished', e => { n += e.encodedDataLength; }); await p.goto(url); await p.waitForTimeout(1500); console.log(`     ${Math.round(n / 1024)} KB before you scroll`); must(n < 1.1e6, `it loads ${Math.round(n / 1024)} KB`); });
await b.close(); server?.close(); if (bad.length) { console.error('\n' + [...new Set(bad)].join('\n')); process.exit(1); } console.log('\nAll good.');
