/* Small working things inside the docs. Each one is a yellow block you can press, and each teaches exactly one idea.
   DEMOS[name](box) draws into the box and may return a function that stops it. */
import { $, $$, esc, icon, button, credits, calm, toast, critter } from '../../js/lib.js';
import { PLANS, price } from '../../data/plans.js';
const line = (t, more = '') => `<p class="dm-t t-title">${t}</p>${more}`;
const coin = n => credits(Math.ceil(n));
const seg = (name, list, now) => `<div class="dm-seg" role="group">${list.map(([k, n]) => `<button type="button" data-${name}="${k}" aria-pressed="${k === now}">${n}</button>`).join('')}</div>`;
const set = (box, name, v) => $$(`[data-${name}]`, box).forEach(b => b.setAttribute('aria-pressed', b.dataset[name] === String(v)));

/* drag the eye across. Used on many pages. */
export const cmp = (a, b, r, label = 'Before and after') => `<div class="cmp" style="--x:50%;aspect-ratio:${r}"><img src="media/${b}.webp" alt="After"><img class="b4" src="media/${a}.webp" alt="Before"><i aria-hidden="true"></i><input type="range" min="0" max="100" value="50" aria-label="${label}"></div>`;
export const cmpKeys = box => { box.addEventListener('input', e => { const c = e.target.closest('.cmp'); if (c) c.style.setProperty('--x', e.target.value + '%'); }); };

/* ---- tag with @ ---- */
const THINGS = [['nina', 'Nina', 'photog1'], ['blue-tee', 'Blue tee', 'tool-white'], ['wool-hat', 'Wool hat', 'tool-hat'], ['harbour', 'Harbour', 'w-ad-weather']];
function tag(box) {
  box.innerHTML = `${line('Type @ and pick someone.')}<div class="dm-tag"><div class="dm-say" contenteditable="true" role="textbox" aria-multiline="false" aria-label="Your prompt" spellcheck="false">Standing at the sea wall, wearing </div><div class="dm-pop" role="listbox" aria-label="Your things" hidden></div></div><div class="dm-got" aria-live="polite"></div>`;
  const say = $('.dm-say', box), pop = $('.dm-pop', box), got = $('.dm-got', box); let at = 0, list = [];
  const word = () => { const s = getSelection(); if (!s.rangeCount || !say.contains(s.anchorNode) || s.anchorNode.nodeType !== 3) return null; const t = s.anchorNode.textContent.slice(0, s.anchorOffset), m = t.match(/@([\w-]*)$/); return m && { node: s.anchorNode, from: s.anchorOffset - m[0].length, to: s.anchorOffset, q: m[1].toLowerCase() }; };
  const draw = () => { const w = word(); list = w ? THINGS.filter(t => t[0].includes(w.q) || t[1].toLowerCase().includes(w.q)) : []; pop.hidden = !w; at = Math.min(at, Math.max(0, list.length - 1)); pop.innerHTML = list.length ? list.map((t, i) => `<button type="button" role="option" aria-selected="${i === at}" data-n="${i}"><img src="media/${t[2]}.webp" alt=""><span>@${t[0]}</span></button>`).join('') : '<p>No such thing. Yet.</p>'; };
  const things = () => { const l = $$('b[data-t]', say).map(b => THINGS.find(t => t[0] === b.dataset.t)); got.innerHTML = l.length ? l.map((t, i) => `<figure><img src="media/${t[2]}.webp" alt="${t[1]}"><figcaption>Image ${i + 1}</figcaption></figure>`).join('') : '<p class="t-body">Nothing tagged yet.</p>'; };
  const put = t => { const w = word(); if (!w) return; const r = document.createRange(); r.setStart(w.node, w.from); r.setEnd(w.node, w.to); r.deleteContents(); const b = document.createElement('b'); b.contentEditable = 'false'; b.dataset.t = t[0]; b.textContent = '@' + t[0]; const sp = document.createTextNode('\u00a0'); r.insertNode(sp); r.insertNode(b); const s = getSelection(); s.collapse(sp, 1); pop.hidden = true; things(); };
  say.addEventListener('input', () => { at = 0; draw(); things(); }); say.addEventListener('blur', () => setTimeout(() => { pop.hidden = true; }, 150));
  say.addEventListener('keydown', e => { if (e.key === 'Enter' && pop.hidden) e.preventDefault(); if (pop.hidden) return; if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); at = (at + (e.key === 'ArrowDown' ? 1 : -1) + list.length) % (list.length || 1); draw(); } if (e.key === 'Enter' || e.key === 'Tab') { e.preventDefault(); if (list[at]) put(list[at]); } if (e.key === 'Escape') pop.hidden = true; });
  say.addEventListener('paste', e => { e.preventDefault(); document.execCommand('insertText', false, e.clipboardData.getData('text/plain')); });
  pop.addEventListener('pointerdown', e => { const b = e.target.closest('[data-n]'); if (b) { e.preventDefault(); put(list[b.dataset.n]); } });
  box.insertAdjacentHTML('beforeend', button('plus', 'Add an @', { attrs: 'data-at', size: 'default' })); $('[data-at]', box).onclick = () => { say.focus(); const s = getSelection(); s.selectAllChildren(say); s.collapseToEnd(); document.execCommand('insertText', false, '@'); };
  things();
}

