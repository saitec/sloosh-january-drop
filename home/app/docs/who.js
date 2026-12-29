/* Pages for one kind of person (for), one comparison (vs) and one search (uses). */
import { $, $$, esc, icon, button, critter, credits, toast, store } from '../../js/lib.js';
import SPACES from '../../data/spaces.js';
import { runOf, price } from '../../data/plans.js';
import * as S from '../state.js';
import { jobTile, jobKeys, hoverFilms } from '../ui.js';
import { WHO, VS, USES } from './data/index.js';
import { FOR, USE, SIDE } from './data/who.js';
import { fmt } from './text.js';
import { far } from './find.js';
import { yellow, loading } from './docs.js';
const space = k => SPACES.find(s => s.k === k), SAME = { ecommerce: 'shops', 'e-commerce': 'shops', 'comfyui': 'comfyui-alternatives', magnific: 'magnific-vs-sloosh', higgsfield: 'higgsfield-vs-sloosh' };
const LIST = { for: WHO, vs: VS, uses: USES };
export function render(el, arg, name) {
  if (SAME[arg]) { location.replace(`#${name}/${SAME[arg]}`); return; }
  if (S.sim() === 'loading') { el.innerHTML = loading(); return; }
  const l = LIST[name]; if (!arg) return index(el, name); const x = l.find(y => y[0] === arg); if (!x || S.sim() === 'lost') return lost(el, name, arg);
  return name === 'for' ? person(el, x) : name === 'uses' ? use(el, x) : side(el, x);
}
/* ---- lists ---- */
const HEAD = { for: 'Who’s asking?', vs: 'Side by side.', uses: 'What people make.' };
function index(el, name) { el.innerHTML = `<div class="a-page wh-index"><h1 class="t-shout" tabindex="-1">${HEAD[name]}</h1><nav class="wh-list" aria-label="${HEAD[name]}">${LIST[name].map(([k, n, h, l]) => `<a href="#${name}/${k}"><b>${n}</b><span>${name === 'for' ? l : name === 'uses' ? h : 'What each one does, fairly.'}</span></a>`).join('')}</nav></div>`; }
function lost(el, name, arg) { const l = [...LIST[name]].map(x => [x, Math.min(...`${x[0]}-${x[1]}`.toLowerCase().split(/[\s-]+/).filter(w => w.length > 2).map(w => arg.toLowerCase().split('-').some(a => a.length > 2 && w.includes(a)) ? 0 : far(w, arg.toLowerCase())))]).sort((a, b) => a[1] - b[1]).slice(0, 3); el.innerHTML = `<div class="a-page"><div class="dc-lost" data-theme="yellow">${critter('squirrel')}<div><h1 class="t-shout" tabindex="-1">Not here.</h1><p class="t-title">Did you mean one of these?</p></div></div><nav class="wh-list">${l.map(([x]) => `<a href="#${name}/${x[0]}"><b>${x[1]}</b><span>${name === 'vs' ? 'What each one does, fairly.' : x[2]}</span></a>`).join('')}</nav></div>`; }

/* ---- the thing you play with, and the button that makes one ---- */
async function play(el, [kind, o], key, where) {
  const { PLAY } = await import('./play.js'), stage = $('[data-stage]', el), ctl = $('[data-ctl]', el), box = $('[data-run]', el); if (!stage) return () => {}; const p = PLAY[kind](stage, ctl, o), s = space(key), r = runOf(s) || { model: 'Seedance 2.5', secs: 5 }, c = price(r); let id = null;
  const draw = () => { const j = id && S.job(id); box.innerHTML = !j ? `${button('wand', 'Make this one', { attrs: 'data-make', size: 'xl', end: `<span class="n">${credits(c)}</span>` })}${button('eye', 'Open the Space', { href: '#space/' + key, variant: 'ghost' })}` : j.state === 'done' ? `<p class="t-title">It’s in your library.</p><div class="duo">${button('folder', 'Open the library', { href: '#library' })}${button('again', 'Make another', { attrs: 'data-make', variant: 'secondary', end: `<span class="n">${credits(c)}</span>` })}</div>` : `<div class="wh-job">${jobTile({ ...j, make: { r: 2.4 } })}</div>`; };
  const make = () => { const n = p.now(), rr = parseFloat(stage.style.getPropertyValue('--r')) || 1, j = S.start({ where, title: n.title, cost: c, secs: 4, make: { kind: n.film ? 'video' : 'image', src: n.src, film: n.film, r: n.r || rr, prompt: s.line, model: r.model, from: key } }); if (j) { id = j.id; draw(); } };
  const off = S.on('jobs', j => { if (!id) return; if (!S.job(id)) id = null; if (!j || j.id === id) draw(); }); box.addEventListener('click', e => { if (e.target.closest('[data-make]')) make(); }); jobKeys(box, () => { id = null; make(); });
  const live = S.jobs(where).find(j => ['waiting', 'making'].includes(j.state)); if (live) id = live.id; draw();
  if (['failed', 'slow', 'waiting', 'partial'].includes(S.sim()) && S.signedIn()) make();
  return () => { off(); p.stop?.(); };
}
const tiles = l => `<div class="a-wall is-big wh-see">${l.map(space).filter(Boolean).map(s => `<a href="#space/${s.k}" data-k="${s.k}" class="a-tile" style="--r:${s.r}" aria-label="${esc(s.name)}"><span class="pic"><img src="media/${s.m}.webp" alt="" loading="lazy">${s.film ? `<video data-hover="media/${s.m}${s.one ? '' : '-loop'}.mp4" muted loop playsinline preload="none"></video>` : ''}</span></a>`).join('')}</div>`;
const late = f => { let end = null, gone = false; f.then(x => { gone ? x?.() : end = x; }).catch(console.error); return () => { gone = true; end?.(); }; };

