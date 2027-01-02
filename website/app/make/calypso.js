/* Calypso: one idea becomes a whole film. It asks two things at most, shows a plan and a price, then makes it shot by shot. */
import { $, $$, esc, icon, toast, store, credits, critter, calm, clock } from '../../js/lib.js';
import * as S from '../state.js';
import { PLANS } from '../../data/plans.js';
import { empty, choose, readFiles, open, menu, dialog } from './deps.js';
import { STORIES, story, storyFor } from './stories.js';
import { refuse } from './cast.js';
import { Cut, LOOKS, css, total } from './cut.js';
import { b, dropOn, hush, speak, save, size, shrink } from './bits.js';

const RATE = PLANS.rate.second, SHAPES = [['9:16', .5625], ['4:5', .8], ['1:1', 1], ['16:9', 1.7778]], LENS = [['short', 'About 10 seconds', 4], ['middle', 'About 15', 6], ['long', 'As long as it needs', 8]], SOUNDS = [['film', 'As filmed'], ['read', 'Read out loud'], ['off', 'Silent']];
const TRY = [['ferry', 'A man in a yellow jacket nearly misses his ferry'], ['clay', 'A clay chef who can’t stop adding to the burger'], ['granny', 'Three ninjas break into the wrong grandma’s house'], ['serum', 'Two drops of serum, morning light, no talking']];
const all = () => store.get('calypso', {}), load = id => all()[id];
const shapeOf = f => SHAPES.find(s => s[0] === f.shape)?.[1] || f.r;
const near = r => SHAPES.reduce((a, s) => Math.abs(s[1] - r) < Math.abs(a[1] - r) ? s : a)[0];
const unmade = f => f.shots.filter(s => !s.made), costOf = l => Math.ceil(l.reduce((n, s) => n + (s.own ? 0 : s.len * RATE), 0));
let gifts = []; /* what came with the brief, for this visit */