/* ---- wire two pieces ---- */
const NODES = { product: ['Product photo', 'pic', 8, 12], words: ['Prompt', 'text', 8, 62], model: ['Image model', '', 56, 37] };
function wire(box) {
  box.innerHTML = `${line('Join the dots.')}<div class="dm-wire"><svg aria-hidden="true"></svg>
    <div class="nd" style="left:0;top:4%"><b>Product photo</b><img src="media/w-pack.webp" alt=""><button type="button" class="out" data-out="picture" aria-label="Picture out of Product photo"></button></div>
    <div class="nd" style="left:0;bottom:4%"><b>Prompt</b><p>On wet stone, soft light</p><button type="button" class="out" data-out="words" aria-label="Words out of Prompt"></button></div>
    <div class="nd is-m" style="right:0;top:16%"><b>Image model</b><span>Words<button type="button" class="in" data-in="words" aria-label="Words into Image model"></button></span><span>Picture<button type="button" class="in" data-in="picture" aria-label="Picture into Image model"></button></span></div></div><p class="dm-say2 t-body" role="status">Press a dot on the left, then one on the right.</p>`;
  const st = $('.dm-wire', box), svg = $('svg', st), say = $('.dm-say2', box), joined = {}; let from = null, to = null;
  const mid = b => { const r = b.getBoundingClientRect(), s = st.getBoundingClientRect(); return [r.left - s.left + r.width / 2, r.top - s.top + r.height / 2]; };
  const curve = ([a, b], [c, d]) => `M${a} ${b}C${a + (c - a) / 2} ${b} ${a + (c - a) / 2} ${d} ${c} ${d}`;
  const draw = () => { svg.innerHTML = Object.keys(joined).map(k => `<path d="${curve(mid($(`[data-out=${k}]`, st)), mid($(`[data-in=${k}]`, st)))}"/>`).join('') + (from && to ? `<path class="loose" d="${curve(mid($(`[data-out=${from}]`, st)), to)}"/>` : ''); $$('[data-out],[data-in]', st).forEach(b => { b.toggleAttribute('data-on', !!joined[b.dataset.out || b.dataset.in]); b.toggleAttribute('data-from', b.dataset.out === from); }); };
  const join = k => { if (k === from) { joined[k] = 1; const all = Object.keys(joined).length === 2; say.textContent = all ? 'That’s a working Space. Press Run and it goes.' : 'It fits. One more.'; } else { say.textContent = `Doesn’t fit. ${from === 'words' ? 'Words' : 'Pictures'} go into ${from === 'words' ? 'Words' : 'Picture'}.`; const m = $('.is-m', st); if (!calm.matches) m.animate([{ translate: '0' }, { translate: '7px' }, { translate: '-5px' }, { translate: '0' }], 220); } from = to = null; draw(); };
  st.addEventListener('click', e => { const o = e.target.closest('[data-out]'), i = e.target.closest('[data-in]'); if (o) { from = o.dataset.out; say.textContent = `Now find where ${from === 'words' ? 'words' : 'a picture'} would go.`; draw(); } else if (i) { if (from) join(i.dataset.in); else if (joined[i.dataset.in]) { delete joined[i.dataset.in]; say.textContent = 'Unplugged.'; draw(); } else say.textContent = 'Start from a dot on the left.'; } });
  st.addEventListener('pointerdown', e => { const o = e.target.closest('[data-out]'); if (!o) return; from = o.dataset.out; const move = e => { const s = st.getBoundingClientRect(); to = [e.clientX - s.left, e.clientY - s.top]; draw(); }, up = e => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); const i = document.elementsFromPoint(e.clientX, e.clientY).map(x => x.closest?.('.in,.is-m span')).find(Boolean), moved = !!to; to = null; if (i) join((i.dataset.in ? i : $('.in', i)).dataset.in); else { if (moved) from = null; draw(); } }; addEventListener('pointermove', move); addEventListener('pointerup', up); });
  const ro = new ResizeObserver(draw); ro.observe(st); return () => ro.disconnect();
}

