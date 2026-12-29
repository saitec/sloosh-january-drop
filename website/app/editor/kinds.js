/* The pieces: what goes in, what comes out, what you can set, what it costs, how tall it is drawn.
   Heights are worked out here, never measured, so sixty pieces and their wires move without reading the page. */
import { esc, icon } from '../../js/lib.js';
import { PLANS, price } from '../../data/plans.js';

const X = {
  number: 'M9 4 7 20M17 4l-2 16M4 9h17M3 15h17', colour: 'M12 3s7 7.500 7 12a7 7 0 0 1-14 0c0-4.500 7-12 7-12z', solid: 'M3 8l9-5 9 5v8l-9 5-9-5zM3 8l9 5 9-5M12 13v8', voice: 'M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3M6 11a6 6 0 0 0 12 0M12 17v4',
  choice: 'M4 6h.01M9 6h11M4 12h.01M9 12h11M4 18h.01M9 18h11', cut: 'M6 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6M6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6M8.500 7.500 20 18M8.500 16.500 20 6', sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.500 1.500M17.500 17.500 19 19M5 19l1.500-1.500M17.500 6.500 19 5',
  join: 'M3 6h7v12H3zM14 6h7v12h-7zM8 12h8', split: 'M4 12h6M10 12l5-6h5M10 12l5 6h5', loop: 'M4 11V9a3 3 0 0 1 3-3h12M16 3l3 3-3 3M20 13v2a3 3 0 0 1-3 3H5M8 21l-3-3 3-3', caption: 'M4 5h16v14H4zM8 15h8M9 9h6M12 9v3', resize: 'M4 4h16v16H4zM9 15l6-6M11 9h4v4', fit: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5', group: 'M4 4h10v10H4zM10 14v6h10V10h-6', note: 'M5 4h14v11l-5 5H5zM14 20v-5h5', arrow: 'M6 3l12 9-5.500 1.500L10 19z', keys: 'M3 6h18v12H3zM7 10h.01M11 10h.01M15 10h.01M8 14h8', list: 'M4 6h16M4 12h16M4 18h16', many: 'M8 8h12v12H8zM4 16V4h12', dots: 'M12 5v.01M12 12v.01M12 19v.01', left: 'M4 3v18M8 7h11M8 15h7', top: 'M3 4h18M7 8v11M15 8v7', spread: 'M4 4v16M20 4v16M9 8h6v8H9z', skip: 'M5 5l9 7-9 7zM19 5v14'
};
export const glyph = k => X[k] ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${X[k]}"/></svg>` : icon(k);

/* What can travel along a wire */
export const TYPES = { words: ['text', 'words'], picture: ['pic', 'a picture'], film: ['film', 'a film'], sound: ['sound', 'a sound'], number: ['number', 'a number'], colour: ['colour', 'a colour'], solid: ['solid', 'a 3D thing'], any: ['eye', 'anything'] };
/* does an out of type t go into a port that wants w (one type or a list) */
export const fits = (t, w) => [].concat(w).some(x => x === 'any' || t === 'any' || x === t || x === 'words' && (t === 'number' || t === 'colour'));

export const SHAPES = [['1:1', 1], ['4:5', .8], ['3:4', .75], ['9:16', .5625], ['3:2', 1.5], ['16:9', 1.7778]];
export const ratio = s => SHAPES.find(x => x[0] === s)?.[1] || 1;
export const PICTURES = ['Nano Banana 3', 'Nano Banana 2.1', 'Nano Banana Pro', 'Seedream 5.5', 'GPT Image 2.5 Sunburst'], FILMS = ['Seedance 2.6', 'Seedance 2.5', 'Kling 4.5', 'Wan 3.0'];
export const VOICES = [['warm', 'Warm and close'], ['bright', 'Bright and quick'], ['deep', 'Deep and slow'], ['dry', 'Dry and calm']], MOODS = ['Bouncy', 'Slow', 'Tense', 'Dreamy'];
export const LIGHTS = [['window', 'Window at dusk'], ['gold', 'Low sun'], ['cold', 'Overcast'], ['night', 'Night'], ['clean', 'Clean and bright']];
/* A model we have no published rate for counts as one picture. */
const one = n => Math.ceil(n * PLANS.rate.picture);

const P = (k, t, name, o = {}) => ({ k, t, name, ...o });
const words = (o = {}) => P('words', 'words', 'Words', { multi: 1, ...o }), pic = (o = {}) => P('picture', 'picture', 'Picture', { need: 1, ...o });
const out = (t, name = '') => P('out', t, name || TYPES[t][0]);
/* f: how it looks. give = what someone puts in, make = costs credits, fix = small changes, flow = the order of things, end = what you get
   set: settings and what they start as. fields: what the side panel shows. line: the one setting shown on the piece itself. cost(set, times). secs: how long it takes here. */
