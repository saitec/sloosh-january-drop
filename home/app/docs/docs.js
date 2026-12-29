/* The docs: a front page that asks what you want to do, and one layout for every page behind it. */
import { $, $$, esc, icon, button, critter, copy, toast, store, calm, dialog } from '../../js/lib.js';
import * as S from '../state.js';
import { empty, press } from '../ui.js';
import { NAV, PAGES, LESSONS, MOVED, lessons, lesson, pageAt, file } from './data/nav.js';
import { draw, heads, slug, markdown } from './text.js';
import { find, mark, near } from './find.js';

const to = p => '#docs/' + p, done = () => store.get('learned', {}), offline = () => S.sim() === 'offline' || navigator.onLine === false;
const go = h => { location.hash = h; };
export const loading = () => `<div class="a-page dc-wait" aria-busy="true" aria-label="Loading"><h1 class="vh" tabindex="-1">Loading</h1><div data-slot="skeleton"></div><div data-slot="skeleton"></div><div data-slot="skeleton"></div></div>`;

export function render(el, arg) {
  arg = arg.replace(/\/$/, '').replace(/\.md$/, ''); if (MOVED[arg]) { location.replace(to(MOVED[arg])); return; }
  if (S.sim() === 'loading') { el.innerHTML = loading(); return; }
  if (!arg) return front(el); const p = pageAt(arg); if (!p || S.sim() === 'lost') return lost(el, arg);
  if (arg === 'learn') return learn(el); return page(el, p);
}

/* ---- search: a box and a list that answer to the keyboard together ---- */
export function searcher(box, input, { rest = () => '', change = () => {} } = {}) {
  let at = -1, turn = 0; const rows = () => $$('a[role=option]', box), aim = n => { const l = rows(); if (!l.length) return; at = (n + l.length) % l.length; l.forEach((a, i) => a.setAttribute('aria-selected', i === at)); l[at].scrollIntoView({ block: 'nearest' }); input.setAttribute('aria-activedescendant', l[at].id); };
  const run = async () => {
    const q = input.value.trim(), me = ++turn; change(q); at = -1; input.removeAttribute('aria-activedescendant'); if (!q) { box.innerHTML = rest(); return; }
    const { ws, list } = await find(q); if (me !== turn) return;
    box.innerHTML = list.length ? `<p class="vh" role="status">${list.length} found</p><div class="dc-found" role="listbox" id="found" aria-label="Pages">${list.map((p, i) => `<a role="option" id="f${i}" aria-selected="false" href="${to(p.path)}${p.at ? '?h=' + p.at : ''}"><b class="t-title">${mark(p.name, ws)}</b><span>${mark(p.text.length > 150 ? p.text.slice(0, 147) + '…' : p.text, ws)}</span><small>${p.lesson ? 'Tutorial' : esc(p.group)}${p.where ? ` · ${esc(p.where)}` : ''}</small></a>`).join('')}</div>`
      : `<div class="dc-none" role="status">${critter('mouse-shy')}<div><h2 class="t-head">Nothing for “${esc(q)}”.</h2><p class="t-body">Try fewer words. Or ask a person.</p><div class="duo">${button('mail', 'Ask a person', { href: '#docs/support?ask=' + encodeURIComponent(q) })}${button('x', 'Clear it', { act: 'clear', variant: 'secondary' })}</div></div></div>`;
    if (list.length) aim(0);
  };
  input.addEventListener('input', run);
  input.addEventListener('keydown', e => { if (e.key === 'ArrowDown') { e.preventDefault(); aim(at + 1); } else if (e.key === 'ArrowUp') { e.preventDefault(); aim(at - 1); } else if (e.key === 'Enter') { e.preventDefault(); (rows()[at] || rows()[0])?.click(); } else if (e.key === 'Escape' && input.value) { e.preventDefault(); e.stopPropagation(); input.value = ''; run(); } });
  box.addEventListener('click', e => { if (e.target.closest('[data-act=clear]')) { input.value = ''; run(); input.focus(); } });
  run(); return run;
}
const box = (id, hint, cls = '') => `<label class="dc-q ${cls}" for="${id}"><span class="vh">Search the docs</span>${icon('search')}<input id="${id}" type="search" role="combobox" aria-expanded="true" aria-controls="found" autocomplete="off" spellcheck="false" enterkeyhint="go" placeholder="${hint}"></label>`;
const seek = () => { const d = dialog(`${box('dq2', 'Search the docs')}<div class="dc-seek"></div>`, { theme: 'dark', kind: 'dc-find', label: 'Search the docs' }), i = $('input', d); searcher($('.dc-seek', d), i, { rest: () => `<div class="dc-found">${['first-generation', 'references', 'plans-and-credits', 'mcp'].map(k => pageAt(k)).map(p => `<a href="${to(p.path)}"><b class="t-title">${p.name}</b><span>${p.line}</span></a>`).join('')}</div>` }); i.focus(); };