/* ---- build a prompt from parts ---- */
const PLACE = [['on wet black stone', 'c-shot-1'], ['between dark leaves, just rained', 'c-shot-2'], ['on a walnut table', 'c-shot-3'], ['on folded olive linen', 'c-shot-4']];
const HOLD = ['Keep the label and the glass the same.', 'Leave space on the left for words.'];
function build(box) {
  let place = -1; const extra = new Set();
  box.innerHTML = `${line('Swap one part. Watch the picture.')}<div class="dm-build"><div class="pic"><img alt=""></div><p class="dm-prompt" aria-live="polite"></p></div>${`<div class="dm-seg is-col" role="group" aria-label="Where">${PLACE.map(([t], i) => `<button type="button" data-place="${i}" aria-pressed="false">${t}</button>`).join('')}</div><div class="dm-seg" role="group" aria-label="What must stay">${HOLD.map((t, i) => `<button type="button" data-hold="${i}" aria-pressed="false">${t}</button>`).join('')}</div>`}`;
  const draw = () => { const img = $('img', box), src = `media/${PLACE[Math.max(0, place)][1]}.webp`; if (img.getAttribute('src') !== src) { img.src = src; img.alt = 'A dropper bottle ' + PLACE[Math.max(0, place)][0]; if (!calm.matches && place > -1) img.animate([{ scale: 1.05, opacity: .3 }, { scale: 1, opacity: 1 }], { duration: 260, easing: 'ease-out' }); } $('.dm-prompt', box).innerHTML = `An amber dropper bottle <b>${PLACE[Math.max(0, place)][0]}</b>, one soft light from the left.${[...extra].map(i => ` <b>${HOLD[i]}</b>`).join('')}`; set(box, 'place', Math.max(0, place)); $$('[data-hold]', box).forEach(b => b.setAttribute('aria-pressed', extra.has(+b.dataset.hold))); };
  box.addEventListener('click', e => { const p = e.target.closest('[data-place]'), h = e.target.closest('[data-hold]'); if (p) place = +p.dataset.place; if (h) { const i = +h.dataset.hold; extra.has(i) ? extra.delete(i) : extra.add(i); } if (p || h) draw(); }); draw();
}

