/* One line, one box, one icon row. Everything a run needs, and every reason it can't start yet. */
import { $, $$, esc, icon, button, credits, dialog, toast, store } from '../../js/lib.js';
import { PLANS } from '../../data/plans.js';
import { menu, picks, choose, toggle, flip, S } from '../ui.js';
import * as M from './models.js';
import * as mk from './make.js';
import * as snd from './sound.js';

export const MODES = {
  image: [], video: [['words', 'Words'], ['frames', 'First and last frame'], ['refs', 'References'], ['edit', 'Change a film'], ['move', 'Copy a move']],
  audio: [['voice', 'Voice'], ['music', 'Music'], ['sfx', 'Sound effects']]
};
const SLOTS = { frames: [['start', 'First frame', 'image'], ['end', 'Last frame', 'image']], edit: [['film', 'The film', 'video']], move: [['who', 'Who moves', 'image'], ['film', 'The move', 'video']] };
const EDITS = [['words', 'Change it with words'], ['longer', 'Make it longer'], ['bigger', 'Make it bigger'], ['hdr', 'Richer light'], ['smooth', 'Smoother'], ['depth', 'Depth map']];
const CAMS = ['Any', 'Still', 'Slow push in', 'Pull back', 'Pan', 'Orbit', 'Handheld', 'Crane up'], LENS = ['Any', '14 mm, very wide', '24 mm, wide', '35 mm', '50 mm', '85 mm, close', 'Macro'], HOLE = ['Any', 'f/1.4, soft behind', 'f/4', 'f/11, all sharp'];
const FEEL = ['laughs', 'whispers', 'excited', 'calm', 'sighs'];
const BLANK = kind => ({ kind, text: '', refs: [], slot: {}, gone: [], mode: MODES[kind][0]?.[0] || '', model: {}, shape: kind === 'video' ? '16:9' : 'Auto', size: kind === 'video' ? '720p' : '1K', n: 1, secs: 5, sound: true, better: false, seed: '', cam: 'Any', lens: 'Any', hole: 'Any', edit: 'words', voice: 'nina' });
const MOST = 5000, r = PLANS.rate, isMac = /Mac|iP/.test(navigator.platform), VISIT = performance.timeOrigin;
/* pictures that lived only in the last visit are gone */
const dead = x => x && [x.src, x.film].some(u => u?.startsWith('blob:'));
export const draftOf = kind => { const d = { ...BLANK(kind), ...store.get('studio-' + kind, {}), kind }; if (d.visit !== VISIT) { d.refs = d.refs.filter(x => !dead(x)); for (const k in d.slot) if (dead(d.slot[k])) delete d.slot[k]; } d.refs = d.refs.map(x => ({ ...x, up: 0 })); return d; };
const tagName = t => (t || 'picture').replace(/\.\w{2,4}$/, '').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 18) || 'picture';
export const myVoices = () => store.get('voices', []).map(v => v.visit === VISIT ? v : { ...v, src: '' });
export const voiceOf = k => [...snd.VOICES, ...myVoices()].find(v => v.k === k) || snd.VOICES[0];

