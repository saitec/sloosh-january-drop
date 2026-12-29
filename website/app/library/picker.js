/* Pick things you already have, or bring one in. choose({ kinds, max }) -> a list of items, in the order they were picked. [] when closed. */
import { $, $$, esc, icon, button, dialog, toast, round } from '../../js/lib.js';
import { picks, press } from '../ui.js';
import * as S from '../state.js';
import * as T from './things.js';

export async function choose({ kinds = ['image'], max = 1, title = '', tab = 'library' } = {}) {
  await T.css; kinds = [].concat(kinds);
  return new Promise(ok => {
    let got = [], done = false, q = ''; const one = max === 1, word = kinds.length > 1 ? 'things' : ({ image: 'pictures', video: 'films', audio: 'sounds' })[kinds[0]] || 'things', was = $('#toast').parentElement;
    const can = i => kinds.includes(i.kind === 'element' ? 'image' : T.typeOf(i)) || kinds.includes(i.kind);
    const listOf = () => S.items({ q }).filter(can).filter(i => tab === 'library' ? !['upload', 'element'].includes(i.kind) : tab === 'uploads' ? i.kind === 'upload' : i.kind === 'element');
    const d = dialog(`<div class="l-pick"><header><h2 class="t-title">${title || (one ? `Pick a ${word.slice(0, -1)}` : `Pick up to ${max}`)}</h2>${round('x', 'Close', 'close', 'data-variant="ghost"')}</header><div class="l-pick-b">${picks([['library', 'Library'], ['uploads', 'Uploads'], ...(kinds.includes('image') || kinds.includes('element') ? [['elements', 'Elements']] : [])], tab, 'tab', 'Where from')}<label class="l-find">${icon('search')}<span class="vh">Search</span><input type="search" placeholder="Search"></label>${button('add', 'Upload', { act: 'p-up', size: 'default', variant: 'secondary' })}</div><div class="l-pick-w" tabindex="-1"></div><footer><div class="l-got" aria-live="polite"></div>${button('check', 'Use it', { act: 'p-ok' })}</footer></div>`, { theme: 'dark', kind: 'l-picker', label: 'Pick from your library', onclose: () => { (was?.isConnected ? was : document.body).append(T.toastBox); stop(); if (!done) ok([]); } });
    T.hostToast(d); const w = $('.l-pick-w', d);
    const draw = () => { const l = listOf(); w.innerHTML = l.length ? `<div class="a-wall">${l.map(i => T.show(i, { more: one ? '' : `<b class="l-n">${got.includes(i.id) ? got.indexOf(i.id) + 1 : ''}</b>` })).join('')}</div>` : `<div class="l-none"><b class="t-title">${q ? `No ${word} called ${esc(q)}.` : tab === 'uploads' ? 'Nothing uploaded yet.' : tab === 'elements' ? 'No elements yet.' : S.signedIn() ? `No ${word} yet.` : 'Your library is empty.'}</b>${button('add', 'Upload one', { act: 'p-up', size: 'default' })}</div>`; mark(); };
    const mark = () => { $$('.a-tile', w).forEach(t => { const n = got.indexOf(t.dataset.id); t.classList.toggle('is-on', n >= 0); $('.pic', t).setAttribute('aria-pressed', n >= 0); const b = $('.l-n', t); if (b) b.textContent = n < 0 ? '' : n + 1; }); const g = $('.l-got', d); g.innerHTML = got.map(id => { const i = S.item(id); return i ? `<button type="button" data-out="${id}" aria-label="Let go of ${esc(i.title)}">${T.typeOf(i) === 'audio' ? icon('music') : `<img src="${esc(i.src)}" alt="">`}</button>` : ''; }).join(''); const b = $('[data-act=p-ok]', d); b.disabled = !got.length; $('span', b).textContent = got.length > 1 ? `Use all ${got.length}` : 'Use it'; };
    const take = id => { const n = got.indexOf(id); if (n >= 0) got.splice(n, 1); else if (one) got = [id]; else if (got.length >= max) return toast(`${max} is the most.`); else got.push(id); mark(); };
    const finish = () => { if (!got.length) return; done = true; ok(got.map(S.item).filter(Boolean)); d.close(); };
    const bring = async files => { const l = files || await chooseRaw(kinds, max); if (!l.length) return; const m = await import('./up.js'), made = await m.upload(l, { quiet: true, kinds }); if (!made.length) return; tab = 'uploads'; q = ''; $('input[type=search]', d).value = ''; press(d, 'tab', tab); for (const i of made) if (!got.includes(i.id)) { if (one) got = [i.id]; else if (got.length < max) got.push(i.id); } draw(); };
    d.addEventListener('click', e => { const t = e.target.closest('[data-tab]'), p = e.target.closest('.a-tile'), o = e.target.closest('[data-out]'), a = e.target.closest('[data-act]')?.dataset.act; if (t) { tab = t.dataset.tab; press(d, 'tab', tab); draw(); } else if (p) take(p.dataset.id); else if (o) take(o.dataset.out); else if (a === 'p-up') { e.stopPropagation(); bring(); } else if (a === 'p-ok') { e.stopPropagation(); finish(); } });
    w.addEventListener('dblclick', e => { const p = e.target.closest('.a-tile'); if (p) { if (!got.includes(p.dataset.id)) take(p.dataset.id); finish(); } });
    $('input[type=search]', d).addEventListener('input', e => { q = e.target.value.trim(); draw(); });
    d.addEventListener('keydown', e => { const p = e.target.closest?.('.a-tile'); if (p && /^Arrow/.test(e.key)) { const n = T.near(p, e.key, w); if (n) { e.preventDefault(); $('.pic', n).focus(); } } });
    d.addEventListener('dragover', e => { if (e.dataTransfer.types.includes('Files')) { e.preventDefault(); d.dataset.over = 1; } }); d.addEventListener('dragleave', e => { if (!d.contains(e.relatedTarget)) delete d.dataset.over; }); d.addEventListener('drop', e => { e.preventDefault(); e.stopPropagation(); delete d.dataset.over; bring([...e.dataTransfer.files]); });
    d.addEventListener('paste', e => { const f = [...e.clipboardData.files]; if (f.length) bring(f); });
    const stop = S.on('items', () => mark()); draw(); w.focus({ focusVisible: false });
  });
}
const chooseRaw = (kinds, max) => new Promise(ok => { const i = Object.assign(document.createElement('input'), { type: 'file', multiple: max > 1, accept: kinds.filter(k => k !== 'element').map(k => k + '/*').join() || 'image/*' }); i.onchange = () => ok([...i.files]); i.oncancel = () => ok([]); i.click(); });
