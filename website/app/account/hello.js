/* Straight after paying. One card with two sides, and stickers to put on it. It remembers where you put them. */
import { $, $$, esc, icon, button, by, listen, stop, signIn, onward, goOn, swap } from './bits.js';
import { credits, store, calm, toast } from '../../js/lib.js';
import * as D from './desk.js';
const { S, planOf } = D, BITS = [['cat', 'Cat'], ['fish-up', 'Fish'], ['dog-go', 'Dog'], ['mouse-wow', 'Mouse'], ['bird-go', 'Bird'], ['hen', 'Hen'], ['eye', 'Eye'], ['coin', 'Coin']];
const art = k => k === 'coin' ? credits('') : k === 'eye' ? '<span class="ac-eye"></span>' : `<img src="kit/critters/${k}.webp" alt="" draggable="false">`;
export function render(el) {
  if (!S.signedIn()) { el.innerHTML = signIn('Sign in first.'); const off = S.on('user', () => { off(); render(el); }); return off; }
  if (!D.paying()) { el.innerHTML = stop('dog-turn', 'No plan yet.', button('eye', 'See the plans', { href: '#pricing' })); return; }
  const u = S.user(), p = planOf(u.plan), b = D.bill(); let l = store.get('stickers', null) || [{ k: { lite: 'mouse-wow', creator: 'cat', pro: 'dog-go', max: 'hen' }[u.plan], x: .8, y: .5, s: 0 }, { k: 'fish-up', x: .5, y: .6, s: 1 }], back = false, id = 0; l.forEach(x => { x.id = ++id; });
  el.innerHTML = `<div class="ac-hello"><div class="ac-flip"><div class="ac-in">
    <section class="ac-side" data-side="0"><h1 class="t-shout" tabindex="-1">Thank you, ${esc(u.name)}.</h1><p class="t-title"><span>${p.name}</span><span>${D.day(b.since, 2)}</span></p></section>
    <section class="ac-side is-back" data-side="1" inert><p class="t-shout">${credits(p.credits)}</p><p class="t-title"><span>Every month${p.seats > 1 ? ', each' : ''}</span><span>Next on ${D.day(D.renews(b), 1)}</span></p></section></div></div>
    <div class="ac-tray" role="group" aria-label="Stickers">${BITS.map(([k, n]) => `<button type="button" data-sticker="${k}" aria-label="Stick on: ${n}">${art(k)}</button>`).join('')}</div>
    <div class="ac-ways"><span data-on>${onward()}</span>${by('swap', 'Turn it over', 'turn')}${by('undo', 'Peel one off', 'peel', { variant: 'ghost' })}</div><p class="vh" role="status" data-said></p></div>`;
  const card = $('.ac-flip', el), said = t => { $('[data-said]', el).textContent = t; };
  const keep = () => { store.set('stickers', l.map(({ k, x, y, s }) => ({ k, x, y, s }))); $('[data-do=peel]', el).disabled = !l.some(x => x.s === +back); };
  const draw = () => { $$('.ac-stick', el).forEach(x => x.remove()); for (const x of l) { const n = document.createElement('button'); n.type = 'button'; n.className = 'ac-stick'; n.dataset.id = x.id; n.innerHTML = art(x.k); n.style.cssText = `left:${x.x * 100}%;top:${x.y * 100}%`; n.setAttribute('aria-label', `${BITS.find(b => b[0] === x.k)?.[1]} sticker. Arrows move it, Delete peels it off`); $(`[data-side="${x.s}"]`, el).append(n); } keep(); };
  const clamp = v => Math.max(.06, Math.min(.94, v)), put = (k, x, y) => { if (l.length >= 24) return toast('That’s a full card.'); l.push({ id: ++id, k, x: clamp(x), y: clamp(y), s: +back }); draw(); return id; };
  /* drag from the tray, or drag one that is already there. A plain press puts it somewhere free. */
  let held = null; const spot = e => { const r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; return { x, y, in: x > 0 && x < 1 && y > 0 && y < 1 }; };
  const down = e => { const a = e.target.closest('[data-sticker]'), s = e.target.closest('.ac-stick'); if (!a && !s) return; e.preventDefault(); (a || s).focus({ focusVisible: false }); held = { k: a?.dataset.sticker, id: s && +s.dataset.id, x: e.clientX, y: e.clientY, moved: false, from: a || s, pid: e.pointerId }; };
  const move = e => { if (!held) return; if (!held.moved && Math.hypot(e.clientX - held.x, e.clientY - held.y) < 6) return; if (!held.moved) { held.moved = true; held.ghost = Object.assign(document.createElement('div'), { className: 'ac-ghost' }); held.ghost.innerHTML = art(held.k || l.find(x => x.id === held.id).k); document.body.append(held.ghost); if (held.id) held.from.style.visibility = 'hidden'; } held.ghost.style.translate = `${e.clientX}px ${e.clientY}px`; };
  const up = e => { if (!held) return; const h = held; held = null; h.ghost?.remove(); if (e.type === 'pointercancel') return draw(); if (!h.moved) return h.k ? tap(h.k) : 0; const s = spot(e), x = l.find(x => x.id === h.id); if (h.k) { if (s.in) put(h.k, s.x, s.y); } else if (s.in) { x.x = clamp(s.x); x.y = clamp(s.y); draw(); } else { l = l.filter(y => y !== x); draw(); said('Peeled off'); } };
  const FREE = [[.82, .3], [.62, .62], [.88, .66], [.4, .6], [.72, .16], [.2, .64], [.5, .8], [.93, .45]]; const tap = k => { const n = l.filter(x => x.s === +back).length, [x, y] = FREE[n % FREE.length]; put(k, x, y); said('Stuck on'); };
  el.addEventListener('pointerdown', down); addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  el.addEventListener('click', e => { const a = e.target.closest('[data-sticker]'); if (a && !e.detail) tap(a.dataset.sticker); });
  el.addEventListener('keydown', e => { const a = e.target.closest('[data-sticker]'), s = e.target.closest('.ac-stick'); if (a && /^(Enter| )$/.test(e.key)) { e.preventDefault(); tap(a.dataset.sticker); } if (!s) return; const x = l.find(x => x.id === +s.dataset.id), m = { ArrowLeft: [-.03, 0], ArrowRight: [.03, 0], ArrowUp: [0, -.04], ArrowDown: [0, .04] }[e.key]; if (m) { e.preventDefault(); x.x = clamp(x.x + m[0]); x.y = clamp(x.y + m[1]); draw(); $(`[data-id="${x.id}"]`, el).focus(); } else if (/Delete|Backspace/.test(e.key)) { e.preventDefault(); l = l.filter(y => y !== x); draw(); $('[data-sticker]', el).focus(); said('Peeled off'); } });
  const turn = () => { back = !back; card.toggleAttribute('data-back', back); $$('.ac-side', el).forEach((s, i) => { s.inert = !!i !== back; }); keep(); said(back ? 'The back' : 'The front'); };
  let sx = 0; card.addEventListener('pointerdown', e => { sx = e.target.closest('.ac-stick') ? 0 : e.clientX; }); card.addEventListener('click', e => { if (sx && !e.target.closest('.ac-stick')) turn(); });
  listen(el, { press: { turn, onward: () => goOn(), peel: () => { const i = l.findLastIndex(x => x.s === +back); if (i < 0) return; l.splice(i, 1); draw(); } } });
  const off = S.on('jobs', () => swap($('[data-on]', el), onward()));
  draw(); if (S.sim() === 'back') turn();
  if (!calm.matches && S.sim() !== 'back') card.classList.add('in');
  return () => { off(); removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); held?.ghost?.remove(); };
}
