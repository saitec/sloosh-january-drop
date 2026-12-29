import { $, $$, esc, icon, button, copy, toast, store } from './lib.js';
import { LESSONS, CATS, FINISH, SHELF, lesson, film as F, originals, cat } from './data.js';
import { blanks, filled } from './blanks.js'; import { agentButton, ask } from './agent.js'; import { rows } from './tile.js'; import { sign } from './sign.js'; import { WORDS } from '../data/start.js';

/* ---------- prompts ---------- */
export function prompts(el, { n }) {
  let l = lesson(n || store.get('maker', 1)), org;
  el.innerHTML = `<section class="pm"><div class="pm-a" data-theme="yellow"><h1 class="t-head">Fill in the gaps.</h1><p class="mk" data-blanks></p><p class="pm-w" data-with></p><div class="pm-b"><div class="duo">${button('copy', 'Copy it', { act: 'copy' })}<div data-agent></div></div><div class="duo">${button('add', 'Add to your film', { act: 'add', variant: 'secondary' })}<div class="pm-s">${button('undo', 'Empty it', { act: 'empty', variant: 'ghost' })}${button('again', 'Show the example', { act: 'example', variant: 'ghost' })}</div></div></div></div>
    <div class="pm-l"><div class="picks" role="radiogroup" aria-label="Pick a prompt">${LESSONS.map(x => `<button type="button" role="radio" data-n="${x.n}"><img src="media/${x.id}.webp" alt="" loading="lazy"><span>${esc(x.t)}</span></button>`).join('')}</div></div></section>
    <section class="shelf-p"><h2 class="t-head">Every prompt here.</h2><div class="qs">${LESSONS.map(x => `<details><summary>${esc(x.t)}</summary><h3 class="t-title">To practise with</h3><p>${esc(x.practice)}</p>${button('copy', 'Copy it', { variant: 'secondary', attrs: `data-act="p" data-n="${x.n}"` })}<h3 class="t-title">What the maker wrote</h3><pre data-o="${x.n}"></pre>${button('copy', 'Copy all of it', { variant: 'secondary', attrs: `data-act="o" data-n="${x.n}"` })}</details>`).join('')}</div></section>`;
  let b; const redraw = agentButton($('[data-agent]', el), () => ask(l, filled(l)));
  const show = move => { store.set('maker', l.n); b = blanks($('[data-blanks]', el), l, redraw); $('[data-with]', el).innerHTML = `Best with ${esc(l.use[1])}, ${esc(l.use[2])}. <a href="#lesson-${l.n}">See the lesson</a>`; redraw(); $$('[role=radio]', el).forEach(r => { const on = +r.dataset.n === l.n; r.setAttribute('aria-checked', on); r.tabIndex = on ? 0 : -1; if (on && move) r.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }); };
  show(); const box = $('.pm-l', el), on = $('[aria-checked=true]', el); box.scrollTop = on.offsetTop - box.clientHeight / 3; $('.picks', box).scrollLeft = on.offsetLeft - 40;
  $('.picks', el).onclick = e => { const r = e.target.closest('[data-n]'); if (r) { l = lesson(+r.dataset.n); show(); if (innerWidth < 861) scrollTo({ top: 0 }); } };
  $('.picks', el).onkeydown = e => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); l = lesson((l.n - 1 + d + 24) % 24 + 1); show(true); $('[aria-checked=true]', el).focus(); };
  $('.qs', el).addEventListener('toggle', async e => { if (!e.target.open) return; org ??= await originals(); const p = $('pre', e.target); p.textContent ||= org[p.dataset.o - 1]; }, true);
  el.onclick = e => { const x = e.target.closest('[data-act]'); if (!x) return; ({ copy: () => copy(filled(l)), add: () => { F.add(l, filled(l)); toast('Added to your film.', ['See it', () => { location.hash = '#film'; }]); }, empty: () => b.empty(), example: () => b.example(), p: () => copy(lesson(+x.dataset.n).practice), o: () => copy(org[x.dataset.n - 1]) })[x.dataset.act]?.(); };
  return () => { el.onclick = null; };
}

