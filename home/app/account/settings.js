/* Settings: the frame around each part. A part is { draw() -> html, press, type, send, after }. */
import { $, $$, button, by, listen, stop, signIn, loading } from './bits.js';
import * as D from './desk.js';
const { S } = D;
export const PARTS = [['profile', 'You'], ['likeness', 'Your likeness'], ['workspace', 'Workspace'], ['team', 'Team'], ['usage', 'Usage'], ['billing', 'Billing'], ['connections', 'Connections'], ['news', 'News'], ['look', 'Look and sound']];
const FROM = { profile: 'me', likeness: 'me', news: 'me', look: 'me', workspace: 'work', team: 'work', usage: 'money', billing: 'money', connections: 'plugs' };
export function render(el, arg) {
  const k = FROM[arg.split('/')[0]] ? arg.split('/')[0] : 'profile'; let gone = false, part = null, offs = [], bound = false;
  const nav = `<nav aria-label="Settings">${PARTS.map(([n, t]) => `<a href="#settings/${n}"${n === k ? ' aria-current="page"' : ''}>${t}</a>`).join('')}<a href="#warehouse">Brand rules</a></nav>`;
  const box = () => $('.ac-main', el);
  function draw(focus) { if (gone || !part) return; const y = scrollY; box().innerHTML = part.draw(); part.after?.(box()); if (focus) $(focus, el)?.focus({ preventScroll: true }); scrollTo({ top: y, behavior: 'instant' }); }
  /* one tick later: starting again while the news is still going round would hear it for ever */
  const soon = () => queueMicrotask(() => gone || start());
  async function start() {
    offs.forEach(f => f()); offs = [];
    if (!S.signedIn()) { el.innerHTML = signIn('Come in first.'); offs = [S.on('user', soon)]; return; }
    el.innerHTML = `<div class="a-page"><div class="a-side ac-side-n">${nav}<div class="ac-main">${loading(4)}</div></div></div>`; const a = $('nav [aria-current]', el); a.parentElement.scrollLeft = a.offsetLeft - 20;
    if (S.sim() === 'loading') return;
    if (S.sim() === 'broken') { box().innerHTML = stop('mouse-wow', 'That didn’t load.', button('again', 'Try again', { href: `#settings/${k}` })); return; }
    const m = await import(`./settings-${FROM[k]}.js`); if (gone) return; part = m.default[k]({ el, draw, S, D });
    if (!bound) { bound = true; listen(el, { press: new Proxy({}, { get: (_, n) => part.press?.[n] }), type: new Proxy({}, { get: (_, n) => part.type?.[n] }), send: new Proxy({}, { get: (_, n) => part.send?.[n] }) }); }
    draw(); if (S.sim() === 'loading') return; const quiet = () => { if (!S.signedIn()) return soon(); if (!box().contains(document.activeElement) || !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) draw(document.activeElement?.dataset?.do ? `[data-do="${document.activeElement.dataset.do}"]` : ''); }; offs = [S.on('user', quiet), S.on('credits', quiet)];
    if (document.activeElement === document.body) $('h1', el)?.focus({ preventScroll: true });
  }
  start(); return () => { gone = true; offs.forEach(f => f()); part?.stop?.(); };
}
