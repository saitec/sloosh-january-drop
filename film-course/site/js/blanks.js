/* A prompt with gaps. You type straight into the sentence, and what you typed stays for next time. */
import { $$, esc, store } from './lib.js';
export const filled = l => { const f = store.get('fill-' + l.n, {}); let i = 0; return l.tpl.map(p => typeof p === 'string' ? p : (f[i++] ?? p[1]) || `[${p[0]}]`).join(''); };
export function blanks(el, l, onchange = () => {}) {
  const f = store.get('fill-' + l.n, {}); let i = 0;
  el.innerHTML = l.tpl.map(p => { if (typeof p === 'string') return esc(p); const v = f[i] ?? p[1]; return `<span class="gap" role="textbox" contenteditable="true" spellcheck="false" tabindex="0" aria-label="${esc(p[0])}" data-i="${i++}" data-n="${esc(p[0])}">${esc(v)}</span>`; }).join('');
  const read = () => { $$('.gap', el).forEach(g => { f[g.dataset.i] = g.textContent.replace(/\s+/g, ' ').trim(); }); store.set('fill-' + l.n, f); onchange(); };
  el.oninput = e => { const g = e.target.closest('.gap'); if (g && !g.textContent.trim()) g.textContent = ''; read(); };
  el.onkeydown = e => { if (e.key !== 'Enter') return; e.preventDefault(); const a = $$('.gap', el), n = a[a.indexOf(e.target) + 1]; n ? n.focus() : e.target.blur(); };
  el.onpaste = e => { e.preventDefault(); const t = (e.clipboardData.getData('text/plain') || '').replace(/\s+/g, ' '); document.execCommand('insertText', false, t); };
  const all = g => { const r = document.createRange(); r.selectNodeContents(g); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }; let fresh = null;
  /* a tab or a first click takes the whole gap, a second click puts the cursor where you point */
  el.onpointerdown = e => { const g = e.target.closest('.gap'); fresh = g && g !== document.activeElement ? g : null; };
  el.onfocusin = e => { const g = e.target.closest('.gap'); if (g) all(g); };
  el.onclick = e => { if (fresh && getSelection().isCollapsed) all(fresh); fresh = null; };
  return {
    empty() { $$('.gap', el).forEach(g => { g.textContent = ''; }); read(); $$('.gap', el)[0].focus(); },
    example() { let j = 0; l.tpl.forEach(p => { if (typeof p !== 'string') $$('.gap', el)[j++].textContent = p[1]; }); read(); }
  };
}