/* ---------- what went wrong ---------- */
const has = (s, ...t) => { const h = t.join(' ').toLowerCase().replace(/’/g, "'"); return s.toLowerCase().replace(/’/g, "'").split(/\s+/).every(w => h.includes(w)); };
const fixText = l => [l.q, l.a, l.check, l.t, cat(l.cat), l.weak.filter(p => p[1]).map(p => p[0]).join(' ')];
export function fix(el, { n }) {
  el.innerHTML = `<section class="fx-h" data-theme="yellow"><h1 class="t-shout">What went wrong?</h1><img class="critter" src="kit/critters/dog-shy.webp" alt=""><label class="ask"><span class="vh">Search the fixes</span>${icon('search')}<input id="fix-q" type="search" placeholder="Try hands, face or feet" autocomplete="off"></label></section>
    <section class="qs fx"></section>`;
  const q = $('#fix-q', el), box = $('.fx', el);
  const show = open => { const s = q.value.trim(), l = LESSONS.filter(x => !s || has(s, ...fixText(x))); box.innerHTML = l.length ? l.map(x => `<details name="fix" id="f${x.n}"${x.n === open || l.length === 1 ? ' open' : ''}><summary>${esc(x.q)}</summary><div class="fx-a"><p>${esc(x.a)}</p><div><p class="t-body">${esc(x.why[0])}</p>${button('play', 'Watch the lesson', { href: `#lesson-${x.n}`, variant: 'secondary' })}</div></div></details>`).join('') : `<p class="t-title">Nothing for “${esc(s)}”. Try one plain word, like light or cut.</p>`; };
  q.oninput = () => show(); show(n); if (n) requestAnimationFrame(() => $('#f' + n, el)?.scrollIntoView({ block: 'center', behavior: 'instant' }));
}

/* ---------- your film ---------- */
export function film(el) {
  let list = F.get(), bye; const jobs = store.get('jobs', []);
  const all = () => list.map((s, i) => `Shot ${i + 1}, ${s.sec} seconds${s.n ? `. ${lesson(s.n).use[1]}` : ''}\n${s.words}`).join('\n\n');
  const total = () => list.reduce((a, s) => a + (+s.sec || 0), 0), save = () => F.set(list);
  function draw() {
    bye?.(); bye = null;
    if (!list.length) { el.innerHTML = `<section class="hero h-home" data-theme="yellow"><div class="h-sign" data-sg>No shots.</div><div class="hero-t"><p class="t-head">Three is enough to start.</p>${button('next', 'Make your first shot', { href: '#start', size: 'xl' })}</div></section>`; bye = sign($('[data-sg]', el), 'nothing', 'No shots.', { tall: 'No\nshots.' }); return; }
    el.innerHTML = `<section class="fm-h" data-theme="yellow"><h1 class="t-shout"><span data-total></span></h1><div class="duo">${button('copy', 'Copy the whole film', { act: 'all' })}<div data-agent></div></div></section>
      <section class="fm"><ol>${list.map((s, i) => `<li data-id="${s.id}"><button type="button" class="fm-e" data-act="made" aria-pressed="${s.done}"><i class="eye"></i><span>${s.done ? 'Made' : 'Not made'}</span></button><div class="fm-w"><textarea id="shot-${s.id}" aria-label="Shot ${i + 1}" rows="3">${esc(s.words)}</textarea><div class="fm-t"><label>Seconds <input id="sec-${s.id}" type="number" min="1" max="45" value="${s.sec}" inputmode="numeric"></label>${s.n ? `<a href="#lesson-${s.n}">${esc(lesson(s.n).t)}</a>` : ''}<span class="fm-b">${[['up', 'up', 'Move up', !i], ['down', 'down', 'Move down', i === list.length - 1], ['copy1', 'copy', 'Copy this shot'], ['bin', 'bin', 'Take it out']].map(([a, ic, t, off]) => `<button type="button" data-slot="button" data-variant="ghost" data-size="icon" data-act="${a}" aria-label="${t}"${off ? ' disabled' : ''}>${icon(ic)}</button>`).join('')}</span></div></div></li>`).join('')}</ol>
      <div class="fm-n">${button('pen', 'Write another', { href: '#prompts', variant: 'secondary' })}${button('add', 'Add an empty shot', { act: 'blank', variant: 'ghost' })}</div></section>
      <section class="make" data-theme="light"><div class="make-h"><h2 class="t-head">Then finish it.</h2><p class="t-body">Five jobs. They’re what people notice.</p></div><ol class="todo">${FINISH.map(([a, b], i) => `<li><button type="button" data-act="job" data-j="${i}" aria-pressed="${jobs.includes(i)}"><i class="eye"></i><span><b>${a}.</b> ${b}</span></button></li>`).join('')}</ol></section>`;
    say(); agent = agentButton($('[data-agent]', el), () => `Use Sloosh to make this film with me, one shot at a time. Show me the cost before each one, and wait for my yes.\nWhen every shot is made: ${FINISH.map(f => f[0].toLowerCase()).join(', ')}.\n\n${all()}`);
  }
  let agent = () => {}; const say = () => { const x = $('[data-total]', el), n = list.length; if (x) x.textContent = `${n} shot${n > 1 ? 's' : ''}, ${total()}\u00a0seconds.`; };
  el.oninput = e => { const s = list.find(x => x.id === e.target.closest('[data-id]')?.dataset.id); if (!s) return; if (e.target.matches('textarea')) s.words = e.target.value; else s.sec = Math.max(0, Math.min(45, +e.target.value || 0)); save(); say(); agent(); };
  el.onclick = e => {
    const b = e.target.closest('[data-act]'); if (!b) return; const id = b.closest('[data-id]')?.dataset.id, i = list.findIndex(x => x.id === id), k = b.dataset.act;
    const again = (sel) => { save(); draw(); if (sel) $(sel, el)?.focus({ preventScroll: true }); }, swap = d => { [list[i], list[i + d]] = [list[i + d], list[i]]; again(`[data-id="${id}"] [data-act=${k}]:not(:disabled)`); };
    if (k === 'all') copy(all()); if (k === 'copy1') copy(list[i].words); if (k === 'up') swap(-1); if (k === 'down') swap(1);
    if (k === 'made') { list[i].done = !list[i].done; save(); b.setAttribute('aria-pressed', list[i].done); $('span', b).textContent = list[i].done ? 'Made' : 'Not made'; }
    if (k === 'blank') { F.set(list); F.add(null, ''); list = F.get(); again(`#shot-${list.at(-1).id}`); $(`#shot-${list.at(-1).id}`, el).scrollIntoView({ block: 'center' }); }
    if (k === 'bin') { const [gone] = list.splice(i, 1); again(); toast('Taken out.', ['Put it back', () => { list.splice(i, 0, gone); save(); if (location.hash === '#film') draw(); }]); }
    if (k === 'job') { const j = +b.dataset.j, a = jobs.indexOf(j); a < 0 ? jobs.push(j) : jobs.splice(a, 1); store.set('jobs', jobs); b.setAttribute('aria-pressed', a < 0); }
  };
  draw(); return () => { bye?.(); el.oninput = el.onclick = null; };
}

/* ---------- shelf ---------- */
const item = ([k, t, u, s]) => `<a href="${u}" target="_blank" rel="noopener"><b>${esc(t)}</b><span>${esc(s)}</span>${icon('out')}</a>`;
export function shelf(el) {
  const kinds = [...new Set(SHELF.map(s => s[0]))];
  el.innerHTML = `<section class="hd" data-theme="yellow"><h1 class="t-shout">Good things to keep.</h1><img class="critter" src="kit/critters/squirrel.webp" alt=""></section>${kinds.map(k => `<section class="sh"><h2 class="t-head">${k}.</h2><div>${SHELF.filter(s => s[0] === k).map(item).join('')}</div></section>`).join('')}`;
}

/* ---------- who made what ---------- */
export function credits(el) {
  el.innerHTML = `<section class="cr"><h1 class="t-shout">Who made what.</h1><div>
    <h2 class="t-title">The course</h2><p>These lessons started as AI Filmmaking 2027 by <a href="https://x.com/unicodef1wn" target="_blank" rel="noopener">@unicodef1wn</a>. The ideas, the prompts to compare and the practice prompts are theirs. We rewrote the words and timed every film again. <a href="https://www.aifilm2027.xyz/" target="_blank" rel="noopener">See the original</a></p>
    <h2 class="t-title">The films</h2><p>Each one was made by somebody in the <a href="https://higgsfield.ai/community" target="_blank" rel="noopener">Higgsfield community</a>. They belong to the people who made them. Learn from them. Don’t post them as yours.</p>
    <h2 class="t-title">The models</h2><p>The original used Runway and Higgsfield. Here, each lesson names a model you can use on Sloosh that does the same job.</p>
    <h2 class="t-title">The type and the marks</h2><p>Outfit and JetBrains Mono, under the Open Font License. Icons from Lucide. Agent marks from Lobe Icons. They belong to their owners.</p></div></section>`;
}

/* ---------- search ---------- */
export function found(el, { q }) {
  const l = LESSONS.filter(x => has(q, x.t, x.line, x.look, ...x.why, x.practice, cat(x.cat), x.use[1], ...(x.at || []).map(a => a[1]))), f = LESSONS.filter(x => has(q, ...fixText(x))), s = SHELF.filter(x => has(q, ...x)), w = WORDS.filter(x => has(q, x[0], x[1], x[2]));
  el.innerHTML = !l.length && !f.length && !s.length && !w.length ? `<section class="hero h-home" data-theme="yellow"><div class="h-sign" data-sg>Nothing.</div><div class="hero-t"><p class="t-head">Try a plainer word.</p></div></section>`
    : `<h1 class="vh">Search results</h1>${l.length ? `<section class="fd">${rows(l)}</section>` : ''}${w.length ? `<section class="sh"><h2 class="t-head">Words.</h2><div>${w.map(x => `<a href="#lesson-${x[4]}"><b>${esc(x[1])}</b><span>${esc(x[2])}</span>${icon('next')}</a>`).join('')}</div></section>` : ''}${f.length ? `<section class="sh"><h2 class="t-head">Fixes.</h2><div>${f.map(x => `<a href="#fix-${x.n}"><b>${esc(x.q)}</b><span>${esc(x.a)}</span>${icon('next')}</a>`).join('')}</div></section>` : ''}${s.length ? `<section class="sh"><h2 class="t-head">Shelf.</h2><div>${s.map(item).join('')}</div></section>` : ''}`;
  const g = $('[data-sg]', el); if (g) return sign(g, 'nothing', 'Nothing.', { level: 2 });
}
