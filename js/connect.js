/* Put Sloosh in the chat you already use: pick it, add it, say so. Then the Warehouse. */
import { $, $$, esc, button, copy, toast, log } from './lib.js';
import { AGENTS, mark, agentBy } from './agent.js';
import { WAREHOUSE } from '../data/apps.js';
import * as S from '../app/state.js';
export const title = () => 'Connect';
export function render(el) {
  let a = agentBy(S.agent()), opened = false;
  el.innerHTML = `<div class="door-con"><section><h1 class="t-head" tabindex="-1">Use Sloosh in your chat.</h1><div class="picks" role="radiogroup" aria-label="Pick your chat">${AGENTS.map(x => `<button type="button" role="radio" data-k="${x.k}">${mark(x.k)}<span>${x.name}</span><small></small></button>`).join('')}</div></section>
    <section class="door-how" aria-live="polite"></section></div>
    <section class="ware door-ware"><div><h2 class="t-shout">Squirrels forget.</h2><p class="t-head">The Warehouse doesn’t.</p></div><img class="critter" src="kit/critters/squirrel.webp" alt="" loading="lazy">
      <div class="ware-b"><ol class="list"><li><b>Paste your website</b></li><li><b>Add work you love</b></li><li><b>Every chat follows it</b></li></ol><div class="duo">${button('box', 'Set up your Warehouse', { href: WAREHOUSE, variant: 'secondary', attrs: 'data-ware' })}${button('eye', 'See your brand', { href: '#warehouse', variant: 'outline' })}</div></div></section>`;
  /* one yellow button at a time: first add it, then say it is added, then go and make something */
  const draw = focus => {
    $$('[data-k]', el).forEach(b => { const on = b.dataset.k === a.k; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; $('small', b).textContent = S.plugged(b.dataset.k) ? 'Connected' : ''; });
    const mine = S.place() === a.k, first = opened ? 'secondary' : 'default', then = opened ? 'default' : 'secondary';
    $('.door-how', el).innerHTML = S.plugged(a.k)
      ? `<h2 class="t-head">${a.name} has Sloosh.</h2><p class="t-body">${mine ? `Your ideas go to ${a.name}.` : 'Your ideas are made somewhere else right now.'}</p><div class="duo">${button('eye', 'Find an idea', { href: '#home' })}${mine ? '' : button('', `Send my ideas to ${a.name}`, { variant: 'secondary', attrs: 'data-place' })}${button('', 'Change what it may do', { href: '#settings/connections', variant: 'ghost', size: 'default' })}</div>`
      : `<h2 class="t-head">Add Sloosh to ${a.name}.</h2><p class="t-body">${esc(a.how)}</p>${a.add ? '' : `<div class="msg"><pre tabindex="0">${esc(a.say)}</pre></div>`}<div class="duo">${a.add ? button('out', `Open ${a.name}`, { href: a.add, variant: first, attrs: 'data-open' }) : button('copy', `Copy for ${a.name}`, { variant: first, attrs: 'data-copy' })}${button('check', 'I’ve added it', { variant: then, attrs: 'data-added' })}</div><p class="t-small">This is a preview. Nothing is connected for real.</p>`;
    if (focus) $(focus, el)?.focus({ preventScroll: true });
  };
  const pick = k => { a = agentBy(k); opened = false; S.setAgent(k); draw(); };
  const goHere = () => { S.setPlace(a.k); toast(`Things go to ${a.name}.`); draw('.door-how a'); };
  el.addEventListener('click', e => {
    const at = s => e.target.closest(s), k = at('[data-k]'); if (k) return pick(k.dataset.k);
    if (at('[data-copy]')) { copy(a.say, `Copied. Paste it in ${a.name}.`); opened = true; log('handoff', { agent: a.k, connect: 1 }); draw('[data-added]'); }
    if (at('[data-open]')) { opened = true; log('handoff', { agent: a.k, connect: 1 }); setTimeout(() => draw('[data-added]')); } /* after the link has opened */
    /* the chat's own sign-in would say who they are. Here the press does, the same as in the door */
    if (at('[data-added]')) { if (!S.signedIn()) S.comeIn({ way: a.k }); S.plug(a.k); opened = false; goHere(); }
    if (at('[data-place]')) goHere();
    if (at('[data-ware]')) log('app_open', { k: 'warehouse' });
  });
  $('.picks', el).addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); pick(AGENTS[(AGENTS.indexOf(a) + d + AGENTS.length) % AGENTS.length].k); $('[aria-checked=true]', el).focus(); });
  draw();
  const offs = ['place', 'user'].map(w => S.on(w, () => draw())); return () => offs.forEach(f => f());
}
