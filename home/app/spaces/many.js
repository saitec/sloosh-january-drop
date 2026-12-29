/* One row, one product. Paste a list, drop in pictures, and they find each other by name. */
import { $, $$, esc, icon, button, round, credits, dialog, toast } from '../../js/lib.js';
import { area, readFiles, chooseFiles, choose, S } from '../ui.js';
import { sampleRows } from './engine.js';
const tidy = t => t.toLowerCase().replace(/\.[a-z0-9]+$/, '').replace(/[^a-z0-9]+/g, '');
export function many(box, s, rows, change, opts) {
  const t = s.fields.find(f => f.id === s.many && f.type !== 'long') || null, MAX = 50;
  const row = (x, i) => `<li data-r="${i}"${opts.bad && !x.src ? ' data-bad' : ''}><button type="button" class="p" data-act="m-pic" aria-label="${x.src ? 'Change' : 'Add'} the picture for row ${i + 1}">${x.src ? `<img src="${x.src}" alt="">` : icon('pic')}</button><input data-slot="input" data-n="name" value="${esc(x.name)}" placeholder="Product" aria-label="Product in row ${i + 1}">${t ? `<input data-slot="input" data-n="text" value="${esc(x.text)}" placeholder="${esc(t.hint || t.label)}" aria-label="${t.label} in row ${i + 1}">` : ''}${round('x', `Remove row ${i + 1}`, 'm-out')}</li>`;
  const draw = () => {
    box.innerHTML = `<div class="sp-many"><header><h2 class="t-head">${rows.length ? `${rows.length} ${rows.length === 1 ? 'product' : 'products'}` : 'One row, one product.'}</h2><div class="sp-many-a">${button('pic', 'Add pictures', { act: 'm-pics', variant: 'secondary' })}${button('text', 'Paste a list', { act: 'm-paste', variant: 'secondary' })}${button('plus', 'Add a row', { act: 'm-add', variant: 'secondary' })}</div></header>
      ${rows.length ? `<ol class="sp-tab${t ? ' has-t' : ''}">${rows.map(row).join('')}</ol>` : `<div class="sp-drop" data-theme="yellow"><p class="t-head">Drop them all here.</p>${button('eye', 'Try it with six of ours', { act: 'm-ours', variant: 'outline' })}</div>`}</div>`; change();
  };
  const put = l => { for (const x of l) { const k = tidy(x.title || ''), hit = rows.find(r => !r.src && k && tidy(r.name) && (k.includes(tidy(r.name)) || tidy(r.name).includes(k))) || rows.find(r => !r.src); if (hit) Object.assign(hit, { src: x.src, r: x.r }); else if (rows.length < MAX) rows.push({ name: (x.title || '').replace(/\.[a-z0-9]+$/i, '').replace(/[-_]+/g, ' '), text: '', src: x.src, r: x.r }); } draw(); };
  const get = max => S.signedIn() ? choose({ kinds: ['image'], max }) : chooseFiles({ kinds: ['image'], max });
  const paste = () => {
    const d = dialog(`<form class="a-ask"><h2 class="t-head">Paste your list.</h2>${area('m-list', { rows: 7, hint: `Ridge jacket${t ? ', ' + (t.hint || t.label) : ''}\nOrange bottle\nCanvas pack`, attrs: 'required aria-label="Your list, one product on a line"' })}<p class="t-body" data-c role="status">One product on a line.</p><div class="duo"><button data-slot="button" data-size="lg" data-variant="default">${icon('check')}<span>Add them</span></button></div></form>`, { kind: 'a-small', theme: 'dark', label: 'Paste a list' }), i = $('#m-list', d);
    const read = () => i.value.split(/\r?\n/).map(l => l.trim()).filter(Boolean).map(l => { const [a, ...b] = l.split(/\t|,|;/); return { name: a.trim(), text: b.join(',').trim(), src: '', r: 1 }; });
    i.oninput = () => { const n = read().length; $('[data-c]', d).textContent = n ? `${n} ${n === 1 ? 'product' : 'products'}` : 'One product on a line.'; }; i.focus();
    $('form', d).onsubmit = e => { e.preventDefault(); const l = read(), free = MAX - rows.length; if (!l.length) return; rows.push(...l.slice(0, free)); if (l.length > free) toast(`${MAX} rows is the most.`); d.close(); draw(); };
  };
  const click = async e => {
    const b = e.target.closest('[data-act]'); if (!b) return; const a = b.dataset.act, i = +b.closest('[data-r]')?.dataset.r;
    if (a === 'm-add') { if (rows.length >= MAX) return toast(`${MAX} rows is the most.`); rows.push({ name: '', text: '', src: '', r: 1 }); draw(); $$('[data-n=name]', box).at(-1).focus(); }
    if (a === 'm-out') { const [x] = rows.splice(i, 1); draw(); toast('Row gone.', ['Undo', () => { rows.splice(i, 0, x); box.isConnected && draw(); }]); }
    if (a === 'm-paste') paste(); if (a === 'm-ours') { rows.push(...sampleRows()); draw(); }
    if (a === 'm-pics') { const l = await get(MAX - rows.length || 1); if (l.length && box.isConnected) put(l); }
    if (a === 'm-pic') { const [x] = await get(1); if (x && box.isConnected) { Object.assign(rows[i], { src: x.src, r: x.r, name: rows[i].name || (x.title || '').replace(/\.[a-z0-9]+$/i, '') }); draw(); } }
  };
  const type = e => { const i = e.target.closest('[data-r]')?.dataset.r, n = e.target.dataset.n; if (i == null || !n) return; rows[i][n] = e.target.value; change(); };
  const over = e => { if (e.dataTransfer?.types.includes('Files')) e.preventDefault(); }, drop = async e => { if (!e.dataTransfer?.files.length) return; e.preventDefault(); put(await readFiles(e.dataTransfer.files, { max: MAX })); };
  const key = e => { if (e.key !== 'Enter' || !e.target.dataset.n) return; e.preventDefault(); const l = $$(`[data-n=${e.target.dataset.n}]`, box), i = l.indexOf(e.target); if (l[i + 1]) l[i + 1].focus(); else $('[data-act=m-add]', box).click(); };
  const E = { click, input: type, dragover: over, drop, keydown: key }; for (const k in E) box.addEventListener(k, E[k]); draw();
  return { draw, off: () => { for (const k in E) box.removeEventListener(k, E[k]); } };
}
