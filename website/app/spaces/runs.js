/* Everything you ran, by day, and one run on its own page. */
import { $, $$, esc, icon, button, round, credits } from '../../js/lib.js';
import { empty, picks, press, menu, head, S } from '../ui.js';
import * as R from './engine.js';
import { find, thing } from './data.js';
import { mount, share, WORD } from './panel.js';
import { thumbs, what } from './open.js';
import { agentBy } from '../../js/agent.js';
import * as G from '../../js/go.js';
const day = at => { const a = new Date(at), b = new Date(), n = Math.round((new Date(b.getFullYear(), b.getMonth(), b.getDate()) - new Date(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5); return n < 1 ? 'Today' : n === 1 ? 'Yesterday' : a.toLocaleDateString('en-GB', n < 7 ? { weekday: 'long' } : { day: 'numeric', month: 'long' }); };
const hour = at => new Date(at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
const SHOW = [['', 'All'], ['on', 'Making'], ['yes', 'Needs you'], ['done', 'Done'], ['bad', 'Broke']], FIT = { on: r => R.live(r), yes: r => r.state === 'asking', done: r => ['done', 'partial'].includes(r.state), bad: r => ['failed', 'stopped'].includes(r.state) };
/* Ideas made with one press live in S.jobs(), not in the engine. Same rows, their own links and words. */
const ideas = () => S.jobs().filter(j => j.key), back = j => j.cost && ['failed', 'stopped'].includes(j.state), IFIT = { on: S.isLive, yes: j => j.note === 'short', done: j => j.state === 'done', bad: j => ['failed', 'stopped'].includes(j.state) };
const jrow = j => { const t = esc(j.title), open = j.state === 'done' && S.allItems().some(i => i.id === j.made[0] && !i.bin); return `<li data-job="${j.id}" data-state="${j.state}"><a href="${open ? '#library?open=' + j.made[0] : '#space/' + j.key}"><span class="sp-th"><img src="${j.src}" alt="" style="aspect-ratio:${j.make.r || 1}"></span><span class="n"><b>${t}</b><small>${j.route === 'chat' ? `From ${agentBy(j.agent).name}` : 'Made here'}</small></span></a><span class="s">${j.state === 'making' ? `<span class="p" style="--p:${Math.round(j.p * 100)}%"></span>` : ''}<b>${j.state === 'sent' ? `In ${agentBy(j.agent).name}` : WORD[j.state]}</b><small>${hour(j.at)}</small></span><span class="c">${j.cost ? credits(j.paid) : 'Free'}${back(j) ? '<small>All came back</small>' : ''}</span>${round('again', `Make ${t} again`, 'j-again', S.isLive(j) ? 'disabled' : '')}${round('more', 'More', 'j-more')}</li>`; };
const door = line => `<div class="a-stage">${empty('cat-up', line, button('', 'Sign in', { act: 'door' }))}</div>`;

export function list(el) {
  if (!S.signedIn()) { el.innerHTML = door('Your pictures live here.'); const off = S.on('user', () => el.isConnected && list(el)); return off; }
  let show = S.flag('show') || '', q = S.flag('q') || ''; const sim = S.sim();
  el.innerHTML = `<div class="a-page sp-runs">${head('Runs')}<div class="a-bar">${picks(SHOW, show, 'show', 'Show')}<label class="sp-find is-small end">${icon('search')}<input type="search" value="${esc(q)}" placeholder="Find a run" aria-label="Find a run" autocomplete="off"></label></div><div class="sp-days" aria-live="off"></div></div>`; const box = $('.sp-days', el);
  const row = r => `<li data-id="${r.id}" data-state="${r.state}"><a href="#run/${r.id}">${thumbs(r)}<span class="n"><b>${esc(find(r.k).name)}</b><small>${esc(r.rows ? `${r.rows.length} products` : what(r))}</small></span></a><span class="s">${R.live(r) ? `<span class="p" style="--p:${Math.round(R.part(r) * 100)}%"></span>` : ''}<b>${WORD[r.state]}</b><small>${hour(r.at)}</small></span><span class="c">${credits(r.cost - r.back)}${r.back ? '<small>Rest came back</small>' : ''}</span>${round('again', `Run ${esc(find(r.k).name)} again`, 'l-again', R.open(r) ? 'disabled' : '')}${round('more', 'More', 'l-more')}</li>`;
  let key = '';
  const draw = force => {
    if (sim === 'loading') { box.innerHTML = Array.from({ length: 5 }, () => '<div data-slot="skeleton" style="height:84px;margin-bottom:10px;border-radius:18px"></div>').join(''); return; }
    const l = sim === 'empty' ? [] : R.runs().filter(r => (!show || FIT[show](r)) && `${find(r.k).name} ${what(r)}`.toLowerCase().includes(q.toLowerCase()));
    if (sim !== 'empty') l.push(...ideas().filter(j => (!show || IFIT[show](j)) && j.title.toLowerCase().includes(q.toLowerCase()))); l.sort((a, b) => b.at - a.at);
    const k = l.map(r => r.id + r.state).join(); if (!force && k === key) { l.filter(r => r.key || R.live(r)).forEach(r => $(`[data-id="${r.id}"] .p,[data-job="${r.id}"] .p`, box)?.style.setProperty('--p', Math.round((r.key ? r.p : R.part(r)) * 100) + '%')); return; } key = k;
    if (!l.length) { box.innerHTML = `<div class="a-stage">${show || q ? empty('cat-shy', { on: 'Nothing on the stove.', yes: 'Nobody needs you. Enjoy it.', bad: 'Nothing broke. Look at you.' }[show] || 'No run like that.', button('eye', 'See all runs', { act: 'l-all' })) : empty('hen', 'Nothing cooking.', button('eye', 'Pick a Space', { href: '#spaces' }))}</div>`; return; }
    const days = new Map(); l.forEach(r => (days.get(day(r.at)) || days.set(day(r.at), []).get(day(r.at))).push(r));
    box.innerHTML = [...days].map(([d, rs]) => `<section><header><h2 class="t-head">${d}</h2><p class="t-body">${credits(rs.reduce((n, r) => n + (r.key ? r.paid : r.cost - r.back), 0))}</p></header><ol>${rs.map(r => r.key ? jrow(r) : row(r)).join('')}</ol></section>`).join('');
  };
  const set = () => { const p = new URLSearchParams({ ...(show && { show }), ...(q && { q }) }); history.replaceState(null, '', '#runs' + (p.size ? '?' + p : '')); draw(true); };
  el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.show != null) { show = b.dataset.show; press(el, 'show', show); set(); } const r = R.get(b.closest('[data-id]')?.dataset.id), a = b.dataset.act; if (a === 'l-all') { show = q = ''; $('.sp-find input', el).value = ''; press(el, 'show', ''); set(); } if (a === 'l-again') { const n = R.again(r); if (n) location.hash = 'run/' + n.id; }
    const j = a?.startsWith('j-') && S.job(b.closest('[data-job]').dataset.job); if (j && a === 'j-again') return G.act(j.state === 'done' ? 'another' : 'again', j);
    if (j) return menu(b, [['eye', 'Open the idea', () => { location.hash = 'space/' + j.key; }], ...(S.isLive(j) ? S.say(j).acts.filter(x => x.act !== 'credits').map(x => [x.act === 'here' ? 'wand' : 'x', x.text, () => G.act(x.act, j)]) : [['bin', 'Remove', () => S.forget(j.id)]])]);
    if (a === 'l-more') menu(b, [['pen', 'Use again with changes', () => { location.hash = `spaces/open/${r.k}?from=${r.id}`; }], ['done', 'partial'].includes(r.state) && ['share', 'Share', () => share(r)], R.open(r) && ['stop', 'Stop', () => R.stop(r)], ['eye', 'Open the Space', () => { location.hash = 'spaces/open/' + r.k; }], !R.open(r) && ['bin', 'Remove', () => R.drop(r.id)]].filter(Boolean)); });
  $('.sp-find input', el).addEventListener('input', e => { q = e.target.value.trim(); set(); }); draw(true); const offs = [R.on(() => draw()), S.on('jobs', () => draw())]; return () => offs.forEach(f => f());
}

