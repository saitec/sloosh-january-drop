/* A small server for looking at the site: node tools/serve.mjs, then open the address it prints. */
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { gzipSync } from 'node:zlib'; import { pathToFileURL } from 'node:url';
const TYPE = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml', webp: 'image/webp', mp4: 'video/mp4', woff2: 'font/woff2', txt: 'text/plain' }, root = path.resolve(import.meta.dirname, '../site');
/* base is the folder the site sits in, as it does on GitHub Pages */
export const serve = (port = 4710, base = '/') => new Promise(ok => {
  const s = http.createServer((q, r) => {
    const p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (!p.startsWith(base)) { r.writeHead(404); return r.end(); }
    const f = path.join(root, p.slice(base.length) || 'index.html'); if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    const x = f.split('.').pop(), h = { 'content-type': TYPE[x] || 'application/octet-stream', 'accept-ranges': 'bytes' }, n = fs.statSync(f).size, m = /bytes=(\d+)-(\d*)/.exec(q.headers.range || '');
    if (/^(html|js|css|json|svg)$/.test(x)) { const z = gzipSync(fs.readFileSync(f)); r.writeHead(200, { 'content-type': h['content-type'], 'content-encoding': 'gzip', 'content-length': z.length }); return r.end(z); }
    if (m) { const a = +m[1], b = m[2] ? +m[2] : n - 1; r.writeHead(206, { ...h, 'content-range': `bytes ${a}-${b}/${n}`, 'content-length': b - a + 1 }); return fs.createReadStream(f, { start: a, end: b }).pipe(r); }
    r.writeHead(200, { ...h, 'content-length': n }); fs.createReadStream(f).pipe(r);
  }).listen(port, () => ok(s));
});
if (import.meta.url === pathToFileURL(process.argv[1]).href) { const port = +process.env.PORT || 4710; await serve(port); console.log(`http://localhost:${port}`); }
