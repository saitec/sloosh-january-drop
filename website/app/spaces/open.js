/* One Space, ready to fill in: the form on the left, the work on the right. */
import { $, $$, esc, icon, button, round, credits, copy, dialog, toast, store, critter, calm } from '../../js/lib.js';
import { agentButton, handOff } from '../../js/agent.js';
import { empty, menu, area, press, picks, hoverFilms, S } from '../ui.js';
import * as D from './data.js';
import * as R from './engine.js';
import { form } from './fields.js';
import { many } from './many.js';
import { mount, look as big } from './panel.js';

const HOUR = 36e5, drafts = new Map();
const load = k => { const m = drafts.get(k); if (m) return m; const d = store.get('draft-' + k, null); if (!d || Date.now() - d.at > HOUR) return null; const clean = v => Array.isArray(v) ? v.filter(x => !(x?.src || '').startsWith('blob:') && !(x?.film || '').startsWith('blob:')) : v?.film?.startsWith?.('blob:') || v?.src?.startsWith?.('blob:') ? '' : v; return { vals: Object.fromEntries(Object.entries(d.vals).map(([a, b]) => [a, clean(b)])), rows: clean(d.rows || []), many: d.many }; };
/* the picker that turns the door into "carry on": it never runs anything */
export function throughDoor(then) { if (S.signedIn()) return then(); import('../../js/door.js').then(d => { d.open(); const el = $('dialog.is-door'); el?.addEventListener('close', () => S.signedIn() && then()); }); }

