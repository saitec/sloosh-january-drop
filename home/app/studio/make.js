/* Turning a press of Make into things: which picture suits the words and the shape, what a reference comes back as,
   and a better way to say it. Pictures are drawn here, in the page. */
import SPACES from '../../data/spaces.js';
import { ratio } from './models.js';

/* ---------- pictures ---------- */
export const loadPic = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
export const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
export function draw(img, most = 1000) { const w = img.naturalWidth || img.videoWidth || img.width, h = img.naturalHeight || img.videoHeight || img.height, k = Math.min(1, most / Math.max(w, h)), c = canvas(w * k, h * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); return c; }
/* small enough to keep in this browser */
export const pack = (c, q = .82, see = false) => { const t = see ? 'image/webp' : 'image/jpeg', u = c.toDataURL(t, q); return see && !u.startsWith('data:image/webp') ? draw(c, 480).toDataURL('image/png') : u; };
/* A file from the computer becomes something this browser can remember. */
export async function keep(src) { const i = await loadPic(src), c = draw(i), x = c.getContext('2d', { willReadFrequently: true }), px = x.getImageData(0, 0, 1, 1).data[3] < 250 || x.getImageData(c.width - 1, 0, 1, 1).data[3] < 250; return { src: pack(c, .84, px), r: c.width / c.height }; }
/* the first picture of a film */
export const poster = film => new Promise((ok, no) => { const v = Object.assign(document.createElement('video'), { muted: true, preload: 'auto', src: film }); v.onloadeddata = () => { v.currentTime = Math.min(.3, v.duration / 3 || 0); }; v.onseeked = () => { const c = draw(v, 720); ok({ src: pack(c), r: c.width / c.height, secs: v.duration }); }; v.onerror = no; setTimeout(no, 8000); });

/* More room around a picture: its own edges, drawn outwards and softened, the picture itself untouched. */
export function widen(c, r, at = .5) {
  const have = c.width / c.height, w = r > have ? c.height * r : c.width, h = r > have ? c.height : c.width / r; if (Math.abs(r / have - 1) < .02) return c;
  const o = canvas(w, h), x = o.getContext('2d'), px = Math.round((w - c.width) * at), py = Math.round((h - c.height) * at), W = c.width, H = c.height;
  /* only the outermost strip grows, so nobody in the picture appears twice */
  const g = canvas(w, h), q = g.getContext('2d'), sw = Math.max(2, W * .07), sh = Math.max(2, H * .07); q.imageSmoothingQuality = 'high'; q.drawImage(c, px, py);
  if (px > 0) { q.save(); q.translate(px, 0); q.scale(-1, 1); q.drawImage(c, 0, 0, sw, H, 0, 0, px + 1, H); q.restore(); } if (w - px - W > 0) { q.save(); q.translate(w, 0); q.scale(-1, 1); q.drawImage(c, W - sw, 0, sw, H, 0, 0, w - px - W + 1, H); q.restore(); }
  if (py > 0) { q.save(); q.translate(0, py); q.scale(1, -1); q.drawImage(c, 0, 0, W, sh, 0, 0, W, py + 1); q.restore(); } if (h - py - H > 0) { q.save(); q.translate(0, h); q.scale(1, -1); q.drawImage(c, 0, H - sh, W, sh, 0, 0, W, h - py - H + 1); q.restore(); }
  x.drawImage(g, 0, 0); x.filter = `blur(${Math.max(w, h) / 90}px)`; x.drawImage(g, 0, 0); x.filter = 'none';
  /* the original goes back on top, its edge feathered into the new part */
  const top = canvas(w, h), t = top.getContext('2d'), f = Math.max(6, Math.min(W, H) * .05); t.fillStyle = '#000'; t.filter = `blur(${f / 2}px)`; const l = w > W + 1, v = h > H + 1; t.fillRect(px + (l ? f : -f * 2), py + (v ? f : -f * 2), W - (l ? 2 * f : -4 * f), H - (v ? 2 * f : -4 * f)); t.filter = 'none'; t.globalCompositeOperation = 'source-in'; t.drawImage(c, px, py); x.drawImage(top, 0, 0);
  return o;
}
const GRADES = [
  [/black and white|monochrome|b&w|noir/i, 'grayscale(1) contrast(1.25)'], [/night|dark|moon|neon/i, 'brightness(.62) saturate(1.3) hue-rotate(-14deg) contrast(1.15)'],
  [/sunset|golden|warm|dusk|autumn/i, 'sepia(.42) saturate(1.7) hue-rotate(-10deg) contrast(1.05)'], [/cold|winter|snow|ice|blue/i, 'saturate(.8) hue-rotate(12deg) brightness(1.08) contrast(1.08)'],
  [/pop|loud|bright|colou?r/i, 'saturate(2) contrast(1.18)'], [/old|vintage|film|vhs|retro/i, 'sepia(.5) contrast(.92) brightness(1.06)'], [/soft|dream|calm/i, 'brightness(1.1) contrast(.88) saturate(.9)']
];
const TURNS = ['contrast(1.12) saturate(1.25)', 'sepia(.35) saturate(1.5) contrast(1.05)', 'grayscale(1) contrast(1.25)', 'saturate(.8) hue-rotate(12deg) brightness(1.05)'];
/* What someone attached, back again in the look they asked for. */
export async function develop(src, text, r, n = 0) {
  let c = draw(await loadPic(src), 900); if (r) c = widen(c, r); const o = canvas(c.width, c.height), x = o.getContext('2d'), said = GRADES.find(([w]) => w.test(text))?.[1];
  x.filter = said ? n ? `${said} ${TURNS[n % 4]}` : said : TURNS[n % 4]; x.drawImage(c, 0, 0); return { src: pack(o), r: o.width / o.height };
}
/* A still that slowly comes closer, recorded while the job runs. */
export async function drift(src, secs = 3) {
  if (!window.MediaRecorder) return null; const img = await loadPic(src), k = Math.min(1, 720 / Math.max(img.naturalWidth, img.naturalHeight)), c = canvas(Math.round(img.naturalWidth * k / 2) * 2, Math.round(img.naturalHeight * k / 2) * 2), x = c.getContext('2d'), rec = new MediaRecorder(c.captureStream(24), { videoBitsPerSecond: 2e6 }), bits = [];
  rec.ondataavailable = e => bits.push(e.data); const end = new Promise(ok => { rec.onstop = () => ok(URL.createObjectURL(new Blob(bits, { type: rec.mimeType }))); }); rec.start(); const t0 = performance.now();
  const id = setInterval(() => { const p = Math.min(1, (performance.now() - t0) / secs / 1000), z = 1 + p * .14, w = c.width * z, h = c.height * z; x.drawImage(img, (c.width - w) * (.5 + p * .16), (c.height - h) / 2, w, h); if (p === 1) { clearInterval(id); rec.stop(); } }, 40); return end;
}