/* ---- what will it cost ---- */
function cost(box) {
  const v = { pics: 10, films: 2, secs: 5 };
  const sl = (k, n, max, min = 0) => `<label class="sl" for="dm-${k}"><span>${n}</span><output for="dm-${k}" data-o="${k}"></output><span data-slot="slider"><span data-slot="slider-track"><span data-slot="slider-range"></span></span><span data-slot="slider-thumb"></span><input type="range" id="dm-${k}" data-v="${k}" min="${min}" max="${max}" value="${v[k]}"></span></label>`;
  box.innerHTML = `<p class="dm-n" aria-live="polite"></p>${sl('pics', 'Pictures', 60)}${sl('films', 'Films', 12)}${sl('secs', 'Seconds in each film', 15, 4)}<p class="t-body dm-w"></p>`;
  const draw = () => { const p = v.pics * PLANS.rate.picture, f = v.films * v.secs * PLANS.rate.second, n = Math.ceil(p + f); $('.dm-n', box).innerHTML = credits(n).replace('class="vh"', 'class="u"'); for (const i of $$('[data-v]', box)) { i.parentElement.style.setProperty('--v', (i.value - i.min) / (i.max - i.min)); $(`[data-o=${i.dataset.v}]`, box).textContent = i.value; } $('.dm-w', box).innerHTML = f > p * 3 && v.films ? 'Nearly all of it is film. Shorter clips help most.' : n ? `Pictures ${coin(p)}, films ${coin(f)}.` : 'Nothing costs nothing.'; };
  box.addEventListener('input', e => { if (e.target.dataset.v) { v[e.target.dataset.v] = +e.target.value; draw(); } }); draw();
}

/* ---- put a film prompt in order ---- */
const SHOT = ['A red convertible on a mountain road,', 'it swings into the bend and slides,', 'the camera hangs above and turns with it,', 'one long take, golden evening light.'];
function order(box) {
  let l = [2, 0, 3, 1], pick = -1;
  box.innerHTML = `${line('Put it in the order it happens.')}<div class="dm-order"><ol></ol><div class="pic"><img src="media/coupe.webp" alt="A car sliding round a mountain bend"><video src="media/coupe-loop.mp4" muted loop playsinline preload="none"></video></div></div><p class="t-body" role="status"></p>`;
  const draw = () => { const ok = l.every((x, i) => x === i), n = l.filter((x, i) => x === i).length, v = $('video', box); $('ol', box).innerHTML = l.map((x, i) => `<li data-ok="${x === i}"><button type="button" data-i="${i}" draggable="true" aria-pressed="${pick === i}">${SHOT[x]}</button></li>`).join(''); $('[role=status]', box).textContent = ok ? 'There. Place, action, camera, feel.' : pick > -1 ? 'Now press where it goes.' : `${n} of 4 in place. Press one, then another to swap.`; v.classList.toggle('on', ok); ok && !calm.matches ? v.play().catch(() => {}) : v.pause(); };
  const swap = (a, b) => { [l[a], l[b]] = [l[b], l[a]]; pick = -1; draw(); $(`[data-i="${b}"]`, box).focus({ preventScroll: true }); };
  box.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (!b) return; const i = +b.dataset.i; if (pick < 0) { pick = i; draw(); $(`[data-i="${i}"]`, box).focus({ preventScroll: true }); } else if (pick === i) { pick = -1; draw(); } else swap(pick, i); });
  box.addEventListener('keydown', e => { const b = e.target.closest('[data-i]'), d = { ArrowUp: -1, ArrowDown: 1 }[e.key]; if (!b || !d) return; e.preventDefault(); const i = +b.dataset.i, n = i + d; if (n >= 0 && n < 4) swap(i, n); });
  let drag = -1; box.addEventListener('dragstart', e => { drag = +e.target.dataset?.i; e.dataTransfer.effectAllowed = 'move'; }); box.addEventListener('dragover', e => { if (e.target.closest('[data-i]')) e.preventDefault(); }); box.addEventListener('drop', e => { const b = e.target.closest('[data-i]'); if (b && drag > -1) { e.preventDefault(); swap(drag, +b.dataset.i); } drag = -1; });
  draw(); return () => $('video', box)?.pause();
}