export function compose(box, kind, { onMake, looks, draft }) {
  let d = draft || draftOf(kind), note = '', off = false, quoteBad = S.sim() === 'price', timers = [], at = null, noteT;
  const save = () => { const keep = x => x && { ...x, up: 0 }; store.set('studio-' + kind, { ...d, visit: VISIT, refs: d.refs.map(keep) }); };
  const model = () => { const l = M.listFor(d), m = l.find(x => x.n === d.model[d.mode]); if (m && !M.wont(m, d)) return m; const f = l.find(x => !M.wont(x, d)) || l[0]; d.model[d.mode] = f.n; return f; };
  const max = () => kind === 'audio' && d.mode === 'voice' ? model().max : MOST;
  const slots = () => kind === 'video' ? SLOTS[d.mode] || [] : [];
  const needsWords = () => !(d.mode === 'edit' && !['words', 'longer'].includes(d.edit)) && !(d.mode === 'move') && !(d.mode === 'frames' && d.slot.start);
  const one = () => kind === 'video' && ['edit', 'move'].includes(d.mode);
  const tidy = () => { /* settings the model doesn't have fall back to ones it does */
    const m = model(); if (m.res && !m.res.includes(d.size)) d.size = m.res.find(s => !M.needs(s, m)) || m.res[0]; if (m.secs && !m.secs.includes(d.secs)) d.secs = m.secs.reduce((a, b) => Math.abs(b - d.secs) < Math.abs(a - d.secs) ? b : a); if (kind !== 'audio' && !['Auto', ...M.SHAPES[kind]].includes(d.shape)) d.shape = 'Auto'; };
  const filmSecs = () => Math.max(3, Math.min(30, Math.round(d.slot.film?.secs || 5)));
  const price = () => { const n = one() ? 1 : d.n; if (kind === 'image') return Math.ceil(n * r.picture); if (kind === 'video') return Math.ceil(n * (one() && d.edit !== 'longer' ? filmSecs() : d.secs) * (/^Kling/.test(model().n) ? r.kling : r.second)); if (d.mode === 'voice') return Math.ceil(n * r.picture * Math.max(1, Math.ceil(d.text.length / 1000))); return Math.ceil(n * r.picture * Math.max(1, Math.ceil(d.secs / 30))); };
  const tags = () => [...d.text.matchAll(/(^|\s)@([\w-]+)/g)].map(m => m[2]);
  const lost = () => tags().find(t => d.gone.includes(t) && !d.refs.some(x => x.tag === t));
  const offline = () => document.documentElement.hasAttribute('data-offline') || navigator.onLine === false;

  /* In the order the live studio checks. [what to say, the way out, show it before anyone presses] */
  const stop = () => {
    const over = d.text.length - max(), m = model(), up = [...d.refs, ...Object.values(d.slot)].some(x => x?.up);
    if (offline()) return ['You’re offline. What you wrote is safe.', '', 1];
    if (S.sim() === 'down') return [`${m.n} is having a rest.`, 'model', 1];
    if (['edit', 'move'].includes(d.mode) && !d.slot.film) return [d.mode === 'edit' ? 'Add the film you want to change.' : 'Add a film with the move in it.', 'slot:film'];
    if (d.mode === 'move' && !d.slot.who) return ['Add a picture of who moves.', 'slot:who'];
    if (d.mode === 'edit' && needsWords() && !d.text.trim()) return [d.edit === 'longer' ? 'Say what happens next.' : 'Say what should change.', 'text'];
    if (d.seed && !/^\d{1,10}$/.test(d.seed)) return ['The seed has to be a plain number.', 'more', 1];
    if (over > 0) return [`Too long by ${over.toLocaleString('en-US')}.`, 'cut', 1];
    if (d.mode === 'frames' && !d.slot.start) return ['Add the first frame.', 'slot:start'];
    if (d.mode === 'refs' && !d.refs.length) return ['Add a reference first.', 'add'];
    if (lost()) return [`@${lost()} isn’t here any more.`, 'untag', 1];
    if (quoteBad && S.signedIn()) return ['The price didn’t load.', 'price', 1];
    if (needsWords() && !d.text.trim()) return ['Nothing written yet.', 'text'];
    if (up) return ['Still uploading. One second.', '', 1];
    return null;
  };
  const FIX = { model: ['swap', 'Pick another'], cut: ['x', 'Cut the end off'], untag: ['x', 'Take it out'], price: ['again', 'Try again'], more: ['pen', 'Fix it'], add: ['plus', 'Add one'] };

  /* ---- drawing ---- */
  const opt = () => { /* [key, icon, short, name, list, now] */
    const m = model(), o = []; if (kind !== 'audio') { if (!one()) o.push(['shape', M.glyph(d.shape), d.shape, 'Shape', (kind === 'image' ? ['Auto'] : []).concat(M.SHAPES[kind]).map(s => [s, s === 'Auto' ? 'Whatever fits' : s, M.glyph(s)])]); o.push(['size', '', d.size, 'Size', m.res.map(s => [s, s, '', M.needs(s, m)])]); }
    if (m.secs && (!one() || d.edit === 'longer')) o.push(['secs', 'clock', `${d.secs} s`, 'Length', m.secs.map(s => [s, `${s} seconds`])]);
    if (!one()) o.push(['n', '', `${d.n}×`, 'How many', [1, 2, 3, 4].map(n => [n, n === 1 ? 'One' : ['Two', 'Three', 'Four'][n - 2]])]); return o;
  };
  const thumb = (x, i) => `<div class="st-ref" draggable="true" data-ref="${i}"${x.up ? ' data-up' : ''}><button type="button" data-do="ref" data-i="${i}" aria-label="${esc(x.tag)}, reference ${i + 1}">${x.src ? `<img src="${x.src}" alt="" draggable="false">` : ''}${x.up ? '<i></i>' : ''}</button><span>@${esc(x.tag)}</span></div>`;
  const slot = ([k, name, need]) => { const x = d.slot[k]; return `<div class="st-slot"${x?.up ? ' data-up' : ''}><button type="button" data-do="slot" data-k="${k}" aria-label="${x ? `${name}: change it` : `Add: ${name}`}">${x?.src ? `<img src="${x.src}" alt="">` : icon(need === 'video' ? 'film' : 'plus')}${x?.up ? '<i></i>' : ''}</button><span>${name}</span></div>`; };
  const HINT = { image: 'What do you want to see?', words: 'What happens?', frames: 'What happens in between?', refs: 'What should they do? Type @ to name one', edit: 'What should change?', move: 'Anything else? You can leave this empty', voice: 'Write what they say', music: 'What should it sound like?', sfx: 'What do you hear?' };
  function draw() {
    tidy(); const m = model(), sl = slots(), had = document.activeElement === $('textarea', box) && [$('textarea', box).selectionStart, $('textarea', box).selectionEnd], md = MODES[kind], v = voiceOf(d.voice), refsOk = kind === 'image' || ['words', 'refs'].includes(d.mode);
    box.dataset.kind = kind; box.innerHTML = `<div class="st-note" role="status"></div>${md.length ? `<nav class="st-modes" aria-label="How to make it">${md.map(([k, n]) => `<button type="button" data-do="mode" data-k="${k}"${k === d.mode ? ' aria-current="true"' : ''}>${n}</button>`).join('')}</nav>` : ''}
      <div class="st-box">${d.refs.length && refsOk || sl.length ? `<div class="st-refs">${sl.map(slot).join('')}${refsOk ? d.refs.map(thumb).join('') : ''}</div>` : ''}<div class="st-type"><div class="st-ink" aria-hidden="true"></div><textarea rows="1" aria-label="${kind === 'audio' && d.mode === 'voice' ? 'Script' : 'Prompt'}" aria-describedby="st-c" placeholder="${HINT[d.mode || kind]}" spellcheck="true"></textarea></div><div class="st-box-b"><output id="st-c" class="st-count" hidden></output>${button('wand', '', { act: '', size: 'sm', variant: 'ghost', attrs: 'data-do="better"' })}</div></div>
      <div class="st-row"><div class="st-opts">${refsOk || sl.length ? `<button type="button" data-slot="button" data-variant="secondary" data-size="icon" data-do="add" aria-label="Add a picture">${icon('plus')}</button>` : ''}${kind === 'audio' ? '' : `<button type="button" data-slot="button" data-variant="secondary" data-size="icon" data-do="looks" aria-label="Pick a look">${icon('grid')}</button>`}
        ${kind === 'audio' && d.mode === 'voice' ? `<button type="button" class="st-o" data-slot="button" data-variant="secondary" data-size="default" data-do="voice">${icon('mic')}<span>${esc(v.n)}</span></button><button type="button" class="st-o st-w" data-slot="button" data-variant="secondary" data-size="default" data-do="feel">${icon('plus')}<span>Add a feeling</span></button>` : ''}${d.mode === 'edit' ? `<button type="button" class="st-o" data-slot="button" data-variant="secondary" data-size="default" data-do="edit">${icon('pen')}<span>${EDITS.find(e => e[0] === d.edit)[1]}</span></button>` : ''}
        <button type="button" class="st-sum" data-slot="button" data-variant="secondary" data-size="default" data-do="all">${icon('gear')}<span>${esc(m.n)}</span></button>
        <button type="button" class="st-o st-w st-model" data-slot="button" data-variant="secondary" data-size="default" data-do="model" aria-label="Model: ${esc(m.n)}"><span>${esc(m.n)}</span>${icon('down')}</button>
        ${opt().map(([k, ic, short, name]) => `<button type="button" class="st-o st-w" data-slot="button" data-variant="secondary" data-size="default" data-do="opt" data-k="${k}" aria-label="${name}: ${short}">${ic ? ic.startsWith('<') ? ic : icon(ic) : ''}<span>${short}</span></button>`).join('')}
        ${kind === 'video' && m.sound ? `<button type="button" class="st-o st-w" data-slot="button" data-variant="secondary" data-size="icon" data-do="sound" aria-pressed="${m.sound === 'always' || d.sound}" aria-label="${m.sound === 'always' ? 'Always has sound' : d.sound ? 'Sound on' : 'Sound off'}">${icon(m.sound === 'always' || d.sound ? 'sound' : 'mute')}</button>` : ''}
        ${kind === 'audio' ? '' : `<button type="button" class="st-o st-w" data-slot="button" data-variant="secondary" data-size="icon" data-do="more" aria-label="More settings">${icon('gear')}</button>`}</div>
        <button type="button" class="st-make" data-slot="button" data-variant="default" data-size="lg" data-do="make">${icon(kind === 'audio' ? 'sound' : kind === 'video' ? 'film' : 'wand')}<span>Make it</span><b class="n"></b></button></div><div class="st-at" role="listbox" aria-label="Name something" hidden></div>`;
    const t = $('textarea', box); t.value = d.text; if (had) { t.focus({ preventScroll: true }); t.setSelectionRange(...had); } live(); save();
  }
  /* what changes with every letter */
  function live() {
    const t = $('textarea', box), n = d.text.length, top = max(), c = $('.st-count', box), s = stop(), mb = $('.st-make', box), wb = $('[data-do=better] span', box);
    t.style.height = 'auto'; t.style.height = Math.min(t.scrollHeight, innerHeight * .34) + 'px'; const ink = $('.st-ink', box); let h = esc(d.text.slice(0, top)).replace(/(^|\s)@([\w-]+)/g, (a, sp, w) => d.refs.some(x => x.tag === w) ? `${sp}<mark>@${w}</mark>` : d.gone.includes(w) ? `${sp}<mark class="bad">@${w}</mark>` : a).replace(/\[[^\]\n]*\]/g, x => d.mode === 'voice' ? `<mark>${x}</mark>` : x); if (n > top) h += `<mark class="over">${esc(d.text.slice(top))}</mark>`; ink.innerHTML = h + '\n'; ink.style.height = t.style.height; ink.scrollTop = t.scrollTop;
    c.hidden = n < top * .8; c.textContent = `${n.toLocaleString('en-US')} of ${top.toLocaleString('en-US')}`; c.toggleAttribute('data-bad', n > top); wb.textContent = d.text.trim() ? 'Say it better' : 'Write it for me';
    mb.toggleAttribute('data-held', !!s); mb.setAttribute('aria-disabled', !!s); $('.n', mb).innerHTML = !S.signedIn() || s && !s[2] && !d.text && s[1] !== 'text' ? '' : quoteBad ? '' : credits(price()); if (!S.signedIn()) $('.n', mb).innerHTML = '';
    if (!s) note = ''; const say = s && (s[2] || note) ? s : null, bx = $('.st-note', box); const html = say ? `<span>${esc(say[0])}</span>${FIX[say[1]] ? button(FIX[say[1]][0], FIX[say[1]][1], { size: 'sm', variant: 'secondary', attrs: `data-do="fix" data-k="${say[1]}"` }) : ''}` : note && typeof note === 'string' && note !== '1' ? `<span>${esc(note)}</span>` : ''; if (bx.innerHTML !== html) bx.innerHTML = html;
  }
  const say = t => { note = t; const b = $('.st-note', box); b.innerHTML = `<span>${esc(t)}</span>`; clearTimeout(noteT); noteT = setTimeout(() => { note = ''; off || live(); }, 5000); };
  const set = more => { Object.assign(d, more); draw(); };

  /* ---- references ---- */
  const freeTag = t => { let k = tagName(t), n = 2; const base = k; while (d.refs.some(x => x.tag === k)) k = `${base}-${n++}`; return k; };
  const room = () => kind === 'image' ? Math.max(...M.MODELS.image.map(m => m.refs)) : 50;
  function put(list, k) { /* things from the library, or fresh uploads still on their way */
    if (kind === 'audio') return; let was = model().n;
    for (const i of list) {
      const film = !!i.film && i.kind !== 'image', ref = { id: i.id, src: i.src, film: i.film || undefined, r: i.r || 1, title: i.title, secs: i.secs, up: i.up || 0, key: i.key || S.uid('r') };
      const sl = slots(), want = k ? sl.find(s => s[0] === k) : sl.find(s => !d.slot[s[0]] && s[2] === (film ? 'video' : 'image')) || (sl.length === 1 ? sl[0] : null);
      if (sl.length && want) { if (want[2] === 'video' && !film) { toast('That one needs a film.'); continue; } d.slot[want[0]] = want[2] === 'image' ? { ...ref, film: undefined } : ref; k = null; continue; }
      if (sl.length) { toast('Both places are taken. Press one to change it.'); break; }
      if (film && kind === 'video' && d.mode === 'words') { d.mode = 'edit'; d.slot.film = ref; continue; } if (film && kind === 'image') ref.film = undefined;
      if (d.refs.length >= room()) { toast(`${room()} is the most. The rest stayed out.`); break; } if (ref.id && d.refs.some(x => x.id === ref.id)) continue;
      ref.tag = freeTag(ref.title); d.refs.push(ref); d.gone = d.gone.filter(g => g !== ref.tag); if (kind === 'video' && d.mode === 'words') d.mode = 'refs';
    }
    draw(); if (model().n !== was) toast(`Switched to ${model().n}. It can take these.`);
  }
  async function files(list, k) {
    const all = [...list].filter(f => /^(image|video)\//.test(f.type)); if (!all.length) return toast('Pictures and films only.');
    const jobs = all.slice(0, 12).map(f => ({ f, key: S.uid('r') })).filter(({ f }) => { const bad = f.size > 50 * 1048576; if (bad) toast('That file is over 50 MB.'); return !bad; });
    for (const { f, key } of jobs) {
      const film = f.type.startsWith('video'), raw = URL.createObjectURL(f), ref = { key, src: film ? '' : raw, film: film ? raw : undefined, kind: film ? 'video' : 'upload', title: f.name, r: 1, up: 1 }; put([ref], k); k = null;
      Promise.all([film ? mk.poster(raw) : mk.keep(raw), new Promise(ok => setTimeout(ok, S.sim() === 'uploading' ? 6e5 : 700))]).then(([got]) => {
        const src = mk.fit(got.src); let id; if (S.signedIn()) id = S.add({ kind: 'upload', of: film ? 'video' : 'image', src, film: film ? raw : undefined, r: got.r, title: f.name }).id;
        const fix = x => x?.key === key ? { ...x, id, src, r: got.r, secs: got.secs, up: 0 } : x; d.refs = d.refs.map(fix); for (const s in d.slot) d.slot[s] = fix(d.slot[s]); if (!off) draw(); else save();
      }).catch(() => { toast(film ? 'That film would not open.' : 'That picture would not open.'); d.refs = d.refs.filter(x => x.key !== key); for (const s in d.slot) if (d.slot[s]?.key === key) delete d.slot[s]; if (!off) draw(); });
    }
  }
  const browse = (kinds, k, many = true) => { const i = Object.assign(document.createElement('input'), { type: 'file', multiple: many, accept: kinds.map(x => x + '/*').join() }); i.onchange = () => files(i.files, k); i.click(); };
  const lib = async (kinds, k) => { const l = await choose({ kinds, max: k ? 1 : Math.max(1, (model().refs || room()) - d.refs.length) }); if (l.length) put(l, k); };
  const drop = i => { const [x] = d.refs.splice(i, 1); if (tags().includes(x.tag)) d.gone.push(x.tag); if (kind === 'video' && !d.refs.length && d.mode === 'refs') d.mode = 'words'; draw(); toast(`${x.tag} is out.`, ['Undo', () => { d.refs.splice(i, 0, x); d.gone = d.gone.filter(g => g !== x.tag); if (d.mode === 'words') d.mode = 'refs'; draw(); }]); };
  const shift = (i, j) => { if (j < 0 || j >= d.refs.length || i === j) return; d.refs.splice(j, 0, ...d.refs.splice(i, 1)); draw(); $(`[data-do=ref][data-i="${j}"]`, box)?.focus(); };
  async function rename(i) { const { askFor } = await import('../ui.js'), was = d.refs[i].tag, v = tagName(await askFor('Call it', { value: was, yes: 'Use this name' }).then(x => x || was)); if (v === was) return; const now = freeTag(v); d.refs[i].tag = now; d.text = d.text.replace(new RegExp(`(^|\\s)@${was}(?![\\w-])`, 'g'), `$1@${now}`); draw(); }

  /* ---- the @ menu ---- */
  function naming() {
    const t = $('textarea', box), pop = $('.st-at', box), m = t.value.slice(0, t.selectionStart).match(/(?:^|\s)@([\w-]*)$/); if (!m || kind === 'audio' || slots().length) { pop.hidden = true; at = null; return; }
    const q = m[1].toLowerCase(), have = d.refs.map(x => ({ tag: x.tag, src: x.src })), more = S.items({ kind: 'element' }).filter(e => !d.refs.some(x => x.id === e.id)).map(e => ({ tag: tagName(e.title), src: e.src, item: e })), l = [...have, ...more].filter(x => x.tag.includes(q)).slice(0, 7);
    at = { l: [...l, { pick: 1 }], i: 0, from: t.selectionStart - m[1].length - 1, to: t.selectionStart }; pop.innerHTML = at.l.map((x, i) => `<button type="button" role="option" data-slot="dropdown-menu-item" data-at="${i}" aria-selected="${!i}">${x.pick ? icon('folder') : `<img src="${x.src}" alt="">`}<span>${x.pick ? 'Something from your library' : '@' + esc(x.tag)}</span></button>`).join(''); pop.hidden = false;
    /* it opens where the @ is */
    const ink = $('.st-ink', box), walk = document.createTreeWalker(ink, 4); let left = at.from, n; while ((n = walk.nextNode()) && n.length < left) left -= n.length; if (n) { const g = document.createRange(); g.setStart(n, Math.min(left, n.length)); g.collapse(true); const a = g.getBoundingClientRect(), b = box.getBoundingClientRect(); pop.style.left = Math.max(0, Math.min(a.left - b.left - 14, b.width - pop.offsetWidth)) + 'px'; pop.style.bottom = Math.min(b.bottom - a.top + 8, b.height + 8) + 'px'; }
  }
  const walkAt = n => { at.i = (at.i + n + at.l.length) % at.l.length; $$('[data-at]', box).forEach((b, i) => b.setAttribute('aria-selected', i === at.i)); };
  async function takeAt(i) {
    let x = at.l[i]; const { from, to } = at; $('.st-at', box).hidden = true; at = null; if (x.pick) { const [it] = await choose({ kinds: ['image', 'element'], max: 1 }); if (!it) return $('textarea', box).focus(); x = { item: it }; }
    if (x.item) { const n = d.refs.length; put([x.item]); x.tag = (d.refs.find(y => y.id === x.item.id) || d.refs[n])?.tag; if (!x.tag) return; }
    d.text = d.text.slice(0, from) + `@${x.tag} ` + d.text.slice(to).replace(/^ /, ''); draw(); const t = $('textarea', box), p = from + x.tag.length + 2; t.focus(); t.setSelectionRange(p, p);
  }

  /* ---- settings ---- */
  function choice(k, v) { const o = opt().find(x => x[0] === k), it = o[4].find(x => String(x[0]) === String(v)); if (it[3] && !S.allow(it[3], String(it[1]))) return false; set({ [k]: it[0] }); return true; }
  const lock = need => S.has(need) ? '' : `<small>${need[0].toUpperCase() + need.slice(1)}</small>`;
  const optMenu = b => { const k = b.dataset.k, o = opt().find(x => x[0] === k), was = d[k]; const m = menu(b, o[4].map(([v, n, g, need]) => ['', `${g || ''}${n}`, () => { choice(k, v); $(`[data-do=opt][data-k=${k}]`, box)?.focus(); }, v === was ? 'on' : '', need ? lock(need) : '']), { label: o[3] }); m.classList.add('st-menu'); };
  function models() {
    const l = M.listFor(d), now = model().n; let q = '', all = false; const el = dialog(`<div class="st-ml"><h2 class="t-title">Pick a model</h2><input data-slot="input" type="search" data-h="lg" placeholder="Search" aria-label="Search models" autocomplete="off"><div class="st-ml-l"></div></div><button type="button" data-slot="dialog-close" data-act="close" aria-label="Close">${icon('x')}</button>`, { kind: 'st-models', label: 'Pick a model' });
    const show = () => { const hit = l.filter(m => `${m.n} ${m.say}`.toLowerCase().includes(q)), ok = hit.filter(m => !M.wont(m, d)), no = hit.filter(m => M.wont(m, d)); $('.st-ml-l', el).innerHTML = (ok.length ? '' : no.length ? '' : `<p class="t-body">No model called that.</p>`) + [...ok, ...(all || q ? no : [])].map(m => { const w = M.wont(m, d); return `<button type="button" data-m="${esc(m.n)}"${m.n === now ? ' aria-current="true"' : ''}${w ? ' disabled' : ''}><b>${esc(m.n)}</b><span>${esc(m.say)}</span><small>${esc(w || M.facts(m, d))}</small></button>`; }).join('') + (no.length && !all && !q ? button('eye', `Show ${no.length} that can’t do this`, { variant: 'ghost', size: 'default', attrs: 'data-all' }) : ''); };
    el.addEventListener('input', e => { q = e.target.value.trim().toLowerCase(); show(); }); el.addEventListener('click', e => { if (e.target.closest('[data-all]')) { all = true; return show(); } const b = e.target.closest('[data-m]'); if (b) { d.model[d.mode] = b.dataset.m; el.close(); if (S.sim() === 'down') S.enter(''); draw(); $('textarea', box).focus(); } });
    el.addEventListener('keydown', e => { if (!/^Arrow(Up|Down)$/.test(e.key)) return; const b = $$('[data-m]:not(:disabled)', el), i = b.indexOf(document.activeElement) + (e.key === 'ArrowDown' ? 1 : -1); (b[i] || $('input', el)).focus(); e.preventDefault(); }); show(); $('input', el).focus(); $('[aria-current]', el)?.scrollIntoView({ block: 'center' });
  }
  /* every setting in one sheet: the phone's way in, and the quieter ones on a laptop */
  function settings(full) {
    const el = dialog('', { kind: 'a-small st-set', label: 'Settings' });
    const show = () => { const m = model(), sel = (k, name, list) => `<div class="st-f"><b>${name}</b><span data-slot="native-select-wrapper"><select data-slot="native-select" data-s="${k}" aria-label="${name}">${list.map(x => `<option${x === d[k] ? ' selected' : ''}>${x}</option>`).join('')}</select>${icon('down')}</span></div>`;
      el.innerHTML = `<h2 class="t-title">${full ? 'Settings' : 'More settings'}</h2>${full ? `<button type="button" class="st-f st-f-m" data-pickm><b>Model</b><span>${esc(m.n)}${icon('next')}</span></button>${opt().map(([k, , , name, list]) => `<div class="st-f"><b>${name}</b>${picks(list.map(([v, n, g]) => [v, k === 'secs' ? `${v} s` : k === 'n' ? v : `${g || ''}${v}`]), d[k], 'o', name).replace(/data-o=/g, `data-ok="${k}" data-o=`)}</div>`).join('')}` : ''}${kind === 'video' ? `${m.sound === 'choose' ? toggle('st-snd', 'Sound', d.sound) : ''}${sel('cam', 'Camera', CAMS)}${sel('lens', 'Lens', LENS)}${sel('hole', 'Focus', HOLE)}` : ''}${kind === 'audio' ? '' : `${toggle('st-better', 'Say it better before making it', d.better)}<label class="st-f"><b>Seed</b><input data-slot="input" id="st-seed" inputmode="numeric" placeholder="Any" value="${esc(d.seed)}" aria-invalid="${!!d.seed && !/^\d{1,10}$/.test(d.seed)}"></label>`}<div class="duo">${button('check', 'Done', { act: 'close' })}</div>`; $$('[aria-pressed]', el).forEach(b => { const on = b.dataset.o === String(d[b.dataset.ok]); b.setAttribute('aria-pressed', on); b.dataset.state = on ? 'on' : 'off'; }); };
    el.addEventListener('click', e => { const o = e.target.closest('[data-o]'), sw = e.target.closest('[role=switch]'); if (o) { if (choice(o.dataset.ok, o.dataset.o)) show(); } else if (sw) { const on = flip(sw); set(sw.id === 'st-snd' ? { sound: on } : { better: on }); } else if (e.target.closest('[data-pickm]')) { el.close(); models(); } });
    el.addEventListener('change', e => { if (e.target.dataset.s) set({ [e.target.dataset.s]: e.target.value }); }); el.addEventListener('input', e => { if (e.target.id === 'st-seed') { d.seed = e.target.value.trim(); e.target.setAttribute('aria-invalid', !!d.seed && !/^\d{1,10}$/.test(d.seed)); live(); save(); } }); show();
  }
  const say2 = async b => { if (b.getAttribute('aria-busy') === 'true') return; const was = d.text; b.setAttribute('aria-busy', true); await new Promise(ok => setTimeout(ok, 700)); if (off) return; d.text = mk.better(was, kind === 'audio' ? d.mode : kind).slice(0, max()); draw(); const t = $('textarea', box); t.focus(); toast(was.trim() ? 'Said better. Still yours to change.' : 'There. Change anything.', ['Undo', () => { d.text = was; draw(); }]); };
  const voices = async () => (await import('./voices.js')).pick(d.voice, k => set({ voice: k }));

  const DO = {
    mode: b => { d.mode = b.dataset.k; if (kind === 'audio') d.secs = d.mode === 'sfx' ? 4 : 30; note = ''; draw(); $(`[data-do=mode][data-k=${d.mode}]`, box).focus({ preventScroll: true }); },
    add: b => { const sl = slots(), vid = sl.some(s => s[2] === 'video') || kind === 'video'; menu(b, [['add', 'Upload', () => browse(vid ? ['image', 'video'] : ['image'])], ['folder', 'From your library', () => lib(vid ? ['image', 'video'] : ['image'])], ['user', 'A person or a product', async () => { const l = await choose({ kinds: ['image', 'element'], max: 4, tab: 'elements' }); if (l.length) put(l); }]].concat(kind === 'video' && d.mode === 'words' ? [['pic', 'A first frame', () => { d.mode = 'frames'; draw(); $('[data-do=slot]', box).click(); }]] : []), { label: 'Add' }); },
    slot: b => { const k = b.dataset.k, need = slots().find(s => s[0] === k)[2], x = d.slot[k]; menu(b, [['add', x ? 'Upload another' : 'Upload', () => browse([need], k, false)], ['folder', 'From your library', () => lib([need], k)], ...(k === 'start' && d.slot.end ? [['swap', 'Swap first and last', () => { [d.slot.start, d.slot.end] = [d.slot.end, d.slot.start]; if (!d.slot.start) delete d.slot.start; draw(); }]] : []), ...(x ? [null, ['x', 'Take it out', () => { delete d.slot[k]; draw(); toast('It’s out.', ['Undo', () => { d.slot[k] = x; draw(); }]); }]] : [])], { label: 'This one' }); },
    ref: b => { const i = +b.dataset.i, x = d.refs[i]; menu(b, [['text', 'Name it in the prompt', () => { d.text = `${d.text.replace(/\s*$/, '')} @${x.tag} `.trimStart(); draw(); const t = $('textarea', box); t.focus(); t.setSelectionRange(1e6, 1e6); }], ['pen', 'Call it something else', () => rename(i)], ...(i ? [['back', 'Move left', () => shift(i, i - 1)]] : []), ...(i < d.refs.length - 1 ? [['next', 'Move right', () => shift(i, i + 1)]] : []), null, ['x', 'Take it out', () => drop(i)]], { label: x.tag }); },
    looks: () => looks(), model: models, all: () => settings(true), more: () => settings(false), opt: optMenu, voice: voices, better: say2,
    sound: () => { if (model().sound === 'always') return toast(`${model().n} always makes sound.`); set({ sound: !d.sound }); }, edit: b => menu(b, EDITS.map(([k, n]) => ['', n, () => set({ edit: k }), k === d.edit ? 'on' : '']), { label: 'What to do' }),
    feel: b => menu(b, FEEL.map(f => ['', `[${f}]`, () => { const t = $('textarea', box), p = t.selectionStart ?? d.text.length; d.text = `${d.text.slice(0, p)}[${f}] ${d.text.slice(p)}`; draw(); $('textarea', box).focus(); $('textarea', box).setSelectionRange(p + f.length + 3, p + f.length + 3); }]), { label: 'Feelings' }),
    fix: b => { const k = b.dataset.k; if (k === 'model') models(); else if (k === 'cut') { const was = d.text; d.text = was.slice(0, max()).replace(/\s+\S*$/, ''); draw(); toast('The end is gone.', ['Undo', () => { d.text = was; draw(); }]); } else if (k === 'untag') { const t = lost(); d.text = d.text.replace(new RegExp(`(^|\\s)@${t}(?![\\w-])`, 'g'), ''); draw(); } else if (k === 'more') settings(false); else if (k === 'add') $('[data-do=add]', box).click(); else if (k === 'price') { b.setAttribute('aria-busy', true); timers.push(setTimeout(() => { quoteBad = false; off || live(); }, 700)); } },
    make: () => make()
  };
  async function make() {
    const s = stop(); if (s) { note = '1'; live(); const b = $('.st-make', box); b.animate?.([{ translate: '0' }, { translate: '-5px' }, { translate: '5px' }, { translate: '0' }], 180); if (s[1] === 'text') $('textarea', box).focus(); if (s[1].startsWith('slot:')) $(`[data-k=${s[1].slice(5)}]`, box).focus(); return; }
    save(); const m = model(), need = M.needs(d.size, m), c = price(); if (!S.gate(c, { why: kind === 'image' ? `${d.n === 1 ? 'This picture' : 'These pictures'}` : kind === 'video' ? 'This film' : 'This sound', then: () => make() })) return; if (kind !== 'audio' && need && !S.allow(need, d.size, { then: () => make() })) return;
    note = ''; onMake({ ...structuredClone(d), m, cost: c, n: one() ? 1 : d.n, secs: one() && d.edit !== 'longer' ? filmSecs() : d.secs }, say);
  }

  /* ---- listening ---- */
  const on = (t, f, el = box) => { el.addEventListener(t, f); timers.push(() => el.removeEventListener(t, f)); };
  on('click', e => { const o = e.target.closest('[data-at]'); if (o) return takeAt(+o.dataset.at); const b = e.target.closest('[data-do]'); if (b && DO[b.dataset.do]) DO[b.dataset.do](b); else if (e.target.closest('.st-box') && !e.target.closest('button')) $('textarea', box).focus(); });
  on('input', e => { if (e.target.tagName !== 'TEXTAREA') return; d.text = e.target.value; note = ''; live(); naming(); save(); });
  on('scroll', e => { if (e.target.tagName === 'TEXTAREA') $('.st-ink', box).scrollTop = e.target.scrollTop; }); box.addEventListener('scroll', e => { if (e.target.tagName === 'TEXTAREA') $('.st-ink', box).scrollTop = e.target.scrollTop; }, true);
  on('keydown', e => {
    if (at && e.target.tagName === 'TEXTAREA') { if (/^Arrow(Up|Down)$/.test(e.key)) { e.preventDefault(); return walkAt(e.key === 'ArrowDown' ? 1 : -1); } if (e.key === 'Enter' || e.key === 'Tab') { e.preventDefault(); return takeAt(at.i); } if (e.key === 'Escape') { e.preventDefault(); $('.st-at', box).hidden = true; at = null; return; } }
    if (e.key === 'Escape' && e.target.tagName === 'TEXTAREA') e.target.blur(); const rf = e.target.closest('[data-do=ref]'); if (rf && /^(Delete|Backspace)$/.test(e.key)) { e.preventDefault(); drop(+rf.dataset.i); }
  });
  on('focusout', e => { if (at && !box.contains(e.relatedTarget)) { $('.st-at', box).hidden = true; at = null; } });
  /* pick a reference up and put it somewhere else */
  let held = -1; on('dragstart', e => { const x = e.target.closest?.('.st-ref'); if (!x) return; held = +x.dataset.ref; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/x-ref', held); }); on('dragover', e => { if (held >= 0 && e.target.closest('.st-ref')) e.preventDefault(); }); on('drop', e => { const x = e.target.closest?.('.st-ref'); if (held >= 0 && x) { e.preventDefault(); e.stopPropagation(); shift(held, +x.dataset.ref); } held = -1; }); on('dragend', () => { held = -1; });
  const mo = new MutationObserver(() => live()); mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-offline'] }); on('online', () => live(), window); on('offline', () => live(), window); on('resize', () => live(), window);
  timers.push(S.on('user', () => live()), S.on('credits', () => live()));
  draw();
  return { files, put, set, make, draw, say, get d() { return d; }, focus: () => { const t = $('textarea', box); t.focus(); t.setSelectionRange(1e6, 1e6); }, fill: x => { d = { ...BLANK(kind), voice: d.voice, ...structuredClone(x), kind }; d.model = { ...(x.model || {}) }; draw(); }, count: n => { if (!one()) set({ n }); }, key: isMac ? '⌘' : 'Ctrl', stop: () => { off = true; save(); mo.disconnect(); clearTimeout(noteT); timers.forEach(t => typeof t === 'function' ? t() : clearTimeout(t)); } };
}
