/* One person, one screen. Their work plays like a record: next track, new colours. Yours has an edit mode. */
import { $, $$, esc, icon, button, dialog, calm, toast, store } from '../../js/lib.js';
import { head, area, field, input, picks, press, open, skeleton } from '../ui.js';
import * as S from '../state.js';
import { DEMO, MAKERS, madeBy, piece } from './data.js';
import { empty, tile, rows, play, still, lost, plain, share } from './bits.js';
const GROUND = [['yellow', 'Yellow'], ['dark', 'Ink'], ['light', 'Paper']];
const FIRST = { Tanish: 'puppets', Madhur: 'sax', Surya: 'rainy', Manish: 'street', Mahi: 'three-clips', ShopOS: 'teal', Sloosh: 'd-ball' };
const page = () => store.get('mypage', { line: '', ground: 'yellow', pin: '', hide: [], order: [] });

/* who this is, in one shape, whoever they are */
function who(name) {
  if (name === 'me') {
    const u = S.user(); if (!u) return null; const p = page(), all = S.items({ kind: ['image', 'video'] }).map(i => ({ id: i.id, src: i.src, title: i.title, r: i.r, film: i.film || '', k: i.from }));
    const at = i => p.order.indexOf(i.id) < 0 ? 999 : p.order.indexOf(i.id), list = all.sort((a, b) => at(a) - at(b)); return { name: u.name, me: 1, line: p.line, ground: p.ground, all: list, work: [...list.filter(i => i.id === p.pin), ...list.filter(i => i.id !== p.pin)].filter(i => !p.hide.includes(i.id)), parts: [] };
  }
  if (DEMO[name]) return { name, demo: 1, line: DEMO[name].line, work: DEMO[name].work.map(w => ({ ...w, src: `media/${w.m}.webp`, film: w.film ? `media/${w.film}.mp4` : '' })), parts: DEMO[name].parts };
  const l = madeBy(name); if (!l.length) return null; const f = FIRST[name]; l.sort((a, b) => (b.k === f) - (a.k === f));
  return { name, line: '', work: l.map(piece).map(x => ({ ...x, src: `media/${x.m}.webp`, film: x.film ? `media/${x.film}.mp4` : '' })), parts: null };
}
export function render(el, arg) {
  if (!arg) return people(el);
  const mine = arg === 'me' || (arg === S.user()?.name && !DEMO[arg]), name = mine ? 'me' : arg;
  if (name === 'me' && !S.signedIn()) { el.innerHTML = `<div class="a-stage" data-theme="yellow"><h1 class="vh" tabindex="-1">Your page</h1>${empty('cat-up', 'Your name goes here.', button('next', 'Sign in', { act: 'door' }))}</div>`; let gone = 0; const again = () => { if (!gone && S.signedIn()) render(el, 'me'); }; addEventListener('sloosh:in', again); return () => { gone = 1; removeEventListener('sloosh:in', again); }; }
  if (S.sim() === 'loading') { el.innerHTML = `<div class="a-page">${skeleton(6)}</div>`; return; }
  const p = who(name); if (!p || S.sim() === 'gone') { el.innerHTML = lost('They’ve moved out.', '#creator', 'See who’s here'); return; }
  if (S.sim() === 'empty') p.work = [];
  let n = 0, on = false, stop = null, edit = mine && S.sim() === 'edit', gone = false; const start = () => GROUND.findIndex(g => g[0] === (p.ground || { Nina: 'dark', Sam: 'light', Madhur: 'dark', Surya: 'dark' }[p.name] || 'yellow'));
  const ground = () => GROUND[(start() + n) % 3][0], hrefOf = w => w.k ? '#space/' + w.k : '';
  const stage = () => {
    const w = p.work[n], g = ground();
    return `<section class="x-who" data-theme="${g}"><div class="x-who-t"><div class="rail-t"><a class="a-back" href="#creator" aria-label="Everyone">${icon('back')}</a><button type="button" data-slot="button" data-variant="ghost" data-size="icon" data-act="x-share" aria-label="Copy the link">${icon('link')}</button></div>
      <div><h1 class="t-shout" tabindex="-1">${esc(p.name)}</h1>${p.line ? `<p class="t-title">${esc(p.line)}</p>` : ''}</div>
      <div class="duo">${mine ? `${button('pen', 'Change my page', { act: 'x-edit' })}` : jam()}</div></div>
      <div class="x-who-w">${w ? `<div class="x-disc" style="--r:${w.r}">${w.film ? `<video src="${w.film}" poster="${w.src}" muted loop playsinline ${calm.matches ? '' : 'autoplay'}></video>` : `<img src="${w.src}" alt="${esc(w.title)}">`}</div><div class="x-deck"><button type="button" data-slot="button" data-variant="ghost" data-size="icon" data-act="x-prev" aria-label="The one before">${icon('back')}</button><button type="button" data-slot="button" data-variant="default" data-size="icon" data-act="x-play" aria-label="${on ? 'Pause' : 'Play them all'}">${icon(on ? 'pause' : 'play')}</button><button type="button" data-slot="button" data-variant="ghost" data-size="icon" data-act="x-nxt" aria-label="The next one">${icon('next')}</button><span aria-live="polite">${hrefOf(w) ? `<a href="${hrefOf(w)}">${esc(w.title)}</a>` : esc(w.title)}</span></div>` : `<div class="x-disc x-no"><p class="t-head">${mine ? 'Nothing up yet.' : 'Still thinking.'}</p>${mine ? button('wand', 'Make something', { href: '#studio/image' }) : ''}</div>`}</div></section>`;
  };
  const jamOf = () => S.sim() === 'asked' ? { state: 'asked' } : S.sim() === 'accepted' ? { state: 'yes' } : S.sim() === 'no' ? { state: 'no' } : store.get('jams', {})[p.name];
  const jam = () => { const j = jamOf(); return !j ? button('hand', `Jam with ${esc(p.name)}`, { act: 'x-jam' }) : j.state === 'asked' ? `<p class="t-title">You asked. Give it a minute.</p>${button('undo', 'Take it back', { act: 'x-unjam', variant: 'secondary' })}` : j.state === 'no' ? `<p class="t-title">Not this time.</p>${button('eye', 'Meet someone else', { href: '#creator' })}` : `<p class="t-title">${esc(p.name)} is in.</p>${button('folder', 'Open your Jam', { act: 'x-room' })}`; };
  const setJam = v => { const all = store.get('jams', {}); if (v) all[p.name] = v; else delete all[p.name]; store.set('jams', all); };
  const draw = keepFocus => {
    const f = keepFocus && document.activeElement?.dataset?.act; still(el);
    el.innerHTML = stage() + (edit ? desk() : `${p.parts?.length ? partsOf(p.parts.map(x => [x, '']))
      : p.parts === null ? '<section class="x-parts" data-parts hidden></section>' : ''}${p.work.length > 1 ? `<section class="x-more"><h2 class="t-head">${p.me ? 'All yours' : 'The rest'}</h2>${rows(p.work.map((w, i) => ({ ...w, i })).slice(p.me ? 0 : 1), w => w.k && w.m ? tile({ ...w, film: w.film && w.m, href: '#space/' + w.k }) : `<button type="button" class="t x-t" data-at="${w.i}" style="--r:${w.r}"><span class="pic"><img src="${w.src}" alt="" loading="lazy"></span><b>${esc(w.title)}</b></button>`)}</section>` : ''}`);
    if (f) $(`[data-act="${f}"]`, el)?.focus({ preventScroll: true }); play(el);
    if (p.parts === null) import('../../data/recipes.js').then(m => { if (gone) return; const box = $('[data-parts]', el), l = p.work.flatMap(w => (m.default[w.k]?.keys || m.default[w.k]?.shots?.map(s => s[1]) || []).filter(t => !/\d|%/.test(t)).slice(0, 1).map(t => [short(t), w.k])).slice(0, 5); if (box && l.length) { box.hidden = false; box.innerHTML = partsIn(l); } });
  };
  const short = t => { t = t[0].toUpperCase() + t.slice(1); t = t.match(/^[^.:;]*[.:;]?/)[0].replace(/[.:;]$/, ''); t = t.replace(/\b[A-Z]{3,}\b/g, w => w[0] + w.slice(1).toLowerCase()); return t.length > 60 ? t.slice(0, 58).replace(/\s\S*$/, '') + '…' : t; };
  const partsIn = l => `<h2 class="t-head">Take a part</h2><div class="a-rows">${l.map(([t, k]) => `<div><b>${esc(t)}</b><span class="end">${button('wand', 'Use it', { href: `#studio/image?${k ? `from=${k}&` : ''}prompt=${encodeURIComponent(t)}`, variant: 'secondary', size: 'default' })}</span></div>`).join('')}</div>`, partsOf = l => `<section class="x-parts">${partsIn(l)}</section>`;
  /* ---- your own page, being changed ---- */
  const desk = () => { const m = page(); return `<section class="x-desk"><div class="a-form">${field('ml', 'One line under your name', input('ml', { value: m.line, hint: 'Say something true', attrs: 'maxlength="60"' }))}<div data-slot="field"><b>Your colour</b>${picks(GROUND, m.ground, 'ground', 'Your colour')}</div></div><div><h2 class="t-title">What’s on it, in this order</h2>${p.all.length ? `<ol class="a-rows">${p.all.map((w, i) => `<li data-id="${w.id}"${m.hide.includes(w.id) ? ' data-hid' : ''}><img src="${w.src}" alt=""><b>${esc(w.title)}</b><span class="end">${[['up', 'Move up', 'up', !i], ['down', 'Move down', 'down', i === p.all.length - 1], ['flag', m.pin === w.id ? 'Unpin' : 'Pin it first', 'pin'], ['eye', m.hide.includes(w.id) ? 'Show it' : 'Hide it', 'hide']].map(([ic, l, a, off]) => `<button type="button" data-slot="button" data-variant="ghost" data-size="icon" data-e="${a}" aria-label="${l}, ${esc(w.title)}"${off ? ' disabled' : ''}${(a === 'pin' && m.pin === w.id) ? ' data-pinned aria-pressed="true"' : ''}>${icon(ic)}</button>`).join('')}</span></li>`).join('')}</ol>` : empty('squirrel', 'Make something first.', button('wand', 'Make something', { href: '#studio/image' }))}</div><div class="x-save">${button('check', 'Done', { act: 'x-done' })}</div></section>`; };
  const save = more => { store.set('mypage', { ...page(), ...more }); Object.assign(p, who('me')); };
  const move = by => { if (!p.work.length) return; n = (n + by + p.work.length) % p.work.length; const old = $('.x-who', el), t = document.createElement('div'); t.innerHTML = stage(); const f = document.activeElement?.dataset?.act; old.replaceWith(t.firstElementChild); if (f) $(`[data-act="${f}"]`, el)?.focus({ preventScroll: true }); next(); };
  /* playing: films with their sound, pictures for four seconds, then the next */
  const next = () => { clearTimeout(stop); if (!on) return; const v = $('.x-disc video', el); if (v) { v.muted = false; v.loop = false; v.play().catch(() => { v.muted = true; v.play().catch(() => {}); }); v.onended = () => move(1); } else stop = setTimeout(() => move(1), 4000); };
  const ask = () => {
    if (!S.gate(0)) return; let on = 0; const d = dialog(`<form class="a-ask x-jam"><h2 class="t-head">Ask ${esc(p.name)}</h2><div data-slot="field"><label data-slot="field-label" for="jt">What should you make together?</label>${area('jt', { rows: 3, hint: 'A film about my nan’s boat', attrs: 'maxlength="300"' })}<p data-slot="field-error" id="jt-e" role="status"></p></div>${p.work.length ? `<div data-slot="field"><b>Starting from</b><div class="x-from" role="group" aria-label="Starting from">${p.work.slice(0, 5).map((w, i) => `<button type="button" data-w="${i}" aria-pressed="${!i}" aria-label="${esc(w.title)}" style="--r:${w.r}"><img src="${w.src}" alt=""></button>`).join('')}</div></div>` : ''}<div class="duo"><button data-slot="button" data-size="lg" data-variant="default">${icon('mail')}<span>Ask</span></button></div></form>`, { label: `Ask ${p.name}` });
    d.addEventListener('click', e => { const b = e.target.closest('[data-w]'); if (b) { on = +b.dataset.w; $$('[data-w]', d).forEach(x => x.setAttribute('aria-pressed', x === b)); } });
    $('form', d).onsubmit = e => { e.preventDefault(); const t = $('#jt', d).value.trim(); if (!t) { $('#jt-e', d).textContent = 'Give them something to say yes to.'; $('#jt', d).focus(); return; } d.close(); setJam({ state: 'asked', text: t, from: p.work[on]?.title, at: Date.now() }); draw(); toast(`Asked ${p.name}.`); wait(); };
  };
  /* the made-up people answer; real ones are never made to */
  let answer; const wait = () => { if (!p.demo || S.sim()) return; answer = setTimeout(() => { if (store.get('jams', {})[p.name]?.state !== 'asked') return; const j = store.get('jams', {})[p.name]; setJam({ ...j, state: 'yes' }); S.push({ text: `${p.name} said yes. Go jam.`, go: '#creator/' + p.name, src: p.work[0]?.src }); if (!gone) { draw(); toast(`${p.name} said yes.`); } }, 6000); };
  el.onclick = e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset, a = d.act;
    if (a === 'x-prev') move(-1); if (a === 'x-nxt') move(1); if (a === 'x-play') { on = !on; move(0); if (!on) { const v = $('.x-disc video', el); if (v) v.muted = true; } } if (d.at) { move(+d.at - n); scrollTo({ top: 0, behavior: calm.matches ? 'instant' : 'smooth' }); }
    if (a === 'x-share') share(); if (a === 'x-jam') ask(); if (a === 'x-unjam') { const j = jamOf(); setJam(); S.sim() ? plain() : draw(); toast('Taken back.', ['Undo', () => { setJam(j); if (!gone) draw(); }]); }
    if (a === 'x-room') { const j = jamOf() || {}; let id = j.project; if (!id || !S.projects().some(x => x.id === id)) { id = S.addProject(`Jam with ${p.name}`).id; if (!S.sim()) setJam({ ...j, project: id }); } location.hash = 'project/' + id; }
    if (a === 'x-edit') { edit = !edit; draw(); $('.x-desk', el)?.scrollIntoView({ behavior: calm.matches ? 'instant' : 'smooth' }); } if (a === 'x-done') { edit = false; n = 0; draw(); scrollTo({ top: 0 }); toast('That’s you.'); }
    if (d.ground) { save({ ground: d.ground }); $('.x-who', el).dataset.theme = d.ground; press(el, 'ground', d.ground); }
    if (d.e) { const id = b.closest('[data-id]').dataset.id, m = page(), ids = p.all.map(x => x.id), i = ids.indexOf(id); if (d.e === 'up' || d.e === 'down') { const j = i + (d.e === 'up' ? -1 : 1);[ids[i], ids[j]] = [ids[j], ids[i]]; save({ order: ids }); } if (d.e === 'pin') save({ pin: m.pin === id ? '' : id }); if (d.e === 'hide') save({ hide: m.hide.includes(id) ? m.hide.filter(x => x !== id) : [...m.hide, id] }); n = 0; const y = scrollY; draw(); scrollTo({ top: y, behavior: 'instant' }); $(`[data-id="${id}"] [data-e="${d.e}"]:not(:disabled)`, el)?.focus({ preventScroll: true }); }
  };
  el.oninput = e => { if (e.target.id !== 'ml') return; save({ line: e.target.value.trim() }); const box = $('.x-who h1', el); let t = box.nextElementSibling; if (!t) { t = document.createElement('p'); t.className = 't-title'; box.after(t); } t.textContent = e.target.value; };
  draw(); if (edit) setTimeout(() => $('.x-desk', el)?.scrollIntoView({ behavior: 'instant' }), 60); if (store.get('jams', {})[p.name]?.state === 'asked') wait(); return () => { gone = true; clearTimeout(stop); clearTimeout(answer); still(el); };
}
function people(el) {
  const l = [...Object.keys(DEMO), ...MAKERS]; el.innerHTML = `<div class="a-page">${head('Who made that?', { act: button('hand', S.signedIn() ? 'Your page' : 'Get a page', { href: '#creator/me', variant: 'secondary' }) })}<div class="x-folk">${l.map(n => { const p = who(n); return `<a href="#creator/${encodeURIComponent(n)}"><b class="t-shout">${esc(n)}</b><span>${p.work.slice(0, 5).map(w => `<img src="${w.src}" alt="" loading="lazy" style="--r:${w.r}">`).join('')}</span></a>`; }).join('')}</div></div>`;
}
