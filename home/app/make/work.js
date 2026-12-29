/* What each quick tool really does to a file. Everything happens in this tab. */
import { load, canvas } from './bits.js';
import { gif } from './gif.js';
const blob = (c, type, q) => new Promise((ok, no) => c.toBlob(b => b && b.type === type ? ok(b) : no(Error('This browser can’t write that kind.')), type, q));
export const picture = async (src, { type, w, h, crop = [0, 0, 1, 1], fill = true, q = .9 }) => {
  const i = await load(src), W = i.naturalWidth, H = i.naturalHeight, [cx, cy, cw, ch] = [crop[0] * W, crop[1] * H, crop[2] * W, crop[3] * H], ow = w || Math.round(cw), oh = h || Math.round(ch); if (ow * oh > 1.2e8) throw Error('That is too many pixels.'); const c = canvas(ow, oh), x = c.getContext('2d'); if (type === 'image/jpeg') { x.fillStyle = '#fff'; x.fillRect(0, 0, ow, oh); }
  x.imageSmoothingQuality = 'high'; const k = fill ? Math.max(ow / cw, oh / ch) : Math.min(ow / cw, oh / ch), dw = cw * k, dh = ch * k; x.drawImage(i, cx, cy, cw, ch, (ow - dw) / 2, (oh - dh) / 2, dw, dh); return blob(c, type, q);
};
export const video = src => new Promise((ok, no) => { const v = Object.assign(document.createElement('video'), { src, playsInline: true, preload: 'auto' }); v.onloadeddata = () => ok(v); v.onerror = () => no(Error('This browser can’t open that video.')); });
const seek = (v, t) => new Promise(r => { const done = () => { v.removeEventListener('seeked', done); clearTimeout(k); r(); }, k = setTimeout(done, 3000); v.addEventListener('seeked', done); v.currentTime = t; });
export async function toGif(src, { from = 0, secs = 4, w = 320, fps = 12 }, onp, live) {
  const v = await video(src); v.muted = true; const h = Math.round(w * v.videoHeight / v.videoWidth), c = canvas(w, h), x = c.getContext('2d', { willReadFrequently: true }), n = Math.max(1, Math.floor(Math.min(secs, v.duration - from) * fps)), f = [];
  for (let i = 0; i < n; i++) { await seek(v, Math.min(v.duration - .01, from + i / fps + .001)); if (!live()) return null; x.drawImage(v, 0, 0, w, h); f.push(x.getImageData(0, 0, w, h)); onp((i + 1) / n * .5); } return gif(f, fps, p => onp(.5 + p / 2), live);
}
export const canFilm = () => !!(window.MediaRecorder && HTMLCanvasElement.prototype.captureStream);
export const filmType = () => ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'].find(t => MediaRecorder.isTypeSupported(t));
/* Plays the video once into a canvas and records that, so it takes as long as the video lasts. */
export async function refilm(src, { crop = [0, 0, 1, 1], max = 1280, bps = 2.5e6 }, onp, live) {
  const v = await video(src), W = v.videoWidth * crop[2], H = v.videoHeight * crop[3], k = Math.min(1, max / Math.max(W, H)), c = canvas(Math.round(W * k / 2) * 2, Math.round(H * k / 2) * 2), x = c.getContext('2d'), st = c.captureStream(30), ac = new AudioContext(), type = filmType(); let has = false;
  try { const out = ac.createMediaStreamDestination(); ac.createMediaElementSource(v).connect(out); await ac.resume(); out.stream.getAudioTracks().forEach(t => st.addTrack(t)); has = true; } catch {}
  const rec = new MediaRecorder(st, { mimeType: type, videoBitsPerSecond: bps, audioBitsPerSecond: 64000 }), parts = []; rec.ondataavailable = e => e.data.size && parts.push(e.data); const draw = () => x.drawImage(v, crop[0] * v.videoWidth, crop[1] * v.videoHeight, W, H, 0, 0, c.width, c.height); draw();
  return new Promise((ok, no) => { let raf; const stop = () => { cancelAnimationFrame(raf); if (rec.state !== 'inactive') rec.stop(); }, tick = () => { if (!live()) { v.pause(); parts.length = 0; return stop(); } draw(); onp(v.currentTime / v.duration); raf = requestAnimationFrame(tick); }; rec.onstop = () => { ac.close(); ok(live() && parts.length ? new Blob(parts, { type: type.split(';')[0] }) : null); }; v.onended = stop; rec.start(500); v.muted = !has; v.play().then(tick).catch(no); });
}
export async function sound(file, onp) {
  onp(.1); const ac = new AudioContext(); let a; try { a = await ac.decodeAudioData(await file.arrayBuffer()); } catch { throw Error('There’s no sound in that one.'); } finally { ac.close(); } onp(.6);
  const ch = Math.min(2, a.numberOfChannels), n = a.length, out = new DataView(new ArrayBuffer(44 + n * ch * 2)), s = (o, t) => [...t].forEach((c, i) => out.setUint8(o + i, c.charCodeAt())); s(0, 'RIFF'); out.setUint32(4, 36 + n * ch * 2, true); s(8, 'WAVEfmt '); out.setUint32(16, 16, true); out.setUint16(20, 1, true); out.setUint16(22, ch, true); out.setUint32(24, a.sampleRate, true); out.setUint32(28, a.sampleRate * ch * 2, true); out.setUint16(32, ch * 2, true); out.setUint16(34, 16, true); s(36, 'data'); out.setUint32(40, n * ch * 2, true);
  const D = Array.from({ length: ch }, (_, i) => a.getChannelData(i)); let o = 44; for (let i = 0; i < n; i++) for (let c = 0; c < ch; c++) { const v = Math.max(-1, Math.min(1, D[c][i])); out.setInt16(o, v < 0 ? v * 32768 : v * 32767, true); o += 2; } onp(1); return new Blob([out], { type: 'audio/wav' });
}
