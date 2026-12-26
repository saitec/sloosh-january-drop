/* A face says your script. Pick a face, write the words, pick a voice, make it. */
import { $, $$, esc, icon, toast, store, credits, critter, calm, clock } from '../../js/lib.js';
import * as S from '../state.js';
import { PLANS } from '../../data/plans.js';
import { empty, tile, wall, hoverFilms, area, select, toggle, flip, readFiles, open, jobTile, jobKeys, menu, askFor } from '../ui.js';
import { CAST, byKey, filmOf, whoIs, refuse } from './cast.js';
import { b, shrink, load, canvas, dropOn, voiceOf, voiceRow, voiceKeys, hush, speak, canSpeak, secsOf, save, nope, nice } from './bits.js';
import { people } from './influencer.js';

const SIZES = [['9:16', .5626], ['1:1', 1], ['16:9', 1.7778]], TAGS = ['[laughs]', '[excited]', '[whispers]', '[sighs]'];
/* the two ways it works, as they are on sloosh.ai: up to 2 minutes to camera, or 4 to 30 seconds with camera moves */
const MODES = { lite: { n: 'To camera', max: 120, q: ['1080p', '2K'], line: 'They look at you and talk.' }, pro: { n: 'Directed', max: 30, q: ['480p', '720p', '1080p'], line: 'Camera moves, action, sound.' } };
const PLACES = ['Where they are now', 'Podcast studio', 'White studio', 'Café', 'Night street', 'Park bench', 'Train window'];
const READY = [{ f: 'vlog', t: 'I was not going to tell anyone about this. Then I tried it for a week. Look at it. Look at my face. You are welcome.', v: 'bright' }, { f: 'cans', t: 'Put these on and the whole office disappears. No printers. No Dave. Just you and a very good song.', v: 'dry' }, { f: 'serum', t: 'Two drops at night. That is the whole routine. Your skin does not need a meeting about it.', v: 'warm' }];
const LONG = 'Right. Settle in, because I have a lot to say about this one and I am not going to rush it for anybody. '.repeat(26).trim();
const START = () => ({ face: { who: 'vlog', src: byKey('vlog').src, r: .5626, name: '' }, text: '', voice: 'warm', size: '9:16', mode: 'lite', q: '1080p', place: PLACES[0], note: '', audio: null, ok: true });