/* ---- look before you pay ---- */
function hold(box) {
  const PICS = ['c-shot-3', 'c-shot-1', 'c-shot-2'], P = Math.ceil(PLANS.rate.picture), F = Math.ceil(5 * PLANS.rate.second); let at = 0, spent = P, state = 'ask', t;
  const draw = () => { box.innerHTML = `${line(state === 'ask' ? 'The still is done. Film it?' : state === 'go' ? 'Filming.' : 'Filmed, once, on purpose.')}<div class="dm-hold"><div class="pic">${`<img src="media/${PICS[at]}.webp" alt="A dropper bottle, take ${at + 1}">`}${state === 'go' ? '<div data-slot="progress" role="progressbar" aria-label="Filming"><div data-slot="progress-indicator" class="dm-run"></div></div>' : ''}</div><div><p class="dm-n">${credits(spent).replace('class="vh"', 'class="u"')}</p>${state === 'ask' ? `<div class="duo">${button('check', 'Yes, film it', { attrs: 'data-yes', end: `<span class="n">${credits(F)}</span>` })}${button('again', 'New still', { attrs: 'data-no', variant: 'secondary', end: `<span class="n">${credits(P)}</span>` })}</div>` : state === 'done' ? `<p class="t-body">${at ? `${at} wrong ${at > 1 ? 'stills' : 'still'} cost ${at * P}. A wrong film costs ${F}.` : `A wrong film would have cost ${F}.`}</p>${button('undo', 'Play it again', { attrs: 'data-re', variant: 'secondary' })}` : ''}</div></div>`; };
  box.addEventListener('click', e => { if (e.target.closest('[data-yes]')) { spent += F; state = 'go'; draw(); t = setTimeout(() => { state = 'done'; draw(); $('[data-re]', box)?.focus({ preventScroll: true }); }, 1500); } if (e.target.closest('[data-no]')) { at = (at + 1) % 3; spent += P; draw(); $('[data-no]', box).focus({ preventScroll: true }); } if (e.target.closest('[data-re]')) { at = 0; spent = P; state = 'ask'; draw(); } }); draw(); return () => clearTimeout(t);
}

/* ---- pick a backdrop ---- */
const INKS = [['#D8402B', 'Red'], ['#2F6FE0', 'Blue'], ['#1F8A5B', 'Green'], ['#F3E9DC', 'Cream'], ['#0A0A0A', 'Black']];
function backdrop(box) {
  box.innerHTML = `${line('One hat. Any colour behind it.')}<div class="dm-back" style="--c:${INKS[0][0]}"><img src="media/tool-hat.webp" alt="A wool hat"></div><div class="dots" role="group" aria-label="Backdrop">${INKS.map(([c, n], i) => `<button type="button" style="--c:${c}" data-c="${c}" aria-label="${n}" aria-pressed="${!i}"></button>`).join('')}</div>`;
  box.addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (!b) return; set(box, 'c', b.dataset.c); $('.dm-back', box).style.setProperty('--c', b.dataset.c); });
}

/* ---- looks times sizes ---- */
const LOOKS = [['c-shot-1', 'Stone'], ['c-shot-2', 'Leaves'], ['c-shot-3', 'Wood'], ['c-shot-4', 'Linen']], SIZES = [['1:1', 1], ['4:5', .8], ['9:16', .5625]];
function matrix(box) {
  const looks = new Set([0, 1]), sizes = new Set([0]);
  const draw = () => { const n = looks.size * sizes.size; $('.dm-grid', box).style.setProperty('--n', Math.max(1, looks.size)); $('.dm-grid', box).innerHTML = [...sizes].sort().flatMap(s => [...looks].sort().map(l => `<div class="pic" style="--r:${SIZES[s][1]}"><img src="media/${LOOKS[l][0]}.webp" alt="${LOOKS[l][1]}, ${SIZES[s][0]}"></div>`)).join(''); $('.dm-n', box).innerHTML = `${n} ${n === 1 ? 'ad' : 'ads'}, ${credits(Math.ceil(n * PLANS.rate.picture)).replace('class="vh"', 'class="u"')}`; $$('[data-look]', box).forEach(b => b.setAttribute('aria-pressed', looks.has(+b.dataset.look))); $$('[data-size]', box).forEach(b => b.dataset.size.length === 1 && b.setAttribute('aria-pressed', sizes.has(+b.dataset.size))); };
  box.innerHTML = `${line('Lists multiply.')}<p class="dm-n" aria-live="polite"></p><div class="dm-seg" role="group" aria-label="Looks">${LOOKS.map(([, n], i) => `<button type="button" data-look="${i}">${n}</button>`).join('')}</div><div class="dm-seg" role="group" aria-label="Sizes">${SIZES.map(([n], i) => `<button type="button" data-size="${i}">${n}</button>`).join('')}</div><div class="dm-grid"></div>`;
  box.addEventListener('click', e => { const a = e.target.closest('[data-look]'), b = e.target.closest('[data-size]'); const [s, v] = a ? [looks, +a.dataset.look] : b ? [sizes, +b.dataset.size] : []; if (!s) return; s.has(v) ? s.size > 1 ? s.delete(v) : toast('Keep at least one.') : s.add(v); draw(); }); draw();
}

