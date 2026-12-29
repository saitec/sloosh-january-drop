/* Pick your agent. Copy one message. Done. Then the Warehouse. */
import { $, $$, esc, button, copy, store, log } from './lib.js';
import { AGENTS, mark, agentBy } from './agent.js';
import { WAREHOUSE } from '../data/apps.js';
export const title = () => 'Connect';
export function render(el) {
  let a = agentBy(store.get('agent', 'claude')), done = false;
  el.innerHTML = `<div class="con"><section class="con-a"><h1 class="t-shout" tabindex="-1">Give your agent taste.</h1><div class="picks" role="radiogroup" aria-label="Pick your agent">${AGENTS.map(x => `<button type="button" role="radio" data-k="${x.k}">${mark(x.k)}<span>${x.name}</span></button>`).join('')}</div></section>
    <section class="con-b" data-theme="yellow" aria-live="polite"></section></div>
    <section class="ware" data-theme="yellow"><div><h2 class="t-shout">Squirrels forget.</h2><p class="t-head">The Warehouse doesn’t.</p></div><img class="critter" src="kit/critters/squirrel.webp" alt="" loading="lazy">
      <div class="ware-b"><ol class="list"><li><b>Paste your website</b></li><li><b>Add work you love</b></li><li><b>Every agent follows it</b></li></ol>${`<div class="duo">${button('box', 'Set up your Warehouse', { href: WAREHOUSE, attrs: 'data-ware' })}${button('eye', 'See one that’s full', { href: '#warehouse', variant: 'outline' })}</div>`}</div></section>`;
  const draw = () => {
    $$('[data-k]', el).forEach(b => { const on = b.dataset.k === a.k; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; });
    $('.con-b', el).innerHTML = done ? `<h2 class="t-shout">Copied.</h2><p class="t-title">${esc(a.add ? `Now open ${a.name} and paste it.` : a.how)}</p><img class="critter" src="kit/critters/dog-go.webp" alt=""><div class="duo">${a.add ? button('out', `Open ${a.name}`, { href: a.add }) : ''}${button('copy', 'Copy it again', { attrs: 'data-copy', variant: a.add ? 'outline' : 'default' })}</div>`
      : `<img class="critter on" src="kit/critters/cat-rest.webp" alt=""><div class="msg"><pre tabindex="0">${esc(a.say)}</pre></div>${button('copy', a.k === 'codex' ? 'Copy this line' : 'Copy this message', { attrs: 'data-copy' })}`;
  };
  const pick = k => { a = agentBy(k); done = false; store.set('agent', k); draw(); };
  el.addEventListener('click', e => {
    const k = e.target.closest('[data-k]'); if (k) return pick(k.dataset.k);
    if (e.target.closest('[data-copy]')) { copy(a.say, ''); done = true; log('handoff', { agent: a.k, connect: 1 }); draw(); $('.con-b [data-slot=button]', el).focus(); }
    if (e.target.closest('[data-ware]')) log('app_open', { k: 'warehouse' });
  });
  $('.picks', el).addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); pick(AGENTS[(AGENTS.indexOf(a) + d + AGENTS.length) % AGENTS.length].k); $('[aria-checked=true]', el).focus(); });
  draw();
}
