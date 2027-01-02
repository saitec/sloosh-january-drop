/* The app's look and sound on this computer. Call apply() once when the site starts, and after every change. The theme itself is js/theme.js. */
import { store } from '../../js/lib.js';
/* auto: the same as the computer, until someone picks */
export const look = () => ({ theme: 'auto', sound: false, move: true, ...store.get('look', {}) });
/* only what was picked is kept, so turning on sound does not also pin a theme */
export const setLook = more => { store.set('look', { ...store.get('look', {}), ...more }); apply(); if ('theme' in more) window.THEME?.refresh(); };
document.head.append(Object.assign(document.createElement('style'), { textContent: ':root[data-still] :is(*,::before,::after){animation-duration:0s!important;transition-duration:0s!important;scroll-behavior:auto!important}' }));
export function apply() { document.documentElement.toggleAttribute('data-still', !look().move); }
/* one press, so you can hear it */
const SOUND = { on: 'guitar-toggle-on', key: 'hi75-soft' };
export function play(k = 'key') { if (!look().sound) return; const a = new Audio(new URL(`../../kit/sounds/${SOUND[k]}.mp3`, import.meta.url)); a.volume = .5; a.play().then(() => setTimeout(() => a.pause(), 420)).catch(() => {}); }
document.addEventListener('click', e => { if (!look().sound) return; const b = e.target.closest?.('[data-slot=switch],[data-slot=button]'); if (b) play(b.dataset.slot === 'switch' ? 'on' : 'key'); });
