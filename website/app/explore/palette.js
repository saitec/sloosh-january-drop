/* Search, one for the whole site: ideas first, then places and everything else. The header's icon, / and Ctrl K all open it. */
import { $, $$, esc, icon, dialog, sheet, toast, copy, store } from '../../js/lib.js';
import { open } from '../ui.js';
import * as S from '../state.js';
import { find, PLACES, recent, remember } from './find.js';
import { search, title, DECK, find as idea } from '../../js/spaces.js';
let d = null;
const go = h => () => { location.hash = h.slice(1); };
/* these open on somebody's own things, so a visitor is not offered them */
const OWN = /^#(library|projects|runs|settings|warehouse)/, places = () => PLACES.filter(p => S.signedIn() || !OWN.test(p[1]));
const row = s => ({ g: 'Ideas', t: title(s), img: `media/${s.m}.webp`, f: go('#space/' + s.k) });
const doing = () => [S.signedIn() && ['Open the last thing I made', 'history', 'latest last recent', () => { const i = S.items()[0]; i ? open(i.id).catch(go('#library')) : toast('Nothing yet. Go make something.'); }], ['Copy a link to this page', 'link', 'share url', () => copy(location.href, 'Link copied.')], S.signedIn() && S.jobs().some(S.isLive) && ['Stop everything that is being made', 'stop', 'cancel runs jobs', () => { S.jobs().filter(S.isLive).forEach(j => j.state === 'sent' ? S.heard(j.id, 'no') : S.stop(j.id)); toast('Stopped. Your credits are back.'); }], S.signedIn() && ['Top up credits', 'wand', 'buy more money', go('#pricing')], S.signedIn() && ['Start a project', 'folder', 'new folder', () => { const p = S.addProject('New project'); location.hash = 'project/' + p.id; }], ['Tell us something', 'mail', 'feedback bug broken contact', () => import('../frame.js').then(f => f.tellUs())], S.signedIn() ? ['Sign out', 'back', 'leave log out', () => import('../frame.js').then(f => f.ACTS.bye())] : ['Sign in', 'next', 'log in join start account', () => import('../../js/door.js').then(m => m.openDoor())]].filter(Boolean);
export async function openPalette(start = '') {
  if (d?.open) { d.close(); return; } if ($('dialog[open]')) return; await sheet('../app/explore/explore.css');
  const back = document.activeElement; let list = [], at = -1; /* -1: nothing picked yet, so Enter searches for the words */
  d = dialog(`<div class="x-pal"><label>${icon('search')}<span class="vh">Search ideas, pages and help</span><input id="pq" type="text" role="combobox" aria-expanded="true" aria-controls="pl" aria-autocomplete="list" autocomplete="off" spellcheck="false" placeholder="Search ideas" enterkeyhint="search"><kbd data-slot="kbd">esc</kbd></label><div id="pl" role="listbox" aria-label="Results"></div></div>`, { kind: 'x-palette', label: 'Search', onclose: () => { d = null; if (back?.isConnected) back.focus({ preventScroll: true }); } });
  const i = $('#pq', d), box = $('#pl', d);
  const has = (t, also, w) => w.every(v => `${t} ${also}`.toLowerCase().includes(v));
  const draw = () => {
    const q = i.value.trim(), w = q.toLowerCase().split(/\s+/).filter(Boolean), out = [];
    const spots = places().filter(p => has(p[0], p[3], w)).map(p => ({ g: 'Go', t: p[0], ic: p[2], f: go(p[1]) })), acts = doing().filter(a => has(a[0], a[2], w)).map(a => ({ g: 'Do', t: a[0], ic: a[1], f: a[3] }));
    if (!q) { recent().slice(0, 3).forEach(r => out.push({ g: 'Again', t: r, ic: 'history', f: go('#search/' + encodeURIComponent(r)) })); out.push(...DECK.slice(0, 4).map(k => row(idea(k))), ...spots.slice(0, 7), ...acts); }
    else {
      const ideas = search(q).slice(0, 6); out.push(...ideas.map(s => ({ ...row(s), q })), ...spots.slice(0, 5), ...acts.slice(0, 3));
      const NAME = { look: 'Look', space: 'Space', model: 'Model', person: 'Person', contest: 'Contest', doc: 'Help', mine: 'Yours' }, seen = {};
      for (const x of find(q)) { if (ideas.some(s => x.href === '#space/' + s.k)) continue; seen[x.type] = (seen[x.type] || 0) + 1; if (seen[x.type] > 3) continue; out.push({ g: 'Found', t: x.title, img: x.img || (x.m && `media/${x.m}.webp`), ic: 'search', n: NAME[x.type], f: x.id ? () => open(x.id).catch(go('#library')) : go(x.href), q }); }
      out.push({ g: 'Or', t: `Search for “${q}”`, ic: 'search', f: go('#search/' + encodeURIComponent(q)), q });
    }
    list = out; at = -1; let g = ''; box.innerHTML = out.map((x, n) => `${x.g !== g ? `<b class="g" role="presentation">${g = x.g}</b>` : ''}<div role="option" id="po${n}" data-n="${n}" aria-selected="false">${x.img ? `<img src="${esc(x.img)}" alt="">` : `<i>${icon(x.ic)}</i>`}<span>${esc(x.t)}</span>${x.n ? `<small>${x.n}</small>` : ''}</div>`).join(''); mark();
  };
  const mark = scroll => { $$('[role=option]', box).forEach((o, n) => o.setAttribute('aria-selected', n === at)); at < 0 ? i.removeAttribute('aria-activedescendant') : i.setAttribute('aria-activedescendant', 'po' + at); if (scroll) $('#po' + at, box)?.scrollIntoView({ block: 'nearest' }); };
  const press = n => { const x = list[n]; if (!x) return; if (x.q) remember(x.q); d.close(); x.f(); };
  i.oninput = draw; i.onkeydown = e => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); at = e.key === 'ArrowDown' ? (at + 1) % list.length : at < 1 ? list.length - 1 : at - 1; mark(1); } if (e.key === 'Enter') { e.preventDefault(); const q = i.value.trim(); if (at >= 0) press(at); else if (q) { remember(q); d.close(); go('#search/' + encodeURIComponent(q))(); } } if (e.key === 'Tab') e.preventDefault(); };
  box.onpointermove = e => { const n = e.target.closest('[data-n]')?.dataset.n; if (n != null && +n !== at) { at = +n; mark(); } }; box.onclick = e => { const n = e.target.closest('[data-n]')?.dataset.n; if (n != null) press(+n); };
  i.value = start; draw(); i.focus();
}
