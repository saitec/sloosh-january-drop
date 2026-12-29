/* What each piece hands back. Pictures and films are found among finished work by what the words say;
   crop, resize, cut out, relight, bigger and words on a picture are really done, here in the page; music is really played. */
import SPACES from '../../data/spaces.js';
import { ratio } from './kinds.js';

/* finished work it can hand back: [file, shape, words] */
const MORE = [['c-shot-1', 1.81, 'serum dropper bottle amber black rock stone wet'], ['c-shot-2', 1.81, 'serum dropper bottle amber wet leaves green forest'], ['c-shot-3', 1.81, 'serum dropper bottle amber dark wood warm'], ['c-shot-4', 1.81, 'serum dropper bottle amber green linen cloth'], ['w-bottle', .8, 'bottle flask water orange steel sage'], ['w-chair', .8, 'chair linen cloth wood room furniture'], ['w-coast-walk', .8, 'walk coast sea people jacket rain cliff'], ['w-jacket', .8, 'jacket coat wax green clothes'], ['w-jug', .8, 'jug ceramic pottery cups kitchen purple'], ['w-juniper-boots', .8, 'boots wellies rain colours kids'], ['w-kidtees', .8, 'tshirt tee kids colours clothes'], ['w-launchpack', .8, 'backpack bag yellow purple studio'], ['w-linen-light', .8, 'bed linen bedroom morning light sleep'], ['w-pack', .8, 'backpack bag rucksack red studio'], ['w-ridge-coffee', .8, 'coffee mountain fog hiker jacket outdoor'], ['w-sun', .8, 'mug coffee cup sun window morning table'], ['w-tent-lake', .8, 'tent lake night camping forest'], ['w-turntable', .8, 'shoe sneaker trainer red studio'], ['w-wool-stack', .8, 'sweater jumper wool knit stack'], ['w-ad-hat', .8, 'hat beanie ad poster yellow headline'], ['w-ad-muddy', .8, 'mud trail shoe running ad headline'], ['tool-light', .8, 'hat beanie window light shadow dusk linen'], ['tool-white', .8, 'tshirt tee blue white background'], ['tool-hat', 1.14, 'hat beanie purple yellow'], ['c-shot-1', 1.81, 'serum bottle dropper black rock volcanic'], ['c-shot-2', 1.81, 'serum bottle dropper wet leaves green jungle'], ['c-shot-3', 1.81, 'serum bottle dropper dark wood'], ['c-shot-4', 1.81, 'serum bottle dropper silk linen cloth green'], ['photog1', .8, 'photographer camera street man'], ['library', 1.78, 'library books game room'], ['orbit', .75, 'space astronaut earth'], ['burger', .75, 'burger food hands grill'], ['dish', .67, 'poster film movie sci-fi signal'], ['park', 1.78, 'park crowd picnic drawing'], ['pixelfood', 1, 'icons food pixel sushi pizza'], ['ribbon', 1, 'perfume bottle gift ribbon red'], ['ginger', .67, 'cream jar christmas gingerbread winter snow'], ['stairs', .75, 'man leather jacket night stairs'], ['night2', 1, 'friends night party']];
const POOL = [...SPACES.filter(s => !/^x-/.test(s.m) && s.type !== 'tech').map(s => ({ m: s.m, r: s.r, film: !!s.film, w: `${s.name} ${s.line} ${s.tags} ${s.title || ''}`.toLowerCase() })), ...MORE.map(([m, r, w]) => ({ m, r, film: false, w }))].filter((x, i, l) => l.findIndex(y => y.m === x.m && y.film === x.film) === i);
const SECS = { 'c-ad': 10, serum: 10, popup: 12, cans: 15 };
export const hash = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = h * 33 ^ s.charCodeAt(i); return (h >>> 0).toString(36); };
/* what a piece was asked, in any order */
export const key = (own, say) => hash([...own].sort().join('|') + '|' + (say || ''));
const num = s => parseInt(hash(s), 36);
const STOP = new Set('the and with for from this that into over under very make made picture film photo shot about your our its one two are has'.split(' '));
function find(text, film, r, turn) {
  const ws = (text.toLowerCase().match(/[a-z]{3,}/g) || []).filter(w => !STOP.has(w));
  const l = POOL.filter(p => film ? p.film : !p.film).map(p => ({ p, s: ws.reduce((n, w) => n + (p.w.includes(w.replace(/s$/, '')) ? 3 : 0), 0) - Math.abs(Math.log(p.r / r)) * 1.6 + (num(p.m + text) % 100) / 200 })).sort((a, b) => b.s - a.s);
  return l[turn % Math.min(l.length, l[0].s > 2 ? 4 : 9)].p;
}
export const media = (m, film, secs) => film ? { t: 'film', src: `media/${m}.webp`, film: `media/${m}.mp4`, r: SHAPE[m] || POOL.find(p => p.m === m)?.r || 1, secs: secs || SECS[m] || 5 } : { t: 'picture', src: `media/${m}.webp`, r: SHAPE[m] || POOL.find(p => p.m === m && !p.film)?.r || POOL.find(p => p.m === m)?.r || 1 };
const SHAPE = { 'c-ad': .5626, 'c-ad-1': .5626, serum: .5626, 'tool-hat-0': 1.14, 'tool-light-0': .8, 'tool-white-0': .8, cans: .5626 };

