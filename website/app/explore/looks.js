/* Templates: a wall of looks, and one look with your own thing in it. */
import { $, $$, esc, icon, button, credits, calm, toast } from '../../js/lib.js';
import { runOf } from '../../data/plans.js';
import { like } from '../../js/spaces.js';
import { head, skeleton, select, area, toggle, flip, picks, press, jobTile, jobKeys, readFiles, chooseFiles, choose } from '../ui.js';
import * as S from '../state.js';
import { LOOKS, CATS, look, costOf, realName, model } from './data.js';
import { empty, tile, rows, play, still, words, share, lost, see, plain, search, keep } from './bits.js';

const f = { cat: '', kind: '', q: '', sort: '' };
/* what one press makes: which model, and how long it can be */
const plan = s => { const r = runOf(s); return { model: r?.model || s.model || 'Kling 4.5 Preview', secs: s.film ? Math.min(15, Math.max(5, Math.round((r?.secs || 5) / 5) * 5)) : 0 }; };
const from = s => { const p = plan(s); return costOf(p.model, { secs: s.film ? 5 : 0 }); };
export const card = s => tile({ m: s.m, r: s.r, title: s.name, film: s.film ? s.m : '', href: '#templates/' + s.k });

export const render = (el, k) => k ? one(el, k) : wall(el);

function wall(el) {
  const sim = S.sim();
  el.innerHTML = `<div class="a-page">${head('Pick a look. Put yours in it.')}
    <div class="a-bar x-bar">${words(CATS.map(c => [c[0], c[1]]), f.cat, 'cat', 'Kind of look')}<div class="end">${picks([['', 'Both'], ['pic', 'Pictures'], ['film', 'Films']], f.kind, 'kind', 'Pictures or films')}${search('lq', 'Find a look', f.q)}${select('ls', [['', 'Our order'], ['cheap', 'Cheapest first'], ['name', 'A to Z'], ['mix', 'Surprise me']], f.sort, 'aria-label="Order"')}</div></div></div><div class="x-wall" aria-live="polite"></div>`;
  const box = $('.x-wall', el); let mixed = null;
  const draw = () => {
    still(box);
    if (sim === 'loading') { box.innerHTML = skeleton(12); return; }
    if (sim === 'failed') { box.innerHTML = empty('cat-wow', 'The wall fell down.', button('again', 'Put it back up', { act: 'x-plain' })); return; }
    const c = CATS.find(x => x[0] === f.cat), kept = S.favs(), w = f.q.toLowerCase().split(/\s+/).filter(Boolean);
    let l = sim === 'empty' ? [] : LOOKS.filter(s => (f.cat === 'saved' ? kept.includes(s.k) : c[2](s)) && (!f.kind || (f.kind === 'film') === !!s.film) && w.every(v => `${s.name} ${s.line} ${s.title || ''} ${s.tags} ${s.kinds} ${s.model || ''}`.toLowerCase().includes(v)));
    if (f.sort === 'name') l = [...l].sort((a, b) => a.name.localeCompare(b.name)); if (f.sort === 'cheap') l = [...l].sort((a, b) => from(a) - from(b)); if (f.sort === 'mix') { mixed ??= new Map(LOOKS.map(s => [s.k, Math.random()])); l = [...l].sort((a, b) => mixed.get(a.k) - mixed.get(b.k)); }
    box.innerHTML = l.length ? rows(l, card) : f.cat === 'saved' && !w.length && !f.kind ? empty('dog-shy', 'You haven’t saved one yet.', button('eye', 'See them all', { act: 'x-clear' })) : empty('mouse-shy', 'No look like that.', button('eye', 'See them all', { act: 'x-clear' }));
    play(box);
  };
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.cat != null) { f.cat = b.dataset.cat; $$('[data-cat]', el).forEach(x => x.setAttribute('aria-pressed', x === b)); draw(); }
    if (b.dataset.kind != null) { f.kind = b.dataset.kind; press(el, 'kind', f.kind); draw(); }
    if (b.dataset.act === 'x-clear') { Object.assign(f, { cat: '', kind: '', q: '' }); if (sim) return plain(); wall(el); }
    if (b.dataset.act === 'x-plain') plain();
  });
  $('#lq', el).oninput = e => { f.q = e.target.value.trim(); draw(); }; $('#ls', el).onchange = e => { f.sort = e.target.value; mixed = null; draw(); };
  draw(); return () => still(el);
}

