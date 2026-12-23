/* Takes one screenshot of each post in site/posts.js from X's own embed. EXE=... node tools/posts.cjs [id ...] */
const { chromium } = require('/Users/saitec/Claude/warehouse-ui/shopos-ui-dev/node_modules/.pnpm/playwright-core@1.60.0/node_modules/playwright-core');
const fs = require('fs'), path = require('path'), out = path.join(__dirname, '../site/media/posts'); fs.mkdirSync(out, { recursive: true });
global.window = {}; require('../site/posts.js');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.EXE }), p = await b.newPage({ viewport: { width: 550, height: 1400 }, deviceScaleFactor: 2 });
  for (const s of window.POSTS) {
    if (process.argv[2] && !process.argv.includes(s.id)) continue;
    await p.goto(`https://platform.twitter.com/embed/Tweet.html?id=${s.id}&theme=dark&dnt=true&hideThread=true&conversation=none`); await p.waitForSelector('article'); await p.waitForTimeout(3500);
    await p.addStyleTag({ content: 'html,body{background:#000!important}' });
    const r = await p.evaluate(() => { const a = document.querySelector('article').getBoundingClientRect(); return { x: a.x, y: a.y, width: a.width, height: a.height }; });
    await p.screenshot({ path: `${out}/${s.id}.png`, clip: r }); console.log(s.id, s.at, Math.round(r.width), Math.round(r.height));
  }
  await b.close();
})();