/* ---- real pictures ---- */
/* A new shape for a finished picture: a plain background is carried on past its edge so no words are cut; anything busier is cropped. */
async function reshape(v, s) {
  const [c, g] = await draw(v), r = ratio(s.shape), W = c.width, H = c.height, tall = W / H > r;
  const flat = (x, y, w, h) => { const p = g.getImageData(x, y, w, h).data; for (let k = 0; k < 3; k++) { let a = 255, b = 0; for (let i = k; i < p.length; i += 4) { a = Math.min(a, p[i]); b = Math.max(b, p[i]); } if (b - a > 46) return false; } return true; };
  if (!(tall ? flat(0, 0, W, 2) && flat(0, H - 2, W, 2) : flat(0, 0, 2, H) && flat(W - 2, 0, 2, H))) return FIX.crop(v, { shape: s.shape, x: 50, y: 50 });
  const w = tall ? W : Math.round(H * r), h = tall ? Math.round(W / r) : H, [d, x] = sheet(w, h), ox = (w - W) / 2 | 0, oy = (h - H) / 2 | 0;
  if (tall) { x.drawImage(c, 0, 0, W, 2, 0, 0, W, oy + 1); x.drawImage(c, 0, H - 2, W, 2, 0, oy + H - 1, W, h - oy - H + 1); }
  else { x.drawImage(c, 0, 0, 2, H, 0, 0, ox + 1, H); x.drawImage(c, W - 2, 0, 2, H, ox + W - 1, 0, w - ox - W + 1, H); }
  x.drawImage(c, ox, oy); return give(d, v, { w, h });
}
const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
const sheet = (w, h) => { const c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h); return [c, c.getContext('2d', { willReadFrequently: true })]; };
const give = (c, v, more = {}) => ({ ...v, t: 'picture', src: c.toDataURL('image/webp', .82), r: c.width / c.height, w: more.w || c.width, h: more.h || c.height, ...more });
const MAX = 720;
const draw = async v => { const i = await load(v.src), k = Math.min(1, MAX / Math.max(i.naturalWidth, i.naturalHeight)), [c, x] = sheet(i.naturalWidth * k, i.naturalHeight * k); x.drawImage(i, 0, 0, c.width, c.height); return [c, x]; };
/* a file from the person: made small enough to keep in this browser */
export const keep = async src => { const [c] = await draw({ src }); return { src: c.toDataURL('image/webp', .84), r: c.width / c.height }; };
export const FIX = {
  async crop(v, s) { const [c] = await draw(v), r = ratio(s.shape), w = Math.min(c.width, c.height * r), h = w / r, [d, x] = sheet(w, h); x.drawImage(c, (c.width - w) * s.x / 100, (c.height - h) * s.y / 100, w, h, 0, 0, w, h); return give(d, v, { w: Math.round((v.w || c.width) * w / c.width), h: Math.round((v.h || c.height) * h / c.height) }); },
  async resize(v, s) { return { ...v, w: s.w, h: Math.round(s.w / v.r) }; },
  async bigger(v, s) { const i = await load(v.src); return { ...v, w: Math.round((v.w || i.naturalWidth) * s.by), h: Math.round((v.h || i.naturalHeight) * s.by) }; },
  /* starts at the edges and eats everything that looks like them */
  async cut(v, s) {
    const [c, x] = await draw(v), w = c.width, h = c.height, im = x.getImageData(0, 0, w, h), a = im.data, seen = new Uint8Array(w * h), q = []; const push = (p, o) => { if (seen[p]) return; const i = p * 4, j = o * 4; const d = Math.abs(a[i] - a[j]) + Math.abs(a[i + 1] - a[j + 1]) + Math.abs(a[i + 2] - a[j + 2]); const e = o === p ? 0 : d; if (e > s.loose * .55) return; seen[p] = 1; q.push(p); };
    for (let i = 0; i < w; i++) { push(i, i); push((h - 1) * w + i, (h - 1) * w + i); } for (let i = 0; i < h; i++) { push(i * w, i * w); push(i * w + w - 1, i * w + w - 1); }
    while (q.length) { const p = q.pop(), X = p % w, Y = p / w | 0; if (X) push(p - 1, p); if (X < w - 1) push(p + 1, p); if (Y) push(p - w, p); if (Y < h - 1) push(p + w, p); }
    for (let p = 0; p < w * h; p++) if (seen[p]) a[p * 4 + 3] = 0; x.putImageData(im, 0, 0);
    if (s.on === 'none') return give(c, v, { clear: 1 }); const [d, y] = sheet(w, h); y.fillStyle = s.on; y.fillRect(0, 0, w, h); y.drawImage(c, 0, 0); return give(d, v);
  },
  async relight(v, s) {
    const [c, x] = await draw(v), w = c.width, h = c.height, k = s.much / 100, wash = (mode, fill, a) => { x.globalCompositeOperation = mode; x.globalAlpha = a * k; x.fillStyle = fill; x.fillRect(0, 0, w, h); }, ramp = (x0, y0, x1, y1, a, b) => { const g = x.createLinearGradient(x0 * w, y0 * h, x1 * w, y1 * h); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
    if (s.light === 'window') { wash('multiply', '#7a4a3a', .75); x.globalCompositeOperation = 'screen'; x.globalAlpha = .55 * k; x.fillStyle = '#d98a3a'; x.setTransform(1, .12, -.45, 1, w * .3, 0); for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) x.fillRect(w * (.05 + i * .3), h * (.02 + j * .24), w * .24, h * .19); x.setTransform(1, 0, 0, 1, 0, 0); }
    if (s.light === 'gold') { wash('multiply', ramp(0, 0, 1, 1, '#ffd9a0', '#8a4a2a'), .8); wash('screen', ramp(0, 0, .7, .7, '#ff9a2a', '#000'), .5); }
    if (s.light === 'cold') { wash('saturation', '#808080', .45); wash('multiply', '#b9cbdc', .8); }
    if (s.light === 'night') { wash('multiply', '#26345f', .95); wash('screen', ramp(1, 0, .3, .8, '#4a6cc0', '#000'), .45); }
    if (s.light === 'clean') { wash('soft-light', '#ffffff', .7); wash('screen', '#2a2a2a', .6); }
    x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; return give(c, v);
  },
  async caption(v, s, words) {
    const text = (words || s.text || '').trim(); if (!text) return v; const over = { text, place: s.place, size: s.size, hex: s.hex }; if (v.t === 'film') return { ...v, over };
    const [c, x] = await draw(v), px = c.width * s.size / 100; x.font = `800 ${px}px Outfit`; x.letterSpacing = `${-px * .045}px`; x.fillStyle = s.hex; x.textAlign = 'center'; x.textBaseline = 'top'; const lines = []; let l = ''; for (const w of text.split(/\s+/)) { if (l && x.measureText(l + ' ' + w).width > c.width * .88) { lines.push(l); l = w; } else l = l ? l + ' ' + w : w; } lines.push(l);
    const H = lines.length * px, y = s.place === 'Top' ? c.height * .06 : s.place === 'Middle' ? (c.height - H) / 2 : c.height * .94 - H; lines.forEach((t, i) => x.fillText(t, c.width / 2, y + i * px)); return give(c, v);
  }
};