export function render(el, arg) {
  const sim = S.sim(), off = []; let stop = () => {}; if (arg && (load(arg) || arg === 'demo')) stop = film(arg) || stop; else if (arg) el.innerHTML = `<div class="a-page">${empty('dog-shy', 'That film isn’t here.', b('film', 'Start a new one', '', { href: '#calypso' }))}</div>`; else brief();
  return () => { hush(); stop(); off.forEach(f => f()); };

  /* ---- one box ---- */
  function brief() {
    const mine = Object.values(all()).sort((a, c) => c.at - a.at);
    el.innerHTML = `<div class="cy-brief" data-theme="yellow"><h1 class="t-shout" tabindex="-1">One idea in.<br>A whole film out.</h1><div class="cy-in"><form><textarea id="cy-t" rows="2" maxlength="2000" aria-label="Your idea" placeholder="What’s the film?">${esc(store.get('cy-idea', ''))}</textarea><div class="cy-gifts"></div><div class="cy-b"><button type="submit" data-slot="button" data-variant="default" data-size="lg">${icon('film')}<span>Plan it</span></button>${b('add', 'Add a face, product or edit', 'add', { variant: 'ghost' })}</div></form>${critter('dog-up')}</div></div>
      <section class="a-page cy-try"><div class="mk-row-h"><h2 class="t-title">Or start with one of these</h2></div><div class="cy-tries">${TRY.map(([k, t]) => `<button type="button" data-try="${k}"><span class="pic" style="--r:${story(k).r}"><img src="${story(k).shots[2].pic}" alt=""><video data-src="media/${k}.mp4" muted loop playsinline preload="none"></video></span><b class="t-title">${t}</b></button>`).join('')}</div>${mine.length ? `<div class="mk-row-h"><h2 class="t-head">Your films</h2></div><div class="cy-mine">${mine.map(f => `<a href="#calypso/${f.id}"><span class="cy-sp">${f.shots.slice(0, 6).map(s => `<i style="flex:${s.r || f.r}"><img src="${s.pic}" alt=""></i>`).join('')}</span><b class="t-title">${esc(f.title)}</b><small>${{ ask: 'Not planned yet', plan: 'Waiting for your yes', making: 'Being made', stopped: 'Stopped', cut: clock(total(f.shots)) }[f.step]}</small></a>`).join('')}</div>` : ''}</section>`;
    const drawGifts = () => { $('.cy-gifts', el).innerHTML = gifts.map((g, i) => `<span>${g.kind === 'video' ? `<video src="${g.src}" muted playsinline preload="metadata"></video>` : `<img src="${g.src}" alt="">`}<button type="button" data-ungift="${i}" aria-label="Take away ${esc(g.title)}">${icon('x')}</button></span>`).join(''); };
    const take = async l => { for (const g of l) { if (gifts.length >= 10) { toast('Ten is plenty.'); break; } if (g.kind === 'video' && !g.film) { const v = document.createElement('video'); v.src = g.src; await new Promise(r => { v.onloadedmetadata = v.onerror = r; }); if (v.duration > 60) { toast('That edit is over a minute. Trim it first.'); continue; } g.secs = v.duration; g.r = v.videoWidth / v.videoHeight || 1; } gifts.push({ ...g, kind: g.film ? 'video' : g.kind, src: g.film || g.src, pic: g.film ? g.src : null }); } drawGifts(); };
    const go = (t, k) => {
      if (!t.trim()) { $('#cy-t', el).focus(); return toast('Say it in one line. Any line.'); } const no = refuse(t); if (no) return toast(no === 'famous' ? 'No real famous people. Make someone up.' : 'No children in films here. Try grown-ups.'); if (!S.signedIn()) { store.set('cy-idea', t); return S.gate(1, { then: () => go(t, k) }); }
      const s = k ? story(k) : storyFor(t), id = S.uid('c'), f = { id, at: Date.now(), title: k ? s.title : t.trim().split(/\s+/).slice(0, 8).join(' ').replace(/[.,!?]$/, ''), idea: t.trim(), story: s.k, r: s.r, look: '', sound: 'film', shape: near(s.r), step: 'ask', shots: [], log: [], faces: gifts.length };
      f.log.push({ me: 1, t: f.idea }); put(f); store.set('cy-idea', ''); gifts = gifts.filter(g => g.kind === 'video'); location.hash = 'calypso/' + id;
    };
    drawGifts(); const t = $('#cy-t', el); $('form', el).onsubmit = e => { e.preventDefault(); go(t.value); }; t.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); go(t.value); } }; t.oninput = () => store.set('cy-idea', t.value);
    el.addEventListener('click', async e => { const x = e.target.closest('button')?.dataset; if (!x) return; if (x.try) go(TRY.find(q => q[0] === x.try)[1], x.try); if (x.do === 'add') take(await choose({ kinds: ['image', 'video'], max: 10 })); if (x.ungift) { gifts.splice(+x.ungift, 1); drawGifts(); } });
    if (!calm.matches) for (const n of $$('[data-try]', el)) { const v = $('video', n); n.onpointerenter = n.onfocus = () => { v.src ||= v.dataset.src; v.play().then(() => v.classList.add('on')).catch(() => {}); }; n.onpointerleave = n.onblur = () => { v.pause(); v.classList.remove('on'); }; }
    off.push(dropOn(el, async fs => take(await readFiles(fs, { kinds: ['image', 'video'], max: 10 }))));
  }
  function put(f) { if (f.id === 'demo') return; const l = all(); l[f.id] = { ...f, shots: f.shots.filter(s => !/^blob:/.test(s.src)) }; store.set('calypso', l); }

  /* ---- one film, from questions to the cut ---- */
  function film(id) {
    let f = load(id) || demo(), j = S.jobs('calypso/' + id).find(x => ['waiting', 'making'].includes(x.state)) || null, cut = null, sel = -1, busy = '', gone = false, timers = [], bad = -1;
    const later = (fn, ms) => timers.push(setTimeout(() => gone || fn(), ms)), at = () => put(f), J = () => j && ['waiting', 'making'].includes(j.state);
    if (f.step === 'making' && !j) f.step = f.shots.some(s => s.made) ? 'cut' : 'plan';
    el.innerHTML = `<div class="cl"><section class="cl-chat"><div class="cl-h"><a class="a-back" href="#calypso" aria-label="Back to Calypso">${icon('back')}</a><h1 class="t-title" tabindex="-1">${esc(f.title)}</h1></div><div class="cl-log" role="log" aria-live="polite"></div><form class="cl-say"><input id="cy-c" autocomplete="off" aria-label="Ask for a change" placeholder="Ask for a change"><button data-slot="button" data-variant="secondary" data-size="icon" aria-label="Send">${icon('up')}</button></form></section><section class="cl-main"></section></div>`;
    const main = $('.cl-main', el), log = $('.cl-log', el);
    const say = (t, me) => { f.log.push(me ? { me: 1, t } : { t }); at(); chat(); };
    const chat = () => { log.innerHTML = f.log.map(m => `<p class="${m.me ? 'cl-me' : 'it'}">${esc(m.t)}</p>`).join('') + (busy ? `<p class="it cl-busy">${busy}</p>` : '') + (f.step === 'ask' && !busy ? asks() : ''); log.scrollTop = log.scrollHeight; };

    /* two questions at most, and none it can answer from what you wrote */
    const open2 = () => [!/\b\d+ ?(s|sec|seconds?)\b|\b(short|long)\b/i.test(f.idea) && !f.len && 'len', !f.asked && 'look'].filter(Boolean);
    const Q = { len: 'How long is it?', look: 'And how should it look?' };
    const asks = () => { const q = open2()[0]; return q ? `<div class="cl-q"><b class="t-title">${Q[q]}</b>${(q === 'len' ? LENS : LOOKS).map(([k, n]) => `<button type="button" class="mk-word" data-ans="${k}" data-q="${q}">${n}</button>`).join('')}</div>` : ''; };
    const answer = (q, v) => { say((q === 'len' ? LENS : LOOKS).find(x => x[0] === v)[1], 1); f[q] = v; if (q === 'look') f.asked = 1; at(); if (open2().length) chat(); else plan(); };
    const plan = () => {
      busy = 'Working out the shots…'; f.step = 'ask'; chat(); draw(); if (sim === 'planning') return;
      later(() => { const s = story(f.story), n = LENS.find(l => l[0] === f.len)?.[2] || (+(f.idea.match(/(\d+) ?s/i)?.[1] || 0) > 14 ? 8 : 5), pick = s.shots.length <= n ? s.shots : Array.from({ length: n }, (_, i) => s.shots[Math.round(i * (s.shots.length - 1) / (n - 1))]); const own = gifts.filter(g => g.kind === 'video'); f.shots = [...own.map((g, i) => ({ id: 'o' + i, src: g.src, pic: g.pic || g.src, vid: !g.pic, at: 0, len: Math.min(3, g.secs || 3), max: g.secs || 5, t: 'Your own clip.', own: 1, made: 1, r: g.r })), ...pick.map((x, i) => ({ ...x, id: `s${Date.now().toString(36)}${i}`, len: Math.min(2, x.max - x.at) }))]; gifts = []; busy = ''; f.step = 'plan'; say(`${f.shots.length} shots, ${Math.round(total(f.shots))} seconds. Change anything. Nothing’s spent until you say yes.`); draw(); }, calm.matches ? 300 : 1700);
    };

    /* ---- drawing the right side ---- */
    const price = l => `<b class="n">${credits(costOf(l))}</b>`;
    const row = (k, l) => `<label class="cl-set"><span>${{ look: 'Look', sound: 'Sound', shape: 'Shape' }[k]}</span><select data-slot="native-select" data-k="${k}">${l.map(([v, n]) => `<option value="${v}"${f[k] === v ? ' selected' : ''}>${n || v}</option>`).join('')}</select></label>`;
    const settings = () => `<div class="cl-sets">${row('look', LOOKS)}${row('sound', SOUNDS)}${row('shape', SHAPES.map(s => [s[0], s[0]]))}</div>`;
    const pic = s => s.vid ? `<video src="${s.src}" muted playsinline preload="metadata"></video>` : `<img src="${s.pic}" alt="" draggable="false">`;
    function draw() {
      cut?.stop(); cut = null; hush(); main.dataset.step = f.step; main.style.setProperty('--look', css[f.look]);
      if (f.step === 'ask') { const s = story(f.story); main.innerHTML = `<div class="cl-wait" data-theme="yellow"><p class="t-shout">${busy ? 'Hang on.' : 'Two quick things.'}</p>${critter(busy ? 'cat-go' : 'cat-up')}</div>`; return; }
      if (f.step === 'plan') {
        main.innerHTML = `<div class="cl-plan" role="list">${f.shots.map((s, i) => `<article role="listitem" draggable="true" data-i="${i}" style="--r:${s.r || f.r}"><div class="pic">${pic(s)}</div><div class="cl-n"><b class="t-title">${i + 1}</b><textarea rows="2" maxlength="160" data-t="${i}" aria-label="Shot ${i + 1}">${esc(s.t)}</textarea></div><div class="cl-tools"><button type="button" data-len="-1" data-i="${i}" aria-label="Shorter"${s.len <= 1 ? ' disabled' : ''}>${icon('minus')}</button><span>${+s.len.toFixed(1)}s</span><button type="button" data-len="1" data-i="${i}" aria-label="Longer"${s.len >= 5 || s.at + s.len + .5 > s.max ? ' disabled' : ''}>${icon('plus')}</button><button type="button" data-more="${i}" aria-label="More for shot ${i + 1}">${icon('more')}</button></div></article>`).join('')}<button type="button" class="cl-add" data-do="shot">${icon('plus')}<b>Another shot</b></button></div><div class="cl-bar">${settings()}<div class="cl-go"><span class="t-title">${f.shots.length} shots, ${Math.round(total(f.shots) * 10) / 10} seconds</span>${b('check', 'Yes, make it', 'make', { end: price(unmade(f)) })}</div></div>`; return;
      }
      const making = f.step === 'making', w = f.shots, done = w.filter(s => s.made), shape = shapeOf(f);
      main.innerHTML = `<div class="cl-show"><canvas style="--r:${shape}" role="img" aria-label="${esc(f.title)}"></canvas>${making ? '<div class="cl-now" aria-live="polite"></div>' : ''}</div><div class="cl-ctl"></div><div class="cl-time" role="group" aria-label="Shots">${w.map((s, i) => `<button type="button" data-sel="${i}"${s.made || making ? '' : ` data-s="${s.bad ? 'bad' : 'wait'}"`} aria-pressed="${sel === i}" style="flex:${s.len} 1 0" aria-label="Shot ${i + 1}: ${esc(s.t)}">${pic(s)}<u></u></button>`).join('')}<i class="cl-head"></i></div><div class="cl-edit"></div>`;
      if (making) paint(); else { player(done); if (w[sel]?.made && cut) { let a = 0; for (const q of done) { if (q === w[sel]) break; a += q.len; } cut.seek(a); } } ctl(); edit();
    }
    const player = shots => { const c = $('canvas', main); if (!shots.length) return; cut = new Cut(c, { shots, look: f.look, shape: shapeOf(f), mute: f.sound === 'off', ontime: (t, i) => { const h = $('.cl-head', main), k = $('.cl-clock', main); let a = 0; for (const s of f.shots) { if (s === shots[i]) break; a += s.len; } let b0 = 0; for (let q = 0; q < i; q++) b0 += shots[q].len; if (h) h.style.left = (a + t - b0) / total(f.shots) * 100 + '%'; if (k) k.textContent = `${clock(t)} / ${clock(total(shots))}`; if (f.sound === 'read' && cut?.on && cut._said !== i) { cut._said = i; speak(shots[i].t, 'warm'); } }, onend: () => { ctl(); } }); };
    const ctl = () => {
      const c = $('.cl-ctl', main); if (!c) return; const todo = unmade(f);
      if (f.step === 'making') { c.innerHTML = `<b class="t-title" role="status">${j?.state === 'waiting' ? 'In line.' : j?.late ? 'Slow today. Still going.' : `Shot ${Math.min(todo.length, now() + 1)} of ${todo.length}`}</b><span class="end">${b('stop', 'Stop', 'stop', { variant: 'secondary' })}</span>`; return; }
      c.innerHTML = `${cut ? b(cut.on ? 'pause' : 'play', cut.on ? 'Pause' : 'Play', 'play', { variant: todo.length ? 'secondary' : 'secondary' }) : ''}<b class="cl-clock">${cut ? `0:00 / ${clock(total(cut.shots))}` : ''}</b><span class="end">${todo.length && f.shots[sel]?.bad && todo.length === 1 ? '' : todo.length ? b('film', todo.length === 1 ? 'Make that shot' : `Make ${todo.length} shots`, 'make', { end: price(todo) }) : b('save', 'Save the film', 'export')}</span>`;
    };
    /* the shot you picked: trim, move, swap, redo */
    const edit = () => {
      const box = $('.cl-edit', main); if (!box) return; const s = f.shots[sel]; if (f.step === 'making' && !(s?.bad)) { box.innerHTML = ''; return; }
      if (!s) { box.innerHTML = settings(); return; }
      box.innerHTML = `${s.bad ? `<p class="t-title" role="alert">Shot ${sel + 1} broke. Its credits are back.</p>` : `<p class="t-title">${sel + 1}. ${esc(s.t)}</p>`}<div class="cl-trim"><label><span>Starts</span><input type="range" class="mk-r" min="0" max="${Math.max(0, s.max - s.len).toFixed(1)}" step=".1" value="${s.at}" data-trim="at"></label><label><span>Lasts <b>${s.len.toFixed(1)}s</b></span><input type="range" class="mk-r" min=".5" max="${Math.min(5, s.max - s.at).toFixed(1)}" step=".1" value="${s.len}" data-trim="len"></label></div><div class="cl-acts">${b('again', s.bad ? 'Make it again' : 'Another take', 'redo', { variant: s.bad ? 'default' : 'secondary', size: 'default', end: s.own ? '' : price([s]) })}${b('swap', 'Swap it', 'swap', { variant: 'secondary', size: 'default' })}${b('back', 'Earlier', 'left', { variant: 'ghost', size: 'default', attrs: sel ? '' : 'disabled' })}${b('next', 'Later', 'right', { variant: 'ghost', size: 'default', attrs: sel < f.shots.length - 1 ? '' : 'disabled' })}${b('bin', 'Take it out', 'cut', { variant: 'ghost', size: 'default' })}</div>`;
    };

    /* ---- making ---- */
    const now = () => Math.min(unmade(f).length - 1, Math.floor((j?.p || 0) * unmade(f).length));
    const paint = () => { const l = unmade(f), n = now(), s = l[n]; if (!s) return; $$('[data-sel]', main).forEach((c, i) => { const x = f.shots[i], q = l.indexOf(x); c.dataset.s = x.made ? 'done' : x.bad ? 'bad' : q < n ? 'done' : q === n ? 'now' : 'wait'; $('u', c).style.width = x.made || q < n ? '100%' : q === n ? `${((j?.p || 0) * l.length - n) * 100}%` : 0; }); const c = $('.cl-now', main); if (c && c.dataset.n !== s.id) { c.dataset.n = s.id; c.innerHTML = `<div class="pic" style="--r:${s.r || f.r}">${pic(s)}</div><p class="t-head">${esc(s.t)}</p>`; } if (sim === 'scene' && bad < 0 && n >= 2) { bad = f.shots.indexOf(l[2]); f.shots[bad].bad = 1; } };
    const make = () => {
      const l = unmade(f); if (!l.length) return; const first = !f.shots.some(s => s.made && !s.own), c = costOf(l), S0 = story(f.story); hush(); cut?.pause(); l.forEach(s => delete s.bad);
      j = S.start({ where: 'calypso/' + id, title: f.title, cost: c, secs: Math.max(3, l.length * 2), make: first ? { kind: 'video', src: `media/${f.story}.webp`, film: `media/${f.story}.mp4`, r: S0.r, prompt: f.idea, model: 'Seedance 2.5', by: id } : [] }); if (!j) return; f.step = 'making'; sel = -1; bad = -1; if (first) say('Yes. Make it.', 1); say(l.length === 1 ? 'On it. One shot.' : `On it. ${l.length} shots, one at a time.`); draw();
    };
    off.push(S.on('jobs', x => {
      if (gone || !j || x?.id !== j.id || f.step !== 'making') return; j = x; const l = unmade(f);
      if (x.state === 'done') { const broke = l.filter(s => s.bad); l.forEach(s => { if (!s.bad) s.made = 1; }); if (broke.length) { S.refund(costOf(broke), `${f.title}, one shot`); sel = f.shots.indexOf(broke[0]); say(`Shot ${sel + 1} broke. Its credits are back. The rest is done.`); } else say('That’s your film. Press a shot to change it.'); f.step = 'cut'; at(); draw(); }
      else if (x.state === 'failed') { f.step = f.shots.some(s => s.made) ? 'cut' : 'plan'; say('That broke, and it was us. Your credits are back. Same plan, try again?'); draw(); }
      else if (x.state === 'stopped') { const k = Math.floor(x.p * l.length), kept = l.slice(0, k); kept.forEach(s => { s.made = 1; }); if (kept.length) S.spend(costOf(kept), `${f.title}, ${k} shots`); say(kept.length ? `Stopped. You keep ${k === 1 ? 'the first shot' : `the first ${k} shots`}, and the rest of your credits.` : 'Stopped. All your credits are back.'); f.step = f.shots.some(s => s.made) ? 'cut' : 'plan'; draw(); }
      else { paint(); ctl(); }
    }));

    /* ---- changes, by hand or by chat ---- */
    const change = (t, fn) => { const was = JSON.stringify(f.shots); fn(); at(); draw(); toast(t, ['Undo', () => { f.shots = JSON.parse(was); at(); draw(); }]); };
    const move = (i, k) => { if (k < 0 || k >= f.shots.length || i === k) return; f.shots.splice(k, 0, f.shots.splice(i, 1)[0]); if (sel === i) sel = k; at(); draw(); };
    const drop = i => { if (f.shots.length < 2) return toast('One shot has to stay.'); change('Out it goes.', () => { f.shots.splice(i, 1); sel = -1; }); };
    const others = () => { const used = new Set(f.shots.map(s => s.pic)); return [...story(f.story).shots, ...STORIES.filter(s => s.k !== f.story).flatMap(s => s.shots.slice(1, 4).map(x => ({ ...x, r: s.r })))].filter(s => !used.has(s.pic)); };
    const take = i => { const s = f.shots[i], d = .4; s.at = s.at + d + s.len <= s.max ? Math.round((s.at + d) * 10) / 10 : Math.max(0, Math.round((s.at - .7) * 10) / 10); if (!s.own) s.made = 0; at(); };
    const swap = i => {
      const l = others().slice(0, 18), d = dialog(`<h2 class="t-head">${i < f.shots.length ? 'Something else here' : 'What happens next?'}</h2><div class="cl-pick">${l.map((s, n) => `<button type="button" class="mk-face" data-n="${n}"><span class="pic" style="--r:${s.r || f.r}"><img src="${s.pic}" alt="" loading="lazy"></span><b>${esc(s.t)}</b></button>`).join('')}</div>${b('add', 'Use your own clip', 'own', { variant: 'secondary' })}`, { kind: 'cl-dlg', label: 'Pick a shot' });
      const set = s => { d.close(); change(i < f.shots.length ? 'Swapped.' : 'Added.', () => { f.shots[i] = { id: S.uid('s'), len: Math.min(2, s.max - s.at), ...s, r: s.r || f.r }; sel = f.step === 'plan' ? -1 : i; }); };
      d.addEventListener('click', async e => { const x = e.target.closest('button')?.dataset; if (!x) return; if (x.n) set(l[+x.n]); if (x.do === 'own') { const [g] = await choose({ kinds: ['video'], max: 1 }); if (!g) return; const src = g.film || g.src, v = document.createElement('video'); v.src = src; await new Promise(r => { v.onloadedmetadata = v.onerror = r; }); if (!v.duration) return toast('That clip would not open.'); set({ src, pic: g.film ? g.src : src, vid: !g.film, at: 0, max: v.duration, len: Math.min(3, v.duration), t: 'Your own clip.', own: 1, made: 1, r: v.videoWidth / v.videoHeight }); } });
    };
    const setting = (k, v) => { f[k] = v; at(); if (f.step === 'plan') { main.style.setProperty('--look', css[f.look]); return; } const t = cut?.t || 0; draw(); cut?.seek(t); };
    const ORD = { first: 1, second: 2, third: 3, fourth: 4, fifth: 5, sixth: 6, seventh: 7, eighth: 8, one: 1, two: 2, three: 3, four: 4, last: -1 };
    const talk = t => {
      say(t, 1); const q = t.toLowerCase(), nums = [...q.matchAll(/\b(\d|first|second|third|fourth|fifth|sixth|seventh|eighth|last|one|two|three|four)\b/g)].map(m => ORD[m[1]] ? ORD[m[1]] < 0 ? f.shots.length : ORD[m[1]] : +m[1]).filter(n => n >= 1 && n <= f.shots.length), i = nums[0] - 1, has = nums.length > 0; const it = x => later(() => say(x), 350);
      if (f.step === 'ask') { const o = open2()[0]; if (!o) return; const l = o === 'len' ? LENS : LOOKS; const m = l.find(x => q.includes(x[0] || 'filmed')) || (o === 'len' ? l[/long|3\d|2\d/.test(q) ? 2 : /1[2-9]/.test(q) ? 1 : 0] : l[/black|mono/.test(q) ? 1 : /warm/.test(q) ? 2 : /fade|old/.test(q) ? 3 : 0]); f.log.pop(); return answer(o, m[0]); }
      if (f.step === 'making') { if (/stop|wait|cancel/.test(q)) return S.stop(j.id); return it('Let me finish this one. Say stop if you want out.'); }
      if (/^(yes|ok|okay|go|do it|make it|perfect|love it)\b/.test(q) && unmade(f).length) return make();
      if (/black and white|black & white|mono/.test(q)) { setting('look', 'mono'); draw(); return it('Black and white. Very serious.'); } if (/warm/.test(q)) { setting('look', 'warm'); draw(); return it('Warmed up.'); } if (/fade|vintage|old film/.test(q)) { setting('look', 'faded'); draw(); return it('Faded.'); } if (/normal|as filmed|in colou?r/.test(q)) { setting('look', ''); draw(); return it('Back to how it was.'); }
      if (/silent|no (sound|music)|mute/.test(q)) { setting('sound', 'off'); draw(); return it('Quiet now.'); } if (/voice|read|narrat/.test(q)) { setting('sound', 'read'); draw(); return it('Someone reads each shot out loud.'); } if (/vertical|tall|reel|tiktok/.test(q)) { setting('shape', '9:16'); draw(); return it('Tall it is.'); } if (/square/.test(q)) { setting('shape', '1:1'); draw(); return it('Square.'); } if (/wide|landscape|youtube/.test(q)) { setting('shape', '16:9'); draw(); return it('Wide.'); }
      if (/swap|switch|move/.test(q) && nums.length > 1) { const [a, c] = [nums[0] - 1, nums[1] - 1]; if (/move/.test(q)) move(a, c); else { [f.shots[a], f.shots[c]] = [f.shots[c], f.shots[a]]; at(); draw(); } return it('Done. Better?'); }
      if (/remove|delete|cut|drop|lose|take out/.test(q) && has) { drop(i); return it(`Shot ${i + 1} is gone.`); }
      if (/short|quick|fast|trim/.test(q)) { change('Shorter.', () => (has ? [f.shots[i]] : f.shots).forEach(s => { s.len = Math.max(.8, Math.round(s.len * 7) / 10); })); return it(has ? `Shot ${i + 1} is shorter.` : 'Everything is a bit quicker.'); }
      if (/long|slow/.test(q)) { change('Longer.', () => (has ? [f.shots[i]] : f.shots).forEach(s => { s.len = Math.min(5, s.max - s.at, Math.round(s.len * 14) / 10); })); return it(has ? `Shot ${i + 1} runs longer.` : 'Everything breathes a bit more.'); }
      if (/redo|again|another take|different/.test(q) && has) { take(i); if (f.step === 'cut') make(); else draw(); return; } if (/add|more|another shot/.test(q)) { swap(f.shots.length); return; }
      it('I can’t do that yet. Try “make 2 shorter”, “swap 1 and 3” or “black and white”.');
    };

    /* ---- saving a real file ---- */
    const exporter = () => {
      let c2 = null; const d = dialog(`<h2 class="t-head">What shape?</h2><div class="cl-shapes">${SHAPES.map(([n, r]) => `<button type="button" data-shape="${n}" aria-pressed="${n === f.shape}"><i style="--r:${r}"></i><b>${n}</b></button>`).join('')}</div><div data-x>${b('save', 'Save it', 'go')}</div>`, { label: 'Save the film', kind: 'a-small', onclose: () => c2?.cancel?.() }); let pick = f.shape; const x = $('[data-x]', d);
      d.addEventListener('click', async e => {
        const t = e.target.closest('button'); if (!t) return; if (t.dataset.shape) { pick = t.dataset.shape; $$('[data-shape]', d).forEach(z => z.setAttribute('aria-pressed', z === t)); } if (t.dataset.do !== 'go') return; const shots = f.shots.filter(s => s.made);
        x.innerHTML = `<div class="mk-making"><b class="t-title" role="status">Putting it together.</b><div data-slot="progress" role="progressbar" aria-label="Saving"><div data-slot="progress-indicator" style="width:0;transform:none"></div></div></div>`;
        try { const cv = document.createElement('canvas'); c2 = new Cut(cv, { shots, look: f.look, shape: SHAPES.find(s => s[0] === pick)[1], mute: f.sound === 'off' }); const blob = await c2.record(p => { const i = $('[data-slot=progress-indicator]', d); if (i) i.style.width = p * 100 + '%'; }); c2.cancel = null; if (!blob) return; const url = URL.createObjectURL(blob), n = `${f.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${pick.replace(':', 'x')}.${blob.type.includes('mp4') ? 'mp4' : 'webm'}`; save(url, n); x.innerHTML = `<p class="t-title" role="status">Saved. ${size(blob.size)}.</p>${b('save', 'Save it again', 'again')}`; $('[data-do=again]', x).onclick = () => save(url, n); }
        catch { c2.cancel = null; x.innerHTML = `<p class="t-title" role="alert">This browser can’t save films. Try Chrome.</p>`; }
      });
    };

    el.addEventListener('click', e => {
      const t = e.target.closest('button'); if (!t) return; const x = t.dataset;
      if (x.ans != null) answer(x.q, x.ans);
      if (x.sel) { if (f.step === 'making') return; sel = sel === +x.sel ? -1 : +x.sel; $$('[data-sel]', main).forEach((n, i) => n.setAttribute('aria-pressed', i === sel)); edit(); const s = f.shots[sel]; if (s?.made && cut) { let a = 0; for (const q of cut.shots) { if (q === s) break; a += q.len; } cut.pause(); cut.seek(a); ctl(); } }
      if (x.len) { const s = f.shots[+x.i]; s.len = Math.max(1, Math.min(5, s.max - s.at, s.len + +x.len * .5)); s.len = Math.round(s.len * 10) / 10; at(); draw(); $(`[data-len="${x.len}"][data-i="${x.i}"]`, main)?.focus({ preventScroll: true }); }
      if (x.more) { const i = +x.more; menu(t, [['back', 'Earlier', () => move(i, i - 1)], ['next', 'Later', () => move(i, i + 1)], ['again', 'Another idea', () => { const o = others()[0]; change('New idea.', () => { f.shots[i] = { ...f.shots[i], ...o, r: o.r || f.r, len: Math.min(f.shots[i].len, o.max - o.at) }; }); }], ['swap', 'Swap it', () => swap(i)], null, ['bin', 'Take it out', () => drop(i)]], { label: `Shot ${i + 1}` }); }
      ({ make, stop: () => S.stop(j.id), shot: () => swap(f.shots.length), play: () => { if (cut.on) { cut.pause(); hush(); } else { cut._said = -1; cut.play(); } ctl(); $('[data-do=play]', main)?.focus({ preventScroll: true }); }, export: exporter, redo: () => { take(sel); const s = f.shots[sel]; if (s.own) { draw(); return; } const rest = f.shots.filter(q => q !== s && !q.made); rest.forEach(q => { q.made = 2; }); s.made = 0; make(); rest.forEach(q => { q.made = 0; }); if (!j) draw(); }, swap: () => swap(sel), left: () => move(sel, sel - 1), right: () => move(sel, sel + 1), cut: () => drop(sel) })[x.do]?.();
    });
    el.addEventListener('input', e => { const x = e.target.dataset; if (x.t) { f.shots[+x.t].t = e.target.value; at(); } if (x.trim) { const s = f.shots[sel]; s[x.trim] = +e.target.value; if (x.trim === 'len') $('.cl-trim b', main).textContent = `${s.len.toFixed(1)}s`; const c = $(`[data-sel="${sel}"]`, main); c.style.flex = `${s.len} 1 0`; if (cut) { let a = 0; for (const q of cut.shots) { if (q === s) break; a += q.len; } cut.pause(); cut.seek(x.trim === 'len' ? a + s.len - .1 : a); } } });
    el.addEventListener('change', e => { const x = e.target.dataset; if (x.trim) { at(); const i = sel; draw(); $(`[data-trim="${x.trim}"]`, main)?.focus(); } if (x.k) setting(x.k, e.target.value); });
    $('.cl-say', el).onsubmit = e => { e.preventDefault(); const i = $('#cy-c', el), v = i.value.trim(); if (!v || busy) return; i.value = ''; talk(v); };
    /* drag a shot to a new place in the plan */
    let from = -1; main.addEventListener('dragstart', e => { const a = e.target.closest?.('article[data-i]'); if (a) { from = +a.dataset.i; e.dataTransfer.effectAllowed = 'move'; a.dataset.lift = ''; } }); main.addEventListener('dragover', e => { const a = e.target.closest('article[data-i]'); if (from >= 0 && a) { e.preventDefault(); $$('[data-here]', main).forEach(n => n !== a && delete n.dataset.here); a.dataset.here = ''; } }); main.addEventListener('drop', e => { const a = e.target.closest('article[data-i]'); if (from >= 0 && a) { e.preventDefault(); move(from, +a.dataset.i); } from = -1; }); main.addEventListener('dragend', () => { from = -1; $$('[data-here],[data-lift]', main).forEach(n => { delete n.dataset.here; delete n.dataset.lift; }); });
    const key = e => { if (e.code !== 'Space' || !cut || e.target.closest('input,textarea,select,button,a,summary,dialog') || $('dialog[open]')) return; e.preventDefault(); $('[data-do=play]', main).click(); }; addEventListener('keydown', key); off.push(() => removeEventListener('keydown', key));

    /* a film at any stage, for looking at */
    function demo() { const s = story('ferry'), g = { id: 'demo', title: s.title, idea: TRY[0][1], story: 'ferry', r: s.r, look: '', sound: 'film', shape: '9:16', step: 'plan', len: 'middle', asked: 1, shots: s.shots.map((x, i) => ({ ...x, id: 'd' + i, len: Math.min(2, x.max - x.at) })), log: [{ me: 1, t: TRY[0][1] }] }; if (sim === 'asking') Object.assign(g, { step: 'ask', len: '', asked: 0 }); if (sim === 'planning') g.step = 'ask'; if (['cut', 'done', 'edit', 'save'].includes(sim)) { g.step = 'cut'; g.shots.forEach(x => { x.made = 1; }); g.log.push({ t: 'That’s your film. Press a shot to change it.' }); } if (sim === 'stopped') { g.step = 'cut'; g.shots.slice(0, 3).forEach(x => { x.made = 1; }); g.log.push({ t: 'Stopped. You keep the first 3 shots, and the rest of your credits.' }); } if (sim === 'broke') { g.step = 'cut'; g.shots.forEach((x, i) => { x.made = i !== 2; }); g.shots[2].bad = 1; g.log.push({ t: 'Shot 3 broke. Its credits are back. The rest is done.' }); } if (sim === 'plan' || sim === 'short') g.log.push({ t: '6 shots, 11 seconds. Change anything. Nothing’s spent until you say yes.' }); return g; }
    if (sim === 'edit') sel = 3; if (sim === 'broke') sel = 2; chat(); draw(); if (sim === 'planning' || f.step === 'ask' && !open2().length) plan(); if (id === 'demo' && ['making', 'slow', 'failed', 'waiting', 'scene', 'short'].includes(sim)) make(); if (sim === 'save') exporter();
    return () => { gone = true; timers.forEach(clearTimeout); cut?.stop(); };
  }
}
