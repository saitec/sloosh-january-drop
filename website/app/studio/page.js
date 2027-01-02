/* The studio: what you made fills the page, the composer stays at the bottom. Pictures, films, sound. */
import { $, $$, esc, icon, button, dialog, toast, critter, sheet, store, calm } from '../../js/lib.js';
import { tabs, skeleton, tile, hoverFilms, open, jobTile, menu, askFor, S } from '../ui.js';
import { compose, voiceOf } from './composer.js';
import { game } from './game.js';
import * as mk from './make.js';
import * as snd from './sound.js';
await sheet('../app/studio/studio.css');
const NAMES = { image: 'Image', video: 'Video', audio: 'Audio' }, LIMIT = 4, going = j => ['waiting', 'making'].includes(j.state);
export const title = arg => NAMES[arg] || 'Image';

/* A job may finish while nobody is on this page. Anything that didn't come out is paid back. */
S.on('jobs', j => { if (j?.state !== 'done' || j.squared || !j.where?.startsWith('studio/') || !Array.isArray(j.make)) return; j.squared = 1; const miss = j.make.length - j.made.length; if (miss > 0 && j.cost) { S.refund(Math.round(j.cost / j.make.length * miss * 100) / 100, j.title); j.miss = miss; } });
/* long sounds are redrawn after a reload, from what was asked */
const wake = i => { if (i.kind === 'audio' && i.synth && !i.audio?.startsWith('data:') && !WOKE.has(i.id)) { WOKE.add(i.id); S.change(i.id, { audio: snd.wav(i.synth) }); } }; const WOKE = new Set();

const FIRST = {
  image: { say: 'Say it. See it.', who: 'cat-up', l: [['rings', .7465, 'Big hands, loud rings, a wide lens on the floor', '3:4'], ['burger', .7465, 'A burger at midnight, hard flash, steel counter', '3:4'], ['alpine', .7465, 'A hiker on a rocky ridge, leaning into the camera', '3:4']] },
  video: { say: 'Say go.', who: 'dog-go', l: [['fisheye', .5626, 'A dancer in a red room, fisheye lens, low angle', '9:16'], ['pool', .5626, 'Down from a balloon, straight into a swimming pool', '9:16'], ['vhsskate', .5626, 'Skaters on old tape, one trick, one fall', '9:16']] },
  audio: { say: 'Make some noise.', who: 'bird-wow', l: [['voice', 'A voice', mk.IDEAS.voice[0]], ['music', 'Some music', mk.IDEAS.music[0]], ['sfx', 'One sound', mk.IDEAS.sfx[0]]] }
};