/* what was filled in, as plain rows */
export const gave = r => { const s = find(r.k); return s.fields.map(f => { const v = r.vals[f.id]; if (r.rows && (f.type === 'pic' || f.id === s.many && f.type === 'text' || f.id === 'count')) return ''; if (v === '' || v == null || (Array.isArray(v) && !v.length)) return ''; const o = f.opts?.find?.(x => x.k === v), pics = f.type === 'pics' ? v : f.type === 'pic' || f.type === 'film' ? [v] : null;
  return `<div><dt>${f.label}</dt><dd>${pics ? pics.map(p => p.src ? `<img src="${p.src}" alt="${esc(p.title || '')}">` : esc(p.title || 'A film')).join('') : o ? `<img src="${thing(o.m).src}" alt=""> ${o.n}` : f.type === 'switch' ? (v ? 'Yes' : 'No') : f.type === 'colour' ? `<i style="background:${esc(v)}"></i>` : f.type === 'date' ? new Date(v + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }) : esc(v)}</dd></div>`; }).join(''); };

export function one(el, id) {
  const sim = S.sim(); if (!S.signedIn()) { el.innerHTML = door('This run is private.'); return S.on('user', () => el.isConnected && one(el, id)); }
  const r = id === 'demo' ? R.demo(sim) || R.demo('done') : R.get(id);
  if (!r) { el.innerHTML = `<div class="a-stage">${empty('squirrel', 'That one is gone.', button('eye', 'See your runs', { href: '#runs' }))}</div>`; return; }
  if (sim === 'loading') { el.innerHTML = `<div class="sp"><aside class="sp-a"><div class="sp-top"><a class="a-back" href="#runs" aria-label="All runs">${icon('back')}</a><h1 class="t-title" tabindex="-1">Loading</h1></div></aside><section class="sp-b"><div data-slot="skeleton" style="height:60svh;margin-top:24px"></div></section></div>`; return; }
  const s = find(r.k); el.innerHTML = `<div class="sp is-run"><aside class="sp-a"><div class="sp-top"><a class="a-back" href="#runs" aria-label="All runs">${icon('back')}</a><h1 class="t-title" tabindex="-1">${esc(s.name)}</h1></div><div class="sp-form"><dl class="sp-gave">${gave(r)}</dl></div><p class="sp-cost"></p></aside><section class="sp-b"><div class="sp-run"></div></section></div>`;
  const cost = () => { const h = `<span>${day(r.at)}, ${hour(r.at)}</span>${credits(r.cost - r.back)}`; const c = $('.sp-cost', el); if (c.innerHTML !== h) c.innerHTML = h; }; cost();
  const off = R.on(x => x.id === r.id && cost()), stop = mount($('.sp-run', el), r.id, {}); return () => { off(); stop(); };
}
