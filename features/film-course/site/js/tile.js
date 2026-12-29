/* A lesson in the feed. The film is never cropped and nothing sits on top of it. Rows are one height, so widths follow the shapes. */
import { esc } from './lib.js'; import { done, cat, secs } from './data.js';
export const tile = (l, i = 9, sum = 3.4) => `<a class="t" href="#lesson-${l.n}"${l.still ? '' : ` data-film="${l.id}-loop"`} style="--r:${l.r.toFixed(4)}"><span class="pic"><img src="media/${l.id}-s.webp" srcset="media/${l.id}-s.webp ${Math.round(l.r * 420)}w, media/${l.id}.webp ${Math.round(l.r * 720)}w" sizes="(max-width:860px) 100vw, ${Math.round(l.r / sum * 100)}vw" width="${Math.round(l.r * 720)}" height="720" alt="" ${i < 3 ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"'}></span><b>${l.n}. ${esc(l.t)}</b><small>${cat(l.cat)}, ${secs(l).toLowerCase()}${done.has(l.n) ? ' <i class="eye" data-on></i>Done' : ''}</small></a>`;
export function rows(list, most = innerWidth > 1700 ? 4.4 : 3.3) {
  const out = []; let row = [], sum = 0;
  for (const l of list) { if (row.length && sum + l.r > most + .35) { out.push([row, sum]); row = []; sum = 0; } row.push(l); sum += l.r; }
  if (row.length) out.push([row, sum]); let n = 0;
  return out.map(([r, s]) => `<div class="row" style="--sum:${s.toFixed(3)}">${r.map(l => tile(l, n++, s)).join('')}${s < 2.2 ? `<span class="gap-t" style="flex:${((most - s) * 10).toFixed(1)} 1 0"></span>` : ''}</div>`).join('');
}
