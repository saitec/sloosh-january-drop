/* Changing page is changing channel. The old page tears twice, there is a hard cut, the new page tears twice and settles.
   Five held pictures and no fades, so two pages are never on screen together. It works on the real page, so nothing is frozen or blocked. */
import { calm } from './lib.js';
const root = document.documentElement, HOLD = 48; let box, timers = [], due = null;
const rnd = (a, b) => a + Math.random() * (b - a);
/* a torn picture: strips pushed sideways, and red pulled away from blue */
function tear(strips, push, split) {
  const w = innerWidth, h = innerHeight, y = scrollY, area = `x="0" y="${y}" width="${w}" height="${h}"`; let at = rnd(.02, .12), o = '', m = '';
  for (let i = 0; i < strips && at < .96; i++) { const t = rnd(.03, .13), dx = (i % 2 ? -1 : 1) * rnd(.35, 1) * push * w; o += `<feOffset in="p" dx="${dx.toFixed(1)}" x="0" y="${(y + at * h).toFixed(1)}" width="${w}" height="${(Math.min(t, 1 - at) * h).toFixed(1)}" result="s${i}"/>`; m += `<feMergeNode in="s${i}"/>`; at += t + rnd(.03, .9 / strips); }
  const s = (split * w).toFixed(1), only = v => `<feColorMatrix in="SourceGraphic" ${area} values="${v} 0 0 0 1 0"`;
  box ??= document.body.appendChild(Object.assign(document.createElement('div'), { className: 'tv' })); box.setAttribute('aria-hidden', 'true');
  box.innerHTML = `<svg width="0" height="0"><filter id="tv" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" color-interpolation-filters="sRGB" ${area}>${only('1 0 0 0 0 0 0 0 0 0 0 0 0 0 0')} result="r"/><feOffset in="r" dx="-${s}" ${area} result="r"/>${only('0 0 0 0 0 0 1 0 0 0 0 0 1 0 0')} result="c"/><feOffset in="c" dx="${s}" ${area} result="c"/><feBlend in="r" in2="c" mode="screen" ${area} result="p"/>${o}<feMerge ${area}><feMergeNode in="p"/>${m}</feMerge></filter></svg>`;
  root.style.filter = 'none'; void root.offsetWidth; root.style.filter = 'url(#tv)';
}
const rest = () => { root.style.filter = ''; if (box) box.innerHTML = ''; };
export function channel(change) {
  timers.forEach(clearTimeout); timers = []; due = null;
  if (calm.matches || document.hidden) { rest(); return change(); }
  due = change; const small = innerWidth < 861 ? 1.6 : 1;
  tear(4, .03 * small, .002);
  [() => tear(7, .11 * small, .005), () => { const f = due; due = null; f(); tear(7, .09 * small, .005); }, () => tear(3, .025 * small, .002), rest].forEach((f, i) => timers.push(setTimeout(f, HOLD * (i + 1))));
}
