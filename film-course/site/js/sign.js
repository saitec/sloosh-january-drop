import { calm } from './lib.js';
let mod; const load = () => mod ??= import('../people/signs.js').then(() => globalThis.Sign);
/* One clay animal does something to the word. The word is real text before it arrives, and stays if it never does. */
export function sign(el, scene, word, more = {}) { let s, off = false; load().then(S => { if (!off) { s = S(el, { scene, word, level: 1, ...more }); if (!calm.matches) s.play(); } }).catch(() => {}); return () => { off = true; s?.destroy(); }; }
