/* Files from the computer. Read here, sent nowhere. Every file has its own line: how far it is, or what went wrong and what to do. */
import { $, $$, esc, icon, button, toast } from '../../js/lib.js';
import * as S from '../state.js';
import * as T from './things.js';
const MAX = 50 * 1048576, KEEP = 700 * 1024, OK = ['image', 'video', 'audio'];
let rows = [], el = null;
const read = b => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(b); });
async function picture(f) { const u = URL.createObjectURL(f), im = new Image(); im.src = u; await im.decode(); const w = im.naturalWidth || 800, h = im.naturalHeight || 800, k = Math.min(1, 1280 / Math.max(w, h)); let src; if (f.size < 160 * 1024) src = await read(f); else { const c = Object.assign(document.createElement('canvas'), { width: Math.round(w * k), height: Math.round(h * k) }); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); src = c.toDataURL('image/webp', .82); } URL.revokeObjectURL(u); return { src, r: w / h }; }
const film = f => new Promise((ok, no) => { const v = Object.assign(document.createElement('video'), { muted: true, playsInline: true, preload: 'auto', src: URL.createObjectURL(f) }), t = setTimeout(no, 9000); v.onerror = no; v.onloadeddata = () => { v.currentTime = Math.min(.3, (v.duration || 1) / 3); }; v.onseeked = async () => { clearTimeout(t); const k = Math.min(1, 900 / Math.max(v.videoWidth, v.videoHeight)), c = Object.assign(document.createElement('canvas'), { width: v.videoWidth * k, height: v.videoHeight * k }); c.getContext('2d').drawImage(v, 0, 0, c.width, c.height); ok({ src: c.toDataURL('image/webp', .8), film: f.size < KEEP ? await read(f) : v.src, r: v.videoWidth / v.videoHeight, of: 'video' }); }; });
const sound = f => new Promise((ok, no) => { const u = URL.createObjectURL(f), a = new Audio(u), t = setTimeout(no, 9000); a.onerror = no; a.onloadedmetadata = async () => { clearTimeout(t); ok({ audio: f.size < KEEP ? await read(f) : u, of: 'audio', r: 1.9 }); }; });