function one(el, k) {
  const s = look(k); if (!s) { el.innerHTML = lost('That look walked off.', '#templates', 'See the looks'); return; }
  const where = 'templates/' + k, p = plan(s), v = { secs: p.secs, n: 1, shape: '', sound: !!s.sound, files: [], text: '' }, m = model(p.model); let mine = !!S.jobs(where).length, gone = false;
  const price = () => costOf(p.model, { secs: v.secs, n: v.n });
  el.innerHTML = `<div class="x-look"><section class="x-stage" aria-live="polite"></section>
    <div class="x-panel"><div class="rail-t"><a class="a-back" href="#templates" aria-label="Back to the looks">${icon('back')}</a><div class="x-few"><button type="button" data-slot="button" data-variant="ghost" data-size="icon" data-act="x-save"></button><button type="button" data-slot="button" data-variant="ghost" data-size="icon" data-act="x-share" aria-label="Copy the link">${icon('link')}</button></div></div>
      <div><h1 class="t-head" tabindex="-1">${esc(s.name)}</h1><p class="t-body">${esc(s.line)}</p></div>
      <div class="x-drop" data-drop><div class="x-files"></div><button type="button" class="x-add" data-act="x-add">${icon('pic')}<span><b>Put yours in it</b><small>Drop a picture, or pick one</small></span></button></div>
      <div data-slot="field"><label data-slot="field-label" for="lw">Say what to change</label>${area('lw', { rows: 2, hint: 'Make it ours' })}</div>
      <div class="x-set">${s.film ? `<div><b>How long</b>${picks([5, 10, 15].map(n => [String(n), `${n} s`]), String(v.secs), 'secs', 'How long')}</div>` : ''}<div><b>How many</b>${picks([1, 2, 3, 4].map(n => [String(n), n]), '1', 'n', 'How many')}</div><div><label for="lr"><b>Shape</b></label>${select('lr', [['', 'Like this one'], ['1', 'Square'], ['.8', 'Tall, 4:5'], ['.5625', 'Phone, 9:16'], ['1.7778', 'Wide, 16:9']], '')}</div>${s.film ? toggle('lsnd', '<b>Sound</b>', v.sound) : ''}</div>
      <div class="duo x-go">${button('wand', 'Make it', { act: 'x-make', end: '<span class="n" data-price></span>' })}${button('gear', 'Open it in the studio', { href: `#studio/${s.film ? 'video' : 'image'}?from=${k}`, variant: 'secondary' })}</div>
      <p class="t-small">Uses ${m ? `<a href="#models/${m.k}">${esc(m.name)}</a>` : esc(realName(p.model))}. ${/^(sloosh|shopos)$/i.test(s.by) ? '' : `Made by <a href="#creator/${encodeURIComponent(s.by)}">${esc(s.by)}</a>.`}</p></div></div>
    <section class="x-more"><h2 class="t-head">Same mood</h2></section>`;
  const more = $('.x-more', el), near = []; let sum = 0; for (const t of like(s)) if (look(t.k) && sum + t.r < 4.4) { near.push(t); sum += t.r; if (sum > 3.4) break; } more.insertAdjacentHTML('beforeend', rows(near, card, [sum]));
  import('../../data/recipes.js').then(r => { const eg = r.default[k]?.eg; if (!gone && eg && !/Mumbai|dosa|thali/.test(eg)) $('#lw', el).placeholder = eg; });
  const stage = $('.x-stage', el), heart = () => { const on = S.favs().includes(k), b = $('[data-act=x-save]', el); b.innerHTML = icon('heart'); b.toggleAttribute('data-kept', on); b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', on ? 'Saved. Let it go' : 'Save this look'); };
  const cost = () => { $('[data-price]', el).innerHTML = credits(price()); };
  /* the stage shows the look, or what you made with it */
  let sig = ''; const show = () => {
    const l = S.jobs(where), j = l[0]; if (!j) mine = false;
    const now = `${mine}|${l.map(x => x.id + x.state + !!x.late).join()}`; if (mine && now === sig) { for (const x of l) { const t = $(`[data-job="${x.id}"] [data-slot=progress-indicator]`, stage); if (t) t.style.width = x.p * 100 + '%'; } return; } sig = now;
    const tabs = j ? `<div class="x-which">${picks([['look', 'The look'], ['mine', 'Yours']], mine ? 'mine' : 'look', 'side', 'Show')}</div>` : '';
    if (!mine) stage.innerHTML = `<div class="x-big" style="--r:${s.r}">${s.film ? `<video src="media/${s.m}.mp4" poster="media/${s.m}.webp" muted loop playsinline ${calm.matches ? 'controls' : 'autoplay'} aria-label="${esc(s.name)}"></video>${s.sound ? `<button type="button" class="x-snd" data-slot="button" data-variant="secondary" data-size="icon" data-act="x-sound" aria-label="Sound on">${icon('mute')}</button>` : ''}` : `<img src="media/${s.m}.webp" alt="${esc(s.name)}">`}</div>${tabs}`;
    else {
      const made = l.filter(x => x.state === 'done').flatMap(x => x.made.map(i => S.item(i.id) || i)).filter(i => !i.bin), busy = l.filter(x => x.state !== 'done'), few = l.find(x => x.short);
      stage.innerHTML = `<div class="x-mine" data-n="${Math.min(4, made.length + busy.length)}" style="--r:${s.r}">${busy.map(jobTile).join('')}${made.map(i => `<button type="button" class="x-made" data-see="${i.id}" style="--r:${i.r}" aria-label="Open ${esc(i.title)}">${i.film ? `<video src="${i.film}" poster="${i.src}" muted loop playsinline ${calm.matches ? '' : 'autoplay'}></video>` : `<img src="${i.src}" alt="">`}</button>`).join('')}</div>${tabs}${made.length ? `<div class="x-then">${button('big', 'Open it', { act: 'x-see', size: 'default' })}${button('box', 'In your library', { href: '#library', variant: 'ghost', size: 'default' })}${few ? `<p class="t-small">${few.short} didn’t come out.<br>Those credits are back.</p>` : ''}</div>` : ''}`;
    }
  };
  const files = () => { $('.x-files', el).innerHTML = v.files.map((x, i) => `<span><img src="${x.src}" alt="${esc(x.title)}"><button type="button" data-out="${i}" aria-label="Take out ${esc(x.title)}">${icon('x')}</button></span>`).join(''); $('.x-add b', el).textContent = v.files.length ? 'Add another' : 'Put yours in it'; };
  const take = async l => { for (const x of l.slice(0, 6 - v.files.length)) v.files.push({ title: x.title, src: /^blob:/.test(x.src) ? await keep(x.src) : x.src }); if (!gone) files(); };
  const make = () => {
    const words = $('#lw', el).value.trim(), one = { kind: s.film ? 'video' : 'image', src: `media/${s.m}.webp`, film: s.film ? `media/${s.m}.mp4` : null, r: s.r, prompt: [s.name, words, v.files.length && `With ${v.files.map(x => x.title).join(', ')}`, v.shape && $('#lr', el).selectedOptions[0].textContent, s.film && s.sound && !v.sound && 'No sound'].filter(Boolean).join('. '), model: realName(p.model), from: k };
    const j = S.start({ where, title: s.name, cost: price(), secs: s.film ? 9 : 5, make: Array.from({ length: v.n }, () => ({ ...one })) }); if (!j) return; mine = true; show(); if (innerWidth < 1000) stage.scrollIntoView({ behavior: calm.matches ? 'instant' : 'smooth', block: 'start' });
  };
  el.addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.secs) { v.secs = +d.secs; press(el, 'secs', d.secs); cost(); } if (d.n) { v.n = +d.n; press(el, 'n', d.n); cost(); }
    if (d.side) { mine = d.side === 'mine'; sig = ''; show(); } if (d.see) see(d.see, $$('[data-see]', stage).map(x => x.dataset.see)); if (d.out) { v.files.splice(+d.out, 1); files(); }
    if (b.id === 'lsnd') v.sound = flip(b);
    if (d.act === 'x-make') make(); if (d.act === 'x-see') $('[data-see]', stage)?.click(); if (d.act === 'x-share') share();
    if (d.act === 'x-save') { const on = S.fav(k); heart(); toast(on ? 'Saved.' : 'Let go.', on ? ['See saved', () => { f.cat = 'saved'; location.hash = 'templates'; }] : ['Undo', () => { S.fav(k); heart(); }]); }
    if (d.act === 'x-add') take(await (S.signedIn() ? choose({ kinds: ['image'], max: 6 }) : chooseFiles({ max: 6 })));
    if (d.act === 'x-sound') { const x = $('video', stage); x.muted = !x.muted; b.innerHTML = icon(x.muted ? 'mute' : 'sound'); b.setAttribute('aria-label', x.muted ? 'Sound on' : 'Sound off'); }
  });
  const drop = $('[data-drop]', el); for (const t of ['dragover', 'dragleave', 'drop']) drop.addEventListener(t, async e => { e.preventDefault(); drop.toggleAttribute('data-over', t === 'dragover'); if (t === 'drop') take(await readFiles(e.dataTransfer.files, { max: 6 })); });
  $('#lr', el).onchange = e => { v.shape = e.target.value; };
  jobKeys(stage, () => make());
  const off = S.on('jobs', j => { if (gone) return; if (j?.where === where && j.state === 'done' && !j.square) { j.square = 1; const lost = [].concat(j.make).length - j.made.length; if (lost > 0) { j.short = lost; S.refund(Math.floor(j.cost / j.make.length * lost), j.title); } } show(); });
  heart(); cost(); files(); show(); play(more);
  if (S.sim() === 'saved') toast('Saved.');
  return () => { gone = true; off(); still(el); };
}