/* ---- when does an agent ask ---- */
function limit(box) {
  const v = { day: 50, ask: 5 }, JOBS = [['One picture', PLANS.rate.picture], ['Four pictures', 4 * PLANS.rate.picture], ['A 5 second film', 5 * PLANS.rate.second], ['A 30 second film', 30 * PLANS.rate.second]].map(([n, c]) => [n, Math.ceil(c)]);
  const sl = (k, n, max) => `<label class="sl" for="dm-${k}"><span>${n}</span><output for="dm-${k}" data-o="${k}"></output><span data-slot="slider"><span data-slot="slider-track"><span data-slot="slider-range"></span></span><span data-slot="slider-thumb"></span><input type="range" id="dm-${k}" data-v="${k}" min="0" max="${max}" value="${v[k]}"></span></label>`;
  box.innerHTML = `${line('Set two numbers. See what it does.')}${sl('day', 'Most it can spend in a day', 200)}${sl('ask', 'Ask me above', 50)}<div class="dm-jobs" aria-live="polite"></div>`;
  const draw = () => { for (const i of $$('[data-v]', box)) { i.parentElement.style.setProperty('--v', i.value / i.max); $(`[data-o=${i.dataset.v}]`, box).innerHTML = credits(+i.value); } $('.dm-jobs', box).innerHTML = JOBS.map(([n, c]) => `<p><b>${n}</b>${credits(c)}<span>${c > v.day ? 'Won’t. Over the day’s limit.' : c > v.ask ? 'Asks you first.' : 'Just does it.'}</span></p>`).join(''); };
  box.addEventListener('input', e => { if (e.target.dataset.v) { v[e.target.dataset.v] = +e.target.value; draw(); } }); draw();
}

/* ---- give each picture a job ---- */
const ROLES = [['tool-white', 'Product', 'Keep the blue and the round neck.'], ['photog1', 'Person', 'She wears it.'], ['w-ad-weather', 'Scene', 'Grey sea, sea wall.'], ['w-sun', 'Style', 'Warm window light, long shadows.']];
function roles(box) {
  const on = new Set([0]);
  const draw = () => { $$('[data-role]', box).forEach(b => b.setAttribute('aria-pressed', on.has(+b.dataset.role))); $('.dm-prompt', box).innerHTML = [...on].sort().map((r, i) => `<b>Image ${i + 1}</b> is the ${ROLES[r][1].toLowerCase()}. ${ROLES[r][2]}`).join(' ') || 'No pictures. It will guess.'; };
  box.innerHTML = `${line('Press what you’re sending.')}<div class="dm-roles">${ROLES.map(([m, n], i) => `<button type="button" data-role="${i}"><img src="media/${m}.webp" alt=""><span>${n}</span></button>`).join('')}</div><p class="dm-prompt" aria-live="polite"></p>`;
  box.addEventListener('click', e => { const b = e.target.closest('[data-role]'); if (!b) return; const r = +b.dataset.role; on.has(r) ? on.delete(r) : on.add(r); draw(); }); draw();
}

