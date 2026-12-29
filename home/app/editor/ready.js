/* Eight canvases that already work, the seeds of somebody's own list, and the one that turns a sentence into a canvas. */
import { node, wire, blank, tidy, plan, order, given, into, by, cut } from './doc.js';
import { media, hash, key } from './make.js';
import { KINDS, SHAPES } from './kinds.js';

/* short hand: pieces by nickname, then wires as 'a>b.port' */
function wired(name, pieces, wires, notes = []) {
  const d = blank(name), m = {}; for (const [nick, k, set = {}, more = {}] of pieces) { const n = node(k, 0, 0, set, more); m[nick] = n; d.nodes.push(n); }
  for (const w of wires) { const [l, r] = w.split('>'), [a, ap = 'out'] = l.split('.'), [b, bp] = r.split('.'); d.wires.push(wire(m[a].id, m[b].id, bp || KINDS[m[b].k].ins[0].k, ap)); }
  /* what was found for these words stays true until the words change */
  for (const n of d.nodes) if (n.set.use) { const own = into(d, n.id, 'words').map(w => by(d, w.a)); if (own.some(a => a.k === 'loop')) n.set.each = cut(own.find(a => a.k === 'loop').set.text); else if (own.every(a => KINDS[a.k].f === 'give')) n.set.said = key(own.map(a => String(given(a)?.v ?? '')), n.set.say); }
  tidy(d); for (const [text, x, y] of notes) d.nodes.push(node('note', x, y, { text })); return d;
}
const P = (src, r, title) => ({ src: `media/${src}.webp`, r, title });
const R = (k, name, from, to, build) => ({ k, name, from, to, build });
export const READY = [
  R('hat', 'Bring the hat', ['tool-hat-0'], 'w-ad-hat', () => wired('Bring the hat', [
    ['hat', 'picture', P('tool-hat-0', 1.14, 'hat.jpg'), { name: 'Your thing' }], ['about', 'words', { text: 'A purple wool hat' }, { name: 'What is it' }], ['line', 'write', { say: 'Write a three word headline', use: ['Bring the hat'] }, { name: 'Headline' }],
    ['ad', 'image', { say: 'A yellow poster, the hat big, the headline on top', shape: '4:5', use: ['w-ad-hat'] }, { name: 'The ad' }], ['end', 'result']], ['about>line.words', 'hat>ad.picture', 'line>ad.words', 'ad>end'])),
  R('places', 'One serum, four places', ['c-shot-3'], 'c-shot-2', () => wired('One serum, four places', [
    ['pic', 'picture', P('c-shot-3', 1.81, 'serum.jpg'), { name: 'Your product' }], ['where', 'loop', { text: 'On black rock\nIn wet leaves\nOn dark wood\nOn green linen' }, { name: 'Four places' }],
    ['shot', 'image', { say: 'Same bottle, same light, new place', shape: '16:9', use: ['c-shot-1', 'c-shot-2', 'c-shot-3', 'c-shot-4'] }, { name: 'Shoot it there' }], ['end', 'result']], ['pic>shot.picture', 'where>shot.words', 'shot>end'])),
  R('light', 'Window light', ['tool-light-0'], 'tool-light', () => wired('Window light', [['pic', 'picture', P('tool-light-0', .8, 'flat.jpg'), { name: 'Your picture' }], ['sun', 'relight', { light: 'window', use: ['tool-light'] }], ['big', 'bigger', {}], ['end', 'result']], ['pic>sun', 'sun>big', 'big>end'])),
  R('serum', 'Serum, said out loud', ['c-shot-3'], 'serum', () => wired('Serum, said out loud', [
    ['pic', 'picture', P('c-shot-3', 1.81, 'serum.jpg'), { name: 'Your product' }], ['who', 'words', { text: 'A calm serum in an amber bottle' }, { name: 'What is it' }], ['script', 'write', { say: 'Write a ten second script', use: ['Three drops at night. That’s the whole routine. My skin finally calmed down.'] }, { name: 'Script' }],
    ['film', 'clip', { say: 'She holds it up, then one drop, close', secs: 10, model: 'Seedance 2.5', use: ['serum'] }, { name: 'Film it' }], ['say', 'voice', { voice: 'warm' }], ['tune', 'music', { say: 'Soft, slow, morning', mood: 'Slow' }], ['join', 'join', {}], ['ok', 'approve', { ask: 'Happy with the script?' }], ['end', 'result']],
    ['who>script.words', 'script>ok', 'ok>say.words', 'ok>film.words', 'pic>film.first', 'film>join.film', 'say>join.sound', 'tune>join.music', 'join>end'])),
  R('poster', 'Loud poster', [], 'street', () => wired('Loud poster', [['what', 'words', { text: 'A kid in a blue hoodie with a lollipop, stickers everywhere' }, { name: 'Who or what' }], ['col', 'colour', { hex: '#2F5FB3' }], ['art', 'image', { say: 'Loud streetwear poster', shape: '9:16', model: 'Seedream 5.5', use: ['street'] }, { name: 'The poster' }], ['end', 'result']], ['what>art.words', 'col>art.words', 'art>end'])),
  R('creator', 'A creator talks about it', [], 'cans', () => wired('A creator talks about it', [
    ['what', 'words', { text: 'Black wireless headphones' }, { name: 'Your product' }], ['tone', 'choice', { list: ['Surprised', 'Calm', 'In a rush'], pick: 0 }, { name: 'Mood' }], ['script', 'write', { say: 'Write a script, like a friend', use: ['Wait. You can’t hear the traffic? At all? Okay, I get it now.'] }, { name: 'Script' }],
    ['film', 'clip', { say: 'A selfie at a desk, phone camera', secs: 15, use: ['cans'] }, { name: 'Film it' }], ['words', 'caption', { text: 'Can’t hear a thing', place: 'Bottom', size: 9 }], ['end', 'result']], ['what>script.words', 'tone>script.words', 'script>film.words', 'film>words.on', 'words>end'])),
  R('toy', 'Vinyl toy of anyone', [], 'toy', () => wired('Vinyl toy of anyone', [['who', 'words', { text: 'A grumpy girl with a bun and big ears' }, { name: 'Who is it' }], ['toy', 'image', { say: 'As a glossy vinyl toy head, plain studio', shape: '1:1', use: ['toy'] }, { name: 'The toy' }], ['three', 'solid', {}], ['end', 'result']], ['who>toy.words', 'toy>three', 'three>end'])),
  R('town', 'Paper town', [], 'popup', () => wired('Paper town', [['what', 'words', { text: 'A paper town folds up as a tiny boy cycles past' }, { name: 'What happens' }], ['film', 'clip', { say: 'Stop motion, warm desk lamp', secs: 12, shape: '1:1', use: ['popup'] }, { name: 'Film it' }], ['tune', 'music', { say: 'A small music box', mood: 'Dreamy', secs: 12 }], ['join', 'join', {}], ['end', 'result']], ['what>film.words', 'film>join.film', 'tune>join.music', 'join>end']))
];
export const FILMS = new Set(['serum', 'cans', 'popup']);

