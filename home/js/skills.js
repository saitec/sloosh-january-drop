/* All 105 skills, said the way the skill says it. Search answers every letter. */
import { $, $$, esc, icon, button, dialog, copy, log } from './lib.js';
import { SKILLS, PACKS } from '../data/skills.js';
export const title = () => '105 skills';
/* a long one says its first sentence here, and the rest when you open it */
const brief = s => s.length > 64 ? s.match(/^.*?[.?!](?=\s|$)/)[0] : s;
const row = ([k, n, line]) => `<button type="button" class="sk" data-sk="${k}"><b>${esc(brief(line))}</b><span>${esc(n)}</span></button>`;
export function render(el, arg) {
  let pack = PACKS[arg] ? arg : '';
  el.innerHTML = `<section class="sk-h" data-theme="yellow"><h1 class="t-shout" tabindex="-1">105 things it knows.</h1><label class="vh" for="sk-q">Find a skill</label><div class="sk-q">${icon('search')}<input id="sk-q" type="search" placeholder="What are you making?" autocomplete="off" spellcheck="false"></div><div class="sk-p" role="group" aria-label="Kinds">${[['', 'All'], ...Object.entries(PACKS)].map(([k, n]) => `<button type="button" data-pack="${k}">${n}</button>`).join('')}</div></section><div class="sk-l" data-list></div><p class="vh" data-said role="status"></p>`;
  const q = $('#sk-q', el), list = $('[data-list]', el);
  const draw = () => {
    const w = q.value.toLowerCase().split(/\s+/).filter(Boolean), hit = SKILLS.filter(s => (!pack || s[3] === pack) && w.every(x => (s.join(' ') + ' ' + PACKS[s[3]]).toLowerCase().includes(x)));
    list.innerHTML = hit.map(row).join('') || `<div class="nil"><p class="t-head">No skill for that. Yet.</p>${button('search', 'Show all 105', { attrs: 'data-clear' })}</div>`;
    $('[data-said]', el).textContent = `${hit.length} skills`; $$('[data-pack]', el).forEach(b => b.setAttribute('aria-pressed', b.dataset.pack === pack));
  };
  const press = e => {
    const p = e.target.closest('[data-pack]'); if (p) { pack = p.dataset.pack; return draw(); }
    if (e.target.closest('[data-clear]')) { pack = ''; q.value = ''; draw(); return q.focus(); }
    const b = e.target.closest('[data-sk]'); if (!b) return; const [k, n, line, , use] = SKILLS.find(s => s[0] === b.dataset.sk); log('skill_open', { k });
    const text = `Use the Sloosh skill "${k}".\n\nAsk me for what it needs, and show me the cost before you make anything.`;
    const d = dialog(`<div class="sk-d"><h2 class="t-head">${esc(line)}</h2><p class="t-title">${esc(n)}</p>${use ? `<p class="t-body">${esc(use)}</p>` : ''}<div class="msg"><pre tabindex="0">${esc(text)}</pre></div><div class="duo">${button('copy', 'Copy it for your agent', { attrs: 'data-cp' })}${button('plug', 'Connect your agent', { href: '#connect', variant: 'outline' })}</div></div><button type="button" data-slot="dialog-close" data-act="close" aria-label="Close">${icon('x')}</button>`, { label: n });
    $('[data-cp]', d).onclick = () => copy(text);
  };
  el.addEventListener('click', press); q.addEventListener('input', draw); draw();
  return () => el.removeEventListener('click', press);
}