/* ---- find a model ---- */
async function model(box) {
  const { MODELS } = await import('./data/list.js'); const w = { kind: 'film', big: 0, refs: 0, secs: 0, sound: 0 };
  box.dataset.theme = 'dark'; box.classList.add('is-list');
  const draw = () => {
    const l = MODELS.filter(m => m.kind === w.kind && (!w.big || m.big) && (!w.refs || m.refs) && (!w.secs || m.max >= 30) && (!w.sound || m.sound));
    box.innerHTML = `${seg('kind', [['picture', 'Pictures'], ['film', 'Films'], ['sound', 'Sound']], w.kind)}<div class="dm-seg is-in" role="group" aria-label="It must">${(w.kind === 'picture' ? [['big', '4K or more'], ['refs', 'Take my pictures']] : w.kind === 'film' ? [['secs', '30 seconds or more'], ['refs', 'Take my pictures'], ['sound', 'Have sound'], ['big', '4K']] : []).map(([k, n]) => `<button type="button" data-want="${k}" aria-pressed="${!!w[k]}">${n}</button>`).join('')}</div><p class="t-title" role="status">${l.length ? `${l.length} ${l.length === 1 ? 'model does' : 'models do'} that.` : 'None do all of that. Drop one.'}</p>
      <ul>${l.map(m => `<li><b class="t-title">${m.name}</b><span>${m.good}</span><small>${[m.kind === 'film' && m.len, m.refs && `${m.refs} references`, m.res, m.sound && m.kind === 'film' && 'sound'].filter(Boolean).join(', ')}</small></li>`).join('')}</ul>`;
  };
  box.addEventListener('click', e => { const k = e.target.closest('[data-kind]'), n = e.target.closest('[data-want]'); if (k) { Object.assign(w, { kind: k.dataset.kind, big: 0, refs: 0, secs: 0, sound: 0 }); draw(); $(`[data-kind=${w.kind}]`, box).focus({ preventScroll: true }); } if (n) { w[n.dataset.want] ^= 1; draw(); $(`[data-want=${n.dataset.want}]`, box).focus({ preventScroll: true }); } }); draw();
}

/* ---- redo one shot ---- */
function redo(box) {
  const T = [['c-board-1', 'c-board-3'], ['c-board-4', 'c-board-6'], ['c-board-5', 'c-board-3'], ['c-board-6', 'c-board-4']], now = [0, 0, 0, 0], F = Math.ceil(5 * PLANS.rate.second); let spent = F * 4, busy = -1, t;
  const draw = () => { box.innerHTML = `${line('Don’t like one? Redo only that one.')}<div class="dm-film">${T.map((x, i) => `<button type="button" data-shot="${i}" aria-label="Redo shot ${i + 1}"${busy === i ? ' aria-busy="true"' : ''}><img src="media/${x[now[i]]}.webp" alt=""><span>${busy === i ? 'Making it' : `Redo ${i + 1}`}</span></button>`).join('')}</div><p class="dm-n" aria-live="polite">${credits(spent).replace('class="vh"', 'class="u"')}</p><p class="t-body">One shot is ${F}. The whole film again is ${F * 4}.</p>`; };
  box.addEventListener('click', e => { const b = e.target.closest('[data-shot]'); if (!b || busy > -1) return; busy = +b.dataset.shot; spent += F; draw(); t = setTimeout(() => { now[busy] ^= 1; const i = busy; busy = -1; draw(); $(`[data-shot="${i}"]`, box)?.focus({ preventScroll: true }); }, 1100); }); draw(); return () => clearTimeout(t);
}
const compare = (a, b, r, t) => box => { box.innerHTML = line(t) + cmp(a, b, r); cmpKeys(box); };
export const DEMOS = { tag, wire, build, cost, order, hold, backdrop, matrix, limit, roles, model, redo, light: compare('tool-light-0', 'tool-light', .8, 'Drag the eye. Same hat, new sun.'), white: compare('tool-white-0', 'tool-white', .8, 'Drag the eye. Same shirt, clean wall.') };
