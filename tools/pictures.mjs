/* Takes every picture of the new site again: node tools/pictures.mjs. Needs Playwright and ffmpeg. */
import { createRequire } from 'node:module'; import { execFileSync as run } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { serve } from '../start.mjs';
const { chromium } = createRequire(import.meta.url)('playwright'), root = path.resolve(import.meta.dirname, '..'), out = path.join(root, 'drops/2027-01-january/pictures'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pics-'));
const s = await serve(0), at = `http://localhost:${s.address().port}/website/index.html`, b = await chromium.launch(), D = { width: 1440, height: 900 }, P = { width: 390, height: 844 };
const rest = (p, ms = 1200) => p.waitForTimeout(ms), make = p => p.getByRole('button', { name: /^Make it for me/ }).first().click();
const door = async p => { await make(p); await p.getByRole('dialog').getByText('Sign in to make it.').waitFor(); await rest(p); };
const google = async p => { await p.getByText('Continue with Google').click(); await p.getByText('Where do you sell?').waitFor(); await rest(p); };
const going = async p => { await p.getByRole('button', { name: 'Do it later' }).click(); await p.getByText('Making it').first().waitFor(); await rest(p, 1500); };
const done = async p => { await p.getByRole('link', { name: 'Open it' }).or(p.getByRole('button', { name: 'Open it' })).first().waitFor({ timeout: 90000 }); await rest(p, 3200); };
const open = async p => { await p.getByRole('link', { name: 'Open it' }).or(p.getByRole('button', { name: 'Open it' })).first().click(); await p.getByText('Download').first().waitFor(); await rest(p, 4000); };
const turn = p => p.getByRole('button', { name: /See it done/ }).first().click().then(() => rest(p, 3000)), feed = p => p.evaluate(() => scrollTo(0, document.querySelector('.words').getBoundingClientRect().top + scrollY - 76)).then(() => rest(p, 2200));
const SHOTS = [
  ['home-light', D, 'light', '?v=a', []], ['home-dark', D, 'dark', '?v=a', []], ['home-done', D, 'light', '?v=a', [turn]], ['home-feed', D, 'light', '?v=a', [feed]], ['home-explore', D, 'light', '?v=b', []], ['explore-dark', D, 'dark', '?v=b', []],
  ['idea', D, 'light', '?v=a#space/x-702153', []], ['door', D, 'light', '?v=a', [door]], ['where', D, 'light', '?v=a', [door, google]], ['making', D, 'light', '?v=a', [door, google, going]], ['done', D, 'light', '?v=a', [door, google, going, done]], ['result', D, 'light', '?v=a', [door, google, going, done, open]],
  ['library', D, 'light', '?v=a#library?as=creator', []], ['plans', D, 'light', '?v=a#plans', []], ['january', D, 'light', '?v=a#drop', []],
  ['phone-home', P, 'light', '?v=a', []], ['phone-home-dark', P, 'dark', '?v=a', []], ['phone-door', P, 'light', '?v=a', [door]], ['phone-explore', P, 'light', '?v=b', []], ['phone-feed', P, 'light', '?v=a', [feed]],
];
const only = process.argv.slice(2);
for (const [name, viewport, colorScheme, address, steps] of SHOTS) { if (only.length && !only.includes(name)) continue;
  const c = await b.newContext({ viewport, colorScheme, deviceScaleFactor: 2, isMobile: viewport === P, hasTouch: viewport === P }), p = await c.newPage(); p.setDefaultTimeout(20000);
  try { await p.goto(at + address); await rest(p, 3600); /* after the coin's turn */ for (const f of steps) await f(p); const f = path.join(tmp, name + '.png'); await p.screenshot({ path: f }); run('ffmpeg', ['-v', 'error', '-y', '-i', f, '-vf', `scale=${viewport === P ? 780 : 1800}:-2:flags=lanczos`, '-c:v', 'libwebp', '-quality', '82', path.join(out, name + '.webp')]); console.log(name); } catch (e) { console.error(name, e.message.split('\n')[0]); process.exitCode = 1; }
  await c.close();
}
/* the moving one: look, turn it over, press, sign in, wait, open */
if (!only.length || only.includes('great-ideas')) {
  const size = { width: 1200, height: 760 }, c = await b.newContext({ viewport: size, recordVideo: { dir: tmp, size } }), p = await c.newPage(), t0 = Date.now(), T = () => (Date.now() - t0) / 1000; p.setDefaultTimeout(60000);
  await p.goto(at + '?v=a'); await rest(p, 1500); const from = T(); await rest(p, 2200); await turn(p); await rest(p, 900); await door(p); await rest(p, 500); await google(p); await going(p); const cut = T(); await done(p); const back = Math.max(cut, T() - 3.6); await rest(p, 300); await open(p); await rest(p, 1200); const end = T();
  const v = await p.video().path(); await c.close(); const keep = `select='between(t,${from},${cut})+between(t,${back},${end})',setpts=N/25/TB`;
  run('ffmpeg', ['-v', 'error', '-y', '-i', v, '-vf', `fps=25,${keep}`, '-an', '-c:v', 'libx264', '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', path.join(out, 'great-ideas.mp4')]);
  run('ffmpeg', ['-v', 'error', '-y', '-i', path.join(out, 'great-ideas.mp4'), '-vf', 'fps=10,scale=840:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=160[p];[b][p]paletteuse=dither=bayer:bayer_scale=4', path.join(out, 'great-ideas.gif')]); console.log('great-ideas', (cut - from + end - back).toFixed(1) + 's');
}
await b.close(); process.exit();