/* ---- the ones that would go to a model ---- */
const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s, first = s => (s || '').split(/[\n.]/)[0].trim();
function write(ask, given, long, turn) {
  const it = (given.match(/\b(?:of|for|about)\s+(?:our|my|a|an|the)?\s*([\w-]+(?:\s[\w-]+){0,3}?)(?=\s+(?:in|with|on|that|at|for|and)\b|[,.\n]|$)/i)?.[1] || first(given).replace(/^(a|an|the|our|my) /i, '')).toLowerCase() || 'your thing', a = ask.toLowerCase();
  if (/headline|slogan|line|title|name/.test(a)) return [`${cap(it)}. That’s it.`, `Bring the ${it.split(' ').at(-1)}.`, `Good ${it.split(' ').at(-1)}, no fuss.`, `You had us at ${it}.`][turn % 4];
  if (/script|say|talk|voice/.test(a)) return [`Okay, I did not expect this. ${cap(it)}. A week in, I still reach for it first.`, `Quick one. ${cap(it)}. Look how simple that is.`][turn % 2];
  if (/list|ideas|scenes|places|lines/.test(a)) return ['On black rock, side light', 'In wet leaves, close', 'On dark wood, low sun', 'On green linen, soft'].join('\n');
  const body = `${cap(it)}, close, a little off centre. Soft light from the left, real shadows, nothing else in frame.`; return long === 'One line' ? body.split('. ')[0] + '.' : long === 'A page' ? `${body}\n\nThe camera sits low and barely moves. Colours stay true to the product.\n\nHold on it for a beat before anything happens.` : body;
}
/* the same words twice get the next best picture; new words get their own best one */
const ASKED = new Map(), again = t => { const n = ASKED.get(t) || 0; ASKED.set(t, n + 1); return n; };
/* one time through one maker. i: which of several, turn: how many times it was asked again */
export async function make(n, got, i, turn) {
  const s = n.set, k = n.k, of = p => (got[p] || []).filter(Boolean), text = [...of('words').map(v => String(v.v ?? '')), s.say || ''].filter(Boolean).join('. '), was = of('picture')[0] || of('first')[0], own = of('words').map(v => String(v.v)), line = s.each && s.each.findIndex(l => own.includes(l)), pick = !s.use || s.said && s.said !== key(own, s.say) || s.each && line < 0 ? null : s.use[((s.each ? line : i) + turn) % s.use.length];
  if (FIX[k]) { if (pick && !turn) return media(pick); const v = of(k === 'caption' ? 'on' : 'picture')[0]; return FIX[k](v, s, of('words')[0]?.v); }
  if (k === 'write') return { t: 'words', v: pick || write(s.say, text.replace(s.say, '') || was?.title || '', s.long, turn + i) };
  if (k === 'image') { const shaped = async v => Math.abs(Math.log(v.r / ratio(s.shape))) < .12 ? v : reshape(v, s); if (pick) return shaped(media(pick)); /* their own picture comes back changed, not swapped for someone else's */ if (was && /^(data|blob):/.test(was.src)) { const l = /night|dark/.test(text) ? 'night' : /cold|snow|grey|rain/.test(text) ? 'cold' : /sun|gold|warm|beach/.test(text) ? 'gold' : ['window', 'gold', 'cold', 'clean'][(turn + i) % 4]; return FIX.relight(await FIX.crop(was, { shape: s.shape, x: 50, y: 50 }), { light: l, much: 80 }); } return shaped(media(find(text + ' ' + (was?.title || ''), false, ratio(s.shape), again(text)).m)); }
  if (k === 'clip') { const v = pick ? media(pick, true, s.secs) : media(find(text + ' ' + (was?.title || ''), true, ratio(s.shape), turn + i).m, true, s.secs); return { ...v, r: Math.abs(Math.log(v.r / ratio(s.shape))) < .12 ? v.r : ratio(s.shape), loud: s.loud }; }
  if (k === 'voice') return { t: 'sound', say: text || 'Nothing to say.', voice: s.voice, secs: Math.max(2, Math.round(text.split(/\s+/).length / 2.4)) };
  if (k === 'music') return { t: 'sound', tune: hash(text + turn), mood: s.mood, secs: s.secs };
  if (k === 'solid') return { t: 'solid', src: was.src, r: was.r, title: was.title };
}

