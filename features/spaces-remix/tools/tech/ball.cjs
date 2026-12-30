// The disco ball film. node ball.cjs <out dir>   needs EXE. A quarter turn in 6 s, which loops because the mirrors repeat every quarter.
const { chromium } = require(process.env.PW || 'playwright-core'), fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const out = process.argv[2], N = 180;
(async () => {
  const b = await chromium.launch({ executablePath: process.env.EXE }), p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  await p.setContent('<canvas id=c width=1280 height=720></canvas>'); await p.addScriptTag({ path: path.join(__dirname, '../../site/ball.js') });
  await p.evaluate(() => {
    const c = document.getElementById('c').getContext('2d'), mk = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h }), S = 1360, ball = mk(S, S), wall = mk(1280, 720), tiles = Ball.make(24);
    window.shot = t => { const turn = .3 + t * Math.PI / 2; c.fillStyle = '#000'; c.fillRect(0, 0, 1280, 720); Ball.shine(wall.getContext('2d'), 1280, 720, 640, 380, turn, 400); c.drawImage(wall, 0, 0); Ball.paint(ball.getContext('2d'), S, tiles, turn, true); c.drawImage(ball, 300, 0, 680, 680); return document.getElementById('c').toDataURL('image/png'); };
  });
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'png', '-i', '-', '-c:v', 'libx264', '-preset', 'slow', '-crf', '19', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', `${out}/d-ball.mp4`], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let f = 0; f < N; f++) { const png = Buffer.from((await p.evaluate(t => shot(t), f / N)).split(',')[1], 'base64'); if (!f) fs.writeFileSync(`${out}/d-ball.png`, png); if (!ff.stdin.write(png)) await new Promise(r => ff.stdin.once('drain', r)); }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await b.close();
})();
