/* Uses the new site like a visitor would, and fails if something is broken: node tools/visit.mjs. Needs Playwright. */
import { createRequire } from 'node:module'; import { serve } from '../start.mjs';
const { chromium } = createRequire(import.meta.url)('playwright'), s = await serve(0), at = `http://localhost:${s.address().port}/website/index.html`, bad = [], b = await chromium.launch();
const visit = async (name, opts, go) => {
  const c = await b.newContext(opts), p = await c.newPage(), say = m => bad.push(`${name}: ${m}`);
  p.on('pageerror', e => say(e.message)); p.on('response', r => r.status() >= 400 && r.url().startsWith(at.slice(0, 20)) && say(`${r.status()} ${r.url()}`));
  try { await go(p, say); } catch (e) { say(e.message.split('\n')[0]); } await c.close();
};
const wide = (p, say, where) => p.evaluate(() => document.documentElement.scrollWidth - innerWidth).then(n => n > 1 && say(`${where} runs ${n}px off the side`));
const PAGES = ['home', 'home?v=b', 'plans', 'pricing', 'skills', 'warehouse', 'map', 'drop', 'library?as=creator', 'create?as=creator', 'settings?as=creator', 'spaces?as=creator'];
for (const [w, h] of [[1440, 900], [390, 844], [320, 640]]) for (const theme of ['light', 'dark']) await visit(`${w} ${theme}`, { viewport: { width: w, height: h }, colorScheme: theme }, async (p, say) => {
  for (const a of PAGES) { await p.goto('about:blank'); await p.goto(`${at}#${a}`, { waitUntil: 'load' }); await p.waitForTimeout(500); if (!(await p.locator('main').innerText()).trim()) say(`#${a} is empty`); await wide(p, say, `#${a}`); }
});
await visit('the button', { viewport: { width: 1440, height: 900 } }, async (p, say) => {
  await p.goto(`${at}?v=a`); await p.getByRole('button', { name: /^Make it for me/ }).first().click();
  const d = p.getByRole('dialog'); await d.getByText('Sign in to make it.').waitFor({ timeout: 8000 });
  for (const t of ['Continue with Claude', 'Continue with Google']) if (!await d.getByText(t).count()) say(`the door has no "${t}"`);
  await p.keyboard.press('Escape'); await d.waitFor({ state: 'hidden', timeout: 5000 });
});
await b.close(); if (bad.length) { console.error([...new Set(bad)].join('\n')); process.exit(1); } console.log(`All good: ${PAGES.length} pages, three sizes, light and dark, and the button.`); process.exit(0);