export function render(el, arg) {
  const kind = NAMES[arg] ? arg : 'image', sim = S.sim(), where = 'studio/' + kind, off = []; let gone = false, tool;
  if (kind === 'image' && S.flag('tool')) { import('./tools.js').then(m => { if (!gone) tool = m.render(el, S.flag('tool'), S.flag('on')); }); return () => { gone = true; tool?.(); }; }
  el.innerHTML = `<div class="a-page st" data-kind="${kind}"><h1 class="vh" tabindex="-1">${NAMES[kind]}</h1><div class="st-top">${tabs(Object.entries(NAMES).map(([k, n]) => [k, n, '#studio/' + k]), kind, 'What to make')}<div class="end"><button type="button" data-slot="button" data-variant="ghost" data-size="default" data-go="play" hidden>${icon('play')}<span>Play while you wait</span></button><button type="button" class="st-keys" data-slot="button" data-variant="ghost" data-size="icon" data-go="keys" aria-label="Shortcuts"><b aria-hidden="true">?</b></button></div></div><div class="st-work"></div><p class="vh" role="status" data-said></p><div class="st-dock"><div class="st-c" data-theme="dark"></div></div></div>`;
  const work = $('.st-work', el), said = t => { $('[data-said]', el).textContent = t; }; let play = null, playJob = '', fresh = new Set(), demo = [];

  /* ---- making ---- */
  let lastMake = -1e4; /* a double press makes one: each press within 600 ms of the last one is part of it */
  async function onMake(d, say) {
    const at = performance.now(), again_ = at - lastMake < 600; lastMake = at; if (again_) return;
    if (S.jobs().filter(j => j.where?.startsWith('studio/') && going(j)).length >= LIMIT) return say('Four at once is the most. Wait for one.');
    const text = d.better ? mk.better(d.text, kind === 'audio' ? d.mode : kind) : d.text, t = d.text.trim() ? mk.titleOf(d.text) : d.slot.film?.title || d.slot.start?.title || NAMES[kind], set = { text: d.text, refs: d.refs, slot: d.slot, mode: d.mode, shape: d.shape, size: d.size, n: d.n, secs: d.secs, sound: d.sound, better: d.better, seed: d.seed, cam: d.cam, lens: d.lens, hole: d.hole, edit: d.edit, voice: d.voice, model: d.model };
    const light = JSON.stringify(set).length > 9e4 ? { ...set, refs: d.refs.filter(x => x.id).map(({ id, tag }) => ({ id, tag })), slot: Object.fromEntries(Object.entries(d.slot).filter(([, x]) => x.id).map(([k, x]) => [k, { id: x.id }])) } : set;
    const base = { prompt: text.trim(), model: d.m.n, set: { ...light, refs: light.refs.map(({ src, ...x }) => x.id ? x : { ...x, src }) } }; let make = [], secs = 5;
    if (kind === 'audio') { secs = 4; make = Array.from({ length: d.n }, (_, i) => { const v = voiceOf(d.voice), synth = { t: d.mode, text, seed: (+d.seed || 0) + i * 97 + (Date.now() % 9973), ...(d.mode === 'voice' ? { voice: { p: v.p, s: v.s, lang: v.lang } } : { secs: Math.min(d.secs, 60) }) }; return { ...base, kind: 'audio', r: 1.9, title: t, who: d.mode === 'voice' ? v.n : '', synth }; }); setTimeout(() => make.forEach(m => { m.audio = snd.pocket(m.synth); m.audio = mk.fit(m.audio); m.secs = snd.length(m.synth); }), 900); }
    else if (kind === 'image') {
      const r = +(d.shape.split(':')[0] / d.shape.split(':')[1]) || 0, not = S.items({ kind: 'image' }).slice(0, 12).map(i => i.src), found = mk.suits({ kind, text, shape: d.shape, n: d.n, not });
      make = found.map(f => ({ ...base, kind, ...f })); if (d.refs.length) { const got = await Promise.all(found.map((_, i) => mk.develop(d.refs[i % d.refs.length].src, text, r, d.refs.length > 1 ? i / d.refs.length | 0 : i).catch(() => null))); got.forEach((g, i) => { if (g) Object.assign(make[i], { src: mk.fit(g.src), r: g.r }); }); }
    } else {
      secs = 22; const from = d.slot.start || d.refs.find(x => !x.film) || null; if (from) await mk.loadPic(from.src).then(p => { from.r = p.naturalWidth / p.naturalHeight; }).catch(() => {}); make = mk.suits({ kind, text, shape: d.mode === 'move' && d.slot.film ? d.slot.film.r + ':1' : d.shape, n: d.n, not: S.items({ kind: 'video' }).slice(0, 8).map(i => i.src) }).map(f => ({ ...base, kind, ...f, secs: d.secs }));
      if (d.mode === 'edit') make = [{ ...base, kind, src: d.slot.film.src, film: d.slot.film.film, r: d.slot.film.r, secs: d.secs }];
      else if (d.mode === 'move') { const f = d.slot.film; make = [{ ...make[0], src: f.src, film: f.film, r: f.r }]; const own = await mk.drift(d.slot.who.src, 2.4).catch(() => null); if (own) Object.assign(make[0], { src: d.slot.who.src, film: own, r: d.slot.who.r }); }
      else if (from) { const ready = mk.filmOf(from.src); make = make.slice(0, d.n); if (ready) Object.assign(make[0], { src: from.src, film: ready, r: from.r }); else make.forEach(m => { m.src = from.src; m.r = from.r; mk.drift(from.src, 3).then(f => { if (f) m.film = f; }).catch(() => {}); }); }
    }
    const j = S.start({ where, title: t, cost: d.cost, secs, make, set }); if (!j) return; fresh.add(j.id); draw(); said(`${j.title}: started.`); scrollTo({ top: 0, behavior: calm.matches ? 'instant' : 'smooth' }); return j;
  }
  const refill = set => { const more = { ...set, refs: (set.refs || []).map(x => x.src ? x : { ...S.item(x.id), tag: x.tag }).filter(x => x.src).map(x => ({ id: x.id, src: x.src, film: x.film, r: x.r, title: x.title, tag: x.tag, key: S.uid('r') })), slot: Object.fromEntries(Object.entries(set.slot || {}).map(([k, x]) => [k, x.src ? x : S.item(x.id)]).filter(([, x]) => x?.src)) }; C.fill(more); C.focus(); };
  const again = i => { if (i.set) refill(i.set); else C.fill({ text: i.prompt || '', mode: kind === 'video' ? 'words' : kind === 'audio' ? 'voice' : '', shape: closest(i.r), secs: i.secs || 5, model: { [kind === 'video' ? 'words' : kind === 'audio' ? 'voice' : '']: i.model } }); C.focus(); toast('Same words, same settings. Change what you like.'); };
  const closest = r => { const l = kind === 'video' ? ['16:9', '9:16', '1:1', '4:3', '3:4', '21:9'] : ['1:1', '4:5', '3:4', '2:3', '9:16', '5:4', '4:3', '3:2', '16:9', '21:9'], v = a => a.split(':')[0] / a.split(':')[1]; return l.reduce((a, b) => Math.abs(Math.log(v(b) / (r || 1))) < Math.abs(Math.log(v(a) / (r || 1))) ? b : a); };

  /* ---- the wall ---- */
  const mine = () => S.items({ kind }), jobsNow = () => S.jobs(where).filter(j => j.state !== 'done');
  const jt = j => { let h = jobTile(j); if (j.state === 'failed') h = h.replace('</div></figure>', `${button('pen', 'Change it', { size: 'sm', variant: 'ghost', attrs: 'data-go="edit"' })}</div></figure>`); if (['failed', 'stopped'].includes(j.state)) h = h.replace('</figure>', `<button type="button" class="st-x" data-slot="button" data-variant="ghost" data-size="icon-sm" data-go="forget" aria-label="Clear this away">${icon('x')}</button></figure>`); return h; };
  const shots = j => going(j) ? Array.from({ length: Math.max(0, j.make.length - 1) }, () => `<div data-slot="skeleton" class="st-wait" style="--r:${j.make[0].r || 1}"></div>`).join('') : '';
  const over = i => `<div class="a-over"><button type="button" data-slot="button" data-variant="secondary" data-size="icon" data-go="more" data-theme="dark" aria-label="More for ${esc(i.title)}">${icon('more')}</button></div>`;
  const gameOf = j => `<figure class="st-game" data-job="${j.id}" data-state="${j.state}"><div class="st-g-h"><b>${lead(j)}</b><div data-slot="progress" role="progressbar" aria-label="${esc(j.title)}" aria-valuenow="0"><div data-slot="progress-indicator" style="width:${j.p * 100}%;transform:none"></div></div>${going(j) ? button('x', 'Stop', { size: 'sm', variant: 'ghost', act: 'job-stop' }) : button('eye', 'See it', { size: 'sm', attrs: 'data-go="see"' })}<button type="button" data-slot="button" data-variant="ghost" data-size="sm" data-go="skip">${icon('next')}<span>Skip the game</span></button></div><div class="st-g"></div></figure>`;
  const lead = j => j.state === 'done' ? 'Your film is ready' : j.state === 'waiting' ? 'In line' : 'Making it';
  function first() {
    const f = FIRST[kind]; return `<section class="st-first" data-kind="${kind}"><div class="st-first-a"><h2 class="t-shout">${f.say}</h2>${critter(f.who)}</div><div class="st-first-b">${kind === 'audio' ? f.l.map(([k, n, t], i) => `<button type="button" data-begin="${i}"><canvas data-wave="${i}"></canvas><b class="t-title">${n}</b><span>${esc(t.replace(/\[[^\]]*\]\s*/g, ''))}</span></button>`).join('') : f.l.map(([m, r, t], i) => `<button type="button" data-begin="${i}" style="--r:${r}"><span class="pic">${kind === 'video' ? `<video src="media/${m}.mp4" poster="media/${m}.webp" muted loop playsinline preload="none"></video>` : `<img src="media/${m}.webp" alt="">`}</span><span>${t}</span></button>`).join('')}</div></section>`;
  }
  const stat = i => i.who || i.model || '', long = i => { const s = Math.round(i.secs || 0); return s ? `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}` : ''; };
  const take = i => `<div class="st-take" data-id="${i.id}"><button type="button" class="st-play" data-slot="button" data-variant="secondary" data-size="icon-lg" data-go="hear" aria-label="Play ${esc(i.title)}">${icon('play')}</button><div class="st-take-t"><b>${esc(i.title)}</b><small>${esc(stat(i))}</small></div><canvas data-go="seek" role="img" aria-label="The shape of the sound"></canvas><time>${long(i)}</time><button type="button" data-slot="button" data-variant="ghost" data-size="icon" data-go="more" aria-label="More for ${esc(i.title)}">${icon('more')}</button></div>`;
  const takeJob = j => `<div class="st-take st-take-j" data-job="${j.id}" data-state="${j.state}" ${going(j) ? 'data-going' : ''}>${going(j) ? `<b class="t-title">${lead(j)}</b><div data-slot="progress" role="progressbar" aria-label="${esc(j.title)}" aria-valuenow="0"><div data-slot="progress-indicator" style="width:${j.p * 100}%;transform:none"></div></div>${button('x', 'Stop', { size: 'default', variant: 'ghost', act: 'job-stop' })}` : `<div class="st-take-t"><b>${j.state === 'failed' ? 'That broke.' : 'Stopped.'}</b><small>Your credits are back.</small></div><span class="end">${button('again', j.state === 'failed' ? 'Try again' : 'Start again', { size: 'default', act: 'job-again' })}${button('pen', 'Change it', { size: 'default', variant: 'ghost', attrs: 'data-go="edit"' })}<button type="button" data-slot="button" data-variant="ghost" data-size="icon" data-go="forget" aria-label="Clear this away">${icon('x')}</button></span>`}</div>`;
  let shape = '';
  function draw() {
    if (gone) return; if (sim === 'loading') { work.innerHTML = kind === 'audio' ? `<div class="st-takes" aria-busy="true">${'<div class="st-take"><div data-slot="skeleton" style="height:56px;width:100%"></div></div>'.repeat(5)}</div>` : skeleton(9).replace('a-wall', 'a-wall is-big'); return; }
    const l = mine(), js = jobsNow(), film = kind === 'video' ? (playJob && S.job(playJob)) || js.find(going) : null, plays = film && (film.state === 'done' ? play?.on : going(film)) && !store.get('nogame', 0); $('[data-go=play]', el).hidden = !(kind === 'video' && js.some(going) && store.get('nogame', 0));
    const key = [plays ? film.id + film.state : '', ...js.map(j => j.id + j.state + !!j.late), '|', ...l.slice(0, 60).map(i => i.id + i.title)].join(); if (key === shape) return; shape = key;
    if (!l.length && !js.length) { work.innerHTML = first(); play?.stop(); play = null; playJob = ''; starters(); return; }
    /* the game keeps running while the wall around it changes */
    const keepG = plays && play && playJob === film.id ? $('.st-game', work) : null; if (!keepG && play) { play.stop(); play = null; } keepG?.remove();
    const rest = js.filter(j => !(plays && j.id === film.id));
    work.innerHTML = kind === 'audio' ? `<div class="st-takes">${js.map(takeJob).join('')}${l.slice(0, 60).map(take).join('')}</div>` : `<div class="a-wall is-big${l.length + rest.length < 5 && !rest.some(j => j.make.length > 1) ? ' is-few' : ''}">${rest.map(j => jt(j) + shots(j)).join('')}${l.slice(0, 60).map(i => tile(i, { more: over(i) })).join('')}</div>${l.length > 60 ? `<div class="st-more">${button('folder', 'See the rest', { href: '#library', variant: 'secondary' })}</div>` : ''}`;
    if (plays) { work.insertAdjacentHTML('afterbegin', keepG ? '<i></i>' : gameOf(film)); if (keepG) { $('i', work).replaceWith(keepG); keepG.dataset.state = film.state; $('.st-g-h', keepG).outerHTML = gameOf(film).match(/<div class="st-g-h">.*?<\/button><\/div>/s)[0]; } else { playJob = film.id; play = game($('.st-g', work), { onend: () => { if (S.job(playJob)?.state === 'done') setTimeout(endGame, 1200); } }); } } else playJob = '';
    for (const i of l) if (fresh.has(i.id)) $(`[data-id="${i.id}"]`, work)?.classList.add('is-new'); if (kind === 'audio') waves();
  }
  const endGame = () => { play?.stop(); play = null; playJob = ''; shape = ''; draw(); };
  const waves = () => { let n = 0; for (const c of $$('.st-take[data-id] canvas', work)) { const i = S.item(c.closest('[data-id]').dataset.id); if (i) setTimeout(() => { if (!c.isConnected) return; c.pk = i.synth ? snd.peaks(i.synth) : Array.from({ length: 120 }, (_, k) => .2 + .6 * Math.abs(Math.sin(k * .7))); snd.wave(c, c.pk); }, 30 * n++); } };
  function starters() { if (kind === 'audio') $$('[data-wave]', work).forEach((c, i) => { const [k, , t] = FIRST.audio.l[i]; setTimeout(() => c.isConnected && snd.wave(c, snd.peaks(starter(k, t))), 50 * i); }); if (kind === 'video' && !calm.matches) $$('video', work).forEach(v => v.play().catch(() => {})); }
  const starter = (t, text) => ({ t, text, seed: 1, ...(t === 'voice' ? { voice: { p: 205, s: 1.05, lang: 'en-GB' } } : { secs: t === 'sfx' ? 4 : 15 }) });

  /* ---- the composer ---- */
  const C = compose($('.st-c', el), kind, { onMake, looks: () => import('./looks.js').then(m => m.open(kind, f => { C.fill(f); C.focus(); toast(`${f.name} is in. Put your thing in it.`); })) });
  /* what the address asked for: ?from=<space> ?ref=<item> ?on=<item> ?again=<item> ?text= */
  const flags = ['from', 'ref', 'on', 'again', 'text', 'prompt', 'model', 'mode'].filter(k => S.flag(k)); (async () => {
    const on = S.item(S.flag('on')), ref = S.item(S.flag('ref')), ag = S.item(S.flag('again')), from = S.flag('from');
    if (ag) again(ag); else if (from) { const m = await import('./looks.js'), f = await m.fillFrom(from); if (gone) return; if (!f) toast('That look isn’t here any more.'); else if (f.kind !== kind) return location.replace(`#studio/${f.kind}?from=${from}`); else C.fill(f); } else if (S.flag('text') || S.flag('prompt')) C.set({ text: (S.flag('text') || S.flag('prompt')).slice(0, 9000) }); if (S.flag('mode') && kind !== 'image') C.set({ mode: S.flag('mode') }); if (S.flag('model')) { const { listFor } = await import('./models.js'), m = listFor(C.d).find(x => x.n.toLowerCase() === S.flag('model').toLowerCase()); if (m) C.set({ model: { ...C.d.model, [C.d.mode]: m.n } }); else toast(`${S.flag('model')} isn’t in the studio yet.`); }
    if (on && kind === 'video') { const film = !!on.film && on.kind !== 'image'; C.fill({ mode: film ? 'edit' : 'frames', slot: { [film ? 'film' : 'start']: { id: on.id, src: on.src, film: film ? on.film : undefined, r: on.r, title: on.title, secs: on.secs } }, shape: closest(on.r) }); } if (ref) C.put([ref]);
    if (flags.length && !sim) { const q = new URLSearchParams(location.hash.split('?')[1] || ''); for (const k of flags) q.delete(k); q.delete('items'); q.delete('as'); q.delete('credits'); history.replaceState(history.state, '', '#' + where + (q.size ? '?' + q : '')); }
  })();

  /* ---- pressing things ---- */
  const more = (b, i) => {
    const go = h => () => { location.hash = h; }, tool = t => go(`studio/image?tool=${t}&on=${i.id}`), save = () => import('../library/things.js').then(m => m.download(i.id)).catch(() => { const a = Object.assign(document.createElement('a'), { href: i.audio || i.film || i.src, download: i.title }); a.click(); });
    const name = async () => { const t = await askFor('Call it', { value: i.title }); if (t) { S.change(i.id, { title: t }); } };
    menu(b, kind === 'image' ? [['add', 'Use it as a reference', () => { C.put([i]); C.focus(); }], ['again', 'Same words again', () => again(i)], null, ['big', 'Make it bigger', tool('bigger')], ['x', 'Erase a bit', tool('erase')], ['pen', 'Change a bit', tool('change')], ['crop', 'Cut it out', tool('cut')], ['swap', 'Stretch the edges', tool('extend')], ['eye', 'Move the light', tool('light')], ['film', 'Make it move', go(`studio/video?on=${i.id}`)], null, ['save', 'Download', save], ['bin', 'Bin it', () => S.bin(i.id)]]
      : kind === 'video' ? [['again', 'Same words again', () => again(i)], ['wand', 'Change this film', () => { C.fill({ mode: 'edit', slot: { film: { id: i.id, src: i.src, film: i.film, r: i.r, title: i.title, secs: i.secs } } }); C.focus(); }], ['next', 'Make it longer', () => { C.fill({ mode: 'edit', edit: 'longer', slot: { film: { id: i.id, src: i.src, film: i.film, r: i.r, title: i.title, secs: i.secs } } }); C.focus(); }], ['user', 'Copy the move', () => { C.fill({ mode: 'move', slot: { film: { id: i.id, src: i.src, film: i.film, r: i.r, title: i.title, secs: i.secs } } }); }], null, ['save', 'Download', save], ['bin', 'Bin it', () => S.bin(i.id)]]
      : [['again', 'Same words again', () => again(i)], ['pen', 'Rename', name], ['big', 'Open it', () => open(i.id, mine().map(x => x.id))], null, ['save', 'Download', save], ['bin', 'Bin it', () => { snd.stop(); S.bin(i.id); }]], { label: i.title });
  };
  const hear = (i, from = 0) => { const r = $(`.st-take[data-id="${i.id}"]`, work); if (!r) return; const c = $('canvas', r), b = $('.st-play', r); if (!i.synth && !i.audio) return toast('That sound is gone.'); const v = i.synth?.t === 'voice' ? { ...i.synth } : i.synth || { src: i.audio }; snd.play(i.id, v, (p, on) => { if (!r.isConnected) return; b.innerHTML = icon(on ? 'pause' : 'play'); b.setAttribute('aria-label', `${on ? 'Stop' : 'Play'} ${i.title}`); snd.wave(c, c.pk || [], p); }, from); };
  const press = async e => {
    const g = e.target.closest('[data-go]')?.dataset.go, jid = e.target.closest('[data-job]')?.dataset.job, act = e.target.closest('[data-act]')?.dataset.act, id = e.target.closest('[data-id]')?.dataset.id, st = e.target.closest('[data-begin]');
    if (st) { const f = FIRST[kind].l[+st.dataset.begin]; if (kind === 'audio') { C.fill({ mode: f[0], text: f[2], secs: f[0] === 'sfx' ? 4 : 30 }); } else C.fill({ text: f[2], shape: f[3], mode: kind === 'video' ? 'words' : '' }); return C.focus(); }
    if (act === 'job-stop') { S.stop(jid); return; }
    if (act === 'job-again') { const j = S.job(jid); S.forget(jid); clean(); const n = S.start({ where, title: j.title, cost: j.cost, secs: j.secs, make: j.make, set: j.set }); if (n) fresh.add(n.id); return draw(); }
    if (g === 'edit') { const j = S.job(jid); clean(); S.forget(jid); if (j.set) refill(j.set); return draw(); } if (g === 'forget') { S.forget(jid); return draw(); }
    if (g === 'skip') { store.set('nogame', 1); return endGame(); } if (g === 'play') { store.set('nogame', 0); shape = ''; return draw(); } if (g === 'see') return endGame(); if (g === 'keys') return keys();
    if (g === 'more') return more(e.target.closest('button'), S.item(id)); if (g === 'hear') return hear(S.item(id)); if (g === 'seek') { const c = e.target.closest('canvas'), r = c.getBoundingClientRect(); return hear(S.item(id), Math.max(.001, (e.clientX - r.left) / r.width)); }
    if (id && e.target.closest('[data-open]')) open(id, mine().map(i => i.id));
  };
  /* a state asked for by the address ends when someone acts on it */
  const clean = () => { if (S.sim()) { S.enter(''); history.replaceState(history.state, '', '#' + where); } };
  work.addEventListener('click', press); $('.st-top', el).addEventListener('click', press); hoverFilms(work);

  /* files dropped anywhere, or pasted */
  if (kind !== 'audio') {
    let deep = 0; const has = e => e.dataTransfer?.types.includes('Files') && !$('dialog[open]'), shade = on => { let x = $('.st-drop'); if (on && !x) { x = document.createElement('div'); x.className = 'st-drop'; x.dataset.theme = 'yellow'; x.innerHTML = `<b class="t-shout">Drop it.</b>${critter('fish-up')}`; document.body.append(x); } if (!on) x?.remove(); };
    const H = { dragenter: e => { if (!has(e)) return; e.preventDefault(); deep++; shade(1); }, dragover: e => { if (has(e)) e.preventDefault(); }, dragleave: e => { if (has(e) && --deep <= 0) { deep = 0; shade(0); } }, drop: e => { if (!has(e)) return; e.preventDefault(); deep = 0; shade(0); C.files(e.dataTransfer.files); }, paste: e => { const f = [...(e.clipboardData?.files || [])]; if (f.length && !$('dialog[open]')) { e.preventDefault(); C.files(f); } } };
    for (const k in H) { addEventListener(k, H[k]); off.push(() => removeEventListener(k, H[k])); } off.push(() => shade(0));
  }
  /* keys, before the site's own */
  const onKey = e => { if ($('dialog[open]') || $('.a-menu')) return; const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName); if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') { e.preventDefault(); return C.make(); } if (typing || e.metaKey || e.ctrlKey || e.altKey) return; if (e.key === '/') { e.preventDefault(); e.stopPropagation(); C.focus(); } else if (/^[1-4]$/.test(e.key)) { C.count(+e.key); } else if (e.key === '?') { e.preventDefault(); keys(); } };
  addEventListener('keydown', onKey, true); off.push(() => removeEventListener('keydown', onKey, true));
  const keys = () => dialog(`<h2 class="t-head">Quicker.</h2><dl class="st-kb">${[[`${C.key} ↵`, 'Make it'], ['/', 'Start writing'], ['1 2 3 4', 'How many'], ['@', 'Name a reference'], [`${C.key} V`, 'Paste a picture'], ['Space', 'Jump, in the game'], ['?', 'This']].map(([k, t]) => `<div><dt>${k.split(' ').map(x => `<kbd data-slot="kbd">${x}</kbd>`).join('')}</dt><dd>${t}</dd></div>`).join('')}</dl><button type="button" data-slot="dialog-close" data-act="close" aria-label="Close">${icon('x')}</button>`, { kind: 'a-small st-keysheet', label: 'Shortcuts' });

  /* ---- jobs move ---- */
  off.push(S.on('jobs', j => {
    if (!j || j.where !== where) return shape && draw(); if (going(j)) { const b = $(`[data-job="${j.id}"] [data-slot=progress]`, work); if (b) { b.setAttribute('aria-valuenow', Math.round(j.p * 100)); b.firstElementChild.style.width = j.p * 100 + '%'; } }
    if (j.state === 'done' && !j.told) { j.told = 1; shape = ''; j.made.forEach(i => fresh.add(i.id)); said(`${j.title} is ready.`); if (j.miss) toast(`${['', 'One', 'Two', 'Three'][j.made.length]} came out, ${j.miss === 1 ? 'one' : j.miss} didn’t. Credits are back.`, ['Try it', () => S.start({ where, title: j.title, cost: Math.ceil(j.cost / j.make.length), secs: j.secs, make: j.make.slice(-j.miss), set: j.set })]); else if (scrollY > 300) toast(`${j.title} is ready.`, ['See it', () => scrollTo({ top: 0, behavior: 'smooth' })]); if (j.id !== playJob) setTimeout(() => S.forget(j.id), 0); }
    if (j.state === 'failed' && !j.told) { j.told = 1; said(`${j.title} broke. Your credits are back.`); } draw();
  }), S.on('items', () => draw()), S.on('user', () => { shape = ''; draw(); }));

  /* ---- being a state on purpose ---- */
  function states() {
    if (!sim) return; const start = (o = {}) => { const m = mk.suits({ kind: kind === 'video' ? 'video' : 'image', text: '', shape: kind === 'video' ? '16:9' : '1:1', n: o.n || 1 }), text = o.text || FIRST[kind].l[0][2]; const synth = { t: 'voice', text: FIRST.audio.l[0][2], seed: 3, voice: { p: 205, s: 1.05, lang: 'en-GB' } }; const j = S.start({ where, title: mk.titleOf(text), secs: o.secs || 4, cost: 0, set: { text, mode: kind === 'video' ? 'words' : kind === 'audio' ? 'voice' : '' }, make: kind === 'audio' ? [{ kind, r: 1.9, prompt: text, who: 'Nina', model: 'ElevenLabs v4', synth, audio: snd.pocket(synth), secs: snd.length(synth) }] : m.map(x => ({ kind, prompt: text, model: kind === 'video' ? 'Kling 4.5 Preview' : 'Nano Banana 3', ...x })) }); if (j) demo.push(j.id); return j; };
    const toyRef = () => ['e-leo', 'e-jug', 'i-hat', 'i-bottle'].map(S.item).filter(Boolean), clear = (x = {}) => C.fill(x), text = FIRST[kind].l[0][2];
    ({ waiting: () => start(), slow: () => start({ secs: 14 }), failed: () => start({ secs: 1.2 }), partial: () => start({ n: 4, secs: 2 }), stopped: () => S.stop(start({ secs: 60 }).id), many: () => { clear({ text }); for (let i = 0; i < 4; i++) start({ secs: 40 + i * 9, text: mk.IDEAS.image[i % 3] }); setTimeout(() => gone || C.make(), 200); }, making: () => start({ secs: 40 }), done: () => { if (!mine().length) start({ secs: 1 }); },
      blank: () => { clear(); C.make(); }, long: () => clear({ text: (text + '. ').repeat(112).slice(0, 5320) }), price: () => clear({ text }), down: () => clear({ text }), tag: () => clear({ text: '@hat on a wooden table, morning light', gone: ['hat'] }), frame: () => { clear({ mode: 'frames', text: 'The curtain opens' }); C.make(); }, film: () => { clear({ mode: 'edit', text: 'Make it night' }); C.make(); },
      uploading: () => { clear({ text: 'Put this on a beach' }); mk.loadPic('media/tool-hat-0.webp').then(i => mk.draw(i, 500).toBlob(b => gone || C.files([new File([b], 'hat.jpg', { type: 'image/jpeg' })]), 'image/jpeg')); }, short: () => { clear({ text, mode: 'words' }); setTimeout(() => gone || C.make(), 300); }, size: () => { clear({ text }); setTimeout(() => gone || S.allow('pro', '4K'), 300); }, refs: () => { clear({ mode: 'refs', text: '' }); C.put(toyRef()); C.set({ text: '@nina picks up @blue-jug and pours, slowly' }); },
      looks: () => $('[data-do=looks]', el).click(), models: () => $('[data-do=model]', el).click(), voices: () => { clear({ mode: 'voice', text }); $('[data-do=voice]', el).click(); }, keys: () => keys() })[sim]?.();
  }
  if (kind === 'audio') mine().forEach(wake); draw(); states();
  return () => { gone = true; play?.stop(); snd.stop(); C.stop(); off.forEach(f => f()); for (const id of demo) if (S.job(id) && S.job(id).state !== 'done') S.forget(id); };
}