export const KINDS = {
  words: { name: 'Words', say: 'Something typed in', ic: 'text', f: 'give', ins: [], outs: [out('words')], set: { text: '' } },
  picture: { name: 'Picture', say: 'A file, or from your library', ic: 'pic', f: 'give', ins: [], outs: [out('picture')], set: { src: '', r: 1, title: '' } },
  film: { name: 'Film', say: 'A clip of yours', ic: 'film', f: 'give', ins: [], outs: [out('film')], set: { src: '', film: '', r: 1, title: '', secs: 0 } },
  sound: { name: 'Sound', say: 'A voice, a song, a bang', ic: 'sound', f: 'give', ins: [], outs: [out('sound')], set: { url: '', title: '', secs: 0 } },
  choice: { name: 'Choice', say: 'Pick one from your list', ic: 'choice', f: 'give', ins: [], outs: [out('words')], set: { list: ['Studio', 'Beach', 'Night'], pick: 0 } },
  number: { name: 'Number', say: 'How many, how long', ic: 'number', f: 'give', ins: [], outs: [out('number')], set: { n: 3, min: 1, max: 10 } },
  colour: { name: 'Colour', say: 'One exact colour', ic: 'colour', f: 'give', ins: [], outs: [out('colour')], set: { hex: '#FECC15' } },

  write: { name: 'Write', say: 'AI writes it for you', ic: 'pen', f: 'make', ins: [words(), P('picture', 'picture', 'Picture')], outs: [out('words')], set: { say: '', long: 'One line' }, ask: 'Write a headline for it', cost: (s, n) => one(n), secs: 1.6 },
  image: { name: 'Make a picture', say: 'From words, pictures or both', ic: 'pic', f: 'make', ins: [words(), P('picture', 'picture', 'Pictures', { multi: 1 })], outs: [out('picture')], set: { say: '', model: PICTURES[0], shape: '4:5', count: 1 }, ask: 'What should be in it?', cost: (s, n) => price({ model: s.model, pictures: n * s.count }), secs: 2.6 },
  clip: { name: 'Make a film', say: 'From words or a first frame', ic: 'film', f: 'make', ins: [words(), P('first', 'picture', 'First frame'), P('last', 'picture', 'Last frame')], outs: [out('film')], set: { say: '', model: FILMS[0], shape: '9:16', secs: 5, loud: true }, ask: 'What happens in it?', cost: (s, n) => n * price({ model: s.model, secs: s.secs }), secs: 5 },
  voice: { name: 'Say it', say: 'A voice reads your words', ic: 'voice', f: 'make', ins: [words()], outs: [out('sound')], set: { say: '', voice: 'warm' }, ask: 'What should it say?', cost: (s, n) => one(n), secs: 1.8 },
  music: { name: 'Make music', say: 'A tune that suits it', ic: 'music', f: 'make', ins: [words()], outs: [out('sound')], set: { say: '', mood: MOODS[0], secs: 12 }, ask: 'What does it sound like?', cost: (s, n) => one(n), secs: 2.4 },
  solid: { name: 'Make it 3D', say: 'Turns a picture into an object', ic: 'solid', f: 'make', ins: [P('picture', 'picture', 'Front', { need: 1 }), P('back', 'picture', 'Back')], outs: [out('solid', '3D'), P('shot', 'picture', 'Picture')], set: { fine: false }, cost: (s, n) => one(n), secs: 4 },

  crop: { name: 'Crop', say: 'Keep the good part', ic: 'crop', f: 'fix', ins: [pic()], outs: [out('picture')], set: { shape: '1:1', x: 50, y: 50 }, secs: .4 },
  resize: { name: 'Resize', say: 'Exact width in pixels', ic: 'resize', f: 'fix', ins: [pic()], outs: [out('picture')], set: { w: 1080 }, secs: .4 },
  cut: { name: 'Cut out', say: 'Lose the background', ic: 'cut', f: 'fix', ins: [pic()], outs: [out('picture')], set: { on: 'none', loose: 40 }, cost: (s, n) => one(n), secs: 1.4 },
  relight: { name: 'Relight', say: 'Same thing, other light', ic: 'sun', f: 'fix', ins: [pic()], outs: [out('picture')], set: { light: 'window', much: 70 }, cost: (s, n) => one(n), secs: 1.8 },
  bigger: { name: 'Make bigger', say: 'More pixels, still sharp', ic: 'big', f: 'fix', ins: [pic()], outs: [out('picture')], set: { by: 2 }, cost: (s, n) => one(n), secs: 1.8 },
  join: { name: 'Join films', say: 'End to end, with sound', ic: 'join', f: 'fix', ins: [P('film', 'film', 'Films', { multi: 1, need: 1 }), P('sound', 'sound', 'Voice'), P('music', 'sound', 'Music')], outs: [out('film')], set: { cut: 'Hard cut' }, secs: 1 },
  caption: { name: 'Add words', say: 'On a picture or a film', ic: 'caption', f: 'fix', ins: [P('on', ['picture', 'film'], 'Picture or film', { need: 1 }), words({ multi: 0 })], outs: [out('any')], set: { text: '', place: 'Bottom', size: 9, hex: '#FFFFFF' }, secs: .5 },

  split: { name: 'Split', say: 'One text into a list', ic: 'split', f: 'flow', ins: [words({ multi: 0, need: 1 })], outs: [out('words')], set: { by: 'Lines' }, secs: .2 },
  loop: { name: 'One of each', say: 'Runs the rest once per line', ic: 'loop', f: 'flow', ins: [P('words', 'words', 'List')], outs: [out('words')], set: { text: '' }, secs: .2 },
  approve: { name: 'Ask me first', say: 'Stops until you say yes', ic: 'hand', f: 'flow', ins: [P('any', 'any', 'Anything', { need: 1 })], outs: [out('any')], set: { ask: '' }, secs: .1 },
  result: { name: 'Result', say: 'What people get', ic: 'eye', f: 'end', ins: [P('any', 'any', 'Anything', { multi: 1, need: 1 })], outs: [], set: {}, secs: .1 },
  note: { name: 'Note', say: 'Words to yourself', ic: 'note', f: 'note', ins: [], outs: [], set: { text: '' } }
};
export const ORDER = ['words', 'picture', 'film', 'sound', 'choice', 'number', 'colour', 'image', 'clip', 'write', 'voice', 'music', 'solid', 'crop', 'resize', 'cut', 'relight', 'bigger', 'join', 'caption', 'split', 'loop', 'approve', 'result', 'note'];
/* other words people type when they look for a piece */
export const ALSO = { words: 'text prompt input type', picture: 'image photo upload input product', film: 'video clip upload input', sound: 'audio mp3 upload input', choice: 'select options dropdown list', number: 'amount count input', colour: 'color hex brand', write: 'llm copy script headline text gpt claude ai', image: 'image model photo generate ai nano banana seedream', clip: 'video model generate ai seedance kling animate motion', voice: 'speech tts narration read voiceover', music: 'song track score', solid: 'model object turntable mesh', crop: 'trim shape ratio', resize: 'size pixels width scale', cut: 'background remove mask transparent', relight: 'light sun shadow mood', bigger: 'upscale sharpen enlarge 4k', join: 'concat merge stitch music audio', caption: 'subtitles text overlay title', split: 'lines divide', loop: 'iterate each batch variations many list', approve: 'pause wait check review yes', result: 'output end finish', note: 'comment sticky' };