/* ---- a tune, from its words ---- */
const songs = {};
export function tune(v) {
  return songs[v.tune + v.mood + v.secs] ??= (async () => {
    const R = 22050, C = new OfflineAudioContext(1, R * v.secs, R), seed = parseInt(v.tune, 36), rnd = i => ((seed ^ i * 2654435761) >>> 0) % 997 / 997, mood = { Bouncy: [118, [0, 4, 7, 9, 12], 'triangle'], Slow: [68, [0, 3, 7, 10, 12], 'sine'], Tense: [140, [0, 1, 5, 7, 8], 'sawtooth'], Dreamy: [84, [0, 4, 7, 11, 14], 'sine'] }[v.mood] || [100, [0, 4, 7, 9, 12], 'triangle'], b = 60 / mood[0] / 2, root = 45 + seed % 7, hz = m => 440 * 2 ** ((m - 69) / 12);
    const hit = (t, f, len, type, g) => { const o = C.createOscillator(), a = C.createGain(); o.type = type; o.frequency.value = f; a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + .012); a.gain.exponentialRampToValueAtTime(.0008, t + len); o.connect(a).connect(C.destination); o.start(t); o.stop(t + len); };
    for (let i = 0, t = 0; t < v.secs - b; i++, t += b) { const bar = i / 16 | 0, up = [0, 5, 7, 3][bar % 4]; if (i % 8 === 0) hit(t, hz(root - 12 + up), b * 7, 'triangle', .3); if (rnd(i % 16 + 3) > .34) hit(t, hz(root + 12 + up + mood[1][rnd(i % 16 + 40) * 5 | 0]), b * 2.4, mood[2], mood[2] === 'sawtooth' ? .06 : .16); if (v.mood !== 'Slow' && i % 4 === 2) hit(t, 6000, .04, 'square', .02); }
    const d = (await C.startRendering()).getChannelData(0), out = new DataView(new ArrayBuffer(44 + d.length * 2)), str = (o, t) => [...t].forEach((c, i) => out.setUint8(o + i, c.charCodeAt(0))); str(0, 'RIFF'); out.setUint32(4, 36 + d.length * 2, 1); str(8, 'WAVEfmt '); out.setUint32(16, 16, 1); out.setUint16(20, 1, 1); out.setUint16(22, 1, 1); out.setUint32(24, R, 1); out.setUint32(28, R * 2, 1); out.setUint16(32, 2, 1); out.setUint16(34, 16, 1); str(36, 'data'); out.setUint32(40, d.length * 2, 1);
    for (let i = 0; i < d.length; i++) out.setInt16(44 + i * 2, Math.max(-1, Math.min(1, d[i])) * 32000, 1); return URL.createObjectURL(new Blob([out], { type: 'audio/wav' }));
  })();
}
/* one sound at a time */
let now = null, talk = null, tell = null; const PACE = { warm: [1, .95], bright: [1.2, 1.12], deep: [.6, .85], dry: [.85, 1] };
export function hush() { now?.pause(); now = null; if (talk) speechSynthesis.cancel(); talk = null; const t = tell; tell = null; t?.(false); }
export async function play(v, on = () => {}) {
  hush(); tell = on; on(true); const mine = on, end = () => { if (tell === mine) hush(); };
  if (v.say) { if (!('speechSynthesis' in window)) return setTimeout(end, v.secs * 1000); const u = new SpeechSynthesisUtterance(v.say); [u.pitch, u.rate] = PACE[v.voice] || [1, 1]; u.lang = 'en'; u.onend = u.onerror = end; talk = u; speechSynthesis.speak(u); return; }
  const src = v.url || await tune(v); if (tell !== mine) return; now = new Audio(src); now.onended = now.onerror = end; now.play().catch(end);
}
