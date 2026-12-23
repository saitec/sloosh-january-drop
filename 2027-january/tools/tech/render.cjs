// node render.cjs <out dir> [name,name] [preview]   needs EXE and the site served on 4702
const { chromium } = require('/Users/saitec/Claude/warehouse-ui/shopos-ui-dev/node_modules/.pnpm/playwright-core@1.60.0/node_modules/playwright-core'), fs = require('fs'), { spawn } = require('child_process'), path = require('path');
const LEN = { type: 6, dots: 6, draw: 6, cuts: 6, wall: 6, circle: 5.4, loud: 5.4 }, out = process.argv[2], names = (process.argv[3] || Object.keys(LEN).join()).split(','), pre = process.argv[4]; fs.mkdirSync(out, { recursive: true });
(async () => {
  const b = await chromium.launch({ executablePath: process.env.EXE }), p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.message));
  await p.route('**/__film', r => r.fulfill({ contentType: 'text/html', body: fs.readFileSync(path.join(__dirname, 'film.html')) })); await p.goto('http://localhost:4702/__film'); await p.evaluate('ready');
  for (const k of names) {
    if (pre) { for (let i = 0; i < 10; i++) fs.writeFileSync(`${out}/${k}-${i}.jpg`, Buffer.from((await p.evaluate(([k, t]) => shot(k, t), [k, (i + .5) / 10 * LEN[k]])).split(',')[1], 'base64')); continue; }
    const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-crf', '14', '-pix_fmt', 'yuv420p', `${out}/t-${k}.mp4`], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let f = 0; f < LEN[k] * 30; f++) if (!ff.stdin.write(Buffer.from((await p.evaluate(([k, t]) => shot(k, t), [k, f / 30])).split(',')[1], 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
    ff.stdin.end(); await new Promise(r => ff.on('close', r)); console.log(k);
  }
  await b.close();
})();