/* Resolves the things that made it. quiet: no tray, only a word about what failed. */
export async function upload(files, { project = null, folder = null, quiet = false, kinds = OK, bad = '' } = {}) {
  if (!S.signedIn()) { const { openDoor } = await import('../../js/door.js'); return new Promise(ok => openDoor({ then: () => ok(upload(files, { project, folder, quiet, kinds, bad })) })); }
  const mine = [...files].map(f => ({ id: S.uid('u-'), f, name: f.name, p: 0, state: 'going', project, folder, kinds, bad })); if (!quiet) { rows = [...mine, ...rows.filter(r => r.state !== 'done')]; draw(); }
  const out = []; for (const r of mine) { const i = await one(r, quiet); if (i) out.push(i); }
  const fail = mine.filter(r => r.state === 'bad'); if (quiet && fail.length) toast(fail.length > 1 ? `${fail.length} files did not work.` : `${fail[0].name}: ${fail[0].why}`); else if (!quiet && out.length && !fail.length) { setTimeout(() => { if (rows.every(r => r.state === 'done')) close(); }, 3200); }
  return out;
}
async function one(r, quiet) {
  const no = (why, fix) => { Object.assign(r, { state: 'bad', why, fix }); quiet || draw(); return null; }, t = r.f.type.split('/')[0];
  if (S.sim() === 'offline' || navigator.onLine === false) return no('You’re offline.', 'again'); if (!OK.includes(t)) return no('Only pictures, films and sounds.'); if (!r.kinds.includes(t)) return no(`That isn’t a ${T.KIND[r.kinds[0]]?.toLowerCase() || 'picture'}.`); if (r.f.size > MAX || r.f.big) return no('It’s over 50 MB.', 'tools'); if (r.bad) return no(r.bad, 'again'); if (S.sim() === 'full') return no('No room left.', 'bin');
  const go = t === 'image' ? picture(r.f) : t === 'video' ? film(r.f) : sound(r.f); go.catch(() => {}); const steps = quiet ? 0 : 6 + Math.min(20, r.f.size / 1e6 * 2);
  for (let k = 1; k <= steps; k++) { await new Promise(x => setTimeout(x, 70)); if (r.state !== 'going') return null; r.p = k / steps; bar(r); }
  let m; try { m = await go; } catch { return no('It would not open.'); }
  const i = S.add({ kind: 'upload', title: r.name, project: r.project, folder: r.folder, ...m }); if (!S.item(i.id)) return no('No room left.', 'bin'); r.state = 'done'; r.item = i.id; quiet || draw(); return i;
}
const bar = r => { const b = $(`[data-u="${r.id}"] [data-slot=progress]`, el); if (b) { b.setAttribute('aria-valuenow', Math.round(r.p * 100)); b.firstElementChild.style.width = r.p * 100 + '%'; } };
export const close = () => { rows.forEach(r => { if (r.state === 'going') r.state = 'off'; }); rows = []; el?.remove(); el = null; };
function draw() {
  if (!rows.length) return close(); if (!el) { el = document.createElement('section'); el.className = 'l-tray'; el.dataset.theme = 'light'; el.setAttribute('aria-label', 'Uploads'); el.addEventListener('click', press); document.body.append(el); }
  const going = rows.filter(r => r.state === 'going').length, bad = rows.filter(r => r.state === 'bad').length;
  el.innerHTML = `<header><h2 class="t-title" role="status">${going ? `Bringing in ${going}` : bad ? (bad === rows.length ? 'That didn’t work' : `${bad} didn’t work`) : rows.length > 1 ? 'All in' : 'It’s in'}</h2><button type="button" data-slot="button" data-variant="ghost" data-size="icon-sm" data-act="u-x" aria-label="${going ? 'Stop and close' : 'Close'}">${icon('x')}</button></header><ul>${rows.map(r => `<li data-u="${r.id}" data-state="${r.state}"><div><b>${esc(r.name)}</b>${r.state === 'bad' ? `<small>${r.why}</small>` : r.state === 'done' ? '<small>In your library</small>' : `<div data-slot="progress" role="progressbar" aria-label="${esc(r.name)}" aria-valuenow="0" style="--h:10px"><div data-slot="progress-indicator" style="width:${r.p * 100}%;transform:none"></div></div>`}</div>${r.state === 'bad' ? (r.fix === 'again' ? button('again', 'Try again', { act: 'u-again', size: 'sm', variant: 'secondary' }) : r.fix === 'tools' ? button('minus', 'Squash it', { href: '#tools', size: 'sm', variant: 'secondary' }) : r.fix === 'bin' ? button('bin', 'Open bin', { href: '#library/bin', size: 'sm', variant: 'secondary' }) : '') : r.state === 'going' ? button('x', 'Stop', { act: 'u-stop', size: 'sm', variant: 'ghost' }) : button('eye', 'See it', { act: 'u-see', size: 'sm', variant: 'secondary' })}</li>`).join('')}</ul>`;
}
function press(e) { const a = e.target.closest('[data-act]')?.dataset.act, r = rows.find(x => x.id === e.target.closest('[data-u]')?.dataset.u); if (a === 'u-x') close(); if (a === 'u-stop') { r.state = 'off'; rows = rows.filter(x => x !== r); draw(); } if (a === 'u-again') { r.state = 'going'; r.p = 0; r.bad = ''; draw(); one(r); } if (a === 'u-see') import('./viewer.js').then(m => m.open(r.item)); }
/* files dropped or pasted anywhere on a page */
export function dropZone(box, opt) {
  let n = 0; const has = e => e.dataTransfer?.types.includes('Files'), veil = Object.assign(document.createElement('div'), { className: 'l-veil', innerHTML: '<b class="t-shout">Let go.</b>' }); veil.dataset.theme = 'yellow';
  const en = e => { if (has(e) && !$('dialog[open]')) { e.preventDefault(); if (!n++) document.body.append(veil); } }, le = e => { if (has(e) && --n <= 0) { n = 0; veil.remove(); } }, ov = e => { if (has(e)) e.preventDefault(); }, dr = e => { if (!has(e) || $('dialog[open]')) return; e.preventDefault(); n = 0; veil.remove(); upload(e.dataTransfer.files, opt()); }, pa = e => { if (e.clipboardData?.files.length && !$('dialog[open]')) upload(e.clipboardData.files, opt()); };
  addEventListener('dragenter', en); addEventListener('dragleave', le); addEventListener('dragover', ov); addEventListener('drop', dr); addEventListener('paste', pa);
  return () => { veil.remove(); removeEventListener('dragenter', en); removeEventListener('dragleave', le); removeEventListener('dragover', ov); removeEventListener('drop', dr); removeEventListener('paste', pa); };
}
export const ask = (opt = {}) => { const i = Object.assign(document.createElement('input'), { type: 'file', multiple: true, accept: 'image/*,video/*,audio/*' }); i.onchange = () => i.files.length && upload(i.files, opt); i.click(); };