/* ---- the front ---- */
const JOBS = [['Make a picture', 'first-generation'], ['Make a film', 'video-prompts'], ['Keep my product the same', 'references'], ['Make someone who comes back', 'ai-influencer'], ['Run a Space', 'spaces'], ['Wire my own', 'new-space'], ['Connect my agent', 'mcp'], ['Bring my team', 'workspace'], ['See what it costs', 'plans-and-credits'], ['Fix something', 'support']];
function front(el) {
  const d = done(), n = lessons.filter(l => d[l.k]?.done).length, next = lessons.find(l => !d[l.k]?.done) || lessons[0];
  el.innerHTML = `<section class="dc-hero" data-theme="yellow"><h1 class="t-shout" tabindex="-1">What do you want to do?</h1>${critter('dog-down')}${box('dq', 'Keep my product the same', 'is-big')}</section>
  <div class="a-page"><div data-res></div><div data-rest>${offline() ? kept() : ''}
    <nav class="dc-jobs" aria-label="Things people come here for">${JOBS.map(([t, p]) => `<a href="${to(p)}">${t}</a>`).join('')}</nav>
    <section class="dc-learn"><a class="pic" href="${to(next.path)}" aria-label="${next.name}"><img src="media/${next.pic}.webp" alt=""></a><div><h2 class="t-head">${n ? n === lessons.length ? 'You did all of them.' : `${n} down. ${lessons.length - n} to go.` : 'Learn by making one.'}</h2><p class="t-title">${n === lessons.length ? 'Go teach someone.' : `${next.name}, ${next.min} minutes.`}</p>${bar(n)}<div class="duo">${button('next', n ? 'Carry on' : 'Start the first one', { href: to(next.path) })}${button('cap', 'See all of them', { href: to('learn'), variant: 'secondary' })}</div></div></section>
    <section class="dc-all"><h2 class="t-head">Every page</h2><div>${NAV.map(([g, l]) => `<div><h3 class="t-title">${g}</h3>${l.map(([p, name]) => `<a href="${to(p)}">${name}</a>`).join('')}</div>`).join('')}</div></section></div></div>`;
  const i = $('#dq', el), rest = $('[data-rest]', el), res = $('[data-res]', el);
  searcher(res, i, { change: q => { rest.hidden = !!q; el.toggleAttribute('data-found', !!q); } });
  const q = S.flag('q') || (S.sim() === 'empty' ? 'zeppelin' : ''); if (q) { i.value = q; i.dispatchEvent(new Event('input')); } else if (innerWidth > 860) setTimeout(() => i.focus({ preventScroll: true }), 60);
  return yellow(el, '.dc-hero');
}
const bar = n => `<div class="dc-bar" role="progressbar" aria-label="Tutorials done" aria-valuemin="0" aria-valuemax="${lessons.length}" aria-valuenow="${n}">${lessons.map((_, i) => `<i${i < n ? ' data-on' : ''}></i>`).join('')}</div>`;
const kept = () => `<p class="dc-kept" role="status"><b>You’re offline.</b> This is the copy we kept.</p>`;
/* the header turns yellow while the yellow block is under it */
export function yellow(el, sel) { const t = $(sel, el), root = document.documentElement; if (!t || !window.IntersectionObserver) return; const io = new IntersectionObserver(e => root.classList.toggle('on-yellow', e.at(-1).isIntersecting), { rootMargin: '-10px 0px -90% 0px' }); io.observe(t); return () => { io.disconnect(); root.classList.remove('on-yellow'); }; }

function lost(el, arg) {
  const l = near(arg || 'x'); el.innerHTML = `<div class="a-page"><div class="dc-lost" data-theme="yellow">${critter('squirrel')}<div><h1 class="t-shout" tabindex="-1">Not here.</h1><p class="t-title">Did you mean one of these?</p></div></div><nav class="dc-found" aria-label="Close to it">${l.map(p => `<a href="${to(p.path)}"><b class="t-title">${p.name}</b><span>${p.line}</span></a>`).join('')}</nav><p class="dc-go">${button('search', 'Search the docs', { act: 'seek' })}</p></div>`;
  el.onclick = e => { if (e.target.closest('[data-act=seek]')) seek(); };
}

