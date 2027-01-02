/* Carrying on in a person's own chat: which one, what we say to it, and the button with the arrow. */
import { AGENTS, mark } from '../data/agents.js';
import { $, $$, icon, copy, log, esc } from './lib.js';
import { title } from './spaces.js';
import * as S from '../app/state.js';
export { AGENTS, mark };
export const agentBy = k => AGENTS.find(a => a.k === k) || AGENTS[0];
/* the ones the door offers. Muse can only be copied into, so it stays on #connect */
export const DOOR_AGENTS = ['claude', 'chatgpt', 'cursor', 'codex'].map(agentBy);
const FIRST = 'Before you make anything, look for references: my Sloosh Warehouse if it’s connected, then the web. Show me three and let me pick.';
const mine = () => S.site() ? `\n\nMy website: https://${S.site().replace(/^https?:\/\//, '')}` : '';
/* An idea with its own words (`ask`) is sent as it is. The rest say where the idea came from. */
export function request(s, recipe = {}) {
  if (s.ask) return s.ask + mine();
  const t = s.title || s.name; let say;
  if (s.type === 'tech') say = recipe.prompt || s.name;
  else say = `${s.type === 'space' ? `Use Sloosh to make "${title(s)}" with the Space "${t}" (${s.id}). Ask me for what it needs.` : `Use Sloosh to make my own version of "${t}" (${s.id}). Ask me what I want to change.`} Show me the cost before you make it.`;
  return `${say}${mine()}\n\n${FIRST}`;
}
export const refine = (s, recipe) => `I just made my own version of "${title(s)}" on Sloosh. Help me make it better for my brand.\n\nAsk me what I'd change first: the words, the product, the colours or the pace. Then use Sloosh to make the next version, and show me the cost before you make it.\n\nThis is how the original was made:\n${request(s, recipe)}`;
/* Opens the chat with the words typed in, or copies them where there is no address to open. false: the browser stopped the tab. Only inside a press.
   No noopener in window.open, because then it always answers null and we could not tell. The link back is cut right after instead. */
export function handOff(a, text, more) {
  log('handoff', { agent: a.k, ...more });
  if (!a.open) { copy(text, `Copied. Paste it in ${a.name}.`); return true; }
  const u = a.open + encodeURIComponent(text), long = u.length > 7000, tab = window.open(long ? new URL(a.open).origin : u, '_blank'); if (!tab) return false;
  try { tab.opener = null; } catch {} if (long) copy(text, `Copied. Paste it in ${a.name}.`); return true;
}
/* Draws the button into el. `only` locks it to one chat, `list` says which ones the arrow shows. */
let n = 0;
export function agentButton(el, { only, list = AGENTS, variant = 'outline', word = 'Continue with', go }) {
  const id = 'agents-' + ++n, now = () => only ? agentBy(only) : list.find(a => a.k === S.agent()) || list[0];
  const main = a => `${mark(a.k)}<span>${word} ${a.name}</span>`, more = only ? '' : `<button type="button" data-slot="button" data-variant="${variant}" data-size="icon-lg" popovertarget="${id}" aria-haspopup="menu" aria-label="Pick another chat">${icon('up')}</button>`;
  el.innerHTML = `<div data-slot="button-group" class="wide"><button type="button" data-slot="button" data-variant="${variant}" data-size="lg" data-go>${main(now())}</button>${more}</div>${only ? '' : `<div id="${id}" popover role="menu" aria-label="Pick your chat" data-slot="dropdown-menu-content" class="agents">${list.map(a => `<button type="button" role="menuitem" data-slot="dropdown-menu-item" data-k="${a.k}">${mark(a.k)}${esc(a.name)}</button>`).join('')}</div>`}`;
  const b = $('[data-go]', el), menu = $('[popover]', el); b.onclick = () => go(now()); if (!menu) return;
  menu.addEventListener('beforetoggle', e => { if (e.newState !== 'open') return; const r = $('[data-slot=button-group]', el).getBoundingClientRect(), h = list.length * 48 + 16, up = r.top > h + 8; Object.assign(menu.style, { left: r.left + 'px', width: r.width + 'px', top: up ? 'auto' : r.bottom + 8 + 'px', bottom: up ? innerHeight - r.top + 8 + 'px' : 'auto' }); });
  menu.addEventListener('toggle', e => e.newState === 'open' && $('button', menu).focus());
  menu.addEventListener('keydown', e => { const d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); e.stopPropagation(); const l = $$('button', menu); l[(l.indexOf(document.activeElement) + d + l.length) % l.length].focus(); });
  menu.addEventListener('click', e => { const k = e.target.closest('[data-k]')?.dataset.k; if (!k) return; S.setAgent(k); menu.hidePopover(); b.innerHTML = main(now()); b.focus(); });
}
