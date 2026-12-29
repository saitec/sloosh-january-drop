/* Your first shot. One question at a time; the sentence on the left writes itself, and the last step is a real camera. */
import { $, $$, esc, icon, button, copy, toast, store } from './lib.js';
import { ASK, SIZE, MOVE, FOCUS, LOOKED, INSIDE, GREY } from '../data/start.js';
import { MCP } from '../data/agents.js'; import { film as F, lesson } from './data.js';
import { agentButton, ask as wrap, by } from './agent.js'; import { camera } from './frame.js';
const LAST = ASK.length, cap = s => s ? s[0].toUpperCase() + s.slice(1) : s, end = s => s.replace(/[.\s]+$/, '');
export default function start(el, at = {}) {
  const d = store.get('shot', { at: 0, size: 1, move: 0, pick: {}, own: {} }); let cam, bye = [];
  const val = k => { const own = (d.own[k] || '').trim(); if (own) return end(own); const q = ASK.find(a => a[0] === k), c = d.pick[k] == null ? '' : q[3][d.pick[k]][0]; return grey(Array.isArray(c) ? c[+(!d.own.where && INSIDE.includes(d.pick.where))] : c); };
  /* a black-and-white film has no colours to ask for */
  const grey = t => d.pick.look === 4 && !d.own.look ? GREY.reduce((x, [a, b]) => x.replace(a, b), t) : t;
  const who = () => { const w = val('who').replace(/^(An?|The|My|Our|His|Her|Their|Two|Three|Some)\b/, m => m.toLowerCase()); return w.includes(',') ? w + ',' : w; }, low = t => /^[A-Z][a-z]/.test(t) ? t[0].toLowerCase() + t.slice(1) : t;
  const all = () => ASK.every(q => done(q[0]));
  const parts = () => [['size', d.at >= LAST ? SIZE[d.size][0] : '', '. '], ['look', cap(val('look')), '. '], ['where', cap(val('where')), ', '], ['who', who(), ' '], ['does', low(val('does')), '. '], ['light', cap(val('light')), '. '], ['move', d.at >= LAST ? MOVE[d.move][0] : '', '. ']];
  const words = (size = d.size, does = val('does'), move = d.move) => `${SIZE[size][0]}. ${cap(val('look'))}. ${cap(val('where'))}, ${who()} ${low(does)}. ${cap(val('light'))}. ${MOVE[move][0]}. One continuous shot, no cuts, no text on screen.`;
  /* your own shot stays as you wrote it; the other two sizes are written around it */
  const others = [['stands completely still', 0, 'Where are we?', 'Wide. The camera holds still.'], [null, 0, 'What’s happening?', 'Medium. The same thing, a bit nearer.'], ['looks slightly to the left', 1, 'How does it feel?', 'Close. The camera moves in.']];
  const three = () => others.map(([does, m], i) => i === d.size ? words() : words(i, does || val('does'), m));
  const keep = () => store.set('shot', d), pic = () => ASK[1][3][d.own.who ? 0 : d.pick.who ?? 0][2], done = k => !!val(k);
  function sentence() {
    const next = ASK[d.at]?.[0], blank = { look: 'A look', where: 'Somewhere', who: 'somebody', does: 'does something', light: 'Some light' };
    $('.st-s', el).innerHTML = parts().map(([k, v, e]) => v || blank[k] ? `<span data-k="${k}"${v ? '' : ' class="st-g"'}${k === next ? ' data-on' : ''}>${esc(v || blank[k])}${e.trim()}</span> ` : '').join('');
  }
  function step(focus) {
    keep(); cam?.stop(); cam = null; bye.forEach(f => f()); bye = []; const q = ASK[d.at], box = $('.st-q', el); el.firstElementChild.dataset.step = d.at;
    $$('.st-n button', el).forEach((b, i) => { const open = i < d.at || (i < LAST ? done(ASK[i][0]) : ASK.every(a => done(a[0]))); b.setAttribute('aria-current', i === d.at ? 'step' : 'false'); b.disabled = i > d.at && !ASK.slice(0, i).every(a => done(a[0])); $('.eye', b).toggleAttribute('data-on', open || i === d.at); });
    if (q) {
      const [k, title, why, list] = q, pics = list[0][2];
      box.innerHTML = `<h2 class="t-head" tabindex="-1">${title}</h2><p class="t-body">${why}</p><div class="st-c${pics ? '' : ' is-words'}" role="radiogroup" aria-label="${title}">${list.map(([w, n, p, r], i) => `<button type="button" role="radio" aria-checked="${!d.own[k] && d.pick[k] === i}" data-i="${i}"${p ? ` style="--r:${r}"` : ''}>${p ? `<img src="media/pick/${p}-s.webp" width="${Math.round(r * 270)}" height="270" alt="">` : ''}<span><i class="eye"></i>${esc(n)}</span></button>`).join('')}</div>
        <label class="st-o"><span class="vh">Or write your own</span>${icon('pen')}<input id="own-${k}" type="text" maxlength="120" autocomplete="off" placeholder="Or write your own" value="${esc(d.own[k] || '')}"></label>`;
    } else {
      box.innerHTML = `<h2 class="t-head" tabindex="-1">Now be the camera.</h2><div class="view"><img src="media/pick/${pic()}.webp" width="1280" height="720" alt="A picture from the lessons, seen through your camera"></div><p class="view-w"><span aria-live="polite"></span> <i>This picture is a stand-in.</i></p>
        <div class="st-m" role="radiogroup" aria-label="How close">${SIZE.map((s, i) => `<button type="button" role="radio" data-size="${i}"><i class="eye"></i>${s[1]}</button>`).join('')}</div><div class="st-m" role="radiogroup" aria-label="How it moves">${MOVE.map((m, i) => `<button type="button" role="radio" data-move="${i}"><i class="eye"></i>${m[1]}</button>`).join('')}</div>`;
      cam = camera($('.view img', box), FOCUS[pic()]); lens();
    }
    const n = $('.st-n', el), c = $('[aria-current=step]', n); if (n.scrollWidth > n.clientWidth) n.scrollTo({ left: c.offsetLeft - n.offsetLeft - 90, behavior: 'instant' });
    (ASK[d.at + 1]?.[3] || []).forEach(x => { if (x[2]) new Image().src = `media/pick/${x[2]}-s.webp`; });
    buttons(); sentence(); if (focus) $('h2', box).focus({ preventScroll: true });
  }
  function lens() { cam.set({ size: d.size, move: d.move }); $('.view-w span', el).textContent = MOVE[d.move][4]; $$('[data-size][role]', el).forEach((b, i) => b.setAttribute('aria-checked', i === d.size)); $$('[data-move]', el).forEach((b, i) => b.setAttribute('aria-checked', i === d.move)); }
  function buttons() {
    const b = $('.st-b', el); b.innerHTML = (d.at ? button('back', 'Back', { act: 'back', variant: 'ghost', size: 'xl' }) : '') + (d.at < LAST ? button('next', 'Next', { act: 'next', size: 'xl', attrs: done(ASK[d.at][0]) ? '' : 'disabled' }) : button('down', 'Make this shot', { act: 'make', size: 'xl' })); after();
  }
  let redraw = () => {};
  const added = () => { const b = $('[data-add]', el); if (b) b.innerHTML = d.added === three().join('|') ? button('film', 'See your film', { href: '#film', size: 'xl' }) : button('film', 'Add all three to your film', { act: 'three', size: 'xl' }); };
  /* getting Sloosh into the agent they picked */
  const setup = a => a.k === 'codex' ? a.say : `Add Sloosh to yourself as a connector. Its address is ${MCP}`;
  function plug() { const a = by(store.get('agent', 'claude')); $('[data-plug]', el).innerHTML = `<h3 class="t-title">1. Add Sloosh to ${a.name}</h3><p>Only the first time. Sloosh makes the film, and you talk to it in ${a.name}. ${a.how}</p><div class="duo">${a.add ? `<a data-slot="button" data-variant="secondary" data-size="lg" href="${esc(a.add)}" target="_blank" rel="noopener">${icon('out')}Add Sloosh</a>` : button('copy', 'Copy the setup', { act: 'setup', variant: 'secondary' })}</div><p class="mk1-n">Use something else? Any AI video maker takes the prompt. Or give your agent this address: <button type="button" class="plain" data-act="mcp">${esc(MCP)}</button></p>`; }
  function after() {
    const a = $('.st-a', el), ready = d.at === LAST && all(); if (!ready) { a.innerHTML = ''; return; }
    if (!a.innerHTML) {
      a.innerHTML = `<section class="mk1" data-theme="light" id="make"><h2 class="t-shout">Make it.</h2><p class="mk1-s"></p><div class="mk1-g"><div data-plug></div><div><h3 class="t-title">2. Send your shot</h3><p>Making a film costs credits. You see the price first, and nothing is made until you say yes.</p><div class="duo"><div data-agent></div>${button('copy', 'Copy the prompt', { act: 'copy', variant: 'secondary' })}</div></div></div></section>
        <section class="jd"><h2 class="t-head">Got it back? Look closely.</h2><p class="t-body">Press the ones that went right. The rest have a fix.</p><ul>${LOOKED.map(([q, n], i) => `<li><button type="button" aria-pressed="false" data-j="${i}"><i class="eye"></i><span>${q}</span></button><a href="#fix-${n}">Fix it</a></li>`).join('')}</ul></section>
        <section class="tri" data-theme="yellow"><h2 class="t-shout">One shot is a clip. Three is a film.</h2><div class="tri-v">${SIZE.map((s, i) => `<div><div class="view"><img src="media/pick/${pic()}.webp" width="1280" height="720" alt="" loading="lazy"></div><b>${others[i][2]}</b><p data-three></p></div>`).join('')}</div><div class="tri-b"><span data-add></span>${button('undo', 'Start a new shot', { act: 'fresh', size: 'xl', variant: 'ghost' })}</div></section>
        <section class="nx"><h2 class="t-head">Then get good at it.</h2><div>${[[1, 'Name the light'], [5, 'Make somebody move'], [6, 'Move the camera'], [4, 'Keep the same face']].map(([n, t]) => `<a href="#lesson-${n}"><img src="media/${lesson(n).id}-s.webp" alt="" loading="lazy" width="${Math.round(lesson(n).r * 420)}" height="420"><b>${t}</b><span>Lesson ${n}</span></a>`).join('')}</div></section>`;
      const link = agentButton($('[data-agent]', a), () => wrap({ use: ['film', 'Kling 4.5 Preview', '5 seconds, 16:9'] }, words()), 'default');
      redraw = () => { link(); plug(); $('.mk1-s', a).textContent = words(); $$('[data-three]', a).forEach((p, i) => { p.textContent = i === d.size ? 'The shot you just wrote.' : others[i][3]; }); added(); }; $('[data-agent]', a).addEventListener('agent', plug);
      $$('.tri .view img', a).forEach((im, i) => { const c = camera(im, FOCUS[pic()]); c.set({ size: i, move: i === d.size ? d.move : others[i][1] }); bye.push(() => c.stop()); });
    }
    redraw();
  }
  /* each question has its own address: #start, #start-2 and so on */
  const reach = to => { let i = 0; while (i < to && done(ASK[i][0])) i++; return i; };
  const show = to => { d.at = reach(Math.max(0, Math.min(LAST, to))); $('.st-a', el).innerHTML = ''; step(true); if (scrollY) scrollTo({ top: 0, behavior: 'instant' }); };
  const go = to => { location.hash = to ? `#start-${to + 1}` : '#start'; };
  start.to = n => show((n || 1) - 1); if (at.n) d.at = reach(at.n - 1); else if (d.at) try { history.replaceState(null, '', `#start-${d.at + 1}`); } catch { d.at = 0; }
  el.innerHTML = `<section class="st"><div class="st-l" data-theme="yellow"><h1 class="t-title">Your first shot</h1><p class="st-s" aria-live="polite"></p><div class="st-b"></div></div><div class="st-r"><div class="st-n" role="group" aria-label="Steps">${[...ASK.map(a => ({ look: 'Look', who: 'Who', where: 'Where', does: 'Doing', light: 'Light' })[a[0]]), 'Camera'].map((n, i) => `<button type="button" data-go-to="${i}"><i class="eye"></i>${n}</button>`).join('')}</div><div class="st-q"></div></div></section><div class="st-a"></div>`;
  el.onclick = e => {
    const c = e.target.closest('[data-i]'), n = e.target.closest('[data-go-to]'), z = e.target.closest('[data-size][role]'), m = e.target.closest('[data-move]'), j = e.target.closest('[data-j]'), a = e.target.closest('[data-act]')?.dataset.act;
    if (c && !e.detail && c.getAttribute('aria-checked') === 'true') return go(d.at + 1);
    if (c) { const k = ASK[d.at][0]; d.pick[k] = +c.dataset.i; d.own[k] = ''; $('.st-o input', el).value = ''; $$('[data-i]', el).forEach(b => b.setAttribute('aria-checked', b === c)); keep(); sentence(); buttons(); }
    if (n) go(+n.dataset.goTo); if (z) { d.size = +z.dataset.size; keep(); lens(); sentence(); redraw(); } if (m) { d.move = +m.dataset.move; keep(); lens(); sentence(); redraw(); }
    if (j) j.setAttribute('aria-pressed', j.getAttribute('aria-pressed') !== 'true');
    ({ next: () => go(d.at + 1), back: () => go(d.at - 1), make: () => $('#make', el).scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'instant' : 'smooth' }), copy: () => copy(words()), mcp: () => copy(MCP, 'Copied. Add it to your agent.'), setup: () => copy(setup(by(store.get('agent', 'claude')))), fresh: () => { Object.assign(d, { at: 0, size: 1, move: 0, pick: {}, own: {}, added: '' }); keep(); go(0); }, three: () => { three().forEach(w => F.add(null, w)); d.added = three().join('|'); keep(); added(); toast('Three shots added.', ['See your film', () => { location.hash = '#film'; }]); } })[a]?.();
  };
  el.oninput = e => { if (!e.target.closest('.st-o')) return; const k = ASK[d.at][0]; d.own[k] = e.target.value; $$('[data-i]', el).forEach((b, i) => b.setAttribute('aria-checked', !e.target.value.trim() && d.pick[k] === i)); keep(); sentence(); const n = $('[data-act=next]', el); if (n) n.disabled = !done(k); };
  el.onkeydown = e => { const o = e.target.closest('[role=radio]'), t = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (o && t) { e.preventDefault(); const l = $$('[role=radio]', o.parentElement), x = l[(l.indexOf(o) + t + l.length) % l.length]; x.focus(); if (x.getAttribute('aria-checked') !== 'true') x.click(); return; } if (e.key === 'Enter' && e.target.closest('.st-o')) $('[data-act=next]:not(:disabled)', el)?.click(); };
  step(); if (d.at === LAST) redraw();
  /* on a phone the two buttons sit above the tabs, but only while there are questions on screen */
  const io = new IntersectionObserver(es => el.firstElementChild?.toggleAttribute('data-past', !es.at(-1).isIntersecting), { rootMargin: '-90px 0px -45% 0px' }); io.observe($('.st-r', el));
  return () => { start.to = null; io.disconnect(); cam?.stop(); bye.forEach(f => f()); el.onclick = el.oninput = el.onkeydown = null; };
}