/* ---- sizes ---- */
export const W = { give: 248, make: 272, fix: 232, flow: 232, end: 340, note: 240 };
export const HEAD = 44, ROW = 30;
export const wide = n => n.w || W[KINDS[n.k].f];
const vis = v => v && (v.t === 'picture' || v.t === 'film' || v.t === 'solid');
/* how tall the results are: whole shapes, one or two across */
export const seen = (vs, w) => { const l = vs.filter(vis); if (!l.length) return 0; const col = l.length > 1 ? 2 : 1, cw = (w - (col - 1) * 4) / col; let h = 0; for (let i = 0; i < l.length; i += col) h += Math.max(...l.slice(i, i + col).map(v => cw / v.r)) + (i ? 4 : 0); return Math.round(h); };
export const values = n => n.out ? Object.values(n.out)[0] || [] : [];
export function tall(n) {
  const k = KINDS[n.k], w = wide(n), v = values(n); let h = HEAD + k.ins.length * ROW;
  if (n.k === 'note') return Math.max(56, 20 + Math.ceil((n.set.text.length || 12) / (w / 11.5) + (n.set.text.match(/\n/g) || []).length) * 27);
  if (n.st === 'failed') h += 104; if (n.st === 'skipped') h += 40;
  if (n.k === 'words') return h + 108;
  if (n.k === 'picture' || n.k === 'film') return h + (n.set.src ? Math.round(w / n.set.r) : 136);
  if (n.k === 'sound') return h + (n.set.url || n.set.title ? 68 : 136);
  if (n.k === 'choice') return h + Math.max(1, n.set.list.length) * 40 + 12;
  if (n.k === 'number' || n.k === 'colour') return h + 60;
  if (n.k === 'approve') return h + (n.st === 'yours' ? seen(v, w) + 176 : v.length ? Math.max(48, seen(v, w)) : 48);
  if (n.k === 'result') { const s = seen(v, w), t = v.filter(x => x.t === 'words' || x.t === 'number' || x.t === 'colour').length, a = v.filter(x => x.t === 'sound').length; return h + (v.length ? s + t * 96 + a * 64 : 150); }
  if (n.k === 'loop') return h + (n.wired ? 0 : 108) + 44;
  if (n.k === 'split') return h + 48 + Math.min(5, v[0]?.list?.length || 0) * 30;
  h += seen(v, w); if (v.some(x => x.t === 'words')) h += 96; if (v.some(x => x.t === 'sound')) h += 64;
  if (k.ask) h += 76;
  return h + 52;
}
export const inY = (n, port) => HEAD + KINDS[n.k].ins.findIndex(p => p.k === port) * ROW + ROW / 2;
export const outY = (n, port) => HEAD / 2 + Math.max(0, KINDS[n.k].outs.findIndex(p => p.k === port)) * ROW;
export const box = n => ({ x: n.x, y: n.y, w: wide(n), h: tall(n) });
export const title = n => n.name || KINDS[n.k].name;
export const short = (s, n = 40) => { s = String(s || '').trim(); return esc(s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s); };