/* A finished run without the wait: for canvases that were run before you arrived, and for looking at a state on purpose. */
export function pose(d, stop) {
  const sum = plan(d); let hit = false;
  for (const n of order(d)) {
    const k = KINDS[n.k], p = sum[n.id]; if (!p || k.f === 'give') continue; const src = into(d, n.id).map(w => by(d, w.a)), got = port => into(d, n.id, port).flatMap(w => { const a = by(d, w.a); return a.out?.[w.ap] || (given(a) ? [given(a)] : []); });
    const dead = src.some(a => ['failed', 'skipped', 'waiting', 'making', 'yours'].includes(a.st)), T = stop?.at; if (dead) { n.st = stop.state === 'failed' ? 'skipped' : 'waiting'; continue; }
    if (T && !hit && T(n)) { hit = true; n.st = stop.state; n.p = .55; if (stop.state === 'yours') n.out = { out: got() }; continue; }
    let out; if (n.k === 'write') out = [{ t: 'words', v: n.set.use?.[0] || 'Something good.' }]; else if (n.k === 'loop') { const l = into(d, n.id).length ? got()[0]?.list || [] : cut(n.set.text); out = l.map(v => ({ t: 'words', v })); } else if (n.k === 'voice') { const v = got('words')[0]?.v || n.set.say; out = [{ t: 'sound', say: v, voice: n.set.voice, secs: 6 }]; } else if (n.k === 'music') out = [{ t: 'sound', tune: hash(n.set.say), mood: n.set.mood, secs: n.set.secs }];
    else if (n.k === 'image' || n.k === 'relight') out = Array.from({ length: p.times }, (_, i) => media((n.set.use || ['toy'])[i % (n.set.use?.length || 1)])); else if (n.k === 'clip') out = [{ ...media((n.set.use || ['serum'])[0], true, n.set.secs), loud: true }]; else if (n.k === 'solid') out = got('picture').map(v => ({ ...v, t: 'solid' })); else if (n.k === 'join') { const f = got('film'); out = [{ ...f[0], secs: f.reduce((s, v) => s + v.secs, 0), sound: got('sound')[0], music: got('music')[0] }]; } else if (n.k === 'caption') out = got('on').map(v => ({ ...v, over: { text: n.set.text, place: n.set.place, size: n.set.size, hex: n.set.hex } })); else out = got();
    n.out = { out, ...(n.k === 'solid' ? { shot: out.map(v => ({ ...v, t: 'picture' })) } : {}) }; n.st = 'done';
  }
  const Q = plan(d); for (const n of d.nodes) if (n.st === 'done') n.sig = Q[n.id].sig; tidy(d); return d;
}
/* the canvases someone signed in already has. Fixed names, so an address keeps working. */
let S0; export const seeds = () => S0 ||= [['hat', 0.1, 1], ['places', 1.2], ['serum', 2.1]].map(([k, ago, live]) => { const d = pose(READY.find(r => r.k === k).build()); d.id = k; d.at = Date.now() - ago * 864e5; if (live) d.live = { slug: 'bring-the-hat', who: 'all', name: d.name, line: 'One picture in, one ad out.', at: d.at }; d.versions = [{ id: 'v-' + k, name: 'First one that worked', at: d.at - 36e5, s: { name: d.name, nodes: d.nodes.map(n => ({ ...n, set: { ...n.set } })), wires: d.wires, groups: [] } }]; return d; });

