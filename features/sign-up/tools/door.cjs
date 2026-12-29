/* Writes the first screen into index.html as plain HTML, so it shows before any script runs. Run it after changing words.js or the door in app.js. */
const { chromium } = require(process.env.PW || 'playwright-core'), fs = require('fs'), f = __dirname + '/../site/index.html';
(async () => { const b = await chromium.launch({ executablePath: process.env.EXE }), p = await b.newPage(); await p.goto(process.env.URL_ || 'http://localhost:4703/'); const h = (await p.evaluate(() => SCREENS.door())).replace(/ src="mascots[^"]*"/, '');
  fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace(/<!--door-->[\s\S]*<!--\/door-->/, () => `<!--door-->${h}<!--/door-->`)); await b.close(); })();
