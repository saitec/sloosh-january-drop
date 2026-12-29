/* What the library, the viewer, the picker and projects all do to a thing: show it, save it, move it, share it, post it. */
import { $, $$, esc, icon, button, dialog, toast, copy, critter, sheet } from '../../js/lib.js';
import { tile, menu, askFor, toggle, flip, picks, press } from '../ui.js';
import * as S from '../state.js';
export const css = sheet('../app/library/library.css');

/* ---- what is it ---- */
export const soundOf = i => i.audio || i.sound || (typeOf(i) === 'audio' && (i.film || (!/^data:image|\.(webp|png|jpe?g)$/i.test(i.src || '') && i.src))) || '';
export function typeOf(i) { return i.kind === 'upload' ? i.of || (i.film ? 'video' : 'image') : i.kind === 'element' ? 'element' : i.kind || 'image'; }
export const KIND = { image: 'Picture', video: 'Film', audio: 'Sound', element: 'Element' };
export const slug = t => String(t || '').toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'thing';
export const tagOf = i => i.tag || slug(i.title);
export const STATUS = ['Needs review', 'In progress', 'Approved', 'Rejected'];
export const WHO = () => S.user()?.name || 'Jules';
/* a shape made from the name, the same every time, for a sound nobody has opened yet */
export const bars = (seed, n = 40) => { let h = 7; for (const c of String(seed)) h = h * 31 + c.charCodeAt(0) | 0; return Array.from({ length: n }, (_, i) => { h = h * 1103515245 + 12345 | 0; return .18 + .82 * Math.abs(Math.sin(i * .7 + (h & 255) / 90)) * (.45 + ((h >>> 9) & 255) / 460); }).map(v => Math.min(1, v)); };
export const wave = (seed, n) => `<span class="l-wave" aria-hidden="true">${bars(seed, n).map(v => `<i style="--a:${v.toFixed(2)}"></i>`).join('')}</span>`;
/* one thing in a wall. A sound has no picture, so it shows its own shape. */
export const show = (i, o = {}) => typeOf(i) !== 'audio' ? tile(i, o) : `<figure class="a-tile l-aud" style="--r:1.9" data-id="${i.id}"><button type="button" data-open class="pic" aria-label="${esc(i.title)}">${wave(i.id)}<b>${esc(i.title)}</b></button>${o.pick == null ? '' : `<button type="button" class="a-pick" data-slot="checkbox" role="checkbox" aria-checked="${o.pick}" data-state="${o.pick ? 'checked' : 'unchecked'}" aria-label="Pick ${esc(i.title)}"></button>`}${o.more || ''}</figure>`;
/* a slider with its name and number: range('light','Light',-100,100,0) */
export const range = (id, label, lo, hi, v, step = 1, out = v) => `<label class="sl l-sl"><span>${label}</span><output>${out}</output><span data-slot="slider" style="--v:${(v - lo) / (hi - lo)}"><span data-slot="slider-track"><span data-slot="slider-range"></span></span><span data-slot="slider-thumb"></span><input type="range" data-range="${id}" min="${lo}" max="${hi}" step="${step}" value="${v}" aria-label="${label}"></span></label>`;
export const slid = i => i.parentElement.style.setProperty('--v', (i.value - i.min) / (i.max - i.min));

/* The toast sits under an open dialog, where nobody can press Undo. It moves in while the dialog is open. */
const box = $('#toast'); export const toastBox = box;
export const hostToast = d => d.append(box); export const freeToast = () => document.body.append(box);