/* ---- tutorials ---- */
const LEVEL = ['', 'Easy', 'Some practice', 'Harder'];
const START_LESSONS = [['Your first picture', 'first-generation'], ['Your first film', 'video-prompts'], ['Run a Space', 'spaces'], ['Tag a thing with @', 'tagging'], ['Read the price first', 'plans-and-credits'], ['Connect your agent', 'mcp']];
function learn(el) {
  const show = () => { const d = done(), n = lessons.filter(l => d[l.k]?.done).length;
    el.innerHTML = `<div class="a-page dc-lessons"><header><h1 class="t-shout" tabindex="-1">${n === lessons.length ? 'All done.' : n ? `${n} of ${lessons.length}.` : 'Learn by doing.'}</h1>${bar(n)}</header>
    <section><h2 class="t-title">Never been here</h2><nav class="dc-jobs is-small">${START_LESSONS.map(([t, p]) => `<a href="${to(p)}">${t}</a>`).join('')}</nav></section>
    ${LESSONS.map(([g, l]) => `<section><h2 class="t-title">${g}</h2><div class="dc-ls">${l.map(([k]) => { const x = lesson(k), s = d[k]; return `<a href="${to(x.path)}"${s?.done ? ' data-done' : ''}><span class="pic"><img src="media/${x.pic}.webp" alt="" loading="lazy"></span><b>${x.name}</b><span>${x.line}</span><small>${s?.done ? 'Done' : s?.steps?.length ? `${s.steps.length} steps in` : `${x.min} min. ${LEVEL[x.level]}`}</small></a>`; }).join('')}</div></section>`).join('')}
    ${n ? `<p class="dc-go">${button('again', 'Start over', { act: 'over', variant: 'secondary' })}</p>` : ''}</div>`; };
  show(); el.onclick = e => { if (!e.target.closest('[data-act=over]')) return; const was = done(); store.set('learned', {}); show(); toast('Back to the start.', ['Undo', () => { store.set('learned', was); if (el.isConnected) show(); }]); };
}

