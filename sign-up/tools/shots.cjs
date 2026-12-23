/* Photographs every screen for screens.html and the README. Writes PNGs to the folder you name; turn them into WebP after. */
const { chromium } = require(process.env.PW || 'playwright-core'); const out = process.argv[2];
(async () => { const b = await chromium.launch({ executablePath: process.env.EXE });
  for (const [kind, w, h, d] of [['wide', 1440, 860, 1], ['phone', 390, 844, 2]]) { const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: d, hasTouch: d > 1, isMobile: d > 1 }), p = await c.newPage();
    for (const [n, hash, at, act, q = ''] of [['door', 'door', 22], ['menu', 'door', 7.9, () => p.click('.up')], ['add', 'add-claude', 0], ['addcodex', 'add-codex', 0], ['work', 'door', 10.6, () => p.fill('#email', 'maya@brand.com')], ['code', 'code', 14.8], ['caught', 'caught', 0], ['last', 'login', 18.2, null, '&last=google'], ['lastmail', 'login', 5.6, null, '&last=email'], ['in', 'in-claude', 13.45]]) {
      await p.goto(`http://localhost:4703/?still&at=${at || 1}${q}#${hash}`); await p.reload(); await p.evaluate(() => 0); await p.waitForTimeout(900); if (act) await act(); await p.mouse.move(5, 5); await p.waitForTimeout(1900); await p.screenshot({ path: `${out}/${n}-${kind}.png` }); } }
  await b.close(); })();