/* ---- saving to the computer ---- */
const ext = b => ({ 'image/webp': 'webp', 'image/png': 'png', 'image/jpeg': 'jpg', 'image/gif': 'gif', 'image/svg+xml': 'svg', 'video/mp4': 'mp4', 'video/webm': 'webm', 'video/quicktime': 'mov', 'audio/mpeg': 'mp3', 'audio/wav': 'wav', 'audio/x-wav': 'wav', 'audio/ogg': 'ogg', 'audio/mp4': 'm4a' })[b.type.split(';')[0]] || b.type.split('/')[1] || 'bin';
export const give = (blob, name) => { const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
const fileOf = async i => { const u = typeOf(i) === 'audio' ? soundOf(i) : i.film || i.src; if (!u) throw 0; const r = await fetch(u); if (!r.ok) throw 0; const b = await r.blob(); return { b, name: `${i.title.replace(/\.[a-z0-9]{2,4}$/i, '').replace(/[\\/:*?"<>|]+/g, ' ').trim() || 'Sloosh'}.${ext(b)}` }; };
/* a plain zip, nothing squeezed: films and pictures are already small */
const CRC = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
async function zip(files) {
  const te = new TextEncoder(), parts = [], dir = []; let at = 0;
  for (const f of files) {
    const d = new Uint8Array(await f.b.arrayBuffer()), nm = te.encode(f.name); let c = ~0; for (const x of d) c = CRC[(c ^ x) & 255] ^ (c >>> 8); c = ~c >>> 0;
    const h = (sig, len) => { const v = new DataView(new ArrayBuffer(len)); v.setUint32(0, sig, true); return v; }, L = h(0x04034b50, 30), C = h(0x02014b50, 46);
    for (const [v, o] of [[L, 4], [C, 6]]) { v.setUint16(o, 20, true); v.setUint16(o + 2, 0x800, true); v.setUint16(o + 8, 33, true); v.setUint32(o + 10, c, true); v.setUint32(o + 14, d.length, true); v.setUint32(o + 18, d.length, true); v.setUint16(o + 22, nm.length, true); }
    C.setUint16(4, 20, true); C.setUint32(42, at, true); parts.push(L, nm, d); dir.push(C, nm); at += 30 + nm.length + d.length;
  }
  const size = dir.reduce((a, x) => a + x.byteLength, 0), E = new DataView(new ArrayBuffer(22)); E.setUint32(0, 0x06054b50, true); E.setUint16(8, files.length, true); E.setUint16(10, files.length, true); E.setUint32(12, size, true); E.setUint32(16, at, true);
  return new Blob([...parts, ...dir, E], { type: 'application/zip' });
}
export const LIMIT = 10;
export async function download(ids) {
  const l = [].concat(ids).map(S.item).filter(Boolean); if (l.length > LIMIT) return toast(`Ten at a time. Let go of ${l.length - LIMIT}.`);
  if (S.sim() === 'offline' || navigator.onLine === false) return toast('You’re offline. Try again in a bit.');
  if (l.length > 1) toast('Packing them up.');
  const got = (await Promise.all(l.map(i => fileOf(i).catch(() => null)))), ok = got.filter(Boolean), names = {}; for (const f of ok) { const n = names[f.name] = (names[f.name] || 0) + 1; if (n > 1) f.name = f.name.replace(/(\.\w+)$/, ` ${n}$1`); }
  if (!ok.length) return toast('That file is gone from this browser.');
  if (ok.length === 1) give(ok[0].b, ok[0].name); else give(await zip(ok), 'Sloosh.zip');
  toast(ok.length < l.length ? `${ok.length} saved. ${l.length - ok.length} would not open.` : ok.length > 1 ? `${ok.length} saved to your computer.` : 'Saved to your computer.');
}
export const downloadOne = i => fileOf(i).then(f => { give(f.b, f.name); toast('Saved to your computer.'); }, () => toast('That file is gone from this browser.'));
/* the details of many things as a sheet */
export function details(ids) { const q = v => `"${String(v ?? '').replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`, l = [].concat(ids).map(S.item).filter(Boolean); give(new Blob([[['Name', 'Kind', 'Prompt', 'Model', 'Credits', 'Status', 'Tags', 'Made'].join(), ...l.map(i => [i.title, KIND[typeOf(i)], i.prompt, i.model, i.cost, i.status, (i.tags || []).join(' '), new Date(i.at).toISOString()].map(q).join())].join('\n')], { type: 'text/csv' }), 'Sloosh details.csv'); toast('Details saved as a sheet.'); }

/* ---- projects ---- */
export const project = id => S.projects().find(p => p.id === id);
export function patch(id, more, what) { S.saveProjects(S.projects().map(p => p.id === id ? { ...p, ...more, at: Date.now(), log: what ? [{ at: Date.now(), who: WHO(), what }, ...(p.log || [])].slice(0, 40) : p.log } : p)); }
export const live = () => S.projects().filter(p => !p.off && !p.gone);
export function put(ids, pid, folder = null) {
  ids = [].concat(ids); const was = ids.map(id => [id, S.item(id)?.project ?? null, S.item(id)?.folder ?? null]), p = project(pid); S.change(ids, { project: pid, folder });
  if (p) patch(pid, {}, ids.length > 1 ? `added ${ids.length} things` : `added ${S.item(ids[0])?.title}`);
  toast(p ? `In ${p.name}.` : 'Out of the project.', ['Undo', () => { for (const [id, pr, f] of was) S.change(id, { project: pr, folder: f }); }]);
}
/* pick a project from a menu on any button */
export function move(b, ids, after) {
  ids = [].concat(ids); const now = ids.length === 1 && S.item(ids[0])?.project, go = pid => { put(ids, pid); after?.(); };
  menu(b, [...live().map(p => ['folder', esc(p.name), () => go(p.id), p.id === now ? 'on' : '']), live().length ? null : undefined, ['plus', 'New project', async () => { const n = await askFor('Name the project', { hint: 'Winter launch', yes: 'Make it' }); if (n) go(S.addProject(n).id); }], now && ['x', 'Take it out', () => go(null)]].filter(x => x !== undefined && x !== false), { label: 'Move to' });
}

/* ---- favourite ---- */
export const love = ids => { ids = [].concat(ids); const on = !ids.every(id => S.item(id)?.fav); S.change(ids, { fav: on }); return on; };

/* ---- share: a link, who can open it, and off again ---- */
export function share(id) {
  const i = S.item(id), link = `${location.origin}${location.pathname}#library/shared/${id}`; let v = i.share || { on: false, who: 'link' };
  const d = dialog(`<div class="l-share"><h2 class="t-title">Share ${esc(i.title)}</h2>${toggle('l-on', 'Link is on', v.on)}<div data-more><div class="l-link"><input data-slot="input" readonly aria-label="The link" value="${esc(link)}">${button('copy', 'Copy', { act: 'l-copy', size: 'default' })}</div><fieldset><legend>Who can open it</legend>${picks([['link', 'Anyone'], ['team', 'Your team']], v.who, 'who', 'Who can open it')}</fieldset>${toggle('l-prompt', 'Show the prompt', v.prompt !== false)}</div><p class="t-small" aria-live="polite"></p></div>`, { kind: 'a-small l-dark', theme: 'dark', label: 'Share', onclose: () => (at?.isConnected ? at : document.body).append(box) });
  const at = box.parentElement; hostToast(d);
  const draw = () => { $('[data-more]', d).inert = !v.on; $('[data-more]', d).style.opacity = v.on ? 1 : .35; $('.t-small', d).textContent = !v.on ? 'Only you can see it.' : v.who === 'team' ? 'Only Northwind can open it.' : 'Anyone with the link can open it.'; }, save = m => { v = { ...v, ...m }; S.change(id, { share: v }); draw(); };
  d.addEventListener('click', e => { const s = e.target.closest('[role=switch]'), w = e.target.closest('[data-who]'); if (s) { const on = flip(s); save(s.id === 'l-on' ? { on } : { prompt: on }); if (s.id === 'l-on') toast(on ? 'Link is on.' : 'Link is off. Old copies stop working.'); }
    if (w) { if (w.dataset.who === 'team' && !S.has('pro')) return S.allow('pro', 'Sharing with a team'); press(d, 'who', w.dataset.who); save({ who: w.dataset.who }); } if (e.target.closest('[data-act=l-copy]')) copy(link, 'Link copied.'); });
  draw(); if (!v.on) $('#l-on', d).focus({ focusVisible: false });
}
/* ---- the feed ---- */
export function post(id, after) {
  const i = S.item(id); if (i.posted) { S.change(id, { posted: 0 }); toast('Taken down.', ['Undo', () => { S.change(id, { posted: Date.now() }); after?.(); }]); return after?.(); }
  const at = box.parentElement, d = dialog(`<form class="a-sure l-post">${critter('bird-go')}<div><h2 class="t-title">Show everyone?</h2>${toggle('l-pr', 'Show the prompt', true)}<label class="l-ok"><input type="checkbox" data-slot="checkbox" id="l-mine"><span>It’s mine, and everyone in it said yes.</span></label><p data-slot="field-error" role="status"></p><div class="duo"><button data-slot="button" data-size="lg" data-variant="default">${icon('share')}<span>Post it</span></button>${button('back', 'Keep it to myself', { act: 'close', variant: 'secondary' })}</div></div></form>`, { kind: 'a-small', label: 'Post to the feed', onclose: () => (at?.isConnected ? at : document.body).append(box) });
  $('#l-pr', d).onclick = e => flip(e.currentTarget);
  $('form', d).onsubmit = e => { e.preventDefault(); if (!$('#l-mine', d).checked) { $('[role=status]', d).textContent = 'Tick this first.'; return $('#l-mine', d).focus(); } S.change(id, { posted: Date.now(), postPrompt: $('#l-pr', d).getAttribute('aria-checked') === 'true' }); d.close(); S.push({ text: `${i.title} is on the feed.`, go: '#library', src: i.src }); toast('It’s on the feed.', ['Take it down', () => { S.change(id, { posted: 0 }); after?.(); }]); after?.(); };
}
/* put it in the library, and say so if the browser is full */
export function keep(i) { const it = S.add(i); if (S.item(it.id)) return it; toast('No room left. Empty the bin.', ['Open the bin', () => { location.hash = 'library/bin'; }]); return null; }
export const element = (...a) => import('./elements.js').then(m => m.make(...a));
export const openElement = id => import('./elements.js').then(m => m.open(id));
/* the tile next door, by where it sits on the screen */
export function near(t, key, wall) {
  const l = $$('.a-tile', wall), i = l.indexOf(t); if (key === 'ArrowRight') return l[i + 1]; if (key === 'ArrowLeft') return l[i - 1];
  const r = t.getBoundingClientRect(), cx = r.left + r.width / 2, up = key === 'ArrowUp'; let best, bd = 1e9;
  for (const x of l) { const q = x.getBoundingClientRect(), dy = up ? r.top - q.bottom : q.top - r.bottom; if (dy < -4) continue; const d = dy * 4 + Math.abs(q.left + q.width / 2 - cx); if (d < bd) { bd = d; best = x; } } return best;
}