/* ---- for someone ---- */
function person(el, [k, name, big, line, who]) {
  const d = FOR[k], i = WHO.findIndex(x => x[0] === k), n = WHO[(i + 1) % WHO.length];
  el.innerHTML = `<section class="wh-hero" data-theme="yellow"><h1 class="t-shout" tabindex="-1">${big}</h1><p class="t-title">${line}</p>${critter(who)}</section>
  <section class="wh-play"><div class="wh-stage" data-stage></div><div class="wh-side"><h2 class="t-head">${d.play[1].ask}</h2><div data-ctl></div><div class="wh-run" data-run aria-live="polite"></div></div></section>
  <div class="a-page"><section class="wh-how"><h2 class="vh">How it goes</h2><ol>${d.steps.map(([a, b]) => `<li><b class="t-head">${a}</b><p>${fmt(b)}</p></li>`).join('')}</ol></section>
  <section class="wh-s"><h2 class="t-head">Start from one of these</h2>${tiles(d.see)}</section>
  <section class="wh-s wh-ask"><h2 class="t-head">You’ll want to know</h2><div class="dc-fix">${d.ask.map(([q, a]) => `<details><summary class="t-title">${q}</summary><p class="t-body">${fmt(a)}</p></details>`).join('')}</div></section></div>
  <a class="wh-next" href="#for/${n[0]}" data-theme="light"><span class="t-title">Not you?</span><b class="t-shout">${n[1]}</b>${icon('next')}</a>`;
  const a = yellow(el, '.wh-hero'), b = late(play(el, d.play, d.run, 'for/' + k)); hoverFilms(el); return () => { a?.(); b(); };
}
/* ---- for a search: the thing itself comes first ---- */
function use(el, [k, name, line]) {
  const d = USE[k], i = USES.findIndex(x => x[0] === k), more = [1, 2, 3].map(j => USES[(i + j) % USES.length]);
  el.innerHTML = `<section class="wh-play is-use"><div class="wh-side"><h1 class="t-shout" tabindex="-1">${name}</h1><p class="t-title">${line}</p><div data-ctl></div><div class="wh-run" data-run aria-live="polite"></div></div><div class="wh-stage" data-stage></div></section>
  <div class="a-page"><section class="us-do"><h2 class="t-head">Your turn</h2><ol class="dc-s">${d.steps.map((s, n) => `<li><i aria-hidden="true">${n + 1}</i><span>${fmt(s)}</span></li>`).join('')}</ol></section></div>
  <section class="us-two"><div data-theme="yellow"><h2 class="t-title">Bring</h2><p class="t-head">${fmt(d.bring)}</p></div><div data-theme="light"><h2 class="t-title">Watch out</h2><p class="t-head">${fmt(d.mind)}</p></div></section>
  <div class="a-page"><nav class="wh-list" aria-label="More to make">${more.map(([a, b, c]) => `<a href="#uses/${a}"><b>${b}</b><span>${c}</span></a>`).join('')}<a href="#uses"><b>All of them</b><span>Thirteen small jobs.</span></a></nav></div>`;
  return late(play(el, d.play, d.run, 'uses/' + k));
}
/* ---- side by side ---- */
const EYE = v => v === 1 ? '<i class="on"></i><span class="vh">Yes. </span>' : v ? '<i class="half"></i><span class="vh">Partly. </span>' : '<i></i><span class="vh">Not stated. </span>';
function side(el, [k, title, them]) {
  if (k === 'comfyui-alternatives') return tools(el); const d = SIDE[k], want = new Set(store.get('vs-' + k, []));
  el.innerHTML = `<section class="vs-top"><div data-theme="light"><b class="t-shout">${them}</b></div><div data-theme="yellow"><b class="t-shout">Sloosh</b></div><h1 class="vh" tabindex="-1">${title}</h1></section>
  <div class="a-page vs"><p class="t-head vs-line">${d.line}</p><p class="t-title" data-sum role="status"></p>
  <div class="vs-rows">${d.rows.map(([n, a, b, x = '', y = ''], i) => `<div class="vs-r"><button type="button" data-want="${i}" aria-pressed="${want.has(i)}">${n}</button><p>${EYE(a)}<b>${them}</b><small>${a ? x : x || 'Not listed'}</small></p><p>${EYE(b)}<b>Sloosh</b><small>${b ? y : y || 'Not listed'}</small></p></div>`).join('')}</div>
  <section class="vs-pick"><div><h2 class="t-head">Pick ${them} if</h2><ul>${d.them.map(t => `<li>${t}</li>`).join('')}</ul></div><div><h2 class="t-head">Pick us if</h2><ul>${d.us.map(t => `<li>${t}</li>`).join('')}</ul></div></section>
  <p class="t-body vs-note">From what both sites say, December 2026. Things change. <a href="https://sloosh.ai/vs/${k}" target="_blank" rel="noopener">See where it comes from</a>.</p>
  <div class="vs-go">${button('wand', 'Try one on us', { href: '#spaces' })}</div></div>`;
  const sum = () => { const l = [...want].map(i => d.rows[i]), a = l.filter(r => r[1] === 1).length, b = l.filter(r => r[2] === 1).length; $('[data-sum]', el).textContent = !l.length ? 'Press what matters to you.' : a === b ? a === l.length ? `Both do all ${l.length > 1 ? l.length : 'of that'}. Go by feel.` : `It’s a tie, ${a} each.` : a > b ? `Of your ${l.length}, ${them} does ${a} and we do ${b}. Go with them.` : `Of your ${l.length}, we do ${b} and ${them} does ${a}.`; $$('[data-want]', el).forEach(x => x.setAttribute('aria-pressed', want.has(+x.dataset.want))); el.toggleAttribute('data-some', !!l.length); };
  el.addEventListener('click', e => { const b = e.target.closest('[data-want]'); if (!b) return; const i = +b.dataset.want; want.has(i) ? want.delete(i) : want.add(i); store.set('vs-' + k, [...want]); sum(); }); sum();
}
/* ComfyUI: a question, then the ones that fit */
const NEED = [['own', 'Runs on my own machine'], ['any', 'Every odd piece there is'], ['form', 'Other people press a button'], ['agent', 'My agent can run it'], ['stage', 'I show the canvas to clients'], ['figma', 'We live in Figma']];
const TOOLS = [
  ['ComfyUI', 'The deepest control there is. Free, open, on your own graphics card or their cloud. Often only its maker can read the canvas.', ['own', 'any']],
  ['Sloosh', 'Publish a canvas and it becomes a form with its own link. Agents can find it, price it and run it. Fewer odd pieces than ComfyUI.', ['form', 'agent']],
  ['Krea Nodes', 'Pictures, film, 3D and sound. Turns a canvas into a small app, public or for your team.', ['form']],
  ['FLORA', 'An endless canvas you can present from. Agents and code can reach it.', ['stage', 'agent']],
  ['Magnific Spaces', 'Work on one canvas together, save it for the team. Agents can run what’s saved.', ['agent']],
  ['Figma Weave', 'Relight, mask and extend, right beside making. For teams already in Figma.', ['figma']]];