/* ---- a sentence in, a canvas out ---- */
export function build(text) {
  const t = text.toLowerCase(), has = r => r.test(t), film = has(/film|video|clip|reel|anim|moves|motion|ad that|tiktok/), voice = has(/voice|say|talk|read|narrat|speak/), tune = has(/music|song|tune|track|score/), write = has(/headline|script|slogan|write|caption/), three = has(/\b3d\b|turntable|object you can turn/), many = +(t.match(/\b(\d+)\b(?=\s+(?:\w+\s+){0,2}(?:places|scenes|versions|pictures|ideas|ways|shots|colours|colors|ads|posters))/)?.[1] || { two: 2, three: 3, four: 4, five: 5, six: 6 }[t.match(/\b(two|three|four|five|six)\b/)?.[1]] || 0), mine = has(/\b(my|our|this|product|photo of|logo|a picture of our)\b/), light = has(/light|relight|sunset|golden/), cutout = has(/background|cut ?out|white behind/), big = has(/sharp|bigger|4k|upscale|print/), ok = has(/check|approve|ask me|before/), loud = t.match(/["“](.+?)["”]/)?.[1];
  const shape = has(/story|reel|tiktok|vertical|9:16/) ? '9:16' : has(/wide|banner|16:9|youtube/) ? '16:9' : has(/square|1:1/) ? '1:1' : film ? '9:16' : '4:5', p = [], w = []; const add = (nick, k, set, more) => p.push([nick, k, set, more]);
  add('idea', 'words', { text }, { name: 'The idea' }); if (mine || light || cutout || three) add('pic', 'picture', {}, { name: 'Your picture' }); let text0 = 'idea', vis = p[1] ? 'pic' : '';
  if (write || voice) { add('write', 'write', { say: voice ? 'Write a short script' : 'Write a headline' }, { name: voice ? 'Script' : 'Headline' }); w.push('idea>write.words'); }
  if (ok && (write || voice)) { add('ok', 'approve', { ask: 'Happy with the words?' }); w.push('write>ok'); }
  if (many > 1) { add('each', 'loop', { text: ['On black rock', 'In wet leaves', 'On dark wood', 'On green linen', 'On white tiles', 'In morning sun'].slice(0, many).join('\n') }, { name: `${many} of them` }); }
  const plain = vis && (light || cutout) && !film && !write && !(many > 1);
  if (plain) { if (cutout) { add('cut', 'cut', {}); w.push(`${vis}>cut`); vis = 'cut'; } if (light) { add('lit', 'relight', {}); w.push(`${vis}>lit`); vis = 'lit'; } p.shift(); }
  else { add('shot', 'image', { say: 'Real light, one clear subject', shape }, { name: film ? 'First frame' : 'The picture' }); w.push(`${text0}>shot.words`); if (many > 1) w.push('each>shot.words'); if (write && !film) w.push(`${ok ? 'ok' : 'write'}>shot.words`); if (vis) w.push(`${vis}>shot.picture`); vis = 'shot'; }
  if (big && !film) { add('big', 'bigger', {}); w.push(`${vis}>big`); vis = 'big'; } if (three) { add('three', 'solid', {}); w.push(`${vis}>three`); vis = 'three'; }
  if (film) { add('film', 'clip', { say: 'Slow push in, one thing happens', shape }, { name: 'Film it' }); w.push(`${vis}>film.first`, 'idea>film.words'); vis = 'film'; }
  if (film && (voice || tune || many > 1)) { add('join', 'join', {}); w.push('film>join.film'); if (voice) { add('say', 'voice', {}); w.push(`${ok ? 'ok' : 'write'}>say.words`, 'say>join.sound'); } if (tune) { add('tune', 'music', { say: 'Fits the film, stays out of the way' }); w.push('tune>join.music'); } vis = 'join'; }
  if (loud) { add('cap', 'caption', { text: loud }); w.push(`${vis}>cap.on`); vis = 'cap'; }
  add('end', 'result'); w.push(`${vis}>end`); if (!film && tune) { add('tune', 'music', { say: text }); w.push('tune>end'); }
  const name = text.replace(/^(make|create|build|give me|i want|please)\s+/i, '').split(/[.,\n]/)[0].slice(0, 34).trim(); return wired(name ? name[0].toUpperCase() + name.slice(1) : 'Untitled', p, w);
}