/* ---- one page ---- */
function page(el, p) {
  const bin = []; let gone = false; el.innerHTML = loading();
  file(p.file).then(async all => {
    if (gone) return; const b = all[p.path], i = PAGES.indexOf(p), prev = PAGES[i - 1], next = PAGES[i + 1], hs = heads(b), x = p.lesson, md = markdown(p.name, p.line, b); let agent = S.flag('view') === 'agent';
    el.innerHTML = `<div class="a-page dc"><nav class="dc-nav" aria-label="Docs"><button type="button" class="dc-open" data-act="seek">${icon('search')}<span>Search</span><kbd data-slot="kbd">K</kbd></button>${NAV.map(([g, l]) => `<details${g === p.group ? ' open' : ''}><summary>${g}</summary>${l.map(([k, n]) => `<a href="${to(k)}"${k === p.path || x && k === 'learn' ? ' aria-current="page"' : ''}>${n}</a>`).join('')}</details>`).join('')}</nav>
    <article class="dc-a">${offline() ? kept() : ''}<header>${x ? `<a class="dc-up" href="#docs/learn">${icon('back')}<span>All the tutorials</span></a>` : ''}<h1 class="t-head" tabindex="-1">${p.name}</h1><p class="dc-line">${p.line}</p>
      <div class="dc-act"><div data-slot="toggle-group" role="group" aria-label="Written for">${[['page', 'For you'], ['agent', 'For your agent']].map(([k, n]) => `<button type="button" data-slot="toggle-group-item" data-view="${k}" aria-pressed="${agent === (k === 'agent')}" data-state="${agent === (k === 'agent') ? 'on' : 'off'}">${n}</button>`).join('')}</div>${button('copy', 'Copy this page', { act: 'md', size: 'default', variant: 'ghost' })}</div></header>
      <div class="dc-b" data-body></div>
      <footer class="dc-end"><div class="dc-use" data-use aria-live="polite"></div><nav aria-label="More pages">${prev ? `<a href="${to(prev.path)}">${icon('back')}<b class="t-title">${prev.name}</b></a>` : '<span></span>'}${next ? `<a href="${to(next.path)}"><b class="t-title">${next.name}</b>${icon('next')}</a>` : ''}</nav></footer></article>
    <aside class="dc-toc"${hs.length > 1 ? '' : ' hidden'}><nav aria-label="On this page">${hs.map(h => `<a href="${to(p.path)}?h=${slug(h)}" data-h="${slug(h)}">${esc(h)}</a>`).join('')}</nav></aside></div>`;
    const body = $('[data-body]', el);
    const fill = async () => {
      if (agent) { body.innerHTML = `<div data-slot="code-block" class="dc-md"><div data-slot="code-block-header"><span data-slot="code-block-title">${p.path.split('/').at(-1)}.md</span>${button('copy', 'Copy', { act: 'md', size: 'sm' })}</div><pre data-slot="code-block-content" tabindex="0" aria-label="This page as plain text">${esc(md)}</pre></div>`; return; }
      body.innerHTML = p.path === 'support' ? '' : draw(b, !!x);
      if (x) lessonKeys(body, x, bin, next); if (p.path === 'support') (await import('./support.js')).show(body, b);
      const ds = $$('[data-demo]', body); if (ds.length) { const { DEMOS } = await import('./demos.js'); if (gone) return; for (const d of ds) { const end = DEMOS[d.dataset.demo]?.(d); if (end) bin.push(end); } if (body.querySelector('[data-demo] [data-variant=default]')) $$('.dc-go [data-slot=button]', body).forEach(b => { b.dataset.variant = 'secondary'; }); }
    };
    const show = h => { const t = document.getElementById(h); if (!t) return; t.scrollIntoView({ behavior: calm.matches ? 'instant' : 'smooth', block: 'start' }); };
    await fill(); if (gone) return; useful($('[data-use]', el), p.path);
    if (S.flag('h')) setTimeout(() => document.getElementById(S.flag('h'))?.scrollIntoView({ block: 'start' }), 60);
    el.addEventListener('click', e => {
      const t = e.target, a = t.closest('[data-act]')?.dataset.act, h = t.closest('[data-h]');
      if (h) { e.preventDefault(); e.stopPropagation(); if (agent) { agent = false; press(el, 'view', 'page'); fill().then(() => show(h.dataset.h)); } else show(h.dataset.h); return; }
      if (a === 'seek') seek(); if (a === 'md') copy(md, 'Copied. Paste it to your agent.');
      const l = t.closest('[data-link]'); if (l) copy(`${location.href.split('#')[0]}${to(p.path)}?h=${l.dataset.link}`, 'Link copied.');
      const c = t.closest('[data-copy]'); if (c) copy(c.closest('[data-slot=code-block]').querySelector('pre').textContent);
      const v = t.closest('[data-view]'); if (v) { agent = v.dataset.view === 'agent'; press(el, 'view', v.dataset.view); fill(); }
      const tab = t.closest('[role=tab]'); if (tab?.closest('[data-tabs]')) pickTab(tab);
    }, true);
    el.addEventListener('keydown', e => { const tab = e.target.closest?.('[data-tabs] [role=tab]'), d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (tab && d) { e.preventDefault(); const l = $$('[role=tab]', tab.parentElement), n = l[(l.indexOf(tab) + d + l.length) % l.length]; pickTab(n); n.focus(); } });
    /* the list on the right knows where you are */
    const links = $$('.dc-toc a', el), spy = () => { let on = links[0]; for (const a of links) { const h = document.getElementById(a.dataset.h); if (h && h.getBoundingClientRect().top < 150) on = a; } if (innerHeight + scrollY > document.documentElement.scrollHeight - 4) on = links.at(-1); links.forEach(a => a === on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); }; spy(); addEventListener('scroll', spy, { passive: true }); bin.push(() => removeEventListener('scroll', spy));
    if (innerWidth <= 860) $$('.dc-nav details', el).forEach(d => { d.open = false; });
  }).catch(e => { console.error(e); if (!gone) el.innerHTML = `<div class="a-page">${empty('cat-wow', 'That page would not open.', button('again', 'Try again', { act: 'reload' }))}</div>`; el.onclick = e => { if (e.target.closest('[data-act=reload]')) location.reload(); }; });
  const key = e => { if ((e.metaKey || e.ctrlKey || !/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) && e.key.toLowerCase() === 'k' && !$('dialog[open]')) { e.preventDefault(); seek(); } }; addEventListener('keydown', key); bin.push(() => removeEventListener('keydown', key));
  return () => { gone = true; bin.forEach(f => typeof f === 'function' && f()); };
}
const pickTab = t => { const w = t.closest('[data-tabs]'); $$(':scope>[role=tablist] [role=tab]', w).forEach(x => { const on = x === t; x.setAttribute('aria-selected', on); x.dataset.state = on ? 'active' : 'inactive'; x.tabIndex = on ? 0 : -1; $('#' + x.getAttribute('aria-controls'), w).hidden = !on; }); };