export function render(el, k) {
  const s = D.find(k); if (!s) { el.innerHTML = `<div class="a-stage" data-theme="yellow">${empty('squirrel', 'That Space moved out.', button('eye', 'See all Spaces', { href: '#spaces' }))}</div>`; return; }
  const sim = S.sim(), old = R.get(S.flag('from')), d = old ? { vals: { ...D.defaults(s), ...structuredClone(old.vals) }, rows: old.rows?.map(({ name, text, src, r }) => ({ name, text, src, r })) || [], many: !!old.rows } : sim === 'filled' || sim === 'guest' || ['failed', 'partial', 'waiting', 'slow'].includes(sim) ? { vals: D.example(s), rows: [], many: false } : sim === 'many' ? { vals: D.example(s), rows: S.flag('rows') === '0' ? [] : R.sampleRows(), many: true } : load(k) || { vals: D.defaults(s), rows: [], many: false };
  if (sim === 'blank') Object.assign(d, { vals: D.defaults(s), rows: [], many: false }); d.vals = { ...D.defaults(s), ...d.vals }; drafts.set(k, d);
  const vals = d.vals, pf = D.pictureField(s), lk = s.fields.find(f => f.type === 'look' || f.type === 'tiles'), offs = []; let tab = S.flag('tab') || 'overview', side = S.flag('tab') || 'form', F, M, panel = null, first = true, shown = 0, saveT;
  const last = R.lastOf(k); let run = R.open(last) ? last.id : '';
  const TABS = [['overview', 'Overview'], lk && ['looks', lk.type === 'look' ? 'Looks' : 'Finishes'], ['made', 'Made with it']].filter(Boolean);
  el.innerHTML = `<div class="sp" data-side="${side}"><aside class="sp-a"><div class="sp-top"><a class="a-back" href="#spaces" aria-label="All Spaces">${icon('back')}</a><h1 class="t-title" tabindex="-1">${esc(s.name)}</h1>${round('heart', 'Keep this Space', 'sp-fav')}</div>
      <nav class="sp-phone" aria-label="Parts of this Space">${[['form', 'Form'], ...TABS.slice(1).map(([a, n]) => [a, a === 'made' ? 'Made' : n])].map(([a, n]) => `<button type="button" data-side="${a}">${n}</button>`).join('')}</nav>
      <div class="sp-form">${s.many ? picks([['one', 'Just one'], ['many', 'Many at once']], d.many ? 'many' : 'one', 'mode', 'How many products') : ''}<div class="sp-many-m"></div><div class="sp-fields"></div><button type="button" class="sp-ours" data-act="sp-ours">${icon('wand')}<span>Fill it in with ours</span></button></div>
      <div class="sp-go" aria-live="polite"></div></aside>
    <section class="sp-b"><header class="sp-bar"><div class="a-tabs" role="tablist" aria-label="About this Space">${TABS.map(([a, n]) => `<button type="button" role="tab" id="t-${a}" data-tab="${a}" aria-controls="sp-pane">${n}</button>`).join('')}</div><div class="sp-tools">${button('plug', 'Use in an agent', { act: 'sp-agent', size: 'default', variant: 'ghost' })}${button('share', 'Share', { act: 'sp-share', size: 'default', variant: 'ghost' })}</div></header><div id="sp-pane" role="tabpanel" tabindex="-1"></div></section></div>`;
  const root = $('.sp', el), pane = $('#sp-pane', el), go = $('.sp-go', el);
  const cost = () => d.many ? (first ? 1 : Math.max(1, d.rows.length)) * D.price(s, { ...vals, count: 1 }) : D.price(s, vals);
  const skip = () => d.many ? [pf.id, s.many, 'count'].filter(x => x !== lk?.id && (x !== s.many || s.fields.find(f => f.id === x)?.type === 'text')) : [];

  /* ---- the form ---- */
  const fields = () => { F?.off(); const b = $('.sp-fields', el); F = form(b, s, vals, { skip: skip(), change: id => { if (id === lk?.id && tab === 'looks') pane2(); sync(); keep(); } }); };
  const keep = () => { clearTimeout(saveT); saveT = setTimeout(() => store.set('draft-' + k, { at: Date.now(), ...d }), 400); };
  const block = () => {
    if (F.busy.size) return { text: 'Wait for your pictures' }; if (sim === 'loading') return { text: `Looks are loading` };
    if (d.many) { if (!d.rows.length) return { text: 'Add your products to make them', rows: 1 }; const i = d.rows.findIndex(r => !r.src); if (i >= 0) return { text: `Add a picture to ${d.rows[i].name || `row ${i + 1}`}`, rows: 1 }; }
    const p = D.problems(s, vals, skip())[0]; return p ? { text: D.blocker(p), id: p.f.id } : null;
  };
  let goKey = ''; const sync = () => {
    const c = cost(), r = R.get(run), b = block(), has = S.credits(), n = credits(c); let h;
    if (R.live(r)) h = button('eye', 'Making it', { act: 'sp-see', variant: 'secondary', end: `<b class="n">${Math.round(R.part(r) * 100)}%</b>` });
    else if (r?.state === 'asking') h = button('hand', 'It needs a yes', { act: 'sp-see' });
    else if (b) h = button(b.rows ? 'grid' : b.id ? 'up' : 'clock', b.text, { act: 'sp-block', variant: 'secondary', end: `<b class="n">${n}</b>`, attrs: 'data-blocked' });
    else if (!S.signedIn()) h = button('next', 'Sign in to make it', { act: 'sp-door', end: `<b class="n">${n}</b>` });
    else h = `${has < c ? `<p class="t-small" role="status">It needs ${credits(c)}. You have ${credits(Math.floor(has))}.</p>` : ''}${button('play', d.many ? (first ? 'Make the first one' : `Make all ${d.rows.length}`) : r ? 'Make another' : 'Make it', { act: 'sp-make', variant: r && tab === 'made' ? 'secondary' : 'default', end: `<b class="n">${n}</b>` })}`;
    if (d.many && d.rows.length && !b && first && !R.open(r)) h = `<p class="t-small">Then ${credits((d.rows.length - 1) * D.price(s, { ...vals, count: 1 }))} for the other ${d.rows.length - 1}.</p>` + h;
    root.toggleAttribute('data-on', R.open(r)); if (h === goKey) return; const f = go.contains(document.activeElement); goKey = h; go.innerHTML = h; if (f) $('button', go)?.focus({ preventScroll: true });
  };
  const mode = v => { d.many = v; if (v && !S.has('pro')) { d.many = false; press($('.sp-form', el), 'mode', 'one'); return S.allow('pro', 'Many at once'); } press($('.sp-form', el), 'mode', v ? 'many' : 'one'); root.toggleAttribute('data-many', v); fields(); if (v) { run = ''; tab = 'overview'; } $('.sp-many-m', el).innerHTML = v ? `<label class="a-sw" for="sp-first"><span>Show me the first one, then ask</span><button type="button" role="switch" id="sp-first" data-slot="switch" aria-checked="${first}" data-state="${first ? 'checked' : 'unchecked'}"><span data-slot="switch-thumb" data-state="${first ? 'checked' : 'unchecked'}"></span></button></label>` : ''; draw(); sync(); keep(); };

  /* ---- the work ---- */
  const outs = [...new Map(D.results(s, {}, 9).map(o => [o.m, o])).values()];
  const more = () => D.SPACES.filter(x => x !== s && x.cats.some(c => s.cats.includes(c))).sort((a, b) => b.cats.filter(c => s.cats.includes(c)).length - a.cats.filter(c => s.cats.includes(c)).length).slice(0, 5);
  const VIEW = {
    overview: () => { const o = outs[shown] || outs[0]; return `<div class="sp-stage${o.r < 1.2 ? ' is-tall' : ''}"><div class="sp-big" style="--r:${o.r}">${o.film ? `<video src="${o.film}" poster="${o.src}" muted loop playsinline aria-label="${esc(s.name)}"></video>` : `<img src="${o.src}" alt="${esc(s.name)}">`}</div>${outs.length > 1 ? `<div class="sp-thumbs" role="group" aria-label="More from it">${outs.map((x, i) => `<button type="button" data-shown="${i}" aria-pressed="${i === shown}" aria-label="Picture ${i + 1}"><img src="${x.src}" alt="" style="aspect-ratio:${x.r}"></button>`).join('')}</div>` : ''}<div class="sp-line"><p class="t-head">${esc(s.line)}</p></div></div>
      <div class="sp-info"><dl><div><dt>You give</dt><dd>${s.fields.filter(f => f.need && f.type !== 'switch').map(f => f.label.replace(/^Your /, 'your ').replace(/^What/, 'what').replace(/^Who/, 'who')).join(', ').replace(/^./, c => c.toUpperCase()) || 'A few words'}</dd></div><div><dt>It does</dt><dd>${D.stepsOf(s).map(x => x.n).join(', ')}</dd></div><div><dt>You get</dt><dd>${s.film ? s.clips ? `${s.clips} films` : 'A film' : 'Pictures'}, from ${credits(s.from)}</dd></div></dl>
      <div class="sp-by"><p class="t-title">${s.by === 'Sloosh' ? 'We made this one.' : `${s.by} made this.`}</p><div class="sp-tools">${s.by === 'Sloosh' ? '' : button('hand', `Jam with ${s.by}`, { act: 'sp-jam', variant: 'secondary' })}${s.look ? button('eye', 'See how it was made', { href: '#space/' + s.k, variant: 'secondary' }) : ''}</div></div>
      <h2 class="t-title sp-more-h">More like it</h2><div class="sp-row">${more().map(x => `<a class="sp-c" style="--r:${x.r}" href="#spaces/open/${x.k}"><span class="pic"><img src="media/${x.m}.webp" alt="" loading="lazy"></span><b>${esc(x.name)}</b></a>`).join('')}</div></div>`; },
    looks: () => sim === 'loading' ? `<div class="sp-looks" aria-busy="true" aria-label="Loading looks">${[.8, 1, .75, 1.3, .6].map(r => `<div data-slot="skeleton" class="sp-o" style="--r:${r}"></div>`).join('')}</div>` : `<div class="sp-looks" role="radiogroup" aria-label="${lk.label}">${lk.opts.map(o => { const t = D.thing(o.m); return `<button type="button" role="radio" class="sp-o" style="--r:${t.r}" data-look="${o.k}" aria-checked="${vals[lk.id] === o.k}"><span class="pic"><img src="${t.src}" alt="">${t.film ? `<video data-hover="${t.film}" muted loop playsinline preload="none"></video>` : ''}</span><b>${o.n}</b></button>`; }).join('')}</div>`,
    made: () => { const mine = R.runs().filter(r => r.k === k && r.id !== run).slice(0, 6); return `${run ? '<div class="sp-run"></div>' : ''}${mine.length ? `<h2 class="t-title sp-h">${run ? 'Earlier' : 'Yours'}</h2><div class="a-rows sp-mine">${mine.map(r => `<a href="#run/${r.id}">${thumbs(r)}<span><b>${r.state === 'done' ? esc(r.rows ? `${r.rows.length} products` : what(r)) : ({ failed: 'Broke', stopped: 'Stopped', partial: 'Mostly done', asking: 'Needs you' })[r.state] || 'Making'}</b><small>${S.since(r.at) === 'Now' ? 'Just now' : S.since(r.at)}</small></span><span class="end">${credits(r.cost - r.back)}</span></a>`).join('')}</div>` : ''}<h2 class="t-title sp-h">From everyone</h2><div class="sp-looks">${outs.map((o, i) => `<button type="button" class="sp-o" style="--r:${o.r}" data-big="${i}" aria-label="Open number ${i + 1}"><span class="pic"><img src="${o.src}" alt="" loading="lazy">${o.film ? `<video data-hover="${o.film}" muted loop playsinline preload="none"></video>` : ''}</span></button>`).join('')}</div>`; }
  };
  const pane2 = () => { panel?.(); panel = null; pane.innerHTML = VIEW[tab](); if (tab === 'made' && run) panel = mount($('.sp-run', pane), run, { again: r => { run = r.id; pane2(); sync(); }, change: () => { side = 'form'; run = ''; draw(); sync(); $('.sp-fields button,.sp-fields input', el)?.focus(); } }); const v = $('.sp-big video', pane); if (v && !calm.matches) v.play().catch(() => {}); };
  const draw = () => {
    M?.off(); M = null; root.dataset.side = side; $$('.sp-phone button', el).forEach(b => b.setAttribute('aria-pressed', b.dataset.side === side)); $$('[role=tab]', el).forEach(b => { const on = b.dataset.tab === tab; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
    root.toggleAttribute('data-rows', d.many && tab === 'overview'); if (d.many && tab === 'overview') { panel?.(); panel = null; pane.innerHTML = ''; const b = document.createElement('div'); pane.append(b); M = many(b, s, d.rows, () => { sync(); keep(); }, opts); } else pane2();
  };
  const opts = { bad: false }, show = t => { tab = t; side = t === 'overview' ? 'form' : t; draw(); sync(); };
  const make = () => { opts.bad = false; const r = R.start({ k, vals: structuredClone(vals), rows: d.many ? structuredClone(d.rows) : null, first: first && d.rows.length > 1, sim }); if (!r) return; run = r.id; show('made'); sync(); if (scrollY > 0) scrollTo({ top: 0, behavior: 'instant' }); };
  const heart = () => { const on = S.favs().includes(k), b = $('[data-act=sp-fav]', el); b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', on ? 'Kept. Let it go' : 'Keep this Space'); };
  const line = `Use Sloosh to run the Space "${s.name}" (${s.k}). Ask me for what it needs. Show me the cost before you run it.`;
  const ACT = {
    'sp-fav': () => { const on = S.fav(k); toast(on ? 'Kept.' : 'Let go.', on ? ['See kept', () => { location.hash = 'spaces?kept=1'; }] : ['Undo', () => { S.fav(k); heart(); }]); heart(); },
    'sp-block': () => { const b = block(); if (!b) return; if (b.rows) { opts.bad = true; if (side !== 'form' || tab !== 'overview') { tab = 'overview'; side = 'form'; } draw(); $('.sp-tab [data-bad] .p,.sp-many-a button', pane)?.focus(); return; } if (!b.id) return toast('Nearly there.'); side = 'form'; root.dataset.side = side; $$('.sp-phone button', el).forEach(x => x.setAttribute('aria-pressed', x.dataset.side === side)); F.bad(D.problems(s, vals, skip()).map(p => p.f.id)); F.go(b.id); },
    'sp-door': () => throughDoor(() => { sync(); toast('You’re in. It’s all still here.'); }),
    'sp-make': make, 'sp-see': () => { show('made'); scrollTo({ top: 0 }); },
    'sp-ours': () => { const was = structuredClone(vals); Object.assign(vals, D.example(s)); fields(); sync(); keep(); toast('Filled in.', ['Undo', () => { Object.assign(vals, was); if (el.isConnected) { fields(); sync(); } }]); },
    'sp-share': () => copy(location.href.split('#')[0] + '#spaces/open/' + k, 'Link copied.'),
    'sp-agent': () => { const x = dialog(`<h2 class="t-head">Say this to your agent.</h2><div class="msg"><pre tabindex="0">${esc(line)}</pre></div><div class="duo">${button('copy', 'Copy it', { act: 'ag-copy' })}<div data-ag></div>${button('plug', 'Connect Sloosh first', { href: '#connect', variant: 'ghost' })}</div>`, { kind: 'a-small sp-ag', theme: 'dark', label: 'Use in an agent' }); $('[data-act=ag-copy]', x).onclick = () => copy(line); agentButton($('[data-ag]', x), { go: a => handOff(a, line, { k }) }); },
    'sp-jam': () => throughDoor(() => { const x = dialog(`<form class="a-ask"><h2 class="t-head">Jam with ${s.by}.</h2>${area('jam', { rows: 4, hint: 'What are you making?', attrs: 'required aria-label="What are you making?"' })}<div class="duo"><button data-slot="button" data-size="lg" data-variant="default">${icon('mail')}<span>Ask ${s.by}</span></button>${button('user', `See ${s.by}’s work`, { href: '#creator/' + s.by.toLowerCase(), variant: 'secondary' })}</div></form>`, { kind: 'a-small', theme: 'dark', label: `Jam with ${s.by}` }); $('#jam', x).focus(); $('form', x).onsubmit = e => { e.preventDefault(); if (!$('#jam', x).value.trim()) return; x.close(); S.push({ text: `You asked ${s.by} to jam.`, go: '#spaces/open/' + k, src: `media/${s.m}.webp` }); toast(`${s.by} has it. Answers land in the bell.`); }; })
  };
  const click = e => {
    const b = e.target.closest('button'); if (!b || !el.contains(b)) return; const a = b.dataset.act; if (ACT[a]) return ACT[a]();
    if (b.dataset.tab) return show(b.dataset.tab); if (b.dataset.side) { side = b.dataset.side; tab = side === 'form' ? 'overview' : side; draw(); sync(); return; }
    if (b.dataset.mode) return mode(b.dataset.mode === 'many'); if (b.id === 'sp-first') { first = !first; b.setAttribute('aria-checked', first); [b, b.firstElementChild].forEach(x => { x.dataset.state = first ? 'checked' : 'unchecked'; }); return sync(); }
    if (b.dataset.shown) { shown = +b.dataset.shown; pane2(); $(`[data-shown="${shown}"]`, pane).focus(); return; }
    if (b.dataset.look) { vals[lk.id] = b.dataset.look; F.draw(lk.id); const y = b.dataset.look; pane2(); sync(); keep(); $(`[data-look="${y}"]`, pane)?.focus({ preventScroll: true }); if (innerWidth < 1000) { side = 'form'; tab = 'overview'; draw(); toast(`${lk.opts.find(o => o.k === y).n}. Good one.`); } return; }
    if (b.dataset.big) return void big(outs[+b.dataset.big], s.name);
  };
  const key = e => { const t = e.target.closest('[role=tab],[data-look]'); if (!t || !/^Arrow/.test(e.key)) return; const l = $$(t.matches('[role=tab]') ? '[role=tab]' : '[data-look]', el), n = l[(l.indexOf(t) + (/Right|Down/.test(e.key) ? 1 : -1) + l.length) % l.length]; e.preventDefault(); if (t.matches('[role=tab]')) { show(n.dataset.tab); $(`[data-tab="${tab}"]`, el).focus(); } else n.focus(); };
  el.addEventListener('click', click); el.addEventListener('keydown', key); hoverFilms(pane);
  offs.push(R.on(r => { if (r.id === run) sync(); }), S.on('user', sync), S.on('credits', sync), () => { clearTimeout(saveT); store.set('draft-' + k, { at: Date.now(), ...d }); F?.off(); M?.off(); panel?.(); el.removeEventListener('click', click); el.removeEventListener('keydown', key); });
  heart(); if (run) { tab = 'made'; side = 'made'; }
  if (d.many && S.has('pro')) mode(true); else { d.many = false; press($('.sp-form', el), 'mode', 'one'); fields(); draw(); sync(); }
  if (S.flag('press') != null) ACT['sp-block']();
  return () => offs.forEach(f => f());
}
/* a few words that tell one run from another */
export const what = r => r.vals.headline || r.vals.dish || r.vals.change || r.vals.name || r.vals.story || D.find(r.k).fields.find(f => f.opts?.[0]?.m)?.opts.find(o => o.k === Object.values(r.vals).find(v => v === o.k))?.n || D.find(r.k).line;
/* up to three small pictures of a run */
export const thumbs = r => { const s = D.find(r.k), l = (r.rows ? r.rows.map(x => x.out || x) : r.outs.filter(o => o.state === 'done')).slice(0, 3); return `<span class="sp-th">${(l.length ? l : [{ src: `media/${s.m}.webp`, r: s.r, dim: 1 }]).map(o => `<img src="${o.src}" alt="" style="aspect-ratio:${o.r || 1}"${o.dim ? ' class="dim"' : ''}>`).join('')}</span>`; };
export { critter };
