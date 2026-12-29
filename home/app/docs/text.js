/* One page of docs is a short list of blocks. The same blocks become the page, and clean words for an agent.
   ['h',title] ['p',text] ['s',[steps]] ['l',[[term,text]]] ['c',label,code] ['t',[heads],[[cells]]] ['d',demo] ['go',icon,text,href]
   Text may use **bold**, `code` and [words](#address). */
import { esc, button, icon } from '../../js/lib.js';
export const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const fmt = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, t, h) => `<a href="${h}"${/^https/.test(h) ? ' target="_blank" rel="noopener"' : ''}>${t}</a>`);
export const code = (label, text) => `<div data-slot="code-block"><div data-slot="code-block-header"><span data-slot="code-block-title">${esc(label)}</span><button type="button" data-slot="button" data-variant="secondary" data-size="sm" data-copy>${icon('copy')}<span>Copy</span></button></div><pre data-slot="code-block-content" tabindex="0" aria-label="${esc(label)}">${esc(text)}</pre></div>`;
export const table = (heads, rows) => `<div data-slot="table-container" tabindex="0" role="region" aria-label="${esc(heads.join(', '))}"><table data-slot="table"><thead data-slot="table-header"><tr data-slot="table-row">${heads.map(h => `<th data-slot="table-head" scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody data-slot="table-body">${rows.map(r => `<tr data-slot="table-row">${r.map((c, i) => `<td data-slot="table-cell"${i ? '' : ' class="k"'}>${fmt(String(c))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const DRAW = {
  h: t => `<h2 id="${slug(t)}" tabindex="-1"><span>${fmt(t)}</span><button type="button" data-link="${slug(t)}" aria-label="Copy a link to ${esc(t)}">${icon('link')}</button></h2>`,
  p: t => `<p>${fmt(t)}</p>`,
  s: (l, tick) => `<ol class="dc-s"${tick ? ' data-tick' : ''}>${l.map((x, i) => tick ? `<li><button type="button" role="checkbox" aria-checked="false" aria-labelledby="step-${i}" data-step="${i}"><i aria-hidden="true">${i + 1}</i></button><span id="step-${i}">${fmt(x)}</span></li>` : `<li><i aria-hidden="true">${i + 1}</i><span>${fmt(x)}</span></li>`).join('')}</ol>`,
  l: l => `<dl class="dc-l">${l.map(([a, b]) => `<div><dt>${fmt(a)}</dt><dd>${fmt(b)}</dd></div>`).join('')}</dl>`,
  c: code, t: table,
  d: k => `<div class="dc-d" data-theme="yellow" data-demo="${k}"></div>`,
  tabs: (label, l) => `<div class="dc-tabs" data-tabs><div data-slot="tabs-list" role="tablist" aria-label="${esc(label)}">${l.map(([n], i) => `<button type="button" role="tab" data-slot="tabs-trigger" id="tab-${slug(label + n)}" aria-controls="pan-${slug(label + n)}" aria-selected="${!i}" data-state="${i ? 'inactive' : 'active'}" tabindex="${i ? -1 : 0}">${esc(n)}</button>`).join('')}</div>${l.map(([n, b], i) => `<div role="tabpanel" id="pan-${slug(label + n)}" aria-labelledby="tab-${slug(label + n)}"${i ? ' hidden' : ''}>${draw(b)}</div>`).join('')}</div>`,
  go: (ic, t, h) => `<p class="dc-go">${button(ic, t, { href: h })}</p>`
};
export const draw = (b, tick) => b.map(([k, ...a]) => k === 's' ? DRAW.s(a[0], tick) : DRAW[k](...a)).join('');
export const heads = b => b.filter(x => x[0] === 'h').map(x => x[1]);
const plain = s => String(s).replace(/\[([^\]]+)\]\((#[^)]+)\)/g, '$1');
export const markdown = (name, line, b) => `# ${name}\n\n${line}\n` + body(b) + '\n';
const body = b => b.map(([k, x, y]) => '\n' + ({ h: () => `## ${x}`, p: () => plain(x), s: () => x.map((s, i) => `${i + 1}. ${plain(s)}`).join('\n'), l: () => x.map(([p, q]) => `- **${plain(p)}**: ${plain(q)}`).join('\n'), c: () => `${x}\n\n\`\`\`\n${y}\n\`\`\``, tabs: () => y.map(([n, l]) => `### ${n}\n${body(l)}`).join('\n\n'), t: () => `| ${x.join(' | ')} |\n| ${x.map(() => '---').join(' | ')} |\n${y.map(r => `| ${r.map(plain).join(' | ')} |`).join('\n')}` })[k]?.()).filter(s => s !== '\nundefined').join('\n').replace(/\n{3,}/g, '\n\n');
/* only the words, for searching */
export const words = b => b.flatMap(([k, x, y]) => k === 'h' || k === 'p' ? [x] : k === 's' ? x : k === 'l' ? x.map(r => r.join('. ')) : k === 'c' ? [x] : k === 'tabs' ? y.flatMap(([n, l]) => [n, ...words(l)]) : k === 't' ? y.map(r => r.join(', ')) : []).map(s => plain(s).replace(/[*`]/g, ''));
