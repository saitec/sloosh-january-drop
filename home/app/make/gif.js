/* A small GIF writer. frames: ImageData of one size. One shared palette of 255 colours picked by median cut, one slot for "same as before". */
export function palette(frames, n = 255) {
  const seen = new Map(); for (const f of frames) { const D = f.data, step = Math.max(4, Math.floor(D.length / 4 / 12000) * 4); for (let i = 0; i < D.length; i += step) { const k = (D[i] >> 3) << 10 | (D[i + 1] >> 3) << 5 | D[i + 2] >> 3; seen.set(k, (seen.get(k) || 0) + 1); } }
  const px = [...seen].map(([k, c]) => [(k >> 10) * 8 + 4, (k >> 5 & 31) * 8 + 4, (k & 31) * 8 + 4, c]), span = b => { let best = 0, w = 0; for (let a = 0; a < 3; a++) { let lo = 255, hi = 0; for (const p of b) { if (p[a] < lo) lo = p[a]; if (p[a] > hi) hi = p[a]; } if (hi - lo > w) { w = hi - lo; best = a; } } return { a: best, w: w * Math.sqrt(b.reduce((s, p) => s + p[3], 0)) }; };
  let boxes = [{ p: px, ...span(px) }]; while (boxes.length < n) { boxes.sort((x, y) => y.w - x.w); const b = boxes[0]; if (b.p.length < 2) break; b.p.sort((x, y) => x[b.a] - y[b.a]); const all = b.p.reduce((s, p) => s + p[3], 0); let s = 0, i = 0; while (i < b.p.length - 1 && s < all / 2) s += b.p[i++][3]; i = Math.max(1, i); const l = b.p.slice(0, i), r = b.p.slice(i); boxes.splice(0, 1, { p: l, ...span(l) }, { p: r, ...span(r) }); }
  return boxes.map(({ p }) => { const t = p.reduce((s, x) => s + x[3], 0) || 1; return [0, 1, 2].map(a => Math.round(p.reduce((s, x) => s + x[a] * x[3], 0) / t)); });
}
function lzw(ix, out, bits = 8) {
  const clear = 1 << bits, end = clear + 1; let size = bits + 1, next = end + 1, cur = 0, n = 0, block = [], dict = new Map(); const push = c => { cur |= c << n; n += size; while (n >= 8) { block.push(cur & 255); cur >>>= 8; n -= 8; if (block.length === 255) { out.push(255, ...block); block = []; } } };
  push(clear); let pre = ix[0]; for (let i = 1; i < ix.length; i++) { const k = ix[i], key = pre << 8 | k, hit = dict.get(key); if (hit !== undefined) { pre = hit; continue; } push(pre); if (next < 4096) { dict.set(key, next++); if (next - 1 === 1 << size && size < 12) size++; } else { push(clear); dict = new Map(); next = end + 1; size = bits + 1; } pre = k; }
  push(pre); push(end); if (n) block.push(cur & 255); if (block.length) out.push(block.length, ...block); out.push(0);
}
/* onp(0..1). Resolves a Blob. Gives the page a breath between frames so it never freezes. */
export async function gif(frames, fps, onp, live = () => true) {
  const { width: w, height: h } = frames[0], pal = palette(frames), parts = [], u16 = v => [v & 255, v >> 8], near = new Map(); while (pal.length < 256) pal.push([0, 0, 0]); const gone = 255;
  const at = k => { let c = near.get(k); if (c === undefined) { const r = (k >> 12) * 4 + 2, g = (k >> 6 & 63) * 4 + 2, b = (k & 63) * 4 + 2; let d = 1e9; for (let i = 0; i < 255; i++) { const p = pal[i], q = (p[0] - r) ** 2 * 2 + (p[1] - g) ** 2 * 4 + (p[2] - b) ** 2 * 3; if (q < d) { d = q; c = i; } } near.set(k, c); } return c; };
  parts.push(new Uint8Array([71, 73, 70, 56, 57, 97, ...u16(w), ...u16(h), 0xF7, 0, 0, ...pal.flat(), 0x21, 0xFF, 11, ...[...'NETSCAPE2.0'].map(c => c.charCodeAt()), 3, 1, 0, 0, 0])); let was = null;
  for (let f = 0; f < frames.length; f++) {
    const D = frames[f].data, ix = new Uint8Array(w * h), full = new Uint8Array(w * h); for (let i = 0, q = 0; q < ix.length; i += 4, q++) { const c = at((D[i] >> 2) << 12 | (D[i + 1] >> 2) << 6 | D[i + 2] >> 2); full[q] = c; ix[q] = was && was[q] === c ? gone : c; } was = full;
    const out = [0x21, 0xF9, 4, 4 | (f ? 1 : 0), ...u16(Math.round(100 / fps)), gone, 0, 0x2C, 0, 0, 0, 0, ...u16(w), ...u16(h), 0, 8]; lzw(ix, out); parts.push(new Uint8Array(out)); onp((f + 1) / frames.length); await new Promise(r => setTimeout(r)); if (!live()) return null;
  }
  parts.push(new Uint8Array([0x3B])); return new Blob(parts, { type: 'image/gif' });
}
