// Draws the small coin from the same model as the big one: img/coin.svg and img/coin-strip.svg (24 steps of one full turn, sparkle first).
const { chromium } = require(process.env.PW || '/Users/saitec/Claude/warehouse-ui/shopos-ui-dev/node_modules/.pnpm/playwright-core@1.60.0/node_modules/playwright-core'), fs = require('fs'), p = require('path'), site = p.join(__dirname, '../site');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.EXE }), g = await b.newPage(); g.on('pageerror', e => { console.log('ERR', e.message); process.exitCode = 1; });
  await g.setContent('<body></body>'); await g.addScriptTag({ path: __dirname + '/zdog.js' }); await g.addScriptTag({ path: __dirname + '/coin-svg.js' });
  const f = await g.evaluate(() => Array.from({ length: 24 }, (_, i) => Coin.frame(Coin.REST + i / 24 * 2 * Math.PI)));
  const head = (w, x) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} -56 ${w} 112" width="${w}" height="112" stroke-linecap="butt" stroke-linejoin="round">`;
  fs.writeFileSync(site + '/img/coin.svg', head(112, -56) + f[0] + '</svg>');
  fs.writeFileSync(site + '/img/coin-strip.svg', head(112 * 24, -56) + f.map((h, i) => `<g transform="translate(${i * 112})">${h}</g>`).join('') + '</svg>');
  console.log(f[0].length, fs.statSync(site + '/img/coin-strip.svg').size); await b.close();
})();
