/* Carrying on in a person's own agent. The main button is a real link, because a page inside a frame can't open windows. */
import { AGENTS, MCP, mark } from '../data/agents.js';
import { $, $$, icon, store, copy, esc } from './lib.js';
export const by = k => AGENTS.find(a => a.k === k) || AGENTS[0];
export const ask = (l, words) => `Use Sloosh to make this ${l.use[0]}. If Sloosh isn’t connected, tell me how to add it: ${MCP}

Model: ${l.use[1]}. ${l.use[2][0].toUpperCase() + l.use[2].slice(1)}.
Show me the cost before you make anything. Make one take, then wait for me.

${words}`;
let n = 0;
/* text is a function, so the link always carries what is written on the page now. Call the returned function when the words change. */
export function agentButton(el, text, look = 'outline') {
  const id = 'agents-' + ++n, now = () => by(store.get('agent', 'claude'));
  const main = () => { const a = now(), t = text(), u = a.open && a.open + encodeURIComponent(t), at = `data-slot="button" data-variant="${look}" data-size="lg" data-go`, inside = `${mark(a.k)}<span>Continue with ${a.name}</span>`; return u && u.length < 7000 ? `<a ${at} href="${esc(u)}" target="_blank" rel="noopener">${inside}</a>` : `<button type="button" ${at}>${inside}</button>`; };
  el.innerHTML = `<div data-slot="button-group" class="wide">${main()}<button type="button" data-slot="button" data-variant="${look}" data-size="icon-lg" popovertarget="${id}" aria-haspopup="menu" aria-label="Pick another agent">${icon('up')}</button></div><div id="${id}" popover role="menu" aria-label="Pick your agent" data-slot="dropdown-menu-content" class="agents">${AGENTS.map(a => `<button type="button" role="menuitem" data-slot="dropdown-menu-item" data-k="${a.k}">${mark(a.k)}${esc(a.name)}</button>`).join('')}</div>`;
  const menu = $('[popover]', el), draw = () => { $('[data-go]', el).outerHTML = main(); };
  el.addEventListener('click', e => {
    const k = e.target.closest('[data-k]')?.dataset.k; if (k) { store.set('agent', k); menu.hidePopover(); draw(); el.dispatchEvent(new CustomEvent('agent', { bubbles: true })); $('[data-go]', el).focus(); return; }
    if (e.target.closest('button[data-go]')) copy(text(), `Copied. Paste it in ${now().name}.`);
  });
  menu.addEventListener('beforetoggle', e => { if (e.newState !== 'open') return; const r = $('[data-slot=button-group]', el).getBoundingClientRect(), h = AGENTS.length * 48 + 16, up = r.top > h + 8; Object.assign(menu.style, { left: r.left + 'px', width: r.width + 'px', top: up ? 'auto' : r.bottom + 8 + 'px', bottom: up ? innerHeight - r.top + 8 + 'px' : 'auto' }); });
  menu.addEventListener('toggle', e => e.newState === 'open' && $('button', menu).focus());
  menu.addEventListener('keydown', e => { const d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); const l = $$('button', menu); l[(l.indexOf(document.activeElement) + d + l.length) % l.length].focus(); });
  return draw;
}