/* ---------- which made thing suits ---------- */
const POOL = SPACES.filter(s => !/^(x-|t-|d-)/.test(s.k));
export function suits({ kind, text, shape, n, not = [] }) {
  const want = ratio(shape) || (kind === 'video' ? 1.78 : 1), words = new Set((text || '').toLowerCase().match(/[a-z]{4,}/g) || []);
  return POOL.filter(s => kind === 'image' || s.film).map(s => ({ s, v: Math.abs(Math.log(s.r / want)) * 9 - `${s.tags} ${s.name} ${s.line} ${s.kinds.join(' ')}`.toLowerCase().split(/[^a-z]+/).filter((w, i, a) => words.has(w) && a.indexOf(w) === i).length * 1.1 - (kind === 'image' && !s.film ? .5 : 0) + (not.includes(`media/${s.m}.webp`) ? 1.2 : 0) + Math.random() * .4 }))
    .sort((a, b) => a.v - b.v).filter((x, i, a) => a.findIndex(y => y.s.m === x.s.m) === i).slice(0, n).map(({ s }) => ({ src: `media/${s.m}.webp`, film: kind === 'video' ? `media/${s.m}.mp4` : undefined, r: s.r }));
}
/* the film that already starts on this picture, if there is one */
export const filmOf = src => { const m = src?.match(/^media\/([\w-]+)\.webp$/)?.[1]; return m && SPACES.some(s => s.m === m && s.film) ? `media/${m}.mp4` : null; };
export const titleOf = t => { const w = t.replace(/@([\w-]+)/g, '$1').replace(/\[[^\]]*\]/g, '').trim().split(/\s+/).slice(0, 6).join(' ').replace(/[.,;:]+$/, ''); return w ? (w[0].toUpperCase() + w.slice(1)).slice(0, 42) : 'Untitled'; };

/* ---------- saying it better ---------- */
export const IDEAS = {
  image: ['A blue enamel jug on a wet stone step, one lemon beside it, morning light', 'A small dog in a yellow raincoat, waiting for a bus that is late', 'A bowl of noodles from straight above, steam rising, red table'],
  video: ['A paper boat goes down a flooded street, camera low on the water', 'A baker throws flour at the camera and laughs, slow, one take', 'An old bus climbs a mountain road in fog, headlights on'],
  voice: ['Good morning. Your coffee is ready. Your inbox is not. [laughs] Choose wisely.', '[whispers] Don’t tell anyone. But we made this in a kitchen.'],
  music: ['Slow warm guitar, a soft kick, Sunday morning', 'Bright, quick and a bit silly, claps on every beat'],
  sfx: ['Heavy rain on a tin roof, then one crack of thunder', 'A wooden door creaks open, then shuts']
};
const MORE = {
  image: [['Soft daylight from the left', 'Hard flash, black shadows', 'Low evening sun, long shadows'], ['Close, at eye level', 'From straight above', 'A wide shot with room around it'], ['Real skin and real texture, nothing polished', 'A little grain, like film', 'One strong colour, everything else quiet']],
  video: [['The camera moves in slowly', 'Handheld, walking pace', 'Locked off, nothing moves but them'], ['One take, no cuts', 'Real speed, start to finish'], ['Sound: the room, close and quiet', 'Sound: only what we can see']],
  music: [['Around 90 beats a minute', 'Around 120 beats a minute'], ['It starts bare and fills up', 'No singing'], ['Ends clean, no fade']],
  sfx: [['Recorded close'], ['A big empty room around it', 'Outdoors, no echo'], ['No music']],
  voice: []
};
export function better(text, kind) {
  let t = text.trim(); if (!t) { const l = IDEAS[kind]; return l[Math.random() * l.length | 0]; }
  t = t[0].toUpperCase() + t.slice(1); if (kind === 'voice') return /^\[/.test(t) ? t.replace(/,\s+/, '. ') : `[calm] ${t.replace(/([^.!?…\]])$/, '$1.')}`;
  t = t.replace(/([^.!?])$/, '$1.'); for (const l of MORE[kind]) { if (l.some(x => t.includes(x))) continue; t += ` ${l[Math.random() * l.length | 0]}.`; } return t;
}

/* This browser remembers about five megabytes. Close to full, new things live until the page is reloaded instead of pushing others out. */
const used = () => { let n = 0; for (const k of Object.keys(localStorage)) n += localStorage[k].length; return n; };
export function fit(data) { if (!data?.startsWith('data:') || used() + data.length < 3.6e6) return data; const [h, b] = data.split(','), s = atob(b), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return URL.createObjectURL(new Blob([u], { type: h.slice(5).split(';')[0] })); }
