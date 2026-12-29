/* The app's look and sound on this computer. Call apply() once when the site starts, and after every change. */
import { store, need } from '../../js/lib.js';
export const look = () => ({ theme: 'dark', sound: false, move: true, ...store.get('look', {}) });
export const setLook = more => { store.set('look', { ...look(), ...more }); apply(); };
const css = document.head.appendChild(Object.assign(document.createElement('style'), { textContent: ':root[data-still] :is(*,::before,::after){animation-duration:0s!important;transition-duration:0s!important;scroll-behavior:auto!important}' }));
export function apply() { const l = look(); document.body.dataset.theme = l.theme; document.documentElement.toggleAttribute('data-still', !l.move); }
/* one press, so you can hear it */
const SOUND = { on: 'guitar-toggle-on', key: 'hi75-soft' };
export function play(k = 'key') { if (!look().sound) return; const a = new Audio(new URL(`../../kit/sounds/${SOUND[k]}.mp3`, import.meta.url)); a.volume = .5; a.play().then(() => setTimeout(() => a.pause(), 420)).catch(() => {}); }
document.addEventListener('click', e => { if (!look().sound) return; const b = e.target.closest?.('[data-slot=switch],[data-slot=button]'); if (b) play(b.dataset.slot === 'switch' ? 'on' : 'key'); });
