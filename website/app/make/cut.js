/* Plays a list of shots as one film on one canvas, and records that canvas to a real file.
   shot: { src, at, len, t }   look: '' | 'mono' | 'warm' | 'faded'   shape: width over height */
export const LOOKS = [['', 'As filmed'], ['mono', 'Black and white'], ['warm', 'Warm'], ['faded', 'Faded']];
export const css = { '': 'none', mono: 'grayscale(1) contrast(1.15)', warm: 'sepia(.35) saturate(1.35)', faded: 'saturate(.6) contrast(.86) brightness(1.1)' };
export const total = l => l.reduce((n, s) => n + s.len, 0);
export class Cut {
  constructor(canvas, { shots, look = '', shape = 1, mute = false, ontime, onend } = {}) { this.c = canvas; this.x = canvas.getContext('2d'); Object.assign(this, { shots, look, mute, ontime, onend, t: 0, on: false, i: -1 }); this.v = [0, 1].map(() => Object.assign(document.createElement('video'), { playsInline: true, preload: 'auto', muted: mute })); this.now = 0; this.size(shape); this.seek(0); }
  size(shape, long = 720) { this.c.width = shape >= 1 ? long : Math.round(long * shape / 2) * 2; this.c.height = shape >= 1 ? Math.round(long / shape / 2) * 2 : long; this.draw(); }
  where(t) { let a = 0; for (let i = 0; i < this.shots.length; i++) { const l = this.shots[i].len; if (t < a + l || i === this.shots.length - 1) return { i, a, local: Math.min(l, t - a) }; a += l; } return { i: 0, a: 0, local: 0 }; }
  /* put a shot in one of the two players, ready at a moment */
  cue(v, s, local = 0) { const u = new URL(s.src, document.baseURI).href; const at = v._at = s.at + local; if (v.src !== u) { v.src = u; v.onloadedmetadata = () => { v.currentTime = v._at; }; } else if (!v.readyState) return void (v._shot = s); else if (Math.abs(v.currentTime - at) > .05) v.currentTime = at; v._shot = s; v.onseeked = v.onloadeddata = () => { if (v === this.v[this.now]) this.draw(); }; }
  seek(t) { this.t = Math.max(0, Math.min(t, total(this.shots) - .01)); const w = this.where(this.t); this.i = w.i; if (!this.shots.length) return this.draw(); const v = this.v[this.now]; this.cue(v, this.shots[w.i], w.local); this.ready(); this.last = performance.now(); if (this.on) v.play().catch(() => {}); this.ontime?.(this.t, w.i); }
  ready() { const n = this.shots[this.i + 1]; const o = this.v[1 - this.now]; o.pause(); if (n) this.cue(o, n); }
  play() { if (this.on || !this.shots.length) return; if (this.t >= total(this.shots) - .05) this.seek(0); this.on = true; this.last = performance.now(); this.v[this.now].muted = this.mute; this.v[this.now].play().catch(() => {}); this.raf = requestAnimationFrame(this.tick); }
  pause() { this.on = false; cancelAnimationFrame(this.raf); this.v.forEach(v => v.pause()); }
  tick = n => {
    if (!this.on) return; const v = this.v[this.now], d = Math.min(.1, (n - this.last) / 1000); this.last = n; if (v.readyState >= 2) this.t += d; const w = this.where(this.t);
    if (this.t >= total(this.shots)) { this.pause(); this.t = total(this.shots); this.ontime?.(this.t, this.shots.length - 1); return this.onend?.(); }
    if (w.i !== this.i) { v.pause(); this.i = w.i; this.now = 1 - this.now; const o = this.v[this.now]; if (o._shot !== this.shots[w.i]) this.cue(o, this.shots[w.i], w.local); o.muted = this.mute; o.play().catch(() => {}); this.ready(); }
    this.draw(); this.ontime?.(this.t, w.i); this.raf = requestAnimationFrame(this.tick);
  };
  draw() { const v = this.v?.[this.now], { x, c } = this; if (!v || v.readyState < 2) return; const W = v.videoWidth, H = v.videoHeight, k = Math.min(c.width / W, c.height / H), w = W * k, h = H * k; x.filter = 'none'; x.fillStyle = '#0A0A0A'; x.fillRect(0, 0, c.width, c.height); x.filter = css[this.look] || 'none'; x.drawImage(v, (c.width - w) / 2, (c.height - h) / 2, w, h); }
  /* Films itself from start to end. Resolves a Blob, or null when stopped. */
  async record(onp) {
    const type = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/webm;codecs=vp9,opus', 'video/webm'].find(t => window.MediaRecorder?.isTypeSupported(t)); if (!type || !this.c.captureStream) throw Error('nope');
    const st = this.c.captureStream(30); let ac; if (!this.mute) { ac = new AudioContext(); const out = ac.createMediaStreamDestination(); this.v.forEach(v => ac.createMediaElementSource(v).connect(out)); out.stream.getAudioTracks().forEach(t => st.addTrack(t)); await ac.resume(); }
    this.seek(0); await new Promise(r => { const v = this.v[this.now]; if (v.readyState >= 2 && !v.seeking) r(); else v.addEventListener('seeked', r, { once: true }); setTimeout(r, 2500); });
    const rec = new MediaRecorder(st, { mimeType: type, videoBitsPerSecond: 5e6 }), parts = []; rec.ondataavailable = e => e.data.size && parts.push(e.data);
    return new Promise(ok => { this.cancel = () => { this.stopped = true; this.pause(); rec.stop(); }; this.ontime = t => onp(t / total(this.shots)); this.onend = () => rec.stop(); rec.onstop = () => { ac?.close(); ok(this.stopped ? null : new Blob(parts, { type: type.split(';')[0] })); }; rec.start(250); this.play(); });
  }
  stop() { this.pause(); this.v.forEach(v => { v.removeAttribute('src'); v.load(); }); }
}
