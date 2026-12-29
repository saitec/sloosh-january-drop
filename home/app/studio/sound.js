/* Sound made in the page: a mumbled voice, small tunes and noises. The same words always give the same sound,
   so a take only has to remember what was asked for (item.synth). */
const HZ = 16000;
const rnd = s => () => (s = Math.imul(s ^ s >>> 15, 1 | s) + 0x6D2B79F5 | 0, ((s ^ s >>> 14) >>> 0) / 4294967296);
const hash = t => { let h = 7; for (const c of String(t)) h = Math.imul(h, 31) + c.charCodeAt(0) | 0; return h; };
export const VOICES = [
  { k: 'nina', n: 'Nina', say: 'Warm and quick', who: 'Woman, British', p: 205, s: 1.05, lang: 'en-GB' }, { k: 'theo', n: 'Theo', say: 'Low, unhurried', who: 'Man, American', p: 98, s: .88, lang: 'en-US' },
  { k: 'sam', n: 'Sam', say: 'Bright, like good news', who: 'Woman, Australian', p: 235, s: 1.15, lang: 'en-AU' }, { k: 'leo', n: 'Leo', say: 'Dry. Tells it straight', who: 'Man, Irish', p: 124, s: 1, lang: 'en-IE' },
  { k: 'jules', n: 'Jules', say: 'Soft, close to the mic', who: 'Either, British', p: 165, s: .92, lang: 'en-GB' }, { k: 'radio', n: 'The announcer', say: 'Big. Very big', who: 'Man, American', p: 86, s: .96, lang: 'en-US' }
];
const F = { a: [800, 1200], e: [500, 1850], i: [320, 2300], o: [480, 900], u: [340, 760], y: [320, 2100] };
const saw = p => 2 * (p % 1) - 1;
function voice({ text, voice: v = {}, seed }) {
  const said = text.replace(/\[[^\]]*\]/g, ' … ').slice(0, 420), r = rnd(hash(text) ^ seed), soft = /\[(whispers|calm)/.test(text), out = []; let ph = 0, a1 = 0, a2 = 0, b1 = 0, b2 = 0, n = 0;
  for (const c of said.toLowerCase()) {
    const f = F[c], word = /[a-z0-9]/.test(c), secs = (f ? .088 : word ? .046 : /[.!?…]/.test(c) ? .3 : c === ',' ? .17 : .05) / (v.s || 1), len = secs * HZ | 0; const pitch = (v.p || 150) * (1 + Math.sin(n++ / 7) * .09 + (r() - .5) * .07);
    for (let i = 0; i < len; i++) {
      let y = 0; if (f) { ph += pitch / HZ; const src = soft ? (r() - .5) * .9 : saw(ph) * .7 + (r() - .5) * .06, w1 = 2 * Math.PI * f[0] / HZ, w2 = 2 * Math.PI * f[1] / HZ, q = .965; let t = src + 2 * q * Math.cos(w1) * a1 - q * q * a2; a2 = a1; a1 = t; let u = src + 2 * q * Math.cos(w2) * b1 - q * q * b2; b2 = b1; b1 = u; y = (t * .045 + u * .03) * Math.sin(Math.PI * i / len) ** .5; }
      else if (/[sfxzcht]/.test(c)) y = (r() - .5) * .16 * Math.sin(Math.PI * i / len); else if (word) { ph += pitch / HZ; y = Math.sin(ph * 6.283) * .16 * Math.sin(Math.PI * i / len); }
      out.push(y);
    }
  } return Float32Array.from(out);
}
const hzOf = n => 440 * 2 ** ((n - 69) / 12);
function music({ text, secs = 20, seed }) {
  const t = text.toLowerCase(), r = rnd(hash(text) ^ seed), slow = /slow|calm|soft|warm|sad|sleep/.test(t), fast = /fast|quick|bright|dance|loud|silly/.test(t), bpm = slow ? 76 : fast ? 128 : 100, minor = /sad|dark|tense|night|minor/.test(t), beats = !/no drums|ambient/.test(t);
  const len = secs * HZ, o = new Float32Array(len), beat = 60 / bpm, root = 48 + (r() * 7 | 0), prog = (minor ? [[0, 3, 7], [8, 12, 15], [3, 7, 10], [10, 14, 17]] : [[0, 4, 7], [9, 12, 16], [5, 9, 12], [7, 11, 14]]);
  const note = (at, dur, f, g, k) => { const a = at * HZ | 0, n = Math.min(len - a, dur * HZ | 0); for (let i = 0; i < n; i++) { const s = i / HZ, e = k === 'pad' ? Math.min(1, s * 3, (dur - s) * 3) : Math.exp(-s * (k === 'bass' ? 3 : 6)) * Math.min(1, s * 300), p = s * f; o[a + i] += g * e * (k === 'pad' ? Math.sin(6.283 * p) * .6 + Math.sin(6.283 * p * 1.004) * .5 : k === 'bass' ? Math.sin(6.283 * p) + .3 * Math.sin(12.566 * p) : Math.sin(6.283 * p) + .45 * Math.sin(12.566 * p) + .2 * Math.sin(18.85 * p)); } };
  const hit = (at, kick) => { const a = at * HZ | 0, n = Math.min(len - a, HZ * (kick ? .22 : .05) | 0); let p = 0; for (let i = 0; i < n; i++) { const s = i / HZ; if (kick) { p += (45 + 110 * Math.exp(-s * 32)) / HZ; o[a + i] += Math.sin(6.283 * p) * .5 * Math.exp(-s * 14); } else o[a + i] += (r() - .5) * .16 * Math.exp(-s * 80); } };
  const tune = Array.from({ length: 8 }, () => r() < .78 ? r() * 3 | 0 : -1);
  for (let b = 0; b * beat < secs; b++) { const c = prog[(b >> 2) % 4], at = b * beat; if (b % 4 === 0) { for (const k of c) note(at, beat * 4, hzOf(root + 12 + k), .055, 'pad'); } if (b % 2 === 0) note(at, beat * 1.8, hzOf(root - 12 + c[0] % 12), .2, 'bass'); for (const h of [0, 1]) { const k = tune[(b * 2 + h) % 8]; if (k >= 0 && b >= 4) note(at + h * beat / 2, .7, hzOf(root + 24 + c[k]), .13); } if (beats && b >= 8) { hit(at, b % 2 === 0); hit(at + beat / 2); } }
  return o;
}
function sfx({ text, secs = 4, seed }) {
  const t = text.toLowerCase(), r = rnd(hash(text) ^ seed), n = secs * HZ, o = new Float32Array(n), has = w => w.test(t); let lp = 0, any = 0, ph = 0;
  const wash = (g, k, shape = () => 1) => { for (let i = 0; i < n; i++) { lp += ((r() - .5) - lp) * k; o[i] += lp * g * shape(i / n); } any = 1; };
  if (has(/rain|water|sea|wave|shower/)) { wash(.5, .5, has(/wave|sea/) ? p => .3 + .7 * Math.sin(p * secs) ** 2 : undefined); for (let d = 0; d < secs * 26; d++) { const a = r() * n | 0; for (let i = 0; i < 260 && a + i < n; i++) o[a + i] += Math.sin(i * (.3 + r() * .02)) * .12 * Math.exp(-i / 60); } }
  if (has(/wind|storm/)) wash(3, .05, p => .4 + .6 * Math.sin(p * 9) ** 2);
  if (has(/thunder|crack|boom|bang|explo/)) { const a = n * .55 | 0; let q = 0; for (let i = a; i < n; i++) { q += ((r() - .5) - q) * .06; o[i] += q * 5 * Math.exp(-(i - a) / HZ * 1.6); } any = 1; }
  if (has(/door|creak|wood/)) { for (let i = 0; i < n * .6; i++) { const p = i / n; ph += (110 + 190 * p + 40 * Math.sin(p * 40)) / HZ; o[i] += saw(ph) * .16 * Math.abs(Math.sin(p * 70)); } const a = n * .72 | 0; for (let i = 0; i < 2600 && a + i < n; i++) o[a + i] += (r() - .5) * .9 * Math.exp(-i / 420) + Math.sin(i * .03) * .5 * Math.exp(-i / 700); any = 1; }
  if (has(/step|walk|foot|horse|knock/)) { for (let s = 0; s < secs; s += .5) { const a = s * HZ | 0; for (let i = 0; i < 1500 && a + i < n; i++) o[a + i] += (r() - .5) * .6 * Math.exp(-i / 160) + Math.sin(i * .05) * .4 * Math.exp(-i / 260); } any = 1; }
  if (has(/bell|ding|chime|coin|glass/)) { for (const f of [880, 1320, 2217]) for (let i = 0; i < n; i++) o[i] += Math.sin(6.283 * f * i / HZ) * .16 * Math.exp(-i / HZ * 2.4); any = 1; }
  if (!any) for (let i = 0; i < n; i++) { const p = i / n, e = Math.sin(Math.PI * p) ** 2; lp += ((r() - .5) - lp) * (.03 + .5 * e); o[i] = lp * 2.2 * e; }
  return o;
}
const made = new Map(), id = s => JSON.stringify(s);
export function hear(s) { const k = id(s); if (!made.has(k)) { const o = (s.t === 'voice' ? voice : s.t === 'music' ? music : sfx)(s); let top = .01; for (const v of o) top = Math.max(top, Math.abs(v)); for (let i = 0; i < o.length; i++) o[i] *= .82 / top; made.set(k, o); if (made.size > 24) made.delete(made.keys().next().value); } return made.get(k); }
export const length = s => hear(s).length / HZ;
export const peaks = (s, n = 120) => { const o = hear(s), w = o.length / n; return Array.from({ length: n }, (_, i) => { let m = 0; for (let j = i * w | 0; j < (i + 1) * w; j += 3) m = Math.max(m, Math.abs(o[j] || 0)); return m; }); };
const wavs = new Map();
/* a real .wav file: play it, download it */
export function wav(s) {
  const k = id(s); if (wavs.has(k)) return wavs.get(k); const o = hear(s), b = new DataView(new ArrayBuffer(44 + o.length * 2)), str = (at, t) => [...t].forEach((c, i) => b.setUint8(at + i, c.charCodeAt(0)));
  str(0, 'RIFF'); b.setUint32(4, 36 + o.length * 2, true); str(8, 'WAVEfmt '); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true); b.setUint32(24, HZ, true); b.setUint32(28, HZ * 2, true); b.setUint16(32, 2, true); b.setUint16(34, 16, true); str(36, 'data'); b.setUint32(40, o.length * 2, true); for (let i = 0; i < o.length; i++) b.setInt16(44 + i * 2, o[i] * 32767, true);
  const u = URL.createObjectURL(new Blob([b], { type: 'audio/wav' })); wavs.set(k, u); return u;
}
/* One thing plays at a time. A voice is read out loud by the computer when it has one; otherwise it mumbles. */
let now = null, tick = 0; const el = new Audio();
export const playing = () => now?.key;
export function stop() { cancelAnimationFrame(tick); el.pause(); globalThis.speechSynthesis?.cancel(); const w = now; now = null; w?.step?.(0, false); }
export function play(key, s, step, from = 0) {
  if (now?.key === key && !from) return stop(); stop(); const me = now = { key, step }, long = s.src ? 0 : length(s), told = globalThis.speechSynthesis?.getVoices?.() || []; let p = () => el.duration ? el.currentTime / el.duration : 0;
  const talk = s.t === 'voice' && !s.src && told.length && !from;
  if (talk) { const u = new SpeechSynthesisUtterance(s.text.replace(/\[[^\]]*\]/g, ' ')), v = s.voice || {}; u.voice = told.find(x => x.lang === v.lang) || told.find(x => x.lang.startsWith('en')) || told[0]; u.pitch = Math.max(.4, Math.min(1.7, (v.p || 150) / 150)); u.rate = v.s || 1; let far = 0; const t0 = performance.now(); u.onboundary = e => { far = e.charIndex / u.text.length; }; p = () => Math.max(far, Math.min(.98, (performance.now() - t0) / 1000 / (long * 1.25))); u.onend = u.onerror = () => now === me && stop(); speechSynthesis.speak(u); }
  else { el.src = s.src || wav(s); el.onloadedmetadata = () => { if (from) el.currentTime = from * el.duration; }; el.onended = () => now === me && stop(); el.play().catch(() => now === me && stop()); }
  (function go() { if (now !== me) return; step?.(p(), true); tick = requestAnimationFrame(go); })();
}
/* The waveform, drawn from the sound itself. */
export function wave(c, pk, p = 0) {
  const w = c.clientWidth, h = c.clientHeight, d = Math.min(2, devicePixelRatio || 1); if (!w) return; if (c.width !== w * d | 0) { c.width = w * d; c.height = h * d; } const x = c.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h);
  const st = getComputedStyle(c), on = st.getPropertyValue('--on').trim() || '#FECC15', off = st.getPropertyValue('--off').trim() || '#6E6E6E', n = Math.floor(w / 6); for (let i = 0; i < n; i++) { const v = pk[i * pk.length / n | 0] || 0, b = Math.max(3, v * h * .96); x.fillStyle = (i + .5) / n <= p ? on : off; x.fillRect(i * 6, (h - b) / 2, 4, b); }
}
/* The same sound, small enough to remember with the take (8 bit, 11 kHz). Long ones stay as a file for this visit. */
export function pocket(s) {
  const o = hear(s), k = HZ / 11025, n = o.length / k | 0; if (n > 11025 * 14) return wav(s); const b = new Uint8Array(44 + n), d = new DataView(b.buffer), str = (at, t) => [...t].forEach((c, i) => { b[at + i] = c.charCodeAt(0); });
  str(0, 'RIFF'); d.setUint32(4, 36 + n, true); str(8, 'WAVEfmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true); d.setUint32(24, 11025, true); d.setUint32(28, 11025, true); d.setUint16(32, 1, true); d.setUint16(34, 8, true); str(36, 'data'); d.setUint32(40, n, true); for (let i = 0; i < n; i++) b[44 + i] = 128 + o[i * k | 0] * 126;
  let t = ''; for (let i = 0; i < b.length; i += 8192) t += String.fromCharCode(...b.subarray(i, i + 8192)); return 'data:audio/wav;base64,' + btoa(t);
}
