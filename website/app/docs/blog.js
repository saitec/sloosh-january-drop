/* The blog: a front, posts written out in full, and honest short versions of the rest. */
import { $, $$, esc, icon, button, critter, copy, toast } from '../../js/lib.js';
import * as S from '../state.js';
import { POSTS, ON } from './data/posts.js';
import { draw, words } from './text.js';
import { far } from './find.js';
import { loading } from './docs.js';
import { pageAt } from './data/nav.js';
const day = d => new Date(d + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }), KINDS = ['Everything', 'How to', 'Selling', 'New', 'Thinking'];
export function render(el, arg) {
  if (S.sim() === 'loading') { el.innerHTML = loading(); return; }
  if (!arg) return front(el); const p = POSTS.find(x => x.k === arg); if (!p || S.sim() === 'lost') return lost(el, arg); return post(el, p);
}
function front(el) {
  let kind = 'Everything'; const [a, ...full] = POSTS.filter(p => p.full);
  el.innerHTML = `<div data-theme="light" class="bl"><a class="bl-top" href="#blog/${a.k}"><span class="bl-pic"><img src="media/${a.pic}.webp" alt=""></span><span><h1 class="t-shout" tabindex="-1">${a.name}</h1><b class="t-title">${a.line}</b></span></a>
  <div class="bl-five">${full.map(p => `<a href="#blog/${p.k}"><span class="bl-pic"><img src="media/${p.pic}.webp" alt="" loading="lazy"></span><h2 class="t-head">${p.name}</h2><p>${p.line}</p></a>`).join('')}</div>
  <section class="bl-rest"><h2 class="t-head">The rest, shorter</h2><div class="dm-seg" role="group" aria-label="Kind">${KINDS.map(k => `<button type="button" data-kind="${k}">${k}</button>`).join('')}</div><div class="bl-l" aria-live="polite"></div></section></div>`;
  const show = () => { $$('[data-kind]', el).forEach(b => b.setAttribute('aria-pressed', b.dataset.kind === kind)); $('.bl-l', el).innerHTML = POSTS.filter(p => kind === 'Everything' ? !p.full : p.kind === kind).map(p => `<a href="#blog/${p.k}"><time datetime="${p.date}">${day(p.date)}</time><b>${esc(p.real)}</b><span>${p.line}</span></a>`).join(''); };
  el.onclick = e => { const b = e.target.closest('[data-kind]'); if (b) { kind = b.dataset.kind; show(); } }; show();
}
function lost(el, arg) { const l = [...POSTS].sort((a, b) => far(arg.slice(0, 24), a.k.slice(0, 24)) - far(arg.slice(0, 24), b.k.slice(0, 24))), hit = POSTS.filter(p => arg.split('-').some(w => w.length > 3 && p.k.includes(w))); el.innerHTML = `<div class="a-page"><div class="dc-lost" data-theme="yellow">${critter('squirrel')}<div><h1 class="t-shout" tabindex="-1">No such post.</h1><p class="t-title">These are close.</p></div></div><nav class="wh-list">${[...new Set([...hit, ...l])].slice(0, 3).map(p => `<a href="#blog/${p.k}"><b>${p.name}</b><span>${p.line}</span></a>`).join('')}<a href="#blog"><b>All of them</b><span>Back to the blog.</span></a></nav></div>`; }
function post(el, p) {
  let gone = false; const bin = [], full = POSTS.filter(x => x.full), i = full.indexOf(p), next = p.full ? full[(i + 1) % full.length] : full[POSTS.indexOf(p) % full.length], url = `${location.href.split('#')[0]}#blog/${p.k}`, live = 'https://sloosh.ai/blog/' + p.k; el.innerHTML = loading();
  (p.full ? import('./data/bodies.js').then(m => m.default[p.k]) : Promise.resolve(null)).then(async b => {
    if (gone) return; const min = b ? Math.max(1, Math.round(words(b).join(' ').split(/\s+/).length / 200)) : 0, d = pageAt(ON[p.k]);
    el.innerHTML = `<div data-theme="light" class="bl"><div class="bl-bar" role="progressbar" aria-label="How far you’ve read" aria-valuemin="0" aria-valuemax="100"><i></i></div>
    <article class="bl-post${p.full ? '' : ' is-short'}"><header><a class="dc-up" href="#blog">${icon('back')}<span>Blog</span></a><h1 class="${p.full ? 't-shout' : 't-head'}" tabindex="-1">${esc(p.name)}</h1><p class="t-title">${p.full ? p.line : ''}</p><p class="bl-meta"><time datetime="${p.date}">${day(p.date)}</time>${min ? `, ${min} minute${min > 1 ? 's' : ''}` : ', the short version'}</p></header>
      ${p.pic ? `<div class="bl-pic is-in"><img src="media/${p.pic}.webp" alt=""></div>` : ''}
      <div class="bl-main"><div class="dc-b bl-b">${b ? draw(b).replace(/<button type="button" data-link[^>]*>.*?<\/button>/g, '') : `<p class="bl-line">${p.line}</p>`}</div>
      <footer>${b ? '' : `<div class="duo">${button('out', 'Read all of it', { href: live })}${d ? button('cap', `Do it: ${d.name}`, { href: '#docs/' + d.path, variant: 'secondary' }) : ''}</div>`}<div class="bl-act">${button('share', 'Share it', { act: 'share', variant: b ? 'secondary' : 'ghost' })}${b ? button('out', 'The long one', { href: live, variant: 'ghost' }) : ''}</div></footer></div></article>
    <a class="wh-next" href="#blog/${next.k}" data-theme="dark"><span class="t-title">Next</span><b class="t-shout">${next.name}</b>${icon('next')}</a></div>`;
    const bar = $('.bl-bar', el), art = $('.bl-post', el), roll = () => { const r = art.getBoundingClientRect(), v = Math.max(0, Math.min(1, (64 - r.top) / Math.max(1, r.height - innerHeight + 64))); bar.firstElementChild.style.transform = `scaleX(${v})`; bar.setAttribute('aria-valuenow', Math.round(v * 100)); }; roll(); addEventListener('scroll', roll, { passive: true }); addEventListener('resize', roll); bin.push(() => { removeEventListener('scroll', roll); removeEventListener('resize', roll); });
    if (!p.full) bar.hidden = true;
    const ds = $$('[data-demo]', el); if (ds.length) { const { DEMOS } = await import('./demos.js'); if (!gone) for (const x of ds) { const end = DEMOS[x.dataset.demo]?.(x); if (end) bin.push(end); } }
  }).catch(e => { console.error(e); if (!gone) lost(el, p.k); });
  el.onclick = async e => { if (!e.target.closest('[data-act=share]')) return; if (navigator.share && matchMedia('(pointer:coarse)').matches) { try { await navigator.share({ title: p.name, url }); } catch {} } else copy(url, 'Link copied.'); };
  return () => { gone = true; bin.forEach(f => typeof f === 'function' && f()); };
}