/* ticking steps off. It is remembered, and the last one finishes the tutorial. */
function lessonKeys(body, x, bin, next) {
  const all = $$('[data-step]', body), end = document.createElement('div'); end.className = 'dc-won'; end.setAttribute('aria-live', 'polite'); body.append(end);
  const draw = () => { const s = done()[x.k] || { steps: [] }; all.forEach(b => { const on = s.steps.includes(+b.dataset.step); b.setAttribute('aria-checked', on); }); end.innerHTML = s.done ? `<div data-theme="yellow">${critter('cat-up')}<div><h2 class="t-head">You made that.</h2><div class="duo">${button('next', next?.lesson ? `Next: ${next.name}` : 'All the tutorials', { href: to(next?.lesson ? next.path : 'learn') })}${button('add', 'Open a new space', { href: '#new-space', variant: 'secondary' })}</div></div></div>` : `<p class="t-title">${s.steps.length ? `${s.steps.length} of ${all.length}. Keep going.` : 'Tick each step as you go.'}</p>`; };
  body.addEventListener('click', e => { const b = !e.target.closest('a') && e.target.closest('.dc-s[data-tick] li')?.querySelector('[data-step]'); if (!b) return; const d = done(), s = d[x.k] || { steps: [] }, n = +b.dataset.step; s.steps = s.steps.includes(n) ? s.steps.filter(y => y !== n) : [...s.steps, n]; s.done = s.steps.length === all.length; store.set('learned', { ...d, [x.k]: s }); draw(); });
  draw();
}
/* was it any use */
const WHY = ['Too long', 'Out of date', 'Didn’t cover it', 'Hard to understand'];
function useful(box, path) {
  const show = () => { const u = store.get('useful', {})[path];
    box.innerHTML = !u ? `<b class="t-title">Any use?</b><div>${button('check', 'Yes', { attrs: 'data-u="yes"', variant: 'secondary' })}${button('x', 'No', { attrs: 'data-u="no"', variant: 'secondary' })}</div>`
      : u.v === 'yes' ? `<b class="t-title">Good. Go make it.</b><div>${button('undo', 'Change that', { attrs: 'data-u=""', variant: 'ghost' })}</div>`
      : u.sent ? `<b class="t-title">Thanks. We’ll fix it.</b><div>${button('undo', 'Change that', { attrs: 'data-u=""', variant: 'ghost' })}</div>`
      : `<form><b class="t-title">What went wrong?</b><div class="dc-why" role="group" aria-label="Reasons">${WHY.map(w => `<button type="button" data-slot="toggle" data-variant="outline" aria-pressed="false" data-state="off" data-w="${w}">${w}</button>`).join('')}</div><textarea data-slot="textarea" rows="2" aria-label="What went wrong" placeholder="What were you looking for?"></textarea><p data-slot="field-error" role="status"></p><button data-slot="button" data-size="lg" data-variant="secondary">${icon('mail')}<span>Send it</span></button></form>`; };
  const put = v => { store.set('useful', { ...store.get('useful', {}), [path]: v }); show(); };
  box.addEventListener('click', e => { const u = e.target.closest('[data-u]'), w = e.target.closest('[data-w]'); if (u) put(u.dataset.u ? { v: u.dataset.u } : null); if (w) { const on = w.getAttribute('aria-pressed') !== 'true'; w.setAttribute('aria-pressed', on); w.dataset.state = on ? 'on' : 'off'; } });
  box.addEventListener('submit', e => { e.preventDefault(); const why = $$('[data-w][aria-pressed=true]', box).map(b => b.dataset.w), t = $('textarea', box).value.trim(); if (!why.length && !t) { $('[data-slot=field-error]', box).textContent = 'Pick one, or tell us.'; return; } put({ v: 'no', why, t, sent: 1 }); });
  show();
}