export function render(el) {
  const off = [], sim = S.sim(); let d = { ...START(), ...store.get('avatar', {}), audio: null }, j = null, playing = false, faceErr = '', gone = false;
  const want = S.flag('face') && people().find(p => p.id === S.flag('face')); if (want) { d.face = { id: want.id, who: want.who, src: want.src, r: want.r, name: want.title }; d.voice = want.voice || d.voice; d.ok = true; }
  if (sim === 'long') { d.text = LONG; d.mode = 'lite'; } else if (['failed', 'slow', 'waiting', 'making', 'ready', 'done'].includes(sim)) d = { ...START(), text: READY[0].t, voice: 'bright' }; else if (sim === 'empty') d = START();
  if (sim === 'noface') { d = START(); d.face = { src: 'media/rainy.webp', r: 1.7779, up: 1 }; faceErr = 'none'; } if (sim === 'consent') { d = START(); d.text = READY[2].t; d.face = { src: 'app/make/pics/stairs-1.webp', r: 1, up: 1 }; d.ok = false; }
  const M = () => MODES[d.mode], secs = () => d.audio ? Math.round(d.audio.secs) : secsOf(d.text, d.voice), over = () => secs() > M().max, len = () => Math.max(d.mode === 'pro' ? 4 : 1, secs()), cost = () => Math.ceil(len() * PLANS.rate.second), ratio = () => SIZES.find(s => s[0] === d.size)[1], keep = () => { const { audio, ...x } = d; if (!sim) store.set('avatar', x); }, live = () => j && ['waiting', 'making'].includes(j.state);
  el.innerHTML = `<div class="mk-maker av"><section class="mk-stage"></section><section class="mk-panel"><h1 class="t-head" tabindex="-1">Make them say it.</h1><div class="av-face"></div><div class="av-say"></div><div class="av-voice mk-block"></div><details class="av-more"><summary class="t-title">Size and place</summary><div class="av-set"></div></details><div class="mk-foot"></div></section></div><section class="a-page mk-work" aria-live="polite"></section>`;
  const stage = $('.mk-stage', el), P = k => $('.av-' + k, el), foot = $('.mk-foot', el);

  /* the big picture: who it is, at the size you picked, saying the words underneath */
  const words = () => d.text.replace(/\[[^\]]*\]/g, ' ').trim().split(/\s+/).filter(Boolean);
  const show = (out = null) => {
    const f = d.face, film = filmOf(byKey(f.who)), done = out || j?.state === 'done' && j.made[0]; stage.toggleAttribute('data-busy', !!live());
    stage.innerHTML = `<div class="av-stage"><div class="mk-pic" style="--r:${ratio()}">${film && (done || playing) ? `<video src="${film}" poster="${f.src}" ${done ? 'controls' : 'muted'} autoplay loop playsinline aria-label="${done ? 'Your film' : 'A rough look'}"></video>` : `<img src="${f.src}" alt="${esc(f.name || 'The face you picked')}">`}</div></div><p class="av-cap" aria-hidden="true">${playing ? '' : '&nbsp;'}</p>`;
  };
  const cap = i => { const w = words(), c = $('.av-cap', stage), s = Math.floor(i / 5) * 5; if (c) c.innerHTML = w.slice(s, s + 5).map((x, n) => s + n === i ? `<b>${esc(x)}</b>` : esc(x)).join(' '); };
  const play = () => {
    if (playing) { hush(); playing = false; show(); footer(); return; } if (!d.text.trim() && !d.audio) { toast('Give them something to say.'); return $('#av-t', el)?.focus(); }
    playing = true; show(); footer(); const end = () => { playing = false; if (!gone) { show(); footer(); } };
    if (d.audio) { const a = d.audio.el; a.currentTime = 0; a.play(); a.onended = end; } else { speak(d.text, d.voice, { onword: cap, onend: end }); if (!canSpeak()) toast('No voices in this browser. Words only.'); }
  };

  /* who */
  const faces = () => { const l = people().slice(0, 4).map(p => ({ id: p.id, who: p.who || whoIs(p)?.k, src: p.src, r: p.r, name: p.title })), own = CAST.filter(c => c.talk && !l.some(x => x.who === c.k)).map(c => ({ who: c.k, src: c.src, r: c.r, name: '' })); if (d.face.up) l.unshift(d.face); return [...l, ...own, ...['stairs', 'raccoon', 'granny', 'clay'].filter(k => !l.some(x => x.who === k)).map(k => ({ who: k, src: byKey(k).src, r: byKey(k).r, name: '' }))]; };
  const drawFace = () => {
    const l = faces(); P('face').innerHTML = `<div class="av-faces"><button type="button" class="av-add" data-do="photo" aria-label="Use a photo">${icon('add')}<b>Photo</b></button>${l.map((f, i) => `<button type="button" class="mk-face" data-f="${i}" aria-pressed="${f.src === d.face.src}" aria-label="${esc(f.name || (f.up ? 'Your photo' : 'Someone made up'))}"><span class="pic" style="--r:${f.r}"><img src="${f.src}" alt=""></span></button>`).join('')}</div>${faceErr === 'looking' ? '<p class="t-title" role="status">Looking for a face…</p>' : faceErr ? `<div class="av-bad" role="alert"><p class="t-title">No face in that one.</p><p class="t-body">We need one person, looking at you.</p><div class="mk-acts">${b('again', 'Another photo', 'photo', { size: 'default' })}${b('eye', 'There is, look again', 'force', { size: 'default', variant: 'secondary' })}</div></div>` : ''}${d.face.up && !faceErr ? toggle('av-ok', 'It’s me, or they said yes', d.ok) : ''}`;
    P('face')._l = l;
  };
  /* A quick look for skin-coloured pixels where a face would be. The real check is the server’s. */
  const seen = async src => { if ('FaceDetector' in window) try { return !!(await new FaceDetector().detect(await load(src))).length; } catch {} const i = await load(src), c = canvas(80, 80 * i.naturalHeight / i.naturalWidth), x = c.getContext('2d'); x.drawImage(i, 0, 0, c.width, c.height); const D = x.getImageData(0, 0, c.width, c.height).data; let n = 0; for (let q = 0; q < D.length; q += 4) { const [r, g, bl] = [D[q], D[q + 1], D[q + 2]], y = .299 * r + .587 * g + .114 * bl, cb = 128 - .169 * r - .331 * g + .5 * bl, cr = 128 + .5 * r - .419 * g - .081 * bl; if (y > 35 && cb > 77 && cb < 127 && cr > 134 && cr < 175) n++; } return n / (D.length / 4) > .035; };
  const photo = async fs => { const [f] = await readFiles(fs, { max: 1 }); if (!f) return; const src = await shrink(f.src); hush(); playing = false; d.face = { src, r: f.r, up: 1, name: '' }; d.ok = false; faceErr = 'looking'; j = null; all(); await new Promise(r => setTimeout(r, 700)); faceErr = await seen(src) ? '' : 'none'; if (gone) return; keep(); drawFace(); footer(); };
  const pickPhoto = () => { const i = Object.assign(document.createElement('input'), { type: 'file', accept: 'image/*' }); i.onchange = () => photo(i.files); i.click(); };

  /* the words, or a recording */
  const drawSay = () => {
    P('say').innerHTML = d.audio ? `<div class="av-aud">${icon('music')}<div><b class="t-title">${nice(d.audio.name)}</b><span class="t-body">${clock(d.audio.secs)}</span></div>${b('x', 'Write it instead', 'noaudio', { size: 'default', variant: 'secondary' })}</div><div data-meter></div>` : `<textarea id="av-t" class="mk-big" rows="3" maxlength="6000" aria-label="What they say" aria-describedby="av-m" placeholder="Hello. I have news.">${esc(d.text)}</textarea><div data-meter id="av-m"></div><div class="mk-acts">${b('text', 'Add a feeling', 'tag', { size: 'sm', variant: 'ghost' })}${b('add', 'Use a file', 'file', { size: 'sm', variant: 'ghost' })}${d.text ? '' : READY.map((r, i) => `<button type="button" class="mk-word av-ex" data-ready="${i}">“${r.t.split('.')[0]}.”</button>`).join('')}</div>`; meter();
  };
  const meter = () => { const m = $('[data-meter]', el), s = secs(), max = M().max, bad = over(); m.className = 'av-meter'; m.toggleAttribute('data-bad', bad); m.innerHTML = `<i style="width:${Math.min(100, s / max * 100)}%"></i><p role="status">${bad ? `<b>${clock(s)}. That’s ${s - max} seconds too long.</b>${d.audio ? '' : `<button type="button" class="mk-link" data-do="trim">Trim it to fit</button>`}${d.mode === 'pro' && s <= 120 ? '<button type="button" class="mk-link" data-do="lite">Let them talk to camera</button>' : ''}` : `<b>${clock(s)}</b> of ${clock(max)}`}</p>`; };
  const file = async fs => { const f = fs[0]; if (!f) return; if (/^image/.test(f.type)) return photo([f]); if (/^text|\.(txt|md|srt)$/i.test(f.type + f.name)) { d.text = (await f.text()).replace(/^\d+\s*$|^\d\d:\d\d.*$/gm, '').replace(/\n{2,}/g, '\n').trim().slice(0, 6000); d.audio = null; keep(); drawSay(); footer(); return toast('Got the words.'); }
    if (!/^audio|\.(mp3|wav|m4a)$/i.test(f.type + f.name)) return toast('A text file, or an mp3, wav or m4a.'); const a = new Audio(URL.createObjectURL(f)); a.onloadedmetadata = () => { if (gone) return; hush(); d.audio = { name: f.name, secs: a.duration, el: a }; drawSay(); footer(); }; a.onerror = () => toast('That recording would not open.'); };

  const drawVoice = () => { P('voice').hidden = !!d.audio; P('voice').innerHTML = voiceRow(d.voice); };
  const drawSet = () => { const row = (n, l, k, now) => `<div role="group" aria-label="${n}"><span>${n}</span><div>${l.map(([v, t]) => `<button type="button" class="mk-word" data-set="${k}" data-v="${v}" aria-pressed="${v === now}">${t}</button>`).join('')}</div></div>`; P('set').innerHTML = `<div class="mk-traits">${row('Size', SIZES.map(s => [s[0], s[0]]), 'size', d.size)}${row('How', Object.entries(MODES).map(([k, m]) => [k, m.n]), 'mode', d.mode)}${row('Quality', M().q.map(q => [q, q]), 'q', d.q)}</div><label class="mk-size"><span class="t-body">Place</span>${select('av-p', PLACES, d.place)}</label>${area('av-n', { value: d.note, hint: d.mode === 'pro' ? 'What the camera does' : 'Nod a lot. Point at things.', rows: 2, attrs: `maxlength="${d.mode === 'pro' ? 15000 : 500}" aria-label="Gestures and moves"` })}`; };
  const footer = () => {
    foot.innerHTML = live() ? `<div class="mk-making"><b class="t-title" role="status">${j.state === 'waiting' ? 'In line.' : j.late ? 'Slow today. Still going.' : j.p < .5 ? 'Learning the lines.' : 'Rolling.'}</b><div data-slot="progress" role="progressbar" aria-label="Making it" aria-valuenow="${Math.round(j.p * 100)}"><div data-slot="progress-indicator" style="width:${j.p * 100}%;transform:none"></div></div></div>${b('stop', 'Stop', 'stop', { variant: 'secondary' })}`
      : j?.state === 'done' ? `<p class="t-head" role="status">Said it.</p>${b('eye', 'Open it', 'see')}${b('swap', 'Same words, another size', 'resize', { variant: 'secondary' })}${b('pen', 'Change the words', 'edit', { variant: 'ghost' })}`
      : `${j?.state === 'failed' ? '<p class="t-title" role="alert">That broke. Your credits are back.</p>' : j?.state === 'stopped' ? '<p class="t-title" role="status">Stopped. Your credits are back.</p>' : ''}${b(j ? 'again' : 'film', !S.signedIn() ? 'Sign up to make it' : j ? 'Try again' : 'Make it', 'make', { end: S.signedIn() && secs() && !over() ? `<b class="n">${credits(cost())}</b>` : '' })}${b(playing ? 'stop' : 'play', playing ? 'Stop' : 'Play it through', 'play', { variant: 'secondary' })}`;
  };
  const make = () => {
    if (faceErr) return P('face').scrollIntoView({ block: 'center' }); if (d.face.up && !d.ok) { toast('Did they say yes? Tick that first.'); return $('#av-ok', el).focus(); } if (!secs()) { toast('Give them something to say.'); return $('#av-t', el)?.focus(); } if (over()) { $('[data-do=trim]', el)?.focus(); return toast('Too long. Trim it first.'); }
    const no = refuse(d.text.match(/\b(I am|I’m|this is) [A-Z][\w .]{3,40}/)?.[0] || '') || refuse(d.note); if (no) return toast(no === 'famous' ? 'Not as someone famous. As themselves.' : 'Grown-ups only.');
    hush(); d.audio?.el.pause(); playing = false; const film = filmOf(byKey(d.face.who)), t = d.audio ? d.audio.name : words().slice(0, 5).join(' ');
    j = S.start({ where: 'avatar', title: `“${t}”`, cost: cost(), secs: 7, make: { kind: 'video', src: d.face.src, film, r: film ? byKey(d.face.who).r : d.face.r, prompt: d.audio ? d.audio.name : d.text, model: `Avatar, ${M().n.toLowerCase()}`, avatar: { ...d, audio: null } } }); if (!j) return; show(); footer(); if (innerWidth < 861) scrollTo({ top: 0, behavior: calm.matches ? 'instant' : 'smooth' });
  };
  const work = () => { if (gone) return; const l = S.items().filter(i => i.avatar), jl = S.jobs('avatar').filter(x => x !== j && ['waiting', 'making'].includes(x.state)); $('.mk-work', el).innerHTML = l.length || jl.length ? `<div class="mk-row-h"><h2 class="t-head">Said so far</h2></div>${wall(jl.map(jobTile).join('') + l.map(i => tile(i, { more: `<div class="a-over"><button type="button" data-slot="button" data-variant="default" data-size="sm" data-again="${i.id}">${icon('again')}<span>Use again</span></button></div>` })).join(''), 'is-big')}` : ''; };
  const all = () => { show(); drawFace(); drawSay(); drawVoice(); drawSet(); footer(); };

  el.addEventListener('click', async e => {
    const t = e.target.closest('button,[data-open]'); if (!t) return; const x = t.dataset;
    if (x.f != null) { hush(); playing = false; j = null; d.face = { ...P('face')._l[+x.f] }; if (!d.face.up) d.ok = true; faceErr = ''; const p = d.face.id && S.item(d.face.id); if (p?.voice) d.voice = p.voice; keep(); drawFace(); drawVoice(); show(); footer(); $(`[data-f="${x.f}"]`, el)?.focus({ preventScroll: true }); }
    if (x.ready != null) { const r = READY[+x.ready]; d.text = r.t; d.voice = r.v; d.face = { who: r.f, src: byKey(r.f).src, r: byKey(r.f).r, name: '' }; faceErr = ''; keep(); all(); }
    if (x.set) { d[x.set] = x.v; if (x.set === 'mode') d.q = M().q.at(-1); keep(); drawSet(); meter(); show(); footer(); $(`[data-set="${x.set}"][data-v="${x.v}"]`, el)?.focus({ preventScroll: true }); }
    if (t.id === 'av-ok') { d.ok = flip(t); keep(); }
    if (x.again) { d = { ...START(), ...S.item(x.again).avatar }; j = null; all(); scrollTo({ top: 0, behavior: calm.matches ? 'instant' : 'smooth' }); }
    if ('open' in x) open(t.closest('[data-id]').dataset.id, S.items().filter(i => i.avatar).map(i => i.id));
    ({ photo: pickPhoto, force: () => { faceErr = ''; drawFace(); }, noaudio: () => { d.audio.el.pause(); d.audio = null; drawSay(); drawVoice(); footer(); }, file: () => { const i = Object.assign(document.createElement('input'), { type: 'file', accept: '.txt,.md,.srt,audio/*' }); i.onchange = () => file(i.files); i.click(); },
      tag: () => menu(t, TAGS.map(g => ['', g.slice(1, -1), () => { const a = $('#av-t', el), at = a.selectionStart; d.text = `${a.value.slice(0, at).trimEnd()} ${g} ${a.value.slice(at).trimStart()}`.trim() + ' '; keep(); drawSay(); $('#av-t', el).focus(); }])),
      trim: () => { const l = d.text.match(/[^.!?]+[.!?]*\s*/g) || [], was = d.text; let o = ''; for (const s of l) { if (secsOf(o + s, d.voice) > M().max) break; o += s; } if (!o) { const w = was.split(/\s+/); while (w.length && secsOf(w.join(' '), d.voice) > M().max) w.pop(); o = w.join(' '); } d.text = o.trim(); keep(); drawSay(); footer(); toast('Trimmed.', ['Undo', () => { d.text = was; keep(); drawSay(); footer(); }]); },
      lite: () => { d.mode = 'lite'; d.q = '1080p'; keep(); drawSet(); meter(); footer(); }, make, play, stop: () => S.stop(j.id), see: () => open(j.made[0].id), edit: () => { j = null; show(); footer(); $('#av-t', el)?.focus(); }, resize: () => { j = null; const i = SIZES.findIndex(s => s[0] === d.size); d.size = SIZES[(i + 1) % 3][0]; keep(); drawSet(); show(); footer(); toast(`Now ${d.size}.`); } })[x.do]?.();
  });
  el.addEventListener('input', e => { if (e.target.id === 'av-t') { const had = !!d.text; d.text = e.target.value; keep(); meter(); footer(); if (had !== !!d.text) $$('.av-ex', el).forEach(x => { x.hidden = !!d.text; }); } if (e.target.id === 'av-p') { d.place = e.target.value; keep(); } if (e.target.id === 'av-n') { d.note = e.target.value; keep(); } });
  voiceKeys(P('voice'), k => { d.voice = k; keep(); meter(); footer(); }, () => words().slice(0, 14).join(' ')); jobKeys($('.mk-work', el)); hoverFilms($('.mk-work', el));
  off.push(dropOn(el, file), S.on('jobs', x => { if (j && x?.id === j.id) { const was = j._s; j = x; j._s = x.state; if (was !== x.state) show(); footer(); } work(); }), S.on('items', work), S.on('user', footer));
  const back = S.jobs('avatar').find(x => ['waiting', 'making'].includes(x.state)); if (back) j = back; all(); work(); if (['failed', 'slow', 'waiting', 'making', 'done'].includes(sim) && S.signedIn()) make(); if (sim === 'pro') { d = { ...START(), mode: 'pro', q: '1080p', text: LONG.slice(0, 700) }; all(); $('.av-more', el).open = true; }
  return () => { gone = true; hush(); d.audio?.el.pause(); off.forEach(f => f()); };
}