function tools(el) {
  const want = new Set();
  el.innerHTML = `<section class="wh-hero is-low" data-theme="yellow"><h1 class="t-shout" tabindex="-1">If not ComfyUI, then what?</h1>${critter('bird-turn')}</section><div class="a-page vs"><p class="t-head vs-line">Sometimes the answer is ComfyUI.</p><p class="t-title" data-sum role="status"></p><div class="wh-pick is-wide" role="group" aria-label="What you need">${NEED.map(([k, n]) => `<button type="button" data-need="${k}" aria-pressed="false">${n}</button>`).join('')}</div><div class="vs-tools"></div><p class="t-body vs-note">From our own guide, October 2026. <a href="https://sloosh.ai/alternatives/comfyui-alternatives" target="_blank" rel="noopener">See where it comes from</a>.</p><div class="vs-go">${button('add', 'Open a new space', { href: '#new-space' })}</div></div>`;
  const draw = () => { const l = TOOLS.map(t => [...t, t[2].filter(x => want.has(x)).length]).sort((a, b) => b[3] - a[3]), top = l[0][3]; $('[data-sum]', el).textContent = !want.size ? 'Press what you need.' : `Start with ${l.filter(t => t[3] === top).map(t => t[0]).join(' or ')}.`; $$('[data-need]', el).forEach(b => b.setAttribute('aria-pressed', want.has(b.dataset.need))); $('.vs-tools', el).innerHTML = l.map(([n, t, , c]) => `<article${want.size && c < top ? ' data-off' : ''}><h2 class="t-head">${n}</h2><p>${t}</p></article>`).join(''); };
  el.addEventListener('click', e => { const b = e.target.closest('[data-need]'); if (b) { const k = b.dataset.need; want.has(k) ? want.delete(k) : want.add(k); draw(); } }); draw(); return yellow(el, '.wh-hero');
}
