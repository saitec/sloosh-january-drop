/* Things the makers share: small copies of real files, voices, saving to disk, dropping and pasting. */
import { $, $$, esc, button, toast, icon, critter } from '../../js/lib.js';
export const b = (ic, text, act, o = {}) => button(ic, text, { ...o, attrs: `data-do="${act}" ${o.attrs || ''}` });
/* A copy small enough to keep: the address of a chosen file is gone after a reload, this isn't. */
export async function shrink(src, max = 900, type = 'image/webp') { const i = await load(src), k = Math.min(1, max / Math.max(i.naturalWidth, i.naturalHeight)), c = canvas(i.naturalWidth * k, i.naturalHeight * k); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); return c.toDataURL(type, .84); }
export const load = async src => { const i = new Image(); i.src = src; await i.decode(); return i; };
export const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.round(w)), height: Math.max(1, Math.round(h)) });
export function save(src, name) { const a = Object.assign(document.createElement('a'), { href: src, download: name }); document.body.append(a); a.click(); a.remove(); }
export const size = n => n < 1024 ? `${n} B` : n < 1048576 ? `${Math.round(n / 1024)} KB` : `${(n / 1048576).toFixed(n < 1e7 ? 1 : 0)} MB`;
export const nice = (t, n = 28) => esc(t.length > n ? t.slice(0, n - 1).trim() + '…' : t);
/* Files dropped on or pasted into a page. f(files). Returns a stop. */
export function dropOn(el, f) {
  const over = e => { if (![...e.dataTransfer?.types || []].includes('Files')) return; e.preventDefault(); el.toggleAttribute('data-over', e.type === 'dragover'); if (e.type === 'drop') f(e.dataTransfer.files); };
  const paste = e => { if (e.clipboardData?.files.length) { e.preventDefault(); f(e.clipboardData.files); } };
  for (const t of ['dragover', 'dragleave', 'drop']) el.addEventListener(t, over); addEventListener('paste', paste); return () => removeEventListener('paste', paste);
}
/* ---- voices: whatever this computer can speak with, bent six ways ---- */
export const VOICES = [
  { k: 'warm', n: 'Warm', say: 'Come in, sit down, kettle’s on.', pitch: 1.02, rate: .94 }, { k: 'bright', n: 'Bright', say: 'Oh good, you’re here! Look at this!', pitch: 1.35, rate: 1.1 }, { k: 'low', n: 'Low', say: 'Nobody move. I brought snacks.', pitch: .55, rate: .88 },
  { k: 'quick', n: 'Quick', say: 'Right, three things, no time, let’s go.', pitch: 1.1, rate: 1.4 }, { k: 'dry', n: 'Dry', say: 'Wow. A button. How exciting.', pitch: .85, rate: .92 }, { k: 'tiny', n: 'Tiny', say: 'I am very small and I have opinions.', pitch: 1.9, rate: 1.12 }
];
export const voiceOf = k => VOICES.find(v => v.k === k) || VOICES[0];
export const canSpeak = () => !!window.speechSynthesis?.getVoices().length;
window.speechSynthesis?.getVoices();
let stopNow = null;
export const hush = () => { stopNow?.(); stopNow = null; };
/* Says it out loud and tells you which word it is on. With no voice in this browser the words still move, in silence. */
export function speak(text, k, { onword, onend } = {}) {
  hush(); const v = voiceOf(k), t = text.replace(/\[[^\]]*\]/g, ' ').trim(), words = [...t.matchAll(/\S+/g)]; let live = true, timer; const end = () => { if (!live) return; live = false; clearTimeout(timer); stopNow = null; onend?.(); };
  if (canSpeak()) {
    const u = new SpeechSynthesisUtterance(t), all = speechSynthesis.getVoices(), en = all.filter(x => /^en/i.test(x.lang)), pool = en.length ? en : all; u.voice = pool[VOICES.indexOf(v) % pool.length]; u.lang = u.voice.lang; u.pitch = v.pitch; u.rate = v.rate;
    u.onboundary = e => live && onword?.(words.filter(w => w.index <= e.charIndex).length - 1); u.onend = u.onerror = end; speechSynthesis.cancel(); speechSynthesis.speak(u); stopNow = () => { end(); speechSynthesis.cancel(); };
  } else { let i = -1; const tick = () => { if (!live) return; if (++i >= words.length) return end(); onword?.(i); timer = setTimeout(tick, (180 + words[i][0].length * 38) / v.rate); }; tick(); stopNow = end; }
  return hush;
}
/* seconds a script takes, by the voice */
export const secsOf = (t, k) => { const n = (t.replace(/\[[^\]]*\]/g, ' ').match(/\S+/g) || []).length; return n ? Math.max(1, Math.round(n / (2.5 * voiceOf(k).rate))) : 0; };
export const voiceRow = (now, playing) => `<div class="mk-voices" role="group" aria-label="Voice">${VOICES.map(v => `<span><button type="button" class="mk-word" data-voice="${v.k}" aria-pressed="${v.k === now}">${v.n}</button><button type="button" data-slot="button" data-variant="ghost" data-size="icon" data-hear="${v.k}" aria-label="${playing === v.k ? 'Stop' : `Hear ${v.n}`}">${icon(playing === v.k ? 'stop' : 'sound')}</button></span>`).join('')}</div>`;
/* one listener for a voice row: pick(k), and hearing one */
export function voiceKeys(el, pick, line) {
  el.addEventListener('click', e => { const v = e.target.closest('[data-voice]'), h = e.target.closest('[data-hear]'); if (v) { $$('[data-voice]', el).forEach(x => x.setAttribute('aria-pressed', x === v)); pick(v.dataset.voice); }
    if (h) { const on = h.dataset.on; hush(); if (on) return; if (!canSpeak()) toast('This browser has no voices. Try another one.'); const set = x => { if (x) h.dataset.on = 1; else delete h.dataset.on; h.innerHTML = icon(x ? 'stop' : 'sound'); h.setAttribute('aria-label', x ? 'Stop' : 'Hear it'); }; if (!canSpeak()) return; set(1); speak(line?.() || voiceOf(h.dataset.hear).say, h.dataset.hear, { onend: () => set(0) }); } });
}
export const nope = (who, title, line, acts) => `<div class="mk-nope" role="alert">${critter(who)}<div><h2 class="t-head" tabindex="-1">${title}</h2>${line ? `<p class="t-body">${line}</p>` : ''}<div class="duo">${acts}</div></div></div>`;
export { $, $$ };
