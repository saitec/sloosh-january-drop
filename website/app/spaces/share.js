/* What someone without an account sees when they are sent a link. */
import { $, $$, esc, button, calm, copy } from '../../js/lib.js';
import { empty, S } from '../ui.js';
import * as R from './engine.js';
import { find } from './data.js';
import { look } from './panel.js';
import { gave } from './runs.js';
import { throughDoor } from './open.js';
const shut = (who, line, more = '') => `<div class="a-stage" data-theme="yellow">${empty(who, line, button('eye', 'See the work', { href: '#home' }), more)}</div>`;
export function render(el, arg) {
  let [kind, id = ''] = arg.split('/'), i = 0; const sim = S.sim(); if (kind === 'result') { const m = id.match(/^(.*?)-(\d+)$/); if (m) [, id, i] = m; }
  const demo = id === 'demo', r = demo ? R.demo({ result: 'film', set: 'done', run: 'partial' }[kind] || 'done') : R.get(id), x = demo ? { on: true, until: 0 } : R.shareOf(id);
  if (sim === 'expired' || (x.on && x.until && x.until < Date.now())) { el.innerHTML = shut('cat-rest', 'This link fell asleep.', 'Ask whoever sent it for a new one.'); return; }
  if (sim === 'private' || (r && !x.on)) { el.innerHTML = shut('cat-shy', 'This one’s private.'); return; }
  const l = r ? (r.rows || r.outs).filter(o => o.state === 'done').map(o => ({ ...(o.out || o), name: o.name })) : [], o = l[+i] || l[0];
  if (!r || !o || !['result', 'set', 'run'].includes(kind)) { el.innerHTML = shut('squirrel', 'Nothing buried here.'); return; }
  const s = find(r.k), one = kind === 'result', who = S.user()?.name || 'Jules', film = l[0].film;
  el.innerHTML = `<div class="sp-pub${one ? ' is-one' : ''}"><header><h1 class="t-head" tabindex="-1">${who} made ${one ? 'this' : film ? 'these' : `these ${l.length}`}.</h1><p class="t-body">Made with “${esc(s.name)}”.</p><div class="duo">${button('wand', 'Remix it', { act: 'p-remix' })}${button('link', 'Copy the link', { act: 'p-copy', variant: 'secondary' })}</div>${kind === 'run' ? `<dl class="sp-gave">${gave(r)}</dl>` : ''}</header>
    ${one ? `<div class="sp-big" style="--r:${o.r}">${o.film ? `<video src="${o.film}" poster="${o.src}" muted loop playsinline controls aria-label="${esc(s.name)}"></video>` : `<img src="${o.src}" alt="${esc(s.name)}">`}</div>` : `<div class="sp-outs" data-n="${l.length}" style="--sum:${l.reduce((n, y) => n + y.r, 0)}">${l.map((y, n) => `<figure class="sp-o" style="--r:${y.r}"><button type="button" class="pic" data-n="${n}" aria-label="Open ${esc(y.name || `number ${n + 1}`)}">${y.film ? `<video src="${y.film}" poster="${y.src}" muted loop playsinline></video>` : `<img src="${y.src}" alt="">`}</button></figure>`).join('')}</div>`}</div>`;
  if (!calm.matches) $$('video', el).forEach(v => v.play().catch(() => {}));
  el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.act === 'p-remix') throughDoor(() => { location.hash = `spaces/open/${r.k}?from=${r.id}`; }); if (b.dataset.act === 'p-copy') copy(location.href, 'Link copied.'); if (b.dataset.n) look(l[+b.dataset.n], l[+b.dataset.n].name || s.name); });
}
