/* Opens everything in this repo on your computer: node start.mjs. Nothing to install. */
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const root = import.meta.dirname, TYPE = { html: 'text/html', js: 'text/javascript', mjs: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml', webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', gif: 'image/gif', mp4: 'video/mp4', webm: 'video/webm', mp3: 'audio/mpeg', wav: 'audio/wav', woff2: 'font/woff2', txt: 'text/plain; charset=utf-8', md: 'text/plain; charset=utf-8' };
export const serve = port => new Promise((ok, no) => {
  const s = http.createServer((q, r) => {
    let f; try { f = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname)); } catch { f = ''; }
    if (f === path.join(root, '/')) f = path.join(root, 'tools/front.html');
    const inside = path.relative(root, f); if (!f || inside.startsWith('..') || inside.split(path.sep).includes('.git')) { r.writeHead(404); return r.end(); }
    if (fs.existsSync(f) && fs.statSync(f).isDirectory()) { if (!q.url.split('?')[0].endsWith('/')) { r.writeHead(302, { location: q.url.replace(/(\?|$)/, '/$1') }); return r.end(); } f = path.join(f, 'index.html'); }
    if (!fs.existsSync(f)) { r.writeHead(404); return r.end('Not here'); }
    const n = fs.statSync(f).size, h = { 'content-type': TYPE[f.split('.').pop()] || 'application/octet-stream', 'accept-ranges': 'bytes', 'cache-control': 'no-cache' }, m = /bytes=(\d+)-(\d*)/.exec(q.headers.range || '');
    if (m && +m[1] < n) { const a = +m[1], b = Math.min(n - 1, m[2] ? +m[2] : n - 1); r.writeHead(206, { ...h, 'content-range': `bytes ${a}-${b}/${n}`, 'content-length': b - a + 1 }); return fs.createReadStream(f, { start: a, end: b }).pipe(r); }
    r.writeHead(200, { ...h, 'content-length': n }); fs.createReadStream(f).pipe(r);
  }).on('error', no).listen(port, '127.0.0.1', () => ok(s));
});
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  let port = +process.env.PORT || 4700; for (;; port++) try { await serve(port); break; } catch (e) { if (e.code !== 'EADDRINUSE') throw e; }
  console.log(`Open http://localhost:${port}`);
}
