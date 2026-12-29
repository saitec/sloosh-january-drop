/* Carrying on in a person's own agent: which one, what we say to it, and the button with the arrow. */
import { AGENTS, mark } from '../data/agents.js';
import { $, $$, icon, store, copy, log, esc } from './lib.js';
export { AGENTS, mark };
export const agentBy = k => AGENTS.find(a => a.k === k) || AGENTS[0];
/* 3D is built in code, and only ChatGPT does it well enough. That never changes the agent picked for everything else. */
export const agentFor = s => agentBy(s?.drop === '3d' ? 'chatgpt' : store.get('agent', 'claude'));
const FIRST = 'Before you make anything, look for references: my Sloosh Warehouse if it’s connected, then the web. Show me three and let me pick.';
export function request(s, recipe = {}) {
  const t = s.title || s.name; let say;
  if (s.type === 'post') say = `${recipe.prompt || `Teach me to make something like this post: ${s.name}.`}\n\nThe idea comes from this post by @${s.at}: https://x.com/${s.at}/status/${s.id}\nLearn from it, but make something of my own: don’t copy its footage, characters or sound, and credit @${s.at} if I post the result. Use Sloosh for pictures, video and sound if it’s connected, and show me the cost before you run anything.`;
  else if (s.type === 'tech') say = recipe.prompt || s.name;
  else say = `${s.type === 'space' ? `Use Sloosh to run the Space "${t}" (${s.id}). Ask me for what it needs.` : `Use Sloosh to recreate "${t}" (${s.id}). Ask me what I want to change.`} Show me the cost before you run it.`;
  return `${say}\n\n${FIRST}`;
}
export const refine = (s, recipe) => `I just made my own version of "${s.name}" on Sloosh. Help me make it better for my brand.\n\nAsk me what I'd change first: the words, the product, the colours or the pace. Then use Sloosh to make the next version, and show me the cost before you run it.\n\nThis is how the original was made:\n${request(s, recipe)}`;
export function handOff(a, text, more) {
  log('handoff', { agent: a.k, ...more });
  if (!a.open) return copy(text, `Copied. Paste it in ${a.name}.`);
  const u = a.open + encodeURIComponent(text); if (u.length > 7000) copy(text, `Copied. Paste it in ${a.name}.`);
  window.open(u.length > 7000 ? new URL(a.open).origin : u, '_blank', 'noopener');
}
/* Draws the button into el. `only` locks it to one agent. */
let n = 0;
export function agentButton(el, { only, variant = 'outline', word = 'Continue with', go }) {
  const id = 'agents-' + ++n, now = () => only ? agentBy(only) : agentBy(store.get('agent', 'claude'));
  const main = a => `${mark(a.k)}<span>${word} ${a.name}</span>`, more = only ? '' : `<button type="button" data-slot="button" data-variant="${variant}" data-size="icon-lg" popovertarget="${id}" aria-haspopup="menu" aria-label="Pick another agent">${icon('up')}</button>`;
  el.innerHTML = `<div data-slot="button-group" class="wide"><button type="button" data-slot="button" data-variant="${variant}" data-size="lg" data-go>${main(now())}</button>${more}</div>${only ? '' : `<div id="${id}" popover role="menu" aria-label="Pick your agent" data-slot="dropdown-menu-content" class="agents">${AGENTS.map(a => `<button type="button" role="menuitem" data-slot="dropdown-menu-item" data-k="${a.k}">${mark(a.k)}${esc(a.name)}</button>`).join('')}</div>`}`;
  const b = $('[data-go]', el), menu = $('[popover]', el); b.onclick = () => go(now()); if (!menu) return;
  menu.addEventListener('beforetoggle', e => { if (e.newState !== 'open') return; const r = $('[data-slot=button-group]', el).getBoundingClientRect(), h = AGENTS.length * 48 + 16, up = r.top > h + 8; Object.assign(menu.style, { left: r.left + 'px', width: r.width + 'px', top: up ? 'auto' : r.bottom + 8 + 'px', bottom: up ? innerHeight - r.top + 8 + 'px' : 'auto' }); });
  menu.addEventListener('toggle', e => e.newState === 'open' && $('button', menu).focus());
  menu.addEventListener('keydown', e => { const d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); e.stopPropagation(); const l = $$('button', menu); l[(l.indexOf(document.activeElement) + d + l.length) % l.length].focus(); });
  menu.addEventListener('click', e => { const k = e.target.closest('[data-k]')?.dataset.k; if (!k) return; store.set('agent', k); menu.hidePopover(); b.innerHTML = main(now()); b.focus(); });
}
