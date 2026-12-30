/* Sloosh front page, fourth version. Plain script, no build step.
   Spaces is what creators make and earn. Discover is what the models can do. Apps is everything else Sloosh does, and where to start.
   Routes: #home #discover #search #apps #plans #drop-<tab> (a tab in Spaces) #learn #space-<key>[-shot<n>] #lesson-<key>
   and lists: #kind-<name> #by-<name> #model-<name> #kind-ads and #kind-techniques are the brand ones. */
(() => {
const { spaces, lessons, sheet, news } = window.SLOOSH_DATA;
const { films, video: VM, pictures: PM, strips, count } = window.SLOOSH_DISCOVER;
const cfg = window.SLOOSH_CONFIG || {};
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const main = $('#main'), dlg = $('#dlg'), q = $('#q');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const NEW_SINCE = '2026-12-20';
const SITE = 'https://sloosh.ai';

/* ---------- icons (Lucide, ISC) ---------- */
const I = {
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>', save: '<path d="M6 3h12v18l-6-4.5L6 21z"/>',
  sound: '<path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>', mute: '<path d="M11 5 6 9H3v6h3l5 4z"/><path d="m16 9 5 6m0-6-5 6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>', mail: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7.500 8 6 8-6"/>', copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>',
  menu: '<path d="M4 8h16M4 16h16"/>', coin: '<circle cx="12" cy="12" r="9"/><path d="M12 7l1.4 3.6L17 12l-3.6 1.4L12 17l-1.4-3.6L7 12l3.6-1.4z" fill="currentColor" stroke="none"/>', lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>', mix: '<path d="M3 7h4l10 10h4m-3-3 3 3-3 3M3 17h4l2.5-2.5M14 9.500 17 7h4m-3-3 3 3-3 3"/>', link: '<path d="M10 14a4 4 0 0 0 6 .5l3-3a4 4 0 0 0-5.700-5.700L12 7M14 10a4 4 0 0 0-6-.5l-3 3a4 4 0 0 0 5.700 5.700L12 17"/>', up: '<path d="m6 15 6-6 6 6"/>', next: '<path d="m9 5 7 7-7 7"/>', prev: '<path d="m15 5-7 7 7 7"/>', play: '<path d="M7 4.5v15l12-7.5z"/>', pause: '<path d="M8 5v14M16 5v14"/>', check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>',
  back: '<path d="M19 12H5m6-6-6 6 6 6"/>', out: '<path d="M8 16 17 7M9 7h8v8"/>', down: '<path d="m6 9 6 6 6-6"/>', eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  gift: '<path d="M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7C8 7 7 3 9.500 3S12 7 12 7s0-4 2.500-4S16 7 12 7z"/>', bolt: '<path d="M13 3 5 13.500h6L10 21l8-10.500h-6z"/>', pics: '<rect x="3" y="6" width="13" height="13" rx="2"/><path d="M8 3h11a2 2 0 0 1 2 2v11"/>',
  home: '<path d="M4 10.5 12 4l8 6.5V20h-5.5v-6h-5v6H4z"/>', news: '<path d="M4 5h13v14H6a2 2 0 0 1-2-2z"/><path d="M17 9h3v8a2 2 0 0 1-2 2M8 9h5M8 13h5"/>',
  /* one for every tab */
  cube: '<path d="M12 2.500 20.500 7.300v9.400L12 21.500l-8.500-4.800V7.300z"/><path d="m3.700 7.400 8.300 4.700 8.300-4.700M12 12.100v9.300"/>', clap: '<path d="M3 11h18v7.500a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 11l-.6-2.700a1.500 1.500 0 0 1 1.100-1.800L17.800 3a1.500 1.500 0 0 1 1.800 1.100l.6 2.700zM7.300 5.700l3.200 3.600M12.900 4.300l3.200 3.600"/>',
  drop: '<path d="M12 3c3.500 4.200 6 7.300 6 10.700a6 6 0 0 1-12 0C6 10.300 8.500 7.200 12 3z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
  star: '<path d="M12 3c.7 5.600 3.400 8.300 9 9-5.600.7-8.300 3.400-9 9-.7-5.600-3.400-8.300-9-9 5.600-.7 8.300-3.400 9-9z"/>', horn: '<path d="m3 11 17-5v12L3 14zM11.500 16.700a3 3 0 0 1-5.800-1.700"/>', wand: '<path d="m3 21 9.500-9.500M15 3v3M15 13v3M8.500 9.500h2M19.500 9.500h2M18 6.500l1.500-1.500M18 12.500l1.500 1.500M11.500 6 10 4.500"/>',
  cam: '<path d="M14.500 4.500h-5L7 7.500H4a2 2 0 0 0-2 2v8.500a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9.500a2 2 0 0 0-2-2h-3z"/><circle cx="12" cy="13.200" r="3.200"/>', bag: '<path d="M5.500 8h13l1.200 12.500H4.300zM8.500 10.500V7a3.500 3.500 0 0 1 7 0v3.500"/>', shirt: '<path d="M8.500 3 3 5.500l1.300 5.200H7V21h10V10.700h2.700L21 5.500 15.500 3a3.500 3.500 0 0 1-7 0z"/>',
  fork: '<path d="M6.500 3v18M3 3v5a3 3 0 0 0 3 3h1a3 3 0 0 0 3-3V3M17.500 21v-6.500H14V8c0-3 1.500-5 3.500-5z"/>', snip: '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M8.300 8.300 20 20M8.300 15.700 20 4"/>', again: '<path d="m17 2 4 4-4 4M3 11v-1a4 4 0 0 1 4-4h14M7 22l-4-4 4-4M21 13v1a4 4 0 0 1-4 4H3"/>',
  bulb: '<path d="M9 18h6M10 21h4M8.500 14.500a6 6 0 1 1 7 0c-.6.500-.8 1-.8 1.700H9.300c0-.7-.2-1.200-.8-1.700z"/>', rocket: '<path d="M12 15 9 12c1-4.500 4-8.500 11-8.500 0 7-4 10-8.500 11zM9 12H5l2.500-4H11M12 15v4l4-2.500V13M5 16c-1.300 1-1.500 4-1.500 4s3-.2 4-1.500"/>', grid: '<rect x="4" y="3.500" width="7" height="17" rx="2"/><rect x="14" y="3.500" width="6" height="7.500" rx="2"/><rect x="14" y="14" width="6" height="6.500" rx="2"/>', heart: '<path d="M12 20S3.500 15 3.500 8.900A4.600 4.600 0 0 1 12 6.500a4.600 4.600 0 0 1 8.500 2.400C20.500 15 12 20 12 20z"/>',
  book: '<path d="M12 6.5C10 5 7 4.5 3.5 4.5v14c3.5 0 6.5.5 8.5 2 2-1.5 5-2 8.5-2v-14C17 4.5 14 5 12 6.5zM12 6.5v14"/>', send: '<path d="M4 12h15m-6-6 6 6-6 6"/>'
};
$('#icons').innerHTML = Object.entries(I).map(([k, v]) => `<symbol id="i-${k}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${v}</symbol>`).join('');
function mirrors(turn) {
  let d = ''; for (let r = 0; r < 5; r++) for (let i = 0; i < 10; i++) { const a0 = -Math.PI / 2 + Math.PI * r / 5, b0 = (i - .5) / 10 * 2 * Math.PI + turn, a1 = a0 + Math.PI / 5, b1 = b0 + Math.PI / 5;
    const p = [[a0, b0], [a0, b1], [a1, b1], [a1, b0]].map(([a, b]) => { const y = Math.sin(a), z = Math.cos(a) * Math.cos(b); return [10.700 + Math.cos(a) * Math.sin(b) * 9.300, 13.700 + (y * .97 + z * .247) * 9.300, z * .97 - y * .247]; }); if (p.reduce((t, c) => t + c[2], 0) < .5) continue;
    const x = p.reduce((t, c) => t + c[0], 0) / 4, y = p.reduce((t, c) => t + c[1], 0) / 4; d += 'M' + p.map(c => { const k = 1 - Math.min(.8, .42 / Math.max(.4, Math.hypot(c[0] - x, c[1] - y))); return (x + (c[0] - x) * k).toFixed(1) + ' ' + (y + (c[1] - y) * k).toFixed(1); }).join('L') + 'z'; }
  return d;
}
const NAVI = {
  /* a mirror ball and its sparkle. It takes a turn when you point at it */
  home: `<path class="b" fill="currentColor" stroke="none" d="${mirrors(0)}"/><path class="f" fill="currentColor" stroke="none" d="M19.500.8c.4 2.900 1.300 3.800 4.200 4.200-2.900.4-3.800 1.300-4.200 4.200-.4-2.900-1.300-3.800-4.200-4.200 2.900-.4 3.800-1.300 4.200-4.200z"/>`,
  discover: '<circle cx="12" cy="12" r="8.700"/><path class="n" d="m15.800 8.200-2.300 5.300-5.300 2.300 2.300-5.300z"/>',
  apps: '<rect class="a" x="3.500" y="3.500" width="7" height="7" rx="2"/><rect class="a" x="3.500" y="13.500" width="7" height="7" rx="2"/><rect class="a" x="13.500" y="13.500" width="7" height="7" rx="2"/><path class="b" d="M17 2.800v8.400M12.800 7h8.400"/>'
};
const nav = k => `<svg class="ni ni-${k}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${NAVI[k]}</svg>`;
const ic = k => `<svg aria-hidden="true"><use href="#i-${k}"/></svg>`;

/* ---------- what this browser remembers ---------- */
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('sloosh-' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('sloosh-' + k, JSON.stringify(v)); return true; } catch { return false; } }
};
let mine = store.get('mine', []), plan = store.get('plan', 'new'), myPosts = store.get('posts', []);
const all = () => [...mine, ...spaces], posts = () => [...myPosts, ...POSTS], TPL = window.SLOOSH_TEMPLATES, find = k => all().find(s => s.k === k) || TPL.items.find(s => s.k === k) || films.find(s => s.k === k) || posts().find(s => s.k === k);
/* One coin per Space for each different person who remixes it or makes something with it. The same person again adds nothing.
   Coins have nothing to do with credits: what a remake costs depends on the Space.
   `people` is the number of different profiles and has to come from Sloosh. Only run counts (`used`) are public today, so
   until it's there a run stands in for a person, which makes every total here the most it could be. */
/* Credits are always the coin. Pass a word to say it instead of a number. */
const credit = v => `<span class="coin cr"><i aria-hidden="true"></i>${v}<span class="vh"> credits</span></span>`;
const earned = s => (s.people ?? s.used ?? 0) * (cfg.coin || 1);
const coins = by => spaces.filter(s => s.by === by).reduce((a, s) => a + earned(s), 0);
const coin = v => `<span class="coin"><i aria-hidden="true"></i>${v}<span class="vh"> ${v === 1 ? 'coin' : 'coins'}</span></span>`;
const day = d => new Date(d + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
const n = (c, w) => `${c} ${w}${c === 1 ? '' : 's'}`;

/* ---------- drops: a month with a theme. The first one leads ---------- */
const DROP = window.SLOOSH_DROPS[0], dropOf = n => DROP.tabs.find(d => d.name === n), tabOf = s => DROP.tabs.find(d => d.items.includes(s.k)), itemsOf = d => d.items.map(find).filter(Boolean);
/* What one click on Sloosh makes. null means this one can only be made in an agent. */
const runOf = s => { if (s.type === 'tpl' || s.run) return s.run && { ...s.run, ...(s.fee && { fee: s.fee }) }; const d = tabOf(s); if (d) return d.run ? { ...d.run } : null; return s.type !== 'recipe' ? null : s.video ? { model: s.model, secs: Math.round(s.secs || 5) } : { model: s.model, pictures: 1 }; };

/* ---------- parts that aren't needed for the first picture load after it ---------- */
const got = {}, need = f => got[f] ??= new Promise(ok => { const s = document.createElement('script'); s.src = f; s.onload = s.onerror = () => ok(); document.head.append(s); });
const recipes = () => need('prompts.js').then(() => { const P = window.SLOOSH_PROMPTS || {}; spaces.forEach(s => { if (P[s.k]) s.prompt = P[s.k]; }); });
const coinParts = () => need('toy.js').then(() => need('coin.js')), things = () => need('objects.js'), dotParts = () => need('dots.js');

/* ---------- credits ---------- */
const PLANS = window.SLOOSH_PLANS, planOf = k => PLANS.plans.find(p => p.k === k), onSale = () => new Date() <= new Date(PLANS.saleEnds + 'T23:59:59');
function have() { return planOf(plan)?.credits ?? PLANS.free; }
const price = r => r && (r.fee || 0) + Math.ceil(r.pictures ? r.pictures * PLANS.rate.picture : r.secs * (/^Kling/.test(r.model) ? PLANS.rate.kling : PLANS.rate.second)), cost = s => price(runOf(s));

/* ---------- hand it to an agent: the one main action, bottom right on every Space ----------
   `url` agents open in a new tab with the text already in the box. The rest get it copied.
   Link formats: Cursor's own docs, and Vercel's AI Elements (Apache 2.0) for Claude and ChatGPT. */
const FIRST = 'Before you make anything, look for references: my Sloosh Warehouse if it’s connected, then the web. Show me three and let me pick.';
const ask = s => `${askFor(s) || ''}\n\n${FIRST}`;
function askFor(s) {
  if (s.type === 'post') return `${s.prompt || `Teach me to make something in the spirit of this post: ${s.steps.join('. ')}.`}\n\nThe idea comes from this post by @${s.at}: https://x.com/${s.at}/status/${s.id}\nLearn from it, but make something of my own: don’t copy its footage, characters or sound, and credit @${s.at} if I post the result. Use Sloosh for pictures, video and sound if it’s connected, and show me the cost before you run anything.`;
  if (s.type === 'mine') return `Recreate this with Sloosh: "${s.name}".\n\n${s.prompt}`;
  if (s.type === 'tech') return s.prompt; if (s.type === 'tpl') return `${s.prompt}\n\nUse Sloosh for pictures, video and sound if it’s connected, and show me the cost before you run anything.`;
  return `${s.type === 'space' ? `Use Sloosh to run the Space "${s.title}" (${s.id}). Ask me for what it needs.` : `Use Sloosh to recreate "${s.title}" (template ${s.id}). Ask me what I want to change.`} Show me the cost before you run it.`;
}
const AGENTS = [
  { k: 'claude', name: 'Claude', url: 'https://claude.ai/new?q=' }, { k: 'code', name: 'Claude Code' }, { k: 'codex', name: 'Codex' },
  { k: 'chatgpt', name: 'ChatGPT', url: 'https://chatgpt.com/?prompt=' }, { k: 'cursor', name: 'Cursor', url: 'https://cursor.com/link/prompt?text=' }, { k: 'any', name: 'another agent' }
];
const agentBy = k => AGENTS.find(a => a.k === k), agent = () => agentBy(store.get('agent', 'claude')) || AGENTS[0];
/* 3D needs ChatGPT. That holds for the Space, and never changes the agent you picked for everything else. */
const agentOf = s => agentBy(tabOf(s)?.agent) || agent();
const linkTo = (a, text) => a.url && (encodeURIComponent(text).length < 7000 ? a.url + encodeURIComponent(text) : new URL(a.url).origin);
const dockEl = $('[data-dock]'), picks = $('#pop-agent'); let job = null, dockT;
const logo = (k, i = 'link') => { const d = window.LOGOS?.[k === 'code' ? 'claude' : k]; return d ? `<svg class="mk-l l-${k}" viewBox="0 0 24 24" fill="currentColor" fill-rule="evenodd" aria-hidden="true">${d}</svg>` : ic(i); };
const label = (text, i) => `${ic(i)}<span class="lb"><span>${esc(text)}</span></span>`;
/* Two buttons of the same size: make it here, or take it to your agent. `job` = { text, agent, k, link } or null to put them away.
   k    the Space one click makes here (the button shows its state while it's being made)
   link for Spaces that need your own pictures first, so they open on Sloosh
   With neither, only the agent button shows. */
const runB = $('[data-runb]'), nowAgent = () => agentBy(job?.agent) || agent();
/* The button sits in the corner. On a page that keeps a place for it, it sits there instead and scrolls with the page. */
function seat() {
  const p = job?.seat?.isConnected && job.seat, r = p && p.getBoundingClientRect(); dockEl.classList.toggle('seated', !!p); dockEl.style.cssText = p ? `left:${r.left + scrollX}px;top:${r.top + scrollY}px;width:${r.width}px` : '';
}
new ResizeObserver(() => job?.seat && seat()).observe(document.body); addEventListener('resize', () => job?.seat && seat());
picks.addEventListener('beforetoggle', e => { const on = e.newState === 'open' && dockEl.classList.contains('seated'), r = on && $('.dock-b', dockEl).getBoundingClientRect(); picks.style.cssText = on ? `right:${document.documentElement.clientWidth - r.right}px;bottom:${innerHeight - r.top + 10}px;left:auto` : ''; });
addEventListener('scroll', () => dockEl.classList.contains('seated') && picks.matches(':popover-open') && picks.hidePopover(), { passive: true });
function dock(j = job, turn = false) {
  job = j; clearTimeout(dockT); dockEl.hidden = !j; document.body.toggleAttribute('data-docked', !!j); document.body.toggleAttribute('data-two', !!(j && (j.k || j.link))); if (!j) { if (picks.matches(':popover-open')) picks.hidePopover(); return; } seat();
  const a = nowAgent(), go = $('[data-go]', dockEl), href = linkTo(a, job.text());
  go.classList.remove('done'); go.innerHTML = logo(a.k) + `<span class="lb"><span><i>Continue with </i>${esc(a.name)}</span></span>`; if (turn) go.querySelector('.lb').classList.add('turn');
  if (href) { go.href = href; go.target = '_blank'; go.rel = 'noopener'; go.removeAttribute('role'); } else { go.removeAttribute('href'); go.removeAttribute('target'); go.setAttribute('role', 'button'); go.tabIndex = 0; }
  $('[data-agents]').innerHTML = AGENTS.map(o => `<button type="button" role="menuitemradio" aria-checked="${o === a}" data-act="agent" data-v="${o.k}">${logo(o.k)}<span>${o.k === 'any' ? 'Another agent' : o.name}</span><b>${ic('check')}</b>${o.url ? '' : '<em>Copy</em>'}</button>`).join('');
  drawRunB();
}
async function handOff(e) {
  if (!job) return; const a = nowAgent(), text = job.text(), go = $('[data-go]', dockEl); let ok = true;
  try { await navigator.clipboard.writeText(text); } catch { ok = false; }
  AB.log('handoff', { k: job.space || '', agent: a.k }); if (!a.url && !ok) return copy(text, '');
  go.classList.add('done'); go.innerHTML = label(a.url ? `Opening ${a.name}` : a.k === 'any' ? 'Copied. Paste it in' : `Copied. Paste it in ${a.name}`, 'check'); $('.lb', go).classList.add('turn'); $('[data-said]', dockEl).textContent = $('.lb', go).textContent;
  burst(go); clearTimeout(dockT); dockT = setTimeout(() => dock(job, true), 2200);
}
/* Before a Space goes to your agent: say what it's for and add what it should look like. Everything is optional. */
const LIKE = { '3D': ['Our logo on it. Cream and red.', 'For a candle brand. Warm and quiet.'], Animation: ['Our cold brew can, limes, big ice.', 'A trainer launch. Loud and fast.'], '': ['For a candle brand. Warm and quiet.', 'Our cold brew can. Summer, big type.'] };
/* What you changed on a Space, kept while you move around: colours, and pictures of your own product. */
const yours = {}, own = k => yours[k] ??= { to: {}, files: [] };
const PAINT = [['#E5432D', 'red'], ['#F28A1E', 'orange'], ['#F7C948', 'yellow'], ['#1F9D61', 'green'], ['#2F6BFF', 'blue'], ['#8B5CF6', 'purple'], ['#F28DB2', 'pink'], ['#F3EEE4', 'cream'], ['#1B1B1D', 'black']];
const hueName = h => h < 8 || h > 338 ? 'pink' : h < 38 ? 'red' : h < 72 ? 'orange' : h < 105 ? 'yellow' : h < 165 ? 'green' : h < 215 ? 'teal' : h < 285 ? 'blue' : 'purple';
const paintName = v => PAINT.find(p => p[0] === v)?.[1] || v;
const swapText = s => { const c = own(s.k), l = Object.entries(c.to).map(([i, v]) => i === 'light' ? `make the light ${paintName(v)}${paintName(v) === v ? '' : ` (${v})`}` : `turn the ${hueName(window.TINTS[s.out[0]][i][1])} (#${window.TINTS[s.out[0]][i][0]}) ${paintName(v)}${paintName(v) === v ? '' : ` (${v})`}`); return l.length ? `\n\nChange the colours: ${l.join(', ')}. Keep skin and everything else as it is.` : ''; };
const briefText = (s, w, link, pics, secs) => `${askFor(s)}${swapText(s)}${secs && secs !== Math.round(s.secs) ? `\n\nMake it ${secs} seconds long. Keep the best moments.` : ''}${w ? `\n\nMy brief: ${w}\nChange the recipe above to fit it.` : ''}${link || pics ? `\n\nMy references: ${[link, pics && `${n(pics, 'picture')} I’ll add to this chat`].filter(Boolean).join(', and ')}. Start from these.` : ''}\n\n${FIRST}`;
function openBrief(k = job.space, secs, start = '') {
  const s = find(k), a = nowAgent(), eg = LIKE[tabOf(s)?.name || ''], pic = s.shot || (s.type === 'mine' ? s.img : `media/${s.out[0]}.webp`); const files = own(k).files;
  open(`<div class="rn-v bf-v${s.shot ? ' post' : ''}"><img src="${esc(pic)}" alt=""></div><form class="rn-b form bf" novalidate>${hd('Edit this to fit your brief')}
    <label for="bf-w">What’s it for?</label><textarea class="area" id="bf-w" rows="3" maxlength="900" placeholder="${esc(eg[0])}"></textarea><div class="eg"><span>Try</span>${eg.map(t => `<button type="button">${esc(t)}</button>`).join('')}</div>
    <label for="bf-l">Add references</label><div class="bf-r"><div class="sl-input"><input id="bf-l" inputmode="url" autocomplete="off" placeholder="Paste a link"></div><div class="bf-p"><span class="sl-btn sl-btn--48">${ic('pics')}<b>Pictures</b></span><input type="file" accept="image/*" multiple aria-label="Add pictures"></div></div><div class="bf-t" data-thumbs></div>
    <div class="dfoot up"><a class="sl-btn sl-btn--primary sl-btn--48" data-go2 role="button" tabindex="0">${logo(a.k)}Continue with ${esc(a.name)}</a></div></form>`); dlg.classList.add('rn');
  const w = $('#bf-w'), l = $('#bf-l'), go = $('[data-go2]', dlg), text = () => briefText(s, w.value.trim(), l.value.trim(), files.length, secs), aim = () => { const h = linkTo(a, text()); if (h) { go.href = h; go.target = '_blank'; go.rel = 'noopener'; } };
  const thumbs = () => { $('[data-thumbs]', dlg).innerHTML = files.map((f, i) => `<button type="button" data-i="${i}" aria-label="Remove ${esc(f.name)}"><img src="${f.url}" alt="">${ic('x')}</button>`).join(''); aim(); };
  w.value = start; thumbs(); w.addEventListener('input', aim); l.addEventListener('input', aim);
  $('.eg', dlg).addEventListener('click', e => { const b = e.target.closest('button'); if (b) { w.value = b.textContent; aim(); w.focus({ preventScroll: true }); } });
  $('.bf-p input', dlg).addEventListener('change', e => { addFiles(k, e.target.files); e.target.value = ''; thumbs(); });
  $('[data-thumbs]', dlg).addEventListener('click', e => { const b = e.target.closest('button'); if (b) { URL.revokeObjectURL(files[+b.dataset.i].url); files.splice(+b.dataset.i, 1); thumbs(); $('[data-my]')?._draw(); } });
  const leave = async e => { const t = text(); let ok = true; if (!a.url) e.preventDefault(); try { await navigator.clipboard.writeText(t); } catch { ok = false; } AB.log('handoff', { k: s.k, agent: a.k, brief: !!w.value.trim(), refs: files.length + (l.value.trim() ? 1 : 0) }); if (!a.url && !ok) return copy(t, ''); const c = files.length; dlg.close(); toast(c ? `Now drop your ${c === 1 ? 'picture' : 'pictures'} into ${a.url ? a.name : 'the chat'}` : a.url ? `Opening ${a.name}` : a.k === 'any' ? 'Copied. Paste it in' : `Copied. Paste it in ${a.name}`); };
  go.addEventListener('click', leave); go.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter' && !go.href) { e.preventDefault(); go.click(); } });
  $('form', dlg).addEventListener('submit', e => { e.preventDefault(); go.click(); }); if (matchMedia('(pointer:fine)').matches) w.focus({ preventScroll: true }); else { const h = $('#dlg-h'); h.tabIndex = -1; h.focus({ preventScroll: true }); }
}
const onward = e => { if (job?.space && find(job.space)) { e?.preventDefault(); openBrief(); } else handOff(); };
picks.addEventListener('keydown', e => { const l = $$('[data-agents] button, a:not([hidden])', picks), d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); l[(l.indexOf(document.activeElement) + d + l.length) % l.length].focus(); });
picks.addEventListener('toggle', e => { const o = e.newState === 'open'; $('.dock-up').setAttribute('aria-expanded', o); if (o) $('[aria-checked=true]', picks)?.focus({ preventScroll: true }); });

/* A few sparkles off the button, each a beat after the last. */
function burst(el) {
  if (calm.matches) return; const b = document.createElement('span'); b.className = 'burst'; b.setAttribute('aria-hidden', 'true');
  b.innerHTML = [[-8, -26, 22], [18, -40, 14], [52, -30, 18], [80, -44, 26], [102, -18, 15]].map(([x, y, w], i) => `<i style="left:${x}%;top:${y}px;width:${w}px;animation-delay:${i * 55}ms"></i>`).join(''); el.parentElement.append(b); setTimeout(() => b.remove(), 1100);
}
let toastT;
function toast(msg, act) {
  const box = $('.toasts'); box.innerHTML = `<div class="sl-toast">${ic('check')}<span>${esc(msg)}</span>${act ? `<button class="txt" type="button">${act[0]}</button>` : ''}</div>`;
  if (act) $('button', box).onclick = () => { act[1](); box.innerHTML = ''; };
  clearTimeout(toastT); toastT = setTimeout(() => { const t = box.firstChild; if (t) { t.classList.add('out'); setTimeout(() => t.remove(), 220); } }, act ? 6000 : 3200);
}
const x = `<button class="round" type="button" data-act="close" aria-label="Close">${ic('x')}</button>`;
function open(html) { dlg.classList.remove('rn'); dlg.innerHTML = `<div class="in-dlg">${html}</div>`; if (!dlg.open) dlg.showModal(); else $('#dlg-h')?.focus({ preventScroll: true }); mint(dlg); }
const hd = t => `<div class="hd"><h2 id="dlg-h" tabindex="-1" autofocus>${t}</h2>${x}</div>`;
async function copy(text, msg) {
  try { await navigator.clipboard.writeText(text); toast(msg); return true; }
  catch { open(`${hd('Copy this')}<textarea class="area" id="copy-text" aria-label="Prompt" readonly rows="7">${esc(text)}</textarea>`); $('#copy-text').select(); }
}

/* ---------- video: only what is on screen plays ---------- */
/* Loops: the few nearest the middle move, plus the one you point at. The rest hold their picture until you reach them. */
const near = new Set(); let castT = 0;
const start = v => { if (calm.matches || v._held) return; if (!v.src && v.dataset.src) v.src = v.dataset.src; if (v.paused) v.play().catch(() => {}); };
const cast = () => { castT = 0; const most = navigator.connection?.saveData ? 0 : innerWidth < 820 ? 1 : 3, my = innerHeight / 2, mx = innerWidth / 2; near.forEach(v => { if (!v.isConnected) near.delete(v); });
  [...near].map(v => { const r = v.getBoundingClientRect(); return [v._hot ? -1 : Math.abs(r.top + r.height / 2 - my) + Math.abs(r.left + r.width / 2 - mx) * .4 - (v.paused ? 0 : 90), v]; }).sort((a, b) => a[0] - b[0]).forEach(([, v], i) => i < most ? start(v) : v.pause()); };
const recast = () => { clearTimeout(castT); castT = setTimeout(cast, 140); };
/* Nothing decodes while the page is moving, so scrolling stays smooth. Films far behind give their memory back. */
const freeze = () => { near.forEach(v => v.pause()); recast(); };
const far = new IntersectionObserver(es => es.forEach(e => { const v = e.target; if (!e.isIntersecting && v.src && v.dataset.src) { v.removeAttribute('src'); v.load(); v.classList.remove('ready'); delete v.dataset.on; } }), { rootMargin: '150% 0px' });
const seen = new IntersectionObserver(es => es.forEach(e => { const v = e.target; if (v.dataset.film !== undefined) return e.isIntersecting ? start(v) : v.pause(); if (e.isIntersecting) near.add(v); else { near.delete(v); v.pause(); } recast(); far.observe(v); }));
addEventListener('scroll', freeze, { passive: true });
document.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse') return; const v = e.target.closest?.('.tile,.ac,.cc,.mc,.bc')?.querySelector('video[data-loop]'); if (!v || v._hot) return; near.forEach(o => { o._hot = false; }); v._hot = true; recast(); }, { passive: true });
const rolled = window.IntersectionObserver && new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { rolled.unobserve(e.target); e.target.classList.add('roll'); } }), { threshold: .6 });
const mint = root => {
  if (window.Coin === undefined && $('[data-coin]', root)) coinParts().then(() => mint(root.isConnected === false ? document : root)); if ($('[data-ball]', root)) need('ball.js').then(() => $$('[data-ball]', root).forEach(e => window.Ball?.(e, { rings: +e.dataset.ball || 16, hang: 'hang' in e.dataset, light: e.parentElement.querySelector('[data-light]'), from: () => { const a = e.getBoundingClientRect(), b = e.parentElement.getBoundingClientRect(); const h = 'hang' in e.dataset; return [a.left - b.left + a.width / 2, a.top - b.top + a.height * (h ? .56 : .5), a.width * (h ? .4 : .46)]; }, avoid: () => { const w = e.parentElement.querySelector('.lc-t'), b = e.parentElement.getBoundingClientRect(); if (!w) return; const r = w.getBoundingClientRect(); return [r.left - b.left, r.top - b.top, r.right - b.left, r.bottom - b.top]; } })));
  if ($('canvas[data-draw]', root)) need('draws.js').then(() => window.Draws?.mount(root.isConnected === false ? document : root));
  if ($('[data-ob]', root)) things().then(() => window.Ob?.mount(root));
  $$('[data-coin]', root).forEach(e => window.Coin?.(e, { scroll: e.dataset.coin === 'scroll', busy: e.dataset.coin === 'busy' })); $$('.mk-n,.rain', root).forEach(e => rolled.observe(e)); };
const wake = root => $$('.tile .pic,.ac .pic', root).forEach(p => dye.observe(p)) || mint(root) || $$('.jn', root).forEach(c => lit.observe(c)) || $$('video[data-loop]', root).forEach(v => { if (!v.dataset.on) { v.dataset.on = 1; v.addEventListener('playing', () => v.classList.add('ready')); } seen.observe(v); });
const clock = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
function film(root, s, on = () => {}) {
  const v = $('video[data-film]', root), box = $('[data-tl]', root); if (!v) return;
  let key = s.out[0], dyed = '', raf, want = null, held = false, cur = -1, W = 1, len = 1, marks = [0], picture = 1;
  const playB = $('[data-act="play"]', root), sndB = $('[data-act="film-sound"]', root), track = $('.tl-track', box), cells = $('.tl-cells', box), head = $('.tl-head', box), peek = $('.tl-peek', box), time = $('.tl-time', box);
  /* Some hosts can't serve part of a file, so a film can't jump. Then we load it whole, once, and jump in that. */
  const seek = async (t, play) => {
    const ready = () => v.readyState ? 0 : new Promise(ok => { v.addEventListener('loadedmetadata', ok, { once: true }); if (!v.src) v.src = v.dataset.src; });
    const can = () => { const r = v.seekable; return r.length && r.end(r.length - 1) >= t; };
    await ready();
    if (!can() && !v._whole) {
      v._whole = true;
      try { const u = URL.createObjectURL(await (await fetch(v.dataset.src)).blob()); v.src = u; await ready(); } catch { v._whole = false; }
    }
    if (!v.isConnected) return;
    v.currentTime = t; if (play && v.paused) { v._held = false; v.play().catch(() => {}); }
  };
  const btns = () => {
    if (playB) { playB.innerHTML = ic(v.paused ? 'play' : 'pause'); playB.setAttribute('aria-label', v.paused ? 'Play the film' : 'Pause the film'); }
    if (sndB) { sndB.innerHTML = ic(v.muted ? 'mute' : 'sound'); sndB.setAttribute('aria-label', v.muted ? 'Turn film sound on' : 'Turn film sound off'); }
  };
  const shotAt = t => { let i = marks.length - 1; while (i > 0 && t < marks[i] - .02) i--; return i; };
  const frame = (el, t, w, h) => { const f = Math.min(11, Math.max(0, Math.floor(t / len * 12))); el.style.backgroundImage = `url(${dyed || `media/${key}-strip.webp`})`; el.style.backgroundSize = `${w * 12}px ${h}px`; el.style.backgroundPosition = `${-f * w}px 0`; };
  /* The track is the film itself: as many frames as fit, with a gap at every cut. */
  function build() {
    const m = strips[key]; if (!m || !box) return; len = m.secs; picture = m.ratio; marks = s.shots ? s.shots.map(x => x.at) : m.cuts; W = track.clientWidth || 1; const H = track.clientHeight, n0 = Math.max(4, Math.min(40, Math.round(W / (H * picture)))), cw = W / n0, pw = Math.max(cw, H * picture);
    cells.innerHTML = Array.from({ length: n0 }, (_, i) => `<i style="left:${i * cw}px;width:${cw + .5}px"></i>`).join('') + marks.slice(1).map(t => `<b style="left:${t / len * 100}%"></b>`).join('');
    $$('i', cells).forEach((c, i) => frame(c, (i + .5) / n0 * len, pw, H));
    const gap = len > 20 ? 5 : len > 11 ? 2 : 1; $('.tl-rule', box).innerHTML = Array.from({ length: Math.floor(len * .96 / gap) + 1 }, (_, i) => `<span style="left:${i * gap / len * 100}%">${i * gap}</span>`).join('');
    track.setAttribute('aria-valuemax', Math.round(len)); cur = -1; paint(v.currentTime || 0);
  }
  function paint(t) {
    head.style.transform = `translateX(${Math.min(1, t / len) * W}px)`; time.textContent = `${clock(t)} / ${clock(len)}`;
    on(t, len); const i = shotAt(t); if (i === cur) return; if (held && cur >= 0) tapSound(); cur = i; track.setAttribute('aria-valuenow', Math.round(t)); track.setAttribute('aria-valuetext', `${clock(t)} of ${clock(len)}`);
  }
  const tick = () => { if (!v.isConnected) return; if (!held) paint(v.currentTime); if (!v.paused) raf = requestAnimationFrame(tick); };
  v.addEventListener('play', () => { btns(); cancelAnimationFrame(raf); tick(); });
  ['pause', 'volumechange'].forEach(e => v.addEventListener(e, btns));
  v.addEventListener('seeked', () => { if (want !== null) { const t = want; want = null; seek(t); } else if (!held) paint(v.currentTime); });
  const scrub = t => { paint(t); if (v.seeking) want = t; else seek(t); };
  const spot = e => { const r = track.getBoundingClientRect(); return Math.min(.9999, Math.max(0, (e.clientX - r.left) / r.width)) * len; };
  const look = e => { const t = spot(e), h = 120, w = h * picture; peek.style.width = w + 'px'; peek.style.transform = `translateX(${Math.min(W - w, Math.max(0, t / len * W - w / 2))}px)`; frame(peek, t, w, h); peek.dataset.t = clock(t); };
  let was = false;
  track.addEventListener('pointerdown', e => { if (e.button || held) return; held = true; was = !v.paused; v._held = true; v.pause(); track.setPointerCapture(e.pointerId); look(e); scrub(spot(e)); });
  track.addEventListener('pointermove', e => { look(e); if (held) scrub(spot(e)); });
  const drop = () => { if (!held) return; held = false; if (was) { v._held = false; v.play().catch(() => {}); } }; track.addEventListener('pointerup', drop); track.addEventListener('pointercancel', drop);
  track.addEventListener('keydown', e => { const d = { ArrowLeft: -1, ArrowRight: 1, ArrowDown: -1, ArrowUp: 1 }[e.key], t = e.key === 'Home' ? 0 : e.key === 'End' ? len - .1 : d ? Math.min(len - .1, Math.max(0, v.currentTime + d)) : null; if (t === null) return; e.preventDefault(); e.stopPropagation(); scrub(t); });
  playB?.addEventListener('click', () => { if (v.paused) { v._held = false; if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); } else { v._held = true; v.pause(); } });
  sndB?.addEventListener('click', () => { v.muted = !v.muted; if (!v.muted && v.paused) { v._held = false; v.play().catch(() => {}); } });
  const ro = new ResizeObserver(() => { if (!track.isConnected) return ro.disconnect(); if (Math.abs(track.clientWidth - W) > 1) build(); }); build(); ro.observe(track);
  btns(); seen.observe(v);
  return { seek: t => seek(t, !calm.matches), peek: t => { if (t === null) return peek.classList.remove('up'); const h = 120, w = h * picture; peek.style.width = w + 'px'; peek.style.transform = `translateX(${Math.min(W - w, Math.max(0, t / len * W))}px)`; frame(peek, t, w, h); peek.dataset.t = clock(t); peek.classList.add('up'); }, use: k => { key = k; dyed = ''; build(); }, strip: u => { if (u === dyed) return; if (dyed) URL.revokeObjectURL(dyed); dyed = u; build(); } };
}
const line = `<div class="tl" data-tl><div class="tl-rule" aria-hidden="true"></div><div class="tl-track" role="slider" tabindex="0" aria-label="Move through the film" aria-valuemin="0" aria-valuemax="1" aria-valuenow="0"><div class="tl-cells"></div><div class="tl-peek" aria-hidden="true"></div><div class="tl-head" aria-hidden="true"></div></div><time class="tl-time"></time></div>`;

/* ---------- tiles ---------- */
const still = (s, o = s.out[0]) => s.img || `media/${o}${s.video ? '' : '-s'}.webp`;
const pic = (s, o = s.out[0], moving = s.video) => `<div class="pic"><img src="${still(s, o)}" alt="" loading="lazy">${moving ? `<video data-loop data-src="media/${o}-loop.mp4" muted loop playsinline preload="none" aria-hidden="true" tabindex="-1"></video>` : ''}</div>`;
const av = by => `<i class="av">${esc((by || 'You')[0])}</i>`;
/* The first thing a new visitor can do. It leans toward the pointer in layers: card, words, cat. */
const JOIN = `${SITE}/sign-up`, G = '<svg class="g" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.600-.2-2.300H12v4.500h6.500a5.500 5.500 0 0 1-2.400 3.600v3h3.900c2.300-2.100 3.500-5.200 3.500-8.800z"/><path fill="#34A853" d="M12 24c3.200 0 6-1.100 8-2.900l-3.900-3c-1.100.7-2.500 1.200-4.100 1.200-3.100 0-5.800-2.100-6.700-5H1.300v3.100A12 12 0 0 0 12 24z"/><path fill="#FBBC05" d="M5.300 14.300a7.200 7.200 0 0 1 0-4.600V6.600h-4a12 12 0 0 0 0 10.800z"/><path fill="#EA4335" d="M12 4.800c1.800 0 3.300.6 4.600 1.800L20 3.100A12 12 0 0 0 1.300 6.600l4 3.100c.9-2.900 3.600-4.900 6.700-4.900z"/></svg>';
/* The picture on the sign-up card. 'coin' turns as you scroll, 'cat' is the first version. ?card=cat shows it. */
const ART = new URLSearchParams(location.search).get('card') || window.SLOOSH_CONFIG.card;
const joinCard = i => `<article class="tile in join" style="--i:${i % 6}"><div class="jn" data-tilt><i class="jn-x" aria-hidden="true"></i><div class="jn-t"><h2>Your first credits are <em>free</em></h2>${ART === 'cat' ? '<div class="jn-c"><i></i><img src="img/cat-key.webp" alt="" width="590" height="640"></div>' : '<div class="jn-c jn-k"><span class="c3" data-coin="scroll"></span></div>'}<div class="jn-b"><a class="sl-btn sl-btn--48 g-b" href="${JOIN}" target="_blank" rel="noopener" data-act="signup" aria-label="Continue with Google">${G}<span>Continue with&nbsp;</span>Google</a><a class="sl-btn sl-btn--48" href="${JOIN}" target="_blank" rel="noopener" data-act="signup">${ic('mail')}Use email</a></div></div><div class="jn-s" aria-hidden="true"><i></i></div></div></article>`;
/* A light runs across it when it comes into view, then again now and then while you scroll. */
const gleam = c => { const t = performance.now(); if (calm.matches || !c?.isConnected || t - (c._t || -9e9) < 2600) return; c._t = t; c.classList.remove('shine'); void c.offsetWidth; c.classList.add('shine'); };
const lit = new IntersectionObserver(es => es.forEach(e => { e.target._in = e.isIntersecting; if (e.isIntersecting) gleam(e.target); }), { threshold: .5 });
addEventListener('scroll', () => { const c = $('.jn'); if (c?._in) gleam(c); }, { passive: true });
const X = '<svg class="x-l" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.244 2.250h3.308l-7.227 8.260 8.502 11.240H16.170l-5.214-6.817L4.990 21.750H1.680l7.730-8.835L1.254 2.250H8.080l4.713 6.231zm-1.161 17.520h1.833L7.084 4.126H5.117z"/></svg>';
/* One screenshot of the post. If there isn't one, the lesson's name fills the tile. */
const shot = s => `<b>${esc(s.name)}</b>${s.shot ? `<img src="${esc(s.shot)}" alt="Post by @${esc(s.at)} on X" loading="lazy">` : ''}`;
const postTile = (s, i) => `<article class="tile in xp" style="--i:${i % 6}"><a href="#space-${s.k}" data-piece="${s.k}" aria-label="${esc(s.name)}, from a post by @${esc(s.at)}"><div class="pic">${shot(s)}</div></a><span class="xp-l">${X}${esc(s.shot ? s.name : '@' + s.at)}</span><button class="take" type="button" data-act="copy" data-k="${s.k}" aria-label="Copy ${esc(s.name)} for your agent">${ic('copy')}</button></article>`;
/* A tile is {s, r} for a Space, with o for another picture of it or shot for one shot. */
function tile(t, i) {
  if (t.join) return joinCard(i); if (t.s.type === 'post') return postTile(t.s, i);
  const s = t.s, shot = t.shot, h = `space-${s.k}${shot ? '-shot' + shot : ''}`;
  const name = shot ? `Shot ${shot}, ${s.name}` : s.name;
  const isNew = !shot && !t.o && s.type === 'mine';
  return `<article class="tile in" style="--i:${i % 6}"><a href="#${h}" data-piece="${s.k}" aria-label="${esc(name)} by ${esc(s.by || 'you')}">${shot ? `<div class="pic"><img src="media/${s.k}-${shot}.webp" alt="" loading="lazy"></div>` : pic(s, t.o || s.out[0])}</a>
    ${isNew ? `<span class="tag">Yours</span>` : ''}<div class="who" aria-hidden="true"><span>${esc(name)}</span></div>${!shot && earned(s) ? coin(earned(s)) : ''}
    <button class="take" type="button" data-act="copy" data-k="${s.k}" aria-label="Copy ${esc(name)} for your agent">${ic('copy')}</button></article>`;
}
const asTile = s => ({ s, r: s.ratio });

/* The one layout behind every grid. Each row's tallest tile goes to the shortest column, then
   the columns are trimmed to end together. `batch` closes the grid flush every so many tiles. */
function lay(el) {
  const g = el._g; if (!g || !el.isConnected) return;
  const W = el.clientWidth, cols = innerWidth < 620 ? 2 : 3, gap = g.gap ?? parseFloat(getComputedStyle(el).getPropertyValue('--gap')) , w = (W - gap * (cols - 1)) / cols;
  const kids = [...el.children]; let top = 0;
  const step = g.batch || g.items.length;
  for (let b = 0; b < g.items.length; b += step) {
    const part = g.items.slice(b, b + step).map((t, i) => ({ el: kids[b + i], h: w / Math.min(1.9, Math.max(g.min || .62, t.r)) }));
    const col = Array.from({ length: cols }, () => ({ h: 0, t: [] }));
    for (let i = 0; i < part.length; i += cols) {
      const row = part.slice(i, i + cols).sort((a, c) => c.h - a.h), order = [...col].sort((a, c) => a.h - c.h);
      row.forEach((p, j) => { order[j].t.push(p); order[j].h += p.h + gap; });
    }
    const used = col.filter(c => c.t.length), goal = used.reduce((a, c) => a + c.h - gap, 0) / used.length;
    col.forEach((c, ci) => {
      const tail = g.batch ? c.t : c.t.slice(-3), fixed = c.t.slice(0, c.t.length - tail.length).reduce((a, p) => a + p.h + gap, 0), flex = tail.reduce((a, p) => a + p.h, 0);
      const k = g.done === false ? 1 : Math.min(1.3, Math.max(.74, (goal - fixed - gap * (tail.length - 1)) / (flex || 1)));
      let y = top;
      c.t.forEach(p => { const h = Math.round(p.h * (tail.includes(p) ? k : 1)); p.el.style.cssText += `;left:${Math.round(ci * (w + gap))}px;top:${y}px;width:${Math.ceil(w)}px;height:${h}px`; y += h + gap; });
      c.end = y;
    });
    top = Math.max(...col.map(c => c.end));
  }
  el.style.height = Math.max(0, top - gap) + 'px';
}
function fill(el, items, opt = {}) {
  const old = el._g?.items.length || 0; el._g = { ...el._g, ...opt, items };
  if (opt.append && old) el.insertAdjacentHTML('beforeend', items.slice(old).map((t, i) => tile(t, i)).join('')); else el.innerHTML = items.map(tile).join('');
  lay(el); wake(el); trail = keysOf(items);
}
const keysOf = l => [...new Set(l.filter(t => t.s).map(t => t.s.k))];
let trail = spaces.map(s => s.k), wide = innerWidth;
addEventListener('resize', () => { if (innerWidth !== wide) { wide = innerWidth; $$('.grid').forEach(lay); } });

/* What a tab is called and the sign in front of it. */
const SIGN = { '3D': 'cube', Animation: 'clap', 'Recent picks': 'star', Ads: 'horn', Techniques: 'wand', Motion: 'play', Photo: 'cam', Product: 'bag', Fashion: 'shirt', Food: 'fork', Handmade: 'snip', Newest: 'clock', Templates: 'grid', 'Most recreated': 'again' };
const chips = (list, on, act, label) => `<div class="chips" role="group" aria-label="${label}">${list.map(c => `<button class="chip${dropOf(c) ? ' hot' : ''}" type="button" data-act="${act}" data-v="${c}" aria-pressed="${c === on}">${c === 'From X' ? X : ic(SIGN[c])}${c === 'From X' ? 'From experts' : c}</button>`).join('')}${act === 'home-chip' ? `<button class="chip" type="button" data-act="shuffle">${ic('mix')}Shuffle</button>` : ''}</div>`;

/* One endless flow behind Spaces, the Discover wall and search: nine at a time, each nine closing flush. */
const tail = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) e.target._more?.(); }), { rootMargin: '1200px' });
function flow(el, items, { between, done = '', first = 1 } = {}) {
  let at = 0, k = 0; const end = el.nextElementSibling; el.innerHTML = ''; end.innerHTML = '';
  const add = () => {
    const g = document.createElement('div'); g.className = 'grid'; el.append(g); fill(g, items.slice(at, at + 9), { batch: 9 }); at += 9; k++; trail = keysOf(items);
    const x = at < items.length && between?.(k); if (x) { el.insertAdjacentHTML('beforeend', x); wake(el.lastElementChild); wakeBench(el); }
    if (at >= items.length) { end._more = null; end.innerHTML = done; }
  };
  end._more = () => { if (!el.isConnected) return; add(); if (end._more) { tail.unobserve(end); tail.observe(end); } };
  for (let i = 0; i < first && at < items.length; i++) add(); if (at < items.length) tail.observe(end);
}
const KINDS = ['Templates', 'From X', 'Ads', 'Techniques', 'Motion', 'Photo', 'Product', 'Fashion', 'Food', 'Handmade'];
const nil = (msg, act = '') => `<div class="nil"><i class="ob" data-ob="gum" aria-hidden="true"></i><p class="ph2">${msg}</p>${act}</div>`;
const browse = `<a class="sl-btn sl-btn--primary" href="#home">${ic('home')}See all Spaces</a>`;

/* ---------- Spaces: the creators' side ---------- */
let homeChip = 'Recent picks', seed = 0;
const mix = (l, r) => { const rnd = () => (r = r * 16807 % 2147483647) / 2147483647; l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
const newest = l => [...l].sort((a, b) => (b.published || '9').localeCompare(a.published || '9'));
function homeList() {
  if (dropOf(homeChip)) { const d = dropOf(homeChip), up = d.agent ? hot() : []; return itemsOf(d).filter(s => !up.includes(s)); }
  if (homeChip === 'From X') return posts(); if (homeChip === 'Templates') return TPL.items;
  if (homeChip === 'Newest') return newest(all());
  if (homeChip === 'Most recreated') return spaces.filter(s => s.used > 0).sort((a, b) => b.used - a.used);
  return homeChip === 'Recent picks' ? [...mine, ...spaces] : spaces.filter(s => s.kinds.includes(homeChip));
}
/* After the Spaces themselves: their other pictures and single shots, spread so no two from one Space touch. */
function details(l) {
  const x = []; l.forEach(s => s.out.slice(1).forEach((o, i) => x.push({ s, o, r: s.ratios?.[i + 1] || s.ratio }))); [2, 4, 6, 3].forEach(m => l.forEach(s => s.type === 'recipe' && s.shots?.[m - 1] && x.push({ s, shot: m, r: s.ratio })));
  const out = []; while (x.length) { const last = out.slice(-5).map(t => t.s.k), i = x.findIndex(t => !last.includes(t.s.k)); out.push(x.splice(Math.max(0, i), 1)[0]); } return out;
}
/* Three ways in, one site. a: Spaces. b: Discover first, Spaces one tap away. c: Spaces with the apps on top. */
function home() {
  main.innerHTML = `<h1 class="vh">Spaces</h1>${AB.version === 'c' ? appStrip() : ''}<div class="wbr">${chips([...DROP.tabs.map(d => d.name), 'Recent picks', ...KINDS, 'Newest', 'Most recreated'], homeChip, 'home-chip', 'Filter Spaces')}${paintBar()}</div><div data-dt></div>
    <div class="flow" data-flow></div><div class="end" data-end></div>${foot()}`; drawHome(); mint(main);
}
/* The 3D posts people liked most, by the count on our screenshot of each. */
const likes = n => n > 999 ? (n / 1000).toFixed(1) + 'K' : n, hot = () => itemsOf(DROP.tabs.find(d => d.agent)).filter(s => s.likes && s.shot && !/Opus/.test(s.with || '')).sort((a, b) => b.likes - a.likes).slice(0, 4);
const astra = (L, go = '') => `<section class="lc lc-3d${go ? ' slim' : ''}" aria-labelledby="lc-h"><canvas class="lc-l" data-light aria-hidden="true"></canvas><canvas class="lc-b" data-ball="24" data-hang role="img" aria-label="A mirror ball. Drag it to spin."></canvas>
    <div class="lc-t"><h2 id="lc-h">${logo('chatgpt')}${esc(L.title)}</h2><p>${esc(L.line)}</p>${go}</div>
    ${go ? '' : `<div class="lc-p" role="group" aria-label="Trending in 3D"><h3>${X}Trending in 3D</h3><div>${hot().map((s, i) => `<a href="#space-${s.k}" data-piece="${s.k}" style="--r:${s.ratio};--i:${i}" aria-label="${esc(s.name)}, from a post by @${esc(s.at)}, ${likes(s.likes)} likes"><img src="${s.shot}" alt=""><span>${ic('send')}Make yours</span></a>`).join('')}</div></div>`}</section>`;
/* The newest models get the first tabs, each opening on a card: what dropped, and how to use it. */
function drawLaunch() {
  const el = $('[data-dt]', main), d = dropOf(homeChip); if (!d) { el.innerHTML = ''; el.dataset.k = ''; return; } if (el.dataset.k === d.k) return; el.dataset.k = d.k; const L = d.launch;
  el.innerHTML = d.agent ? astra(L) : `<section class="lc lc-${d.k}" aria-labelledby="lc-h"><div class="lc-v" aria-hidden="true">${L.clips.map(c => `<i><video muted loop playsinline preload="none" poster="media/${c}.webp" src="media/${c}-loop.mp4"></video></i>`).join('')}</div>
    <div class="lc-t">${ic('clap')}<h2 id="lc-h">${esc(L.title)}</h2><p>${esc(L.line)}</p><ol>${L.steps.map(t => `<li>${esc(t)}</li>`).join('')}</ol></div></section>`; mint(el);
  const io = new IntersectionObserver(e => $$('video', el).forEach(v => { if (e.at(-1).isIntersecting && !calm.matches) v.play().catch(() => {}); else v.pause(); })); io.observe(el.firstChild); live.push(() => io.disconnect());
}
function drop(k) { homeChip = (DROP.tabs.find(d => d.k === k) || DROP.tabs[0]).name; seed = 0; delete kept.home; shown = 'home'; home(); }
/* New here: the third card is the way in. */
const firstLook = l => { const t = l.map(asTile); if (plan === 'new' && homeChip === 'Recent picks' && !seed) t.splice(innerWidth < 620 ? 1 : 2, 0, { join: 1, r: innerWidth < 760 ? .62 : .8 }); return t; };
const xShelf = () => shelf('x', 'Seen on X', posts().slice(0, 10).map((s, i) => `<div class="xs">${postTile(s, i)}</div>`).join(''), `<a class="sl-btn" href="#kind-from-x">${ic('next')}See all</a>`);
function drawHome() {
  drawLaunch(); let l = homeList(); if (seed) l = mix(l, seed);
  flow($('[data-flow]'), [...firstLook(l), ...details(l)], { between: k => homeChip === 'Recent picks' ? [, tplShelf, xShelf, adShelf, bench, creators, band][k]?.() || '' : '', done: '' });
}
const makers = () => [...new Set(spaces.map(s => s.by))].sort((a, b) => coins(b) - coins(a));
function creators() {
  return `<section class="makers"><div class="sec"><h2>Top creators</h2><button class="sl-btn" type="button" data-act="coins">${ic('coin')}How coins work</button></div><div class="mk">${makers().map((k, i) => { const l = spaces.filter(s => s.by === k).sort((a, b) => (b.used || 0) - (a.used || 0)), p = [...l.map(s => still(s)), ...l.flatMap(s => s.out.slice(1).map(o => still(s, o))), ...l.flatMap(s => (s.type === 'recipe' && s.shots || []).map((_, i) => `media/${s.k}-${i + 1}.webp`))].slice(0, 3); return `<a class="mk-c m${p.length}" href="#by-${slug(k)}" style="--i:${i}"><div class="mk-p">${i < 3 && coins(k) ? `<em class="rk"><span class="vh">Rank </span>${i + 1}</em>` : ''}${p.map(o => `<img src="${o}" alt="" loading="lazy">`).join('')}</div><div class="mk-n"><b>${esc(k)}</b>${coin(coins(k))}</div></a>`; }).join('')}</div></section>`;
}
const band = () => `<section class="band"><div class="c3" data-coin role="img" aria-label="A Sloosh coin. Drag it to spin."></div><div><h2>Share a Space.<br>Earn coins.</h2><div class="rain" aria-hidden="true">${[0, 1, 2, 3, 4].map(i => `<span class="coin" style="--i:${i}"><i></i></span>`).join('')}</div></div><button class="sl-btn paper sl-btn--48 band-b" type="button" data-act="share">${ic('plus')}Share a Space</button></section>`;
const foot = () => `<footer class="foot"><a href="#plans">Plans</a><a href="#apps">Apps</a><a href="#learn">Prompt sheets</a><a href="${SITE}/mcp" target="_blank" rel="noopener">Connect your agent</a><a href="${SITE}/spaces" target="_blank" rel="noopener">Sloosh.ai</a></footer>`;
/* What a brand needs, and the Space that makes it. */
const WANTS = ['ugc-ad', 'jewel-close', 'three-clips', 'street', 'doc-film', 'serum', 'jewel-worn', 'moodboard-shoot', 'flash-food', 'balm'];
const adShelf = () => shelf('ads', 'Ads for your brand', WANTS.map(k => { const s = find(k); return `<a class="ac" href="#space-${k}" data-piece="${k}"><div class="pic ac-p">${poster(s.out[0], s.video)}</div><h3>${esc(s.name)}</h3></a>`; }).join(''));

/* Templates: formats that already work. A card is a picture, a name and one line. */
const cover = s => /^t-(loud|cuts)$/.test(s.film) ? poster(s.film, 1).replace(/<(img|video)/g, '<$1 class="wide"') : s.draw ? `<canvas data-draw="${s.draw}" aria-hidden="true"></canvas>` : poster(s.film, 1);
const lead = l => l.map((s, i) => i < 7 ? tplCard(s).replace('loading="lazy"', 'fetchpriority="high"') : tplCard(s)).join('');
const tplCard = s => `<a class="tp" href="#space-${s.k}"${s.film ? ` data-piece="${s.k}"` : ''}><div class="pic">${cover(s)}</div><b>${esc(s.name)}</b><span>${esc(s.line)}</span></a>`;
/* One from each kind, over and over, so the first row already shows the range. */
const filmed = l => l.filter(t => t.film), drawn = l => l.filter(t => t.draw);
const spread = () => { const by = TPL.cats.map(c => TPL.items.filter(t => t.cat === c.k)), o = []; for (let i = 0; o.length < TPL.items.length; i++) by.forEach(l => l[i] && o.push(l[i])); return o; };
const tplShelf = () => shelf('templates', 'Start from a template', filmed(spread()).slice(0, 12).map(tplCard).join(''), `<a class="sl-btn" href="#templates">${ic('next')}See all</a>`);
const tplChips = (on, act) => `<div class="chips" role="group" aria-label="Kind of template">${[{ k: '', name: 'All', icon: 'grid', n: TPL.items.length }, ...TPL.cats].map(c => act ? `<button class="chip" type="button" data-tc="${c.k}" aria-pressed="${c.k === on}">${ic(c.icon)}${c.name}</button>` : `<a class="chip" href="#templates${c.k && '-' + c.k}" aria-pressed="${c.k === on}">${ic(c.icon)}${c.name}</a>`).join('')}</div>`;
function templates(k = '') {
  const c = TPL.cats.find(c => c.k === k), [name, url] = TPL.from[k] || TPL.from[''], l = c ? TPL.items.filter(t => t.cat === k) : spread();
  main.innerHTML = `<div class="head"><div><h1>${c ? c.name : 'Templates'}</h1></div><a class="src" href="${url}" target="_blank" rel="noopener">Formats from ${name}${ic('out')}</a></div>${tplChips(k)}${filmed(l).length ? `<div class="tpg led">${lead(filmed(l))}</div>` : ''}${drawn(l).length ? `${filmed(l).length ? '<div class="sec"><h2>Drawn</h2></div>' : ''}<div class="tpg">${drawn(l).map(tplCard).join('')}</div>` : ''}${foot()}`; trail = [...filmed(l), ...drawn(l)].map(t => t.k); wake(main);
}
/* Techniques you can string together. Tap them in the order you want. The film above plays the result. */
let picked = ['t-circle', 't-dots', 't-loud'];
const techs = () => spaces.filter(s => s.type === 'tech' && s.kinds.includes('Techniques'));
function together() {
  const l = picked.map(find), total = +l.reduce((a, s) => a + s.secs, 0).toFixed(1); let at = 0;
  return l.length === 1 ? l[0].prompt : `Make one film from these ${l.length} techniques, in this order, ${total} seconds in all. Cut hard between them.\n\n` + l.map((s, i) => { const from = at; at += s.secs; return `PART ${i + 1}, ${from.toFixed(1)} to ${at.toFixed(1)} seconds: ${s.name}\nTimes below start from 0 for this part.\n${s.prompt.split('\n\nChange for my brand:')[0]}`; }).join('\n\n') + '\n\nUse one set of brand colours and one font across all parts. Ask me for my words, pictures and colours before you start.';
}
const bench = () => `<section class="bench" data-bench><div class="sec"><h2>Put a few together</h2></div><div class="bn"><div class="bn-s"></div><div class="bn-l" role="group" aria-label="Techniques">${techs().map(s => `<button type="button" data-act="mix" data-v="${s.k}" data-sound="off"><img src="media/${s.out[0]}.webp" alt="" loading="lazy"><span><b>${esc(s.name)}</b>${s.secs} seconds</span><i>${ic('plus')}${ic('check')}</i></button>`).join('')}</div></div><div class="bn-f"><div class="bn-t" role="group" aria-label="Your film, in order"></div><div class="bn-d" data-seat></div></div></section>`;
function bond(el) {
  const st = $('.bn-s', el), tr = $('.bn-t', el); let cur = 0, on = false, raf = 0; const vids = {};
  const show = i => { cur = i; const k = picked[i]; Object.entries(vids).forEach(([v, x]) => { x.classList.toggle('on', v === k); if (v !== k) x.pause(); }); if (!k) return; const x = vids[k]; x.currentTime = 0; if (on && !calm.matches) x.play().catch(() => {}); $$('.clip', tr).forEach((c, j) => { c.setAttribute('aria-current', j === i); $('i', c).style.transform = j < i ? 'scaleX(1)' : 'scaleX(0)'; }); };
  const tick = () => { raf = 0; if (!on || !el.isConnected) return; const x = vids[picked[cur]], c = $$('.clip', tr)[cur]; if (x && c) $('i', c).style.transform = `scaleX(${Math.min(1, x.currentTime / (x.duration || 6))})`; raf = requestAnimationFrame(tick); };
  const draw = (keep = 0) => {
    picked.forEach(k => { if (vids[k]) return; const x = Object.assign(document.createElement('video'), { muted: true, playsInline: true, preload: 'none', src: `media/${k}.mp4`, poster: `media/${k}.webp` }); x.setAttribute('aria-hidden', 'true'); x.addEventListener('ended', () => show((picked.indexOf(k) + 1) % picked.length)); st.append(x); vids[k] = x; });
    st.classList.toggle('none', !picked.length); $$('[data-act=mix]', el).forEach(b => b.setAttribute('aria-pressed', picked.includes(b.dataset.v)));
    tr.innerHTML = picked.length ? picked.map((k, i) => { const s = find(k); return `<button class="clip" type="button" data-act="clip" data-v="${i}" style="flex-grow:${s.secs};--s:url(media/${k}-strip.webp)" aria-label="Part ${i + 1}, ${esc(s.name)}"><i></i><span>${esc(s.name)}</span></button>`; }).join('') : '<p>Tap a technique to start your film.</p>';
    show(Math.min(keep, Math.max(0, picked.length - 1))); if (on) dock(picked.length ? { text: together, seat: $('[data-seat]', el) } : null);
  };
  const io = new IntersectionObserver(e => { on = e.at(-1).isIntersecting; if (on) { show(cur); if (!raf) raf = requestAnimationFrame(tick); dock(picked.length ? { text: together, seat: $('[data-seat]', el) } : null); } else { Object.values(vids).forEach(x => x.pause()); if (!/^space-/.test(nowHash)) dock(null); } }, { rootMargin: '-28% 0px -28% 0px' });
  el._mix = { draw, show }; el._wake = () => { io.unobserve(el); io.observe(el); }; draw(); io.observe(el);
}
const wakeBench = root => { const b = $('[data-bench]', root); if (b) b._mix ? b._wake() : bond(b); };
function openCoins() {
  const s = spaces.reduce((a, b) => (b.used || 0) > (a.used || 0) ? b : a);
  open(`${hd('Earn coins')}<ol class="how"><li><img src="${still(s)}" alt=""><b>Share a Space</b></li><li><div class="lgs">${['claude', 'chatgpt', 'cursor', 'codex'].map(k => logo(k)).join('')}</div><b>People remix it</b></li><li><div><span class="c3" data-coin role="img" aria-label="A Sloosh coin"></span></div><b>You earn coins</b></li></ol><p class="quiet">Every new person counts. Totals here are estimates.</p><div class="dfoot up"><button class="sl-btn sl-btn--primary sl-btn--48" type="button" data-act="share">${ic('plus')}Share a Space</button></div>`);
}
function list(title, l, empty, head = '') {
  main.innerHTML = `${head || `<div class="head"><div><h1>${esc(title)}</h1><p>${n(l.length, 'Space')}</p></div></div>`}<div class="flow" data-list></div><div class="end" data-end></div>${foot()}`;
  mint(main); if (l.length) flow($('[data-list]'), l.map(asTile)); else $('[data-end]').outerHTML = empty || nil('Nothing here yet.', browse);
}
function maker(k) {
  const l = spaces.filter(s => s.by === k).sort((a, b) => (b.used || 0) - (a.used || 0));
  list(k, l, '', `<div class="who-p"><div class="who-n">${av(k)}<h1>${esc(k)}</h1></div><div class="stats"><div><b>${coin(coins(k))}</b>earned</div><div><b>${l.length}</b>${l.length === 1 ? 'Space' : 'Spaces'}</div></div></div>`); if (l.length === 1) { const s = l[0]; $('[data-list]').outerHTML = `<section class="solo"><a href="#space-${s.k}" data-piece="${s.k}" style="--r:${s.ratio}" aria-label="${esc(s.name)}">${pic(s)}</a><div><h2>${esc(s.name)}</h2><p>${esc(s.line)}</p><a class="sl-btn paper sl-btn--48" href="#space-${s.k}">${ic('mix')}Make yours</a></div></section>`; wake(main); } andMore(l, 'From other creators');
}
const specs = m => `${m.max ? `<span>${m.max} s</span>` : ''}<span>${m.res}</span>${m.sound ? `<span>${ic('sound')}Sound</span>` : ''}${m.refs ? `<span>${ic('pics')}${m.refs} pictures</span>` : ''}`;
function modelPage(m, name, l) {
  list(name, l, nil('No films from this one here yet.', `<a class="sl-btn sl-btn--primary" href="${SITE}" target="_blank" rel="noopener">${ic('play')}Try it on Sloosh</a>`), m ? `<div class="who-p"><div><h1>${esc(name)}</h1><p>${esc(m.line)}</p></div><div class="stats">${m.max ? `<div><b>${m.max} s</b>longest</div>` : ''}<div><b>${m.res}</b>sharpest</div>${m.refs ? `<div><b>${m.refs}</b>pictures</div>` : ''}${m.video ? `<div><b>${m.sound ? 'Yes' : 'No'}</b>sound</div>` : ''}${l.length ? `<a class="sl-btn paper sl-btn--48" href="${SITE}" target="_blank" rel="noopener">${ic('play')}Use on web</a>` : ''}</div></div>` : '');
}
const TRY = [['Food', 'fork'], ['Fashion', 'shirt'], ['Poster', 'pics'], ['Clay', 'snip'], ['Seedance', 'play'], ['Portrait', 'cam']];
/* A short list never ends in an empty screen: more work follows it. */
function andMore(l, title) {
  const rest = newest(spaces).filter(s => !l.includes(s)).slice(0, 6); if (l.length > 6 || !rest.length) return;
  $('[data-end]').insertAdjacentHTML('afterend', `<section class="also"><div class="also-h"><h2 class="ph2">${title}</h2></div><div class="grid" data-rest></div></section>`); $('[data-end]').classList.add('short'); fill($('[data-rest]'), rest.map(asTile), { batch: 6 });
}
/* Recipes arrive just after the page. A search made before then is run again once they are here. */
let read = false; const readFirst = () => recipes().then(() => { read = true; if (nowHash === 'search' && q.value.trim()) search(); }, () => { read = true; });
function search() {
  if (!read && q.value.trim()) { readFirst(); if (nowHash === 'search' && $('.sr', main)) return; }
  const w = q.value.toLowerCase().trim().split(/\s+/).filter(Boolean), hay = s => [s.name, s.at, s.who, s.title, s.line, s.model, s.by, s.tags, s.prompt, ...(s.kinds || [])].join(' ').toLowerCase();
  const score = s => w.filter(v => s.name.toLowerCase().includes(v)).length * 5 + w.filter(v => (s.kinds.join() + s.line).toLowerCase().includes(v)).length;
  const l = [...newest(all()), ...posts(), ...films].filter(s => w.every(v => hay(s).includes(v))).sort((a, b) => w.length ? score(b) - score(a) : (b.used || 0) - (a.used || 0)), ms = w.length ? [...VM, ...PM].filter(m => w.every(v => m.name.toLowerCase().includes(v))).slice(0, 6) : [];
  main.innerHTML = `<div class="head sr"><h1>${!w.length ? 'Search' : l.length ? `${l.length} for <em>${esc(q.value.trim())}</em>` : 'No matches'}</h1></div><div class="chips found" role="group" aria-label="${ms.length ? 'Models' : 'Try one of these'}">${ms.length ? ms.map(m => `<a class="chip" href="#model-${slug(m.name)}">${ic('play')}${esc(m.name)}</a>`).join('') : l.length && w.length ? '' : TRY.map(([v, i]) => `<button class="chip" type="button" data-act="look" data-v="${v}">${ic(i)}${v}</button>`).join('')}</div><div class="flow" data-feed></div><div class="end" data-end></div>`;
  if (l.length) { flow($('[data-feed]'), l.map(asTile)); if (w.length) andMore(l, 'More to try'); } else { $('[data-end]').innerHTML = nil('Nothing for that yet.', `<button class="sl-btn sl-btn--primary" type="button" data-act="clear">${ic('x')}Clear search</button>`); mint(main); }
}

/* ---------- a Space, opened ---------- */
/* What comes before and after stands either side of a tall or square piece, where empty bars used to be. */
const runOn = s => trail.includes(s.k) ? trail : (films.includes(s) ? films : s.type === 'tpl' ? TPL.items : all()).map(t => t.k);
const beside = s => { if (s.type === 'post' || s.ratio > 1.05) return ''; const l = runOn(s), i = l.indexOf(s.k); return l.length < 3 ? '' : [[-1, 'l', 'Previous'], [1, 'r', 'Next']].map(([d, c, t]) => { const o = find(l[(i + d + l.length) % l.length]); return !o || o.type === 'post' || !(o.img || o.out?.[0]) || o.draw ? '' : `<button class="nb nb-${c}" type="button" data-act="step" data-v="${d}" aria-label="${t}: ${esc(o.name)}"><img src="${still(o)}" alt=""><i>${ic(d < 0 ? 'prev' : 'next')}</i></button>`; }).join(''); };
const splitKeys = (p, keys) => { let h = esc(p); (keys || []).forEach(k => { const e = esc(k); h = h.replace(e, () => `<mark>${e}</mark>`); }); return h; };
const calmCaps = t => t.replace(/\b(?!VHS|CGI|CRT|RGB)[A-Z]{3,}\b/g, w => w[0] + w.slice(1).toLowerCase());
const short = r => { const m = r.match(/^[^.]*?\.(?=\s|$)/); return calmCaps(m ? m[0] : r); };
let reel = null;
/* How it was made, down one line. A film's line is its own clock. A picture's line is the order you read it in, so it has no times. */
function keysOfSpace(s) {
  const say = t => { t = short(t); return t[0].toUpperCase() + t.slice(1); };
  if (s.shots) return { rows: s.shots.map(x => ({ t: x.at, h: calmCaps(x.label), })) };
  if (s.steps) return { rows: [...s.steps.map(h => ({ h })), ...(s.get ? [{ h: s.get, end: 1 }] : [])] };
  if (s.type === 'space') return { rows: [...s.give.map(g => ({ h: g })), { h: s.get, end: 1 }] };
  return { rows: (s.keys || []).map(k => ({ h: say(k) })) };
}
function rail(s) {
  const { rows } = keysOfSpace(s);
  return `<section class="keys${s.shots ? ' timed' : ''}" data-keys>${rows.length ? `<ol class="kl">${rows.map((x, i) => `<li${x.end ? ' class="got"' : ''} style="--i:${i}"><i></i><button type="button" data-act="key" data-v="${i}"${s.shots ? ` data-t="${x.t}"` : ''}>${x.end ? '<time>You get</time>' : ''}<b>${esc(x.h)}</b>${s.shots ? `<time>${clock(x.t)}</time>` : ''}</button></li>`).join('')}</ol>` : ''}
    ${s.prompt || s.long ? `<div class="rx"><button type="button" data-act="recipe" aria-expanded="false" aria-controls="rx">${ic('down')}<span>Recipe</span></button><div class="rx-b" id="rx"><div inert><pre tabindex="0" aria-label="The full recipe">${s.prompt ? splitKeys(s.prompt, s.keys) : ''}</pre></div></div></div>` : ''}</section>`;
}
/* Lights the line. Films drive it with their clock; the rest walks down once, then waits for you. */
function lineUp(s) {
  const li = $$('.kl li'), fill = li.map(l => $('i', l)), at = s.shots?.map(x => x.at); let cur = -1, timer;
  const set = i => { if (i === cur) return; cur = i; li.forEach((l, j) => { l.classList.toggle('on', j === i); l.classList.toggle('past', j < i); }); };
  if (at) return { clock(t, len) { let i = at.length - 1; while (i > 0 && t < at[i] - .02) i--; set(i); fill.forEach((f, j) => { const e = at[j + 1] ?? len; f.style.transform = `scaleY(${Math.min(1, Math.max(0, (t - at[j]) / (e - at[j])))})`; }); } };
  const go = i => { set(i); fill.forEach((f, j) => { f.style.transform = `scaleY(${j < i ? 1 : 0})`; }); };
  const walk = i => { if (!li[0]?.isConnected) return; go(i); if (i < li.length - 1) timer = setTimeout(() => walk(i + 1), 1500); };
  if (li.length) calm.matches ? go(li.length - 1) : (timer = setTimeout(() => walk(0), 500)); live.push(() => clearTimeout(timer));
  li.forEach((l, i) => l.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { clearTimeout(timer); go(i); } }));
  return { pick(i) { clearTimeout(timer); go(i); } };
}
let line2 = null;
/* The post itself: our screenshot, and a way to the real thing. */
const embed = s => `<a class="xe" href="https://x.com/${esc(s.at)}/status/${esc(s.id)}" target="_blank" rel="noopener">${shot(s)}${s.shot ? '' : `<span class="sl-btn sl-btn--48">${X}Watch on X</span>`}</a>`;
function openPost() {
  open(`<form class="form" novalidate>${hd('Add a post')}<label for="po-u">Link to the post</label><div class="sl-input"><input id="po-u" inputmode="url" autocomplete="off" placeholder="x.com/name/status/…"></div><label for="po-n">What will people learn?</label><div class="sl-input"><input id="po-n" maxlength="48" autocomplete="off"></div><label for="po-s">How to remix it, one step a line</label><textarea class="area" id="po-s" rows="5" maxlength="1200"></textarea><p class="err" role="alert" hidden></p><div class="dfoot"><button class="sl-btn sl-btn--primary" type="submit">${ic('plus')}Add it</button><span class="quiet">Saved in this browser only.</span></div></form>`);
  const err = $('.err', dlg), say = (m, el) => { err.hidden = false; err.textContent = m; el.focus(); };
  $('form', dlg).addEventListener('submit', e => {
    e.preventDefault(); const u = $('#po-u'), nm = $('#po-n'), st = $('#po-s'), m = u.value.trim().match(/^(?:https?:\/\/)?(?:www\.|mobile\.)?(?:x|twitter)\.com\/([A-Za-z0-9_]{1,15})\/status\/(\d{5,20})/), steps = st.value.split('\n').map(t => t.trim()).filter(Boolean).slice(0, 8);
    if (!m) return say('Paste a link to one post on X.', u); if (!nm.value.trim()) return say('Say what people will learn.', nm); if (!steps.length) return say('Add at least one step.', st);
    const s = { k: 'x-' + m[2] + '-' + Date.now().toString(36), id: m[2], at: m[1], type: 'post', own: 1, by: '', name: nm.value.trim(), steps, kinds: ['From X'], out: [], ratio: 4 / 3, line: '' };
    if (!store.set('posts', [s, ...myPosts])) return say('This browser won’t save it.', u); myPosts = [s, ...myPosts]; stale(); dlg.close(); location.hash = 'space-' + s.k;
  });
}
/* ---------- your colour, on the whole wall ----------
   Pick it once. Every piece with a colour to change turns, starting nearest your tap, and opens that way too. */
let colour = store.get('colour', ''), painting = 0; const stem = src => (src || '').match(/media\/([\w-]+?)(?:-s|-loop)?\.(?:webp|mp4)/)?.[1] || '';
const mainOf = o => { const T = window.TINTS[o] || []; return T.reduce((a, t, i) => t[2] > (T[a]?.[2] ?? 7) ? i : a, -1); };
const dress = s => { const c = own(s.k); if (c.mine) return; const i = mainOf(s.out[0]); c.to = colour && i >= 0 ? { [i]: colour } : {}; };
let carried = null; const wall = { cv: null, t: null, on: new Set() };
const ink = p => { const im = $('img', p), v = $('video', p), k = stem(im?.getAttribute('src')), i = mainOf(k); if (i < 0) return null; return { x: v?.classList.contains('ready') && v.readyState > 1 ? v : im, list: [['#' + window.TINTS[k][i][0], colour]] }; };
function coat(p, late = 0) {
  const d = ink(p), old = $('canvas.wt', p); if (!d) return; if (!d.x.complete && d.x.tagName === 'IMG') return d.x.addEventListener('load', () => wall.on.has(p) && coat(p), { once: true });
  setTimeout(() => { if (!p.isConnected || !colour || !wall.t?.dip(d.x, [[d.list[0][0], colour]])) return; const c = document.createElement('canvas'); c.className = 'wt'; c.setAttribute('aria-hidden', 'true'); c.width = wall.cv.width; c.height = wall.cv.height; c.getContext('2d').drawImage(wall.cv, 0, 0); $('.sb', p) ? $('.sb', p).before(c) : p.append(c); if (old) setTimeout(() => old.remove(), 320); if (!painting) painting = requestAnimationFrame(roll2); }, late);
}
/* Films on the wall keep moving in your colour */
function roll2() { painting = 0; if (!colour) return; let any = 0; wall.on.forEach(p => { if (!p.isConnected) return wall.on.delete(p); const v = $('video', p); if (!v || (v.paused && !v._held)) return; any = 1; const c = $('canvas.wt', p), d = c && ink(p); if (d?.x === v && wall.t.dip(v, d.list)) { if (c.width !== wall.cv.width || c.height !== wall.cv.height) { c.width = wall.cv.width; c.height = wall.cv.height; } c.getContext('2d').drawImage(wall.cv, 0, 0); } }); if (any) painting = requestAnimationFrame(roll2); else setTimeout(() => { if (!painting && colour && wall.on.size) painting = requestAnimationFrame(roll2); }, 400); }
const dye = new IntersectionObserver(es => es.forEach(e => { const p = e.target; if (e.isIntersecting) { wall.on.add(p); if (colour && !$('canvas.wt', p)) ready().then(() => wall.t && wall.on.has(p) && !$('canvas.wt', p) && coat(p)); } else { wall.on.delete(p); $('canvas.wt', p)?.remove(); } }), { rootMargin: '300px 0px' });
const ready = () => need('tint.js').then(() => { if (wall.cv) return; wall.cv = document.createElement('canvas'); wall.cv._max = 960; wall.t = window.Tint?.(wall.cv, null); });
function paintWall(at) { if (!colour) { $$('canvas.wt').forEach(c => { c.classList.add('go'); setTimeout(() => c.remove(), 240); }); return; } ready().then(() => { if (!wall.t) return toast('This browser can’t change colours. Open a Space to do it there.'); [...wall.on].forEach(p => { const r = p.getBoundingClientRect(); coat(p, calm.matches || !at ? 0 : Math.min(700, Math.hypot(r.left + r.width / 2 - at.x, r.top + r.height / 2 - at.y) * .55)); }); }); }
const swatches = (on, name) => PAINT.map(([v, nm]) => `<button type="button" data-${name}="${v}" aria-pressed="${on === v}" aria-label="${nm[0].toUpperCase() + nm.slice(1)}" style="--b:${v}"></button>`).join('');
const paintBar = () => `<div class="pb" data-pb><button class="chip pb-b" type="button" data-act="paint" aria-label="Your colour" aria-expanded="false"${colour ? ` style="--b:${colour}"` : ''}><i class="pb-d${colour ? ' one' : ''}" aria-hidden="true"><u></u><u></u><u></u></i><span>Your colour</span></button><div class="pb-s my-p" role="group" aria-label="Your colour">${swatches(colour, 'wall')}<label class="my-x"><input type="color" value="${colour || '#fecc15'}" data-wallx aria-label="Any colour">${ic('plus')}</label><label class="my-x pb-f"><input type="file" accept="image/*" data-wallf aria-label="Take it from your logo">${ic('pics')}</label><button type="button" class="pb-x" data-act="paint" data-v="off" aria-label="${colour ? 'Take the colour off' : 'Close'}">${ic('x')}</button></div></div>`;
function setColour(v, at) { colour = v; store.set('colour', v); const b = $('[data-pb]'); if (b) { const o = b.classList.contains('up'); b.outerHTML = paintBar(); $('[data-pb]').classList.toggle('up', o); $('.pb-b').setAttribute('aria-expanded', o); } paintWall(at); }
document.addEventListener('click', e => { const b = e.target.closest?.('[data-wall]'); if (!b) return; const r = b.getBoundingClientRect(), v = b.dataset.wall; setColour(colour === v ? '' : v, { x: r.left, y: r.top }); $(`[data-wall="${v}"]`)?.focus({ preventScroll: true }); });
document.addEventListener('change', e => { if (e.target.dataset?.wallx !== undefined) { const r = e.target.getBoundingClientRect(); setColour(e.target.value.toUpperCase(), { x: r.left, y: r.top }); } });

/* Slide across a film to move through it. It plays on when you stop leaning on it. */
document.addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse' || calm.matches) return; const t = e.target.closest?.('.tile'), v = t?.querySelector('video[data-loop]'); if (!v || !v.duration || !v.classList.contains('ready')) return;
  const r = t.getBoundingClientRect(), x = (e.clientX - r.left) / r.width; if (t._x === undefined) { t._x = e.clientX; t.addEventListener('pointerleave', () => { t._x = undefined; t.classList.remove('sc'); v._held = false; recast(); }, { once: true }); }
  if (!v._held) { if (Math.abs(e.clientX - t._x) < 24) return; v._held = true; v.pause(); t.classList.add('sc'); if (!$('.sb', t)) $('.pic', t).insertAdjacentHTML('beforeend', '<i class="sb" aria-hidden="true"></i>'); if (!v._sk) { v._sk = 1; v.addEventListener('seeked', () => { if (v._to !== undefined && Math.abs(v._to - v.currentTime) > .04) v.currentTime = v._to; }); } }
  v._to = Math.min(.985, Math.max(0, x)) * v.duration; $('.sb', t).style.transform = `translateX(${x * r.width}px)`; if (!v.seeking) v.currentTime = v._to;
}, { passive: true });

/* The strongest colour in a picture you bring: your logo, your product. Vivid beats large, the middle beats the edges, and greys and beiges never win. */
async function strongest(file) {
  const im = await createImageBitmap(file), c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }); c.width = c.height = 48; g.drawImage(im, 0, 0, 48, 48); im.close?.();
  const d = g.getImageData(0, 0, 48, 48).data, bins = Array.from({ length: 24 }, () => ({ w: 0, r: 0, g: 0, b: 0 })); let seen = 0;
  for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 128) continue; seen++; const [R, G, B] = [d[i], d[i + 1], d[i + 2]], hi = Math.max(R, G, B), lo = Math.min(R, G, B), s = hi - lo; if (s < 22 || hi < 45 || s / hi < .34) continue; const h = (hi === R ? ((G - B) / s + 6) % 6 : hi === G ? (B - R) / s + 2 : (R - G) / s + 4) * 4, b = bins[Math.floor(h) % 24], px = i / 4 % 48 - 24, py = (i / 4 / 48 | 0) - 24, w = s / 255 * (s / hi) ** 2 * Math.exp(-(px * px + py * py) / 420); b.w += w; b.r += R * w; b.g += G * w; b.b += B * w; }
  const top = bins.reduce((a, b) => b.w > a.w ? b : a); if (top.w < seen * .001) return ''; const up = Math.max(1, 128 * top.w / Math.max(top.r, top.g, top.b)); return '#' + [top.r, top.g, top.b].map(v => Math.round(v / top.w * up).toString(16).padStart(2, '0')).join('').toUpperCase();
}
document.addEventListener('change', async e => { if (e.target.dataset?.wallf === undefined || !e.target.files[0]) return; const r = e.target.parentElement.getBoundingClientRect(), v = await strongest(e.target.files[0]).catch(() => ''); if (v) setColour(v, { x: r.left, y: r.top }); else toast('No strong colour in that picture. Try your logo.'); });

/* ---------- make it yours: change a colour on the work itself, hold your product up to it ---------- */
const canChange = s => !s.draw && s.type !== 'post' && s.out.length > 0 && !s.own && s.type !== 'mine';
const addFiles = (k, list) => { const c = own(k), one = [...list].find(f => f.type.startsWith('image/')); if (one && !c.mine && !colour) strongest(one).then(v => { if (v && !c.mine) $('[data-my]')?._own?.(v); }, () => {}); c.files.push(...[...list].filter(f => f.type.startsWith('image/')).map(f => ({ name: f.name, url: URL.createObjectURL(f), x: 6 + c.files.length * 5, y: 62 - c.files.length * 4 }))); c.files.length = Math.min(6, c.files.length); $('[data-my]')?._draw(); };
const tinted = (s, o = s.out[0]) => { const c = own(s.k).to, T = window.TINTS[o] || []; return [T.map(([h], i) => ['#' + h, c[i]]), c.light]; };
const tintParts = () => need('tint.js');
/* One picture, painted once and handed back as a file */
const paintStill = (src, s, o) => tintParts().then(() => new Promise(ok => { const im = new Image(); im.onerror = () => ok(''); im.onload = () => { const cv = document.createElement('canvas'), t = window.Tint?.(cv, im); if (!t) return ok(''); t.now(...tinted(s, o)); cv.toBlob(b => { t.stop(); ok(b ? URL.createObjectURL(b) : ''); }, 'image/webp', .85); }; im.src = src; }));
/* Your colours on any copy of the work: the run window uses this */
const wear = (box, s) => { if (!Object.keys(own(s.k).to).length) return; tintParts().then(() => { const src = $('video,img', box); if (!src?.isConnected) return; const cv = document.createElement('canvas'); cv.className = 'tint'; src.after(cv); const t = window.Tint?.(cv, src); if (!t) return cv.remove(); t.set(...tinted(s)); dlg.addEventListener('close', () => t.stop(), { once: true }); }); };
function makeYours(el, s) {
  const c = own(s.k), media = $('.media', main), held = $('[data-held]', main); let paint = null, at = (window.TINTS[s.out[0]] || []).length ? 0 : 'light', now = s.out[0]; if (at === 0) at = Math.max(0, mainOf(now));
  const T = () => window.TINTS[now] || [], changed = () => Object.keys(c.to).length > 0;
  const apply = () => { const on = changed(); if (!on && !paint) return; tintParts().then(() => { if (!el.isConnected) return; if (!paint) { const src = $('video,img', media), cv = document.createElement('canvas'); cv.className = 'tint'; cv.setAttribute('aria-hidden', 'true'); media.append(cv); paint = window.Tint?.(cv, src); if (!paint) return cv.remove(); if (src.tagName === 'IMG') src.addEventListener('load', () => paint.fresh()); const c0 = $('.carry', media); if (c0) { const off = () => cv.classList.contains('on') ? c0.remove() : c0.isConnected && requestAnimationFrame(off); off(); } live.push(() => paint.stop()); } if (first && changed()) paint.now(...tinted(s, now)); else paint.set(...tinted(s, now)); clearTimeout(after); after = setTimeout(settle, first ? 60 : 460); first = false; }); };
  let after, first = true; live.push(() => clearTimeout(after));
  /* What stands around the work follows it: the ground behind a picture, the frames under a film. */
  const settle = () => { if (!el.isConnected) return; const o = $('.open', main), cv = $('.tint', media); if (!changed()) { o.style.setProperty('--ground', ground(now)); reel?.strip(''); return; } const c2 = document.createElement('canvas').getContext('2d', { willReadFrequently: true }); c2.canvas.width = c2.canvas.height = 24; try { c2.drawImage(cv, 0, 0, 24, 24); const d = c2.getImageData(0, 0, 24, 24).data, a = [0, 0, 0]; for (let y = 0; y < 24; y++) for (const x of [0, 1, 22, 23]) for (let i = 0; i < 3; i++) a[i] += d[(y * 24 + x) * 4 + i] / 96; const k = Math.min(1, 107 / (Math.max(...a) || 1)); o.style.setProperty('--ground', `rgb(${a.map(v => Math.round(v * k))})`); } catch {}
    if (reel && s.video) paintStill(`media/${now}-strip.webp`, s, now).then(u => el.isConnected && changed() && reel.strip(u)); };
  const draw = () => {
    const src = [...T().map(([h, hue], i) => ({ i, from: '#' + h, name: hueName(hue) })), { i: 'light', name: 'light' }], on = c.to[at];
    el.innerHTML = `<h2 id="my-h"${src.length > 1 ? '' : ' class="vh"'}>Make it yours</h2><div class="my-c${src.length > 1 ? '' : ' one'}"><div class="my-s" role="group" aria-label="What to change">${src.map(x => `<button type="button" data-from="${x.i}" aria-pressed="${String(at) === String(x.i)}" aria-label="Change the ${x.name}">${x.from ? `<i style="--a:${x.from};--b:${c.to[x.i] || x.from}"></i>` : `<i class="sun" style="--b:${c.to.light || '#A3A3A3'}">${ic('sun')}</i>`}</button>`).join('')}</div><div class="my-p" role="group" aria-label="New colour">${PAINT.map(([v, nm]) => `<button type="button" data-to="${v}" aria-pressed="${on === v}" aria-label="${nm[0].toUpperCase() + nm.slice(1)}" style="--b:${v}"></button>`).join('')}<label class="my-x" style="--b:${on && !PAINT.some(p => p[0] === on) ? on : 'transparent'}"><input type="color" value="${on || '#fecc15'}" aria-label="Any colour">${ic('plus')}</label></div></div>
      <div class="my-f">${c.files.map((f, i) => `<button type="button" class="my-t" data-off="${i}" aria-label="Remove ${esc(f.name)}"><img src="${f.url}" alt="">${ic('x')}</button>`).join('')}${c.files.length < 6 ? `<label class="my-a${c.files.length ? ' sm' : ''}"><input type="file" accept="image/*" multiple aria-label="Add your product">${ic(c.files.length ? 'plus' : 'pics')}${c.files.length ? '' : '<span>Add your product</span>'}</label>` : ''}</div>
      ${s.eg && !s.steps && s.type !== 'space' ? `<button class="my-e" type="button" data-eg>${ic('wand')}<span>${esc(s.eg)}</span>${ic('next')}</button>` : ''}`;
    held.innerHTML = c.files.map((f, i) => `<div class="hc" data-h="${i}" style="left:${f.x}%;top:${f.y}%;--t:${i % 2 ? 5 : -5}deg"><img src="${f.url}" alt="Your product" draggable="false"></div>`).join(''); mark();
  };
  const mark = () => { let b = $('[data-was]', main); if (!changed()) return b?.remove(); if (!b) { $('.stage', main).insertAdjacentHTML('beforeend', `<div class="ctl br"><button class="sl-btn paper" type="button" data-was aria-label="Hold to see the original">${ic('eye')}<span>Original</span></button></div>`); b = $('[data-was]', main); const show = on => { $('.tint', media)?.classList.toggle('off', on); b.classList.toggle('down', on); }; b.addEventListener('pointerdown', e => { b.setPointerCapture(e.pointerId); show(true); }); ['pointerup', 'pointercancel', 'blur'].forEach(t => b.addEventListener(t, () => show(false))); b.addEventListener('keydown', e => { if (/^( |Enter)$/.test(e.key)) { e.preventDefault(); show(true); } }); b.addEventListener('keyup', () => show(false)); } };
  const put = v => { c.mine = true; if (v === null || c.to[at] === v) delete c.to[at]; else c.to[at] = v; apply(); if (job) dock(); };
  el._draw = () => { draw(); if (job) dock(); }; el._look = o => { now = o; if (at !== 'light' && !T()[at]) at = T().length ? 0 : 'light'; if (paint) { paint.set(...tinted(s, now)); paint.fresh(); } draw(); };
  el._own = v => { put(v); draw(); };
  const again = sel => { draw(); $(sel, el)?.focus({ preventScroll: true }); };
  el.addEventListener('click', e => { const a = e.target.closest('[data-from]'), b = e.target.closest('[data-to]'), o = e.target.closest('[data-off]');
    if (a) { at = a.dataset.from === 'light' ? 'light' : +a.dataset.from; again(`[data-from="${at}"]`); } if (b) { put(b.dataset.to); again(`[data-to="${b.dataset.to}"]`); } if (o) { URL.revokeObjectURL(c.files[+o.dataset.off].url); c.files.splice(+o.dataset.off, 1); el._draw(); } if (e.target.closest('[data-eg]')) openBrief(s.k, 0, s.eg + '.'); });
  el.addEventListener('input', e => { if (e.target.type !== 'color') return; c.mine = true; c.to[at] = e.target.value.toUpperCase(); apply(); e.target.parentElement.style.setProperty('--b', e.target.value); mark(); if (job) dock(); }); el.addEventListener('change', e => { if (e.target.type === 'color') draw(); if (e.target.type === 'file') addFiles(s.k, e.target.files); });
  /* Your product hangs on the picture. Drag it next to what it replaces. */
  held.addEventListener('pointerdown', e => { const h = e.target.closest('.hc'); if (!h || e.button) return; const f = c.files[+h.dataset.h], r = held.getBoundingClientRect(), b = h.getBoundingClientRect(), dx = e.clientX - r.left - parseFloat(h.style.left) / 100 * r.width, dy = e.clientY - r.top - parseFloat(h.style.top) / 100 * r.height; h.setPointerCapture(e.pointerId); h.classList.add('up'); const mv = m => { f.x = Math.min(96 - b.width / r.width * 100, Math.max(1, (m.clientX - r.left - dx) / r.width * 100)); f.y = Math.min(98 - b.height / r.height * 100, Math.max(1, (m.clientY - r.top - dy) / r.height * 100)); h.style.left = f.x + '%'; h.style.top = f.y + '%'; }; h.addEventListener('pointermove', mv); const end = () => { h.classList.remove('up'); h.removeEventListener('pointermove', mv); }; h.addEventListener('pointerup', end, { once: true }); h.addEventListener('pointercancel', end, { once: true }); });
  /* Drop a picture anywhere on the page */
  const over = e => { if ([...e.dataTransfer?.types || []].includes('Files')) { e.preventDefault(); $('.stage', main)?.classList.add('drop'); } }, off = e => { if (e.type === 'dragleave' && e.relatedTarget) return; $('.stage', main)?.classList.remove('drop'); if (e.type === 'drop' && e.dataTransfer.files.length) { e.preventDefault(); addFiles(s.k, e.dataTransfer.files); } };
  addEventListener('dragover', over); addEventListener('dragleave', off); addEventListener('drop', off); live.push(() => { removeEventListener('dragover', over); removeEventListener('dragleave', off); removeEventListener('drop', off); });
  draw(); apply(); if (first && !changed()) first = false;
}
const ground = o => window.GROUNDS?.[o] ? '#' + window.GROUNDS[o] : 'var(--carbon)';
function space(s, shotN) {
  if (s.long && !s.prompt) recipes().then(() => { const p = $('.rx pre', main); if (nowHash.startsWith('space-' + s.k) && p && s.prompt) { p.innerHTML = splitKeys(s.prompt, s.keys); if (job) dock(); } });
  dress(s); AB.log('open_space', { k: s.k }); const inDrop = tabOf(s), isT = s.type === 'tpl', moving = s.video && s.type !== 'mine', c = cost(s), src = o => s.type === 'post' ? embed(s) : s.draw ? cover(s) : moving ? `<video data-film data-src="media/${o}.mp4" poster="media/${o}.webp" muted loop playsinline preload="none" aria-label="${esc(s.name)}"></video>` : `<img src="${s.img || `media/${o}.webp`}" alt="${esc(s.name)}">`;
  const kids = mine.filter(m => m.from === s.k), parent = s.from && find(s.from);
  const stat = (i, v, say) => `<span class="st">${i}<i class="vh">${say} </i>${v}</span>`;
  const facts = [inDrop && `<a class="st" href="#drop-${inDrop.k}">${ic(SIGN[inDrop.name])}${esc(inDrop.name)}</a>`, s.secs && stat(ic('clock'), `${Math.round(s.secs)} s`, 'Length'), isT && stat(ic('pics'), s.shape, 'Shape'), s.type === 'tech' ? credit('Free') : s.type === 'space' ? credit('Varies') : '', s.model && `<a class="st" href="#model-${slug(s.model)}">${esc(s.model)}</a>`, parent && `<a class="st" href="#space-${parent.k}">${ic('mix')}${esc(parent.name)}</a>`].filter(Boolean);
  const like = isT ? [...TPL.items.filter(t => t.cat === s.cat && t !== s), ...spread().filter(t => t.cat !== s.cat)].slice(0, 6) : s.type === 'post' ? posts().filter(t => t !== s).slice(0, 6) : (films.includes(s) ? [...films, ...spaces.filter(t => t.video)] : spaces).filter(t => t.k !== s.k).map((t, i) => [t.kinds.filter(k => s.kinds.includes(k)).length * 3 + (t.video === s.video ? 1 : 0) + (t.model && t.model === s.model ? 1 : 0) - i / 100, t]).sort((a, b) => b[0] - a[0]).slice(0, 6).map(a => a[1]);
  main.innerHTML = `<div class="open${s.draw ? ' drawn' : ''}${moving ? ' moving' : ''}${s.type === 'post' ? ' posted' : ''}" style="--r:${s.ratio};--ground:${ground(s.out[0])}"><div class="left"><div class="stage"><div class="media" data-vt="${s.k}">${src(s.out[0])}</div>${beside(s)}<div class="held" data-held></div>
      <div class="ctl tl"><a class="round" href="#home" data-back aria-label="Back">${ic('back')}</a></div>
      <div class="ctl tr">${s.own ? `<button class="round" type="button" data-act="unpost" data-k="${s.k}" aria-label="Remove">${ic('x')}</button>` : s.type === 'mine' ? `<button class="round" type="button" data-act="remove" data-k="${s.k}" aria-label="Remove">${ic('x')}</button>` : ''}<button class="round" type="button" data-act="step" data-v="-1" aria-label="Previous">${ic('prev')}</button><button class="round" type="button" data-act="step" data-v="1" aria-label="Next">${ic('next')}</button></div>
      ${moving ? `<div class="ctl bl"><button class="round" type="button" data-act="play"></button>${s.type === 'tech' || /^[td]-/.test(s.out[0]) ? '' : '<button class="round" type="button" data-act="film-sound"></button>'}</div>` : ''}</div>
      <div class="under">${moving ? line : ''}${s.out.length > 1 ? `<div class="strip pics">${s.out.map((o, i) => `<button type="button" data-act="example" data-v="${o}" data-r="${s.ratios?.[i] || s.ratio}" aria-label="Example ${i + 1}" aria-current="${!i}"><img src="${still(s, o)}" alt=""></button>`).join('')}</div>` : ''}</div></div>
    <aside class="rail">${s.type === 'post' ? `<div class="duo"><a href="https://x.com/${esc(s.at)}" target="_blank" rel="noopener"><small>Made by</small>${X}@${esc(s.at)}</a>${ic('next')}<span><small>Taught by</small>${av(s.by)}${esc(s.by || 'You')}</span></div>` : isT ? `<a class="maker" href="#templates-${s.cat}">${ic(TPL.cats.find(c => c.k === s.cat).icon)}<div>${TPL.cats.find(c => c.k === s.cat).name}</div></a>` : s.by ? `<a class="maker" href="#by-${slug(s.by)}">${av(s.by)}<div>${esc(s.by)}</div>${coin(coins(s.by))}<small>earned</small></a>` : `<div class="maker">${av()}<div>You<span>Only you can see this</span></div></div>`}
      <div><h1>${esc(s.name)}</h1>${s.line ? `<p>${esc(s.line)}</p>` : ''}</div>${facts.length ? `<p class="facts">${facts.join('')}</p>` : ''}${canChange(s) ? '<section class="my" data-my aria-labelledby="my-h"></section>' : ''}${rail(s)}${s.seen?.length ? `<div class="wild"><h2>See it done</h2>${s.seen.map(x => `<a href="${x.url}" target="_blank" rel="noopener"><b>${esc(x.name)}</b><span>${esc(x.n)}</span>${ic('out')}</a>`).join('')}</div>` : ''}</aside></div>
    ${kids.length ? `<section class="also"><div class="also-h"><h2 class="ph2">You made from this</h2></div><div class="grid" data-kids></div></section>` : ''}
    <section class="also"><div class="also-h"><h2 class="ph2">More like this</h2>${isT || s.type === 'mine' || s.type === 'post' ? '' : `<button class="sl-btn sl-btn--ghost" type="button" data-act="share" data-from="${s.k}">${ic('plus')}Share your version</button>`}</div><div class="grid" data-like></div></section>`;
  const keep = trail; if (isT) { const g = $('[data-like]'); g.className = 'tpg'; g.innerHTML = like.map(tplCard).join(''); wake(g); } else fill($('[data-like]'), like.map(asTile), { batch: 6 }); if (kids.length) fill($('[data-kids]'), kids.map(asTile), {}); trail = keep.includes(s.k) ? keep : (films.includes(s) ? films : isT ? TPL.items : s.type === 'post' ? posts() : all()).map(t => t.k); if (s.draw) mint(main);
  { const g = $('.stage', main); if (g.clientWidth - $('.media', g).offsetWidth < 90) $$('.nb', g).forEach(b => b.remove()); }
  if (carried && canChange(s) && Object.keys(own(s.k).to).length) { carried.className = 'tint on carry'; $('.media', main).append(carried); } carried = null;
  if (canChange(s)) makeYours($('[data-my]'), s); line2 = lineUp(s); if (moving) { reel = film(main, s, line2.clock); if (shotN && s.shots?.[shotN - 1]) reel.seek(s.shots[shotN - 1].at + .03); }
  const past = new IntersectionObserver(e => document.body.toggleAttribute('data-past', !e.at(-1).isIntersecting && e.at(-1).boundingClientRect.top < 0), { rootMargin: '0px 0px -170px' }); past.observe($('.rail', main)); live.push(() => { past.disconnect(); document.body.removeAttribute('data-past'); });
  dock({ text: () => briefText(s, '', '', own(s.k).files.length), space: s.k, agent: inDrop?.agent, k: runOf(s) ? s.k : '', link: s.type === 'space' || (isT && !s.run) ? SITE + '/spaces' : '' });
}

/* ---------- Discover: the newest models, and what they newly make possible ----------
   One film on screen, one thing to make, one table of models, then the news. Launches and the makeable films live in drops.js. */
const half = m => /^Gemini/.test(m.name) ? '<span class="tag">Half off</span>' : '';
const shelf = (id, title, cards, extra = '') => `<section class="shelf" data-sec="${id}"><div class="sec"><h2>${title}</h2><div class="arrows">${extra}<button class="round" type="button" data-act="side" data-v="-1" aria-label="Back">${ic('back')}</button><button class="round" type="button" data-act="side" data-v="1" aria-label="More">${ic('send')}</button></div></div><div class="row-x">${cards}</div></section>`;
const poster = (o, moving) => `<img src="media/${o}.webp" alt="" loading="lazy">${moving ? `<video data-loop data-src="media/${o}-loop.mp4" muted loop playsinline preload="none" aria-hidden="true" tabindex="-1"></video>` : ''}`;
const { launches: LAUNCH, makes: MAKES } = window.SLOOSH_DROPS_DISCOVER;
const vm = name => VM.find(m => m.name === name);
function discover() {
  const loved = spaces.filter(s => s.video && s.used > 0 && s.type === 'recipe').sort((a, b) => b.used - a.used).slice(0, 7);
  main.innerHTML = `<h1 class="vh">Discover</h1>
  <section class="ln" data-ln aria-label="Newest models"><div class="ln-s"><video muted loop playsinline preload="auto" class="on" aria-hidden="true" tabindex="-1"></video><video muted loop playsinline preload="none" aria-hidden="true" tabindex="-1"></video><canvas data-mix aria-hidden="true"></canvas><canvas data-board aria-hidden="true"></canvas><div class="ln-ball"></div><div class="ln-t" data-ln-t aria-live="polite"></div><button class="round ln-p" type="button" data-ln-p aria-label="Pause">${ic('pause')}</button></div>
    <div class="ln-c" role="group" aria-label="Newest models">${LAUNCH.map((l, i) => `<button type="button" data-ln-i="${i}" aria-pressed="${!i}"><i>${l.film ? `<img src="media/${l.film}.webp" alt="">` : l.agent ? '<img src="media/d-ball.webp" alt="">' : `<b>${vm(l.model).max}s</b>`}</i><span>${esc(l.tab)}</span><u></u></button>`).join('')}</div></section>
  <section class="tps" data-tps><div class="sec"><h2>Templates that work</h2><a class="sl-btn" href="#templates">${ic('next')}See all ${TPL.items.length}</a></div>${tplChips('', 1)}<div class="tpg"></div></section>
  ${astra(DROP.tabs.find(d => d.agent).launch, `<a class="sl-btn paper" href="#drop-3d">${ic('cube')}Make it 3D</a>`)}
  <section class="pt" data-mm aria-labelledby="mm-h"></section>
  <section class="hv"><div class="sec"><h2>Most remixed</h2><a class="sl-btn" href="#feed">${ic('play')}Watch them all</a></div><div class="row-x">${loved.map(s => `<a class="tp" href="#feed-${s.k}"><div class="pic">${poster(s.out[0], 1)}</div><b>${esc(s.name)}</b><span>${ic('mix')}${s.used} by ${esc(s.by)}</span></a>`).join('')}</div></section>
  <section class="mt" data-mt><div class="sec"><h2>Compare the models</h2><div class="seg" role="group" aria-label="Kind"><button type="button" data-kind="v" aria-pressed="true">Video</button><button type="button" data-kind="p" aria-pressed="false">Pictures</button></div></div><div class="mt-g"><div><div class="mt-s" role="group" aria-label="Sort by"></div><div class="mt-l"></div></div><aside class="mt-p" aria-hidden="true"></aside></div></section>
  <section class="nw"><h2>Just landed</h2><ul>${window.SLOOSH_DROPS_DISCOVER.news.map(x => `<li><time datetime="${x.d}">${day(x.d)}</time><a href="${esc(x.url)}" target="_blank" rel="noopener"><b>${esc(x.h)}</b><span>${esc(x.p)}</span>${ic('out')}</a></li>`).join('')}</ul></section>${foot()}`;
  stage($('[data-ln]')); tplWall($('[data-tps]')); player($('[data-mm]')); table($('[data-mt]')); wake(main); dotParts();
}
/* Two rows of templates. A kind you pick fills them; the rest is one click away. */
function tplWall(el) {
  const box = $('.tpg', el), draw = (k, move) => { const l0 = k ? TPL.items.filter(t => t.cat === k) : spread(), l = [...filmed(l0), ...drawn(l0)]; box.classList.add('led'); box.innerHTML = lead(l.slice(0, 9)); wake(box); if (move && !calm.matches) [...box.children].forEach((c, i) => c.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 280, delay: i * 22, easing: 'cubic-bezier(.23,1,.32,1)', fill: 'backwards' })); };
  el.addEventListener('click', e => { const b = e.target.closest('[data-tc]'); if (!b) return; $$('[data-tc]', el).forEach(x => x.setAttribute('aria-pressed', x === b)); draw(b.dataset.tc, e.detail); }); draw('');
}
/* The stage. Films change through dots; a model we hold no film from gets its number on a board instead. It moves on by itself until you choose. */
function stage(el) {
  let [a, b] = $$('video', el), cur = -1, seenIt = true, raf = 0, held = calm.matches, auto; const box = $('.ln-s', el), mix2 = $('[data-mix]', el), board = $('[data-board]', el), say = $('[data-ln-t]', el), holdBall = $('.ln-ball', el), pause = $('[data-ln-p]', el);
  const play = v => { if (!calm.matches && seenIt && !v._stop) v.play().catch(() => {}); };
  const next = () => { clearTimeout(auto); el.classList.toggle('auto', !held); if (!held) auto = setTimeout(() => { if (!el.isConnected || held) return; if (seenIt && !el.matches(':hover,:focus-within') && !document.hidden) to((cur + 1) % LAUNCH.length); else next(); }, 9000); };
  const can2 = v => v.readyState > 2 ? 1 : new Promise(ok => { v.addEventListener('canplay', ok, { once: true }); setTimeout(ok, 3500); });
  function light(l) {
    const m = l.model && vm(l.model), W = box.clientWidth, H = box.clientHeight, d = Math.min(2, devicePixelRatio), step = Math.max(8, Math.round(W / 112)), nx = Math.ceil(W / step), ny = Math.ceil(H / step), c = board.getContext('2d'); if (!c || !m) return; board.width = W * d; board.height = H * d; cancelAnimationFrame(raf);
    const t = document.createElement('canvas').getContext('2d', { willReadFrequently: true }); if (!t) return; t.canvas.width = nx * 4; t.canvas.height = ny * 4;
    const face = n => { t.fillStyle = '#000'; t.fillRect(0, 0, nx * 4, ny * 4); t.fillStyle = '#fff'; t.textAlign = 'center'; t.textBaseline = 'middle'; let z = ny * 4 * .74; const put = () => { t.font = `800 ${z}px Outfit, sans-serif`; }; put(); const w = t.measureText('45s').width; if (w > nx * 3.4) { z *= nx * 3.4 / w; put(); } t.fillText(n + 's', nx * (W > 700 ? 2.55 : 2), ny * (W > 700 ? 2.12 : 1.7)); return t.getImageData(0, 0, nx * 4, ny * 4).data; };
    const draw = (n, p) => { const px = face(n); if (!px) return; c.setTransform(d, 0, 0, d, 0, 0); c.fillStyle = '#0A0A0A'; c.fillRect(0, 0, W, H); for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { let v = 0; for (let k = 0; k < 16; k++) v += px[((y * 4 + (k >> 2)) * nx * 4 + x * 4 + k % 4) * 4]; v /= 4080; const on = Math.min(1, Math.max(0, p * 1.5 - x / nx * .5)); c.fillStyle = v > .3 ? '#FECC15' : '#262626'; c.beginPath(); c.arc((x + .5) * step, (y + .5) * step, step * (v > .3 ? .2 + v * .22 : .13) * on, 0, 7); c.fill(); } };
    if (calm.matches) return draw(m.max, 1); const t0 = performance.now(), go = now => { const p = Math.min(1, (now - t0) / 1500); draw(Math.round(m.max * (1 - (1 - p) ** 3)), Math.min(1, p * 2.2)); if (p < 1 && el.isConnected) raf = requestAnimationFrame(go); }; document.fonts.ready.then(() => { raf = requestAnimationFrame(go); });
  }
  /* one change at a time; a click during one waits, and only the last click counts */
  let busy = false, want2 = -1; const to = async i => { want2 = i; if (busy) return; busy = true; try { while (want2 !== cur && el.isConnected) await change(want2); } finally { busy = false; next(); } };
  async function change(i) {
    const l = LAUNCH[i], m = l.model && vm(l.model), was = LAUNCH[cur]; cur = i; $$('[data-ln-i]', el).forEach((x, k) => x.setAttribute('aria-pressed', k === i));
    say.innerHTML = `<h2>${esc(l.h)}</h2><p>${esc(l.line)}</p>${l.make ? `<button class="sl-btn sl-btn--primary" type="button" data-try="${l.make}">${ic('play')}Make one</button>` : `<a class="sl-btn sl-btn--primary" href="${l.go}">${ic(l.agent ? 'cube' : 'clap')}${esc(l.label)}</a>`}`;
    const kind = l.film ? 'film' : l.agent ? 'ball' : 'board';
    if (l.film) {
      const first = !was, src = `media/${l.film}-hero.mp4`, v = first ? a : b; v.poster = `media/${l.film}.webp`; v.src = src; v.preload = 'auto';
      if (first || !was.film || calm.matches) { if (!first) { a.classList.remove('on'); a.pause(); b.classList.add('on'); [a, b] = [b, a]; } box.dataset.on = kind; play(a); return; }
      v.load(); await can2(v); play(v); await (window.Dots ? Dots(mix2, a, v, 900) : 0); v.classList.add('on'); a.classList.remove('on'); a.pause(); [a, b] = [b, a]; return;
    }
    a.pause(); box.dataset.on = kind; if (kind === 'board') light(l);
    if (kind === 'ball' && !holdBall.firstChild) { holdBall.innerHTML = '<canvas class="lc-l" data-light aria-hidden="true"></canvas><canvas class="lc-b" data-ball="24" data-hang role="img" aria-label="A mirror ball. Drag it to spin."></canvas>'; mint(holdBall); }
  }
  const hold = on => { held = on; pause.innerHTML = ic(on ? 'play' : 'pause'); pause.setAttribute('aria-label', on ? 'Play' : 'Pause'); next(); };
  pause.onclick = () => { hold(!held); [a, b].forEach(v => { v._stop = held; }); held ? a.pause() : LAUNCH[cur].film && play(a); };
  el._to = to; el.addEventListener('click', e => { const c = e.target.closest('[data-ln-i]'); if (c) { hold(true); to(+c.dataset.lnI); c.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } const t = e.target.closest('[data-try]'); if (t) { const x = $('[data-mm]'); x._film(t.dataset.try); x.scrollIntoView({ block: 'center', behavior: calm.matches ? 'auto' : 'smooth' }); } });
  const io = new IntersectionObserver(e => { seenIt = e.at(-1).intersectionRatio >= .5; const l = LAUNCH[cur]; if (l?.film) seenIt ? play(a) : a.pause(); }, { threshold: [0, .5] }); io.observe(box); el._wake = () => { io.unobserve(box); io.observe(box); next(); };
  let W = box.clientWidth; const ro = new ResizeObserver(() => { if (box.clientWidth && box.clientWidth !== W) { W = box.clientWidth; const l = LAUNCH[cur]; if (l && !l.film && !l.agent) light(l); } }); ro.observe(box); hold(held); to(0);
}
/* The player. Films on the left, the film and its cuts in the middle, and making your own on the right. */
function player(el) {
  let f, secs = 10, veil2 = null; const film2 = () => find(f), model = () => vm(film2().model), most = () => Math.round(film2().secs), lens = () => [...new Set([5, 10, 15, most()])].filter(x => x >= model().min && x <= most()).sort((a, b) => a - b), what = () => ({ model: film2().model, secs });
  el.innerHTML = `<div class="sec"><h2 id="mm-h">Watch it, then make yours</h2></div><div class="pt-g"><div class="pt-l" role="group" aria-label="Films">${MAKES.map(m => `<button type="button" data-f="${m.k}"><i><img src="media/${m.k}.webp" alt="" loading="lazy"></i><span>${esc(find(m.k).name)}</span></button>`).join('')}</div><div class="pt-v"></div><div class="pt-r"><h3></h3><p data-line></p><div class="pt-s" role="group" aria-label="Length"></div><p class="pt-m"></p><div class="pt-b"><button class="sl-btn sl-btn--primary" type="button" data-mm-run></button><button class="sl-btn paper" type="button" data-mm-go></button></div><p class="mm-n" data-mm-n aria-live="polite"></p></div></div>`;
  const box = $('.pt-v', el), run = $('[data-mm-run]', el), go = $('[data-mm-go]', el);
  const paint = () => {
    const j = RUN.get(f), busy = /queued|making/.test(j.state), pc = Math.round((j.p || 0) * 100), a = agent(), c = price(what()), v = $('video', box);
    run.innerHTML = busy ? `${ic('clock')}<span>Making it</span><b class="cost">${pc}%</b>` : j.state === 'done' ? `${ic('check')}<span>See what you made</span>` : `${ic('play')}<span>Run on Sloosh</span><b class="cost">${credit(c)}</b>`; go.innerHTML = `${logo(a.k)}<span>Continue with ${esc(a.name)}</span>`; el.classList.toggle('busy', busy);
    $('[data-mm-n]', el).textContent = j.state === 'failed' ? 'Something broke on our side. It cost you nothing.' : RUN.preview && (busy || j.state === 'done') ? 'A preview. It shows the original and spends nothing.' : '';
    let cv = $('canvas', box); if (busy && !veil2 && !calm.matches && window.Veil && cv) { cv.hidden = false; veil2 = Veil(cv, { film: v }); if (veil2) { veil2.set('bare', 1); v.classList.add('under'); } } veil2?.set('open', j.p || 0);
    if (!busy && veil2) { veil2.stop(); veil2 = null; v.classList.remove('under'); const n = document.createElement('canvas'); n.hidden = true; n.setAttribute('aria-hidden', 'true'); cv?.replaceWith(n); }
  };
  const marks = () => { $('.pt-s', el).innerHTML = lens().map(x => `<button class="chip" type="button" data-s="${x}" aria-pressed="${x === secs}">${x} s</button>`).join(''); };
  const pick = k => {
    if (k === f) return; veil2?.stop(); veil2 = null; f = k; const s = film2(), m = model(); if (!lens().includes(secs)) secs = most(); $$('[data-f]', el).forEach(b => b.setAttribute('aria-pressed', b.dataset.f === k));
    box.innerHTML = `<div class="pt-f"><video data-film data-src="media/${k}.mp4" poster="media/${k}.webp" muted loop playsinline preload="none" aria-label="${esc(s.name)}"></video><canvas aria-hidden="true" hidden></canvas><div class="ctl bl"><button class="round" type="button" data-act="play"></button><button class="round" type="button" data-act="film-sound"></button></div></div>${line}`; film(box, s);
    $('h3', el).textContent = s.name; $('[data-line]', el).textContent = s.line; $('.pt-m', el).innerHTML = `<a href="#model-${slug(m.name)}">${esc(m.name)}</a>${specs({ ...m, max: 0 })}`; marks(); paint();
  };
  el._film = pick; el._paint = paint; el._wake = () => { const v = $('video', box); seen.unobserve(v); seen.observe(v); paint(); };
  el.addEventListener('click', e => { const b = e.target.closest('[data-f]'), s = e.target.closest('[data-s]'); if (b) pick(b.dataset.f); if (s) { secs = +s.dataset.s; $$('[data-s]', el).forEach(x => x.setAttribute('aria-pressed', x === s)); paint(); } });
  run.onclick = async () => { const k = f, j = RUN.get(k), w = what(); if (/queued|making/.test(j.state)) return; if (j.state === 'done') { runOpen = k; return drawRun(); } if (plan === 'new' || price(w) > have()) return openRun(k, w); AB.log('run_ask', { k, from: 'discover' }); await dotParts(); await RUN.ask(k, w); startRun(k); };
  go.onclick = () => openBrief(f, secs); pick(MAKES[0].k);
}
/* The feed: one film at a time. Scroll, or press up and down. The two buttons follow the film you're on. */
function feed(k) {
  const l = [...spaces.filter(s => s.video && s.type === 'recipe').sort((a, b) => (b.used || 0) - (a.used || 0)), ...films], i0 = Math.max(0, l.findIndex(s => s.k === k));
  main.innerHTML = `<h1 class="vh">Feed</h1><div class="fd" tabindex="0" aria-label="Films. Up and down to move">${l.map((s, i) => `<article data-i="${i}" style="--r:${s.ratio}"><div class="fd-m"><video data-src="media/${s.out[0]}.mp4" poster="${Math.abs(i - i0) < 3 ? `media/${s.out[0]}.webp` : ''}" muted loop playsinline preload="none" aria-label="${esc(s.name)}"></video></div><div class="fd-t"><h2>${esc(s.name)}</h2><p>${esc(s.line || '')}</p><p class="facts"><a class="st" href="#model-${slug(s.model || '')}">${esc(s.model || '')}</a>${s.used ? `<span class="st">${ic('mix')}${s.used}<i class="vh"> remixes</i></span>` : ''}</p><a class="fd-o" href="#space-${s.k}">${ic('eye')}See how it’s made</a></div></article>`).join('')}</div>
    <div class="fd-n"><button class="round" type="button" data-fd="-1" aria-label="Previous film">${ic('up')}</button><button class="round" type="button" data-fd="1" aria-label="Next film">${ic('down')}</button><button class="round" type="button" data-fd="s" aria-label="Turn sound on">${ic('mute')}</button></div>`;
  const box = $('.fd'), arts = $$('article', box); let on = -1, loud = false; const go = (d, soft = true) => arts[Math.max(0, Math.min(l.length - 1, d))].scrollIntoView({ block: 'start', behavior: soft && !calm.matches ? 'smooth' : 'instant' });
  const show = i => { if (i === on) return; on = i; const s = l[i]; arts.forEach((a, j) => { const v = $('video', a), near = Math.abs(j - i) < 3; if (near && !v.getAttribute('poster')) v.poster = `media/${l[j].out[0]}.webp`; if (j === i) { v.src ||= v.dataset.src; v.muted = !loud; if (!calm.matches) v.play().catch(() => {}); } else { v.pause(); if (j === i + 1) { v.src ||= v.dataset.src; v.preload = 'metadata'; } else if (v.src && !near) { v.removeAttribute('src'); v.load(); } } }); history.replaceState(history.state, '', '#feed-' + s.k); nowHash = 'feed-' + s.k; dock({ text: () => ask(s), space: s.k, agent: tabOf(s)?.agent, k: runOf(s) ? s.k : '' }); };
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) show(+e.target.dataset.i); }), { root: box, threshold: .6 }); arts.forEach(a => io.observe(a)); live.push(() => io.disconnect());
  box.addEventListener('click', e => { const v = e.target.closest('.fd-m') && $('video', arts[on]); if (v) v.paused ? v.play() : v.pause(); });
  $('.fd-n').onclick = e => { const b = e.target.closest('[data-fd]'); if (!b) return; if (b.dataset.fd === 's') { loud = !loud; $('video', arts[on]).muted = !loud; b.innerHTML = ic(loud ? 'sound' : 'mute'); b.setAttribute('aria-label', loud ? 'Turn sound off' : 'Turn sound on'); } else go(on + +b.dataset.fd); };
  const key = e => { if (e.target.closest?.('input,textarea,dialog,[popover]')) return; const d = { ArrowDown: 1, j: 1, ArrowUp: -1, k: -1 }[e.key]; if (d) { e.preventDefault(); go(on + d, false); } }; addEventListener('keydown', key); live.push(() => removeEventListener('keydown', key)); go(i0, false); show(i0);
}
/* The table. Every number is the model's own; the column you sort by is the only yellow one. */
function table(el) {
  const RES = { '720p': 1, '1080p': 2, '1K': 2, '2K': 3, '4K': 4 }, SORT = { v: [['max', 'Longest', 'clock'], ['res', 'Sharpest', 'star'], ['refs', 'References', 'pics']], p: [['res', 'Sharpest', 'star'], ['refs', 'References', 'pics']] };
  let kind = 'v', by = 'max', at = '', sideOn = false; const val = m => by === 'res' ? RES[m.res] || 0 : m[by] || 0, rows = () => [...(kind === 'v' ? VM : PM)].sort((a, b) => val(b) - val(a) || (b.max || 0) - (a.max || 0) || b.refs - a.refs), list2 = $('.mt-l', el), side = $('.mt-p', el);
  const cell = (k, m) => `<span class="mt-n${by === k ? ' on' : ''}" data-l="${k === 'max' ? 'longest' : k === 'res' ? 'sharpest' : 'references'}">${k === 'max' ? m.max + ' s' : k === 'res' ? m.res : m.refs || 'None'}</span>`;
  const row = m => `<a class="mt-r${kind === 'p' ? ' two' : ''}" href="#model-${slug(m.name)}" data-m="${esc(m.name)}"><span class="mt-w"><b>${esc(m.name)}${half(m)}</b><i>${esc(m.line)}</i></span>${kind === 'v' ? `<span class="mt-b${by === 'max' ? ' on' : ''}" aria-hidden="true"><i style="width:${m.max / 45 * 100}%"></i></span>${cell('max', m)}` : ''}${cell('res', m)}${cell('refs', m)}</a>`;
  const peek = name => { if (name === at) return; at = name; const m = [...VM, ...PM].find(x => x.name === name); side.innerHTML = m.media ? `<img src="media/${m.media}.webp" alt="">${m.video ? `<video src="media/${m.media}-loop.mp4" muted loop playsinline preload="none"></video>` : ''}<b>${esc(m.name)}</b>` : `<strong>${m.max ? m.max + ' s' : m.res}</strong><b>${esc(m.name)}</b>`; const v = $('video', side); if (v && sideOn && !calm.matches) v.play().catch(() => {}); };
  const draw = move => { const was = new Map($$('.mt-r', list2).map(r => [r.dataset.m, r.getBoundingClientRect().top])); $('.mt-s', el).classList.toggle('two', kind === 'p'); $('.mt-s', el).innerHTML = SORT[kind].map(([k, t, i]) => `<button class="chip" type="button" data-by="${k}" aria-pressed="${k === by}">${ic(i)}${t}</button>`).join(''); list2.innerHTML = rows().map(row).join(''); peek(rows()[0].name);
    if (move && !calm.matches) $$('.mt-r', list2).forEach((r, i) => { const y = was.get(r.dataset.m); r.animate(y == null ? [{ opacity: 0 }, { opacity: 1 }] : [{ transform: `translateY(${y - r.getBoundingClientRect().top}px)` }, { transform: 'none' }], { duration: 460, delay: i * 12, easing: 'cubic-bezier(.77,0,.175,1)', fill: 'backwards' }); }); };
  el.addEventListener('click', e => { const k = e.target.closest('[data-kind]'), s = e.target.closest('[data-by]'); if (k) { kind = k.dataset.kind; by = SORT[kind][0][0]; press(k); draw(true); } if (s) { by = s.dataset.by; draw(true); $(`[data-by=${by}]`, el).focus({ preventScroll: true }); } });
  list2.addEventListener('pointerover', e => { const r = e.pointerType === 'mouse' && e.target.closest('.mt-r'); if (r) peek(r.dataset.m); }); list2.addEventListener('focusin', e => { const r = e.target.closest('.mt-r'); if (r) peek(r.dataset.m); }); draw();
  new IntersectionObserver(e => { sideOn = e.at(-1).intersectionRatio >= .6; const v = $('video', side); if (v && !calm.matches) sideOn ? v.play().catch(() => {}) : v.pause(); }, { threshold: [0, .6] }).observe(side);
}

/* ---------- lessons ---------- */
function learn() {
  main.innerHTML = `<div class="head"><h1>Prompt sheets</h1></div><div class="cards">${lessons.map(l => `<a class="card" href="#lesson-${l.k}"><div class="pic"><img src="media/${l.cover}.webp" alt="" loading="lazy"></div><div class="card-t"><h2>${esc(l.name)}</h2><ol>${l.steps.map(s => `<li>${esc(s.h)}</li>`).join('')}</ol></div></a>`).join('')}
    <button class="card blank" type="button" data-act="sheet"><span class="pic sheet" aria-hidden="true">${'<i></i>'.repeat(6)}</span><span class="card-t"><b>Blank shot sheet</b><span>Fill it in, then paste it</span><span class="sl-btn">${ic('copy')}Copy it</span></span></button></div>${foot()}`;
}
function lesson(l) {
  const pieceOf = k => find(k), i = lessons.indexOf(l), next = lessons[(i + 1) % lessons.length];
  main.innerHTML = `<div class="open lesson"><div class="left"><div class="stage"><div class="media" data-pic></div><div class="ctl tl"><a class="round" href="#learn" data-back aria-label="Back to prompt sheets">${ic('back')}</a></div></div></div>
    <aside class="rail"><div><h1>${esc(l.name)}</h1><p>${esc(l.line)}</p></div><ol class="steps">${l.steps.map((s, j) => `<li><button type="button" data-act="lesson-step" data-v="${j}" aria-expanded="false">${esc(s.h)}</button><div hidden><p>${esc(s.p)}</p>${s.q ? `<q>${esc(s.q[1])}</q>` : ''}</div></li>`).join('')}</ol>
    <a class="sl-btn sl-btn--primary sl-btn--48" href="#space-${l.space}">${ic('eye')}Open the Space</a><a class="sl-btn sl-btn--ghost" href="#lesson-${next.k}">${ic('next')}${esc(next.name)}</a></aside></div><div class="more"></div>`;
  showStep(l, 0);
}
function showStep(l, j) {
  $$('.steps li').forEach((li, i) => { li.firstElementChild.setAttribute('aria-expanded', i === j); li.lastElementChild.hidden = i !== j; });
  const s = l.steps[j], o = s.q?.[2] || (s.q ? find(s.q[0])?.out[0] : l.cover) || l.cover, base = (find(s.q?.[0] || l.space) || {}).ratio || 1;
  $('.open').style.setProperty('--r', base); $('[data-pic]').innerHTML = `<img src="media/${o}.webp" alt="">`;
}
const picker = (from, none) => `<option value="">${none}</option>${spaces.map(s => `<option value="${s.k}" ${s.k === from ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}`;
/* ---------- one click on Sloosh. The states live in run.js; this only draws them ---------- */
let runOpen = '', veil = null;
const dropVeil = () => { veil?.stop(); veil = null; };
function drawRunB() {
  const s = job?.k && find(job.k), j = s ? RUN.get(job.k) : null; runB.hidden = !(s || job?.link); if (runB.hidden) return;
  if (!s) { runB.innerHTML = `${ic('play')}<span><i>Run on </i>Sloosh</span>`; runB.dataset.k = ''; return; } runB.dataset.k = s.k;
  runB.innerHTML = /queued|making/.test(j.state) ? `${ic('clock')}<span>Making it</span><b class="cost">${Math.round((j.p || 0) * 100)}%</b>` : j.state === 'done' ? `${ic('check')}<span>See <i>what you made</i></span>` : `${ic('play')}<span>Run <i>on Sloosh</i></span><b class="cost">${credit(cost(s))}</b>`;
}
function openRun(k, what) {
  if (!k) { if (job?.link) window.open(job.link, '_blank', 'noopener'); return; }
  const s = find(k); AB.log('run_ask', { k }); if (/idle|failed/.test(RUN.get(k).state)) RUN.ask(k, what || runOf(s)); runOpen = k; drawRun(); dotParts();
}
function startRun(k) { AB.log('run_start', { k }); RUN.start(k); }
const refineText = s => `I just made my own version of "${s.name}" on Sloosh. Help me make it better for my brand.\n\nAsk me what I'd change first: the words, the product, the colours or the pace. Then use Sloosh to make the next version, and show me the cost before you run it.\n\nThis is how the original was made:\n${ask(s)}`;
async function refine(k) { await recipes(); const s = find(k), a = agentOf(s), t = refineText(s), u = linkTo(a, t); AB.log('handoff', { k, agent: a.k, refine: 1 }); if (u) window.open(u, '_blank', 'noopener'); else copy(t, `Copied. Paste it in ${a.k === 'any' ? 'your agent' : a.name}.`); }
function drawRun() {
  const k = runOpen, s = find(k), j = RUN.get(k), w = j.what || runOf(s), poor = j.cost != null && j.cost > have(), brief = poor && less(w), busy = /queued|making/.test(j.state), src = s.out[0], a = agentOf(s); dropVeil();
  const made = `<p class="quiet">${esc(w.model || 'Sloosh')}${w.secs ? `, ${w.secs} seconds` : ''}${tabOf(s)?.run && s.model && s.model !== w.model ? `. The original used ${esc(s.model)}.` : ''}</p>`;
  const view = `<div class="rn-v" style="--r:${s.ratio}">${busy && s.video ? `<canvas data-veil aria-hidden="true"></canvas>` : ''}${s.video ? `<video ${j.state === 'done' ? 'class="on"' : ''} src="media/${src}-loop.mp4" poster="media/${src}.webp" muted loop playsinline aria-hidden="true" tabindex="-1"></video>` : `<img src="media/${src}.webp" alt="">`}</div>`;
  const pile = (b, say) => `<div class="rn-c"><span class="c3" data-coin="${busy ? 'busy' : 1}" role="img" aria-label="Sloosh coin"></span><p><b>${b}</b>${say}</p></div>`;
  const body = busy ? `${pile('<span data-pc>0</span>%', '')}<div class="rn-p" role="progressbar" aria-label="Making it" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i></div><a class="rn-w" href="${APPS[0].url}" target="_blank" rel="noopener" data-act="app" data-k="warehouse"><img src="img/cat-key.webp" alt=""><span><b>Get more free credits</b>Set up your Warehouse</span>${ic('next')}</a>`
    : j.state === 'done' ? `${made}<div class="rn-o"><i class="ob" data-ob="gum" aria-hidden="true"></i></div><div class="dfoot up"><button class="sl-btn paper sl-btn--48" type="button" data-act="refine" data-k="${k}">${logo(a.k)}Refine with ${esc(a.name)}</button><button class="sl-btn sl-btn--48" type="button" data-act="again" data-k="${k}">${ic('play')}Make another</button></div>`
    : j.state === 'failed' ? `<p class="quiet">Something broke on our side. It cost you nothing.</p><div class="rn-o"><i class="ob" data-ob="unplugged" aria-hidden="true"></i></div><div class="dfoot up"><button class="sl-btn sl-btn--primary sl-btn--48" type="button" data-act="again" data-k="${k}">${ic('play')}Try again</button></div>`
    : `${made}${pile(j.cost ?? '', j.cost === 1 ? 'credit' : 'credits')}<div class="dfoot up">${plan === 'new' ? `<a class="sl-btn sl-btn--primary sl-btn--48" href="${JOIN}" target="_blank" rel="noopener" data-act="signup" data-k="${k}">${ic('gift')}Continue with free credits</a>` : brief ? `<button class="sl-btn sl-btn--primary sl-btn--48" type="button" data-act="shorter" data-k="${k}">${ic('play')}Make a ${brief.secs} second one<b class="cost">${credit(price(brief))}</b></button><a class="sl-btn sl-btn--48" href="#plans" data-need="${j.cost}">${ic('gift')}See plans</a>` : poor ? `<a class="sl-btn sl-btn--primary sl-btn--48" href="#plans" data-need="${j.cost}">${ic('gift')}See plans</a><span class="quiet">You’re ${n(j.cost - have(), 'credit')} short.</span>` : `<button class="sl-btn sl-btn--primary sl-btn--48" type="button" data-act="make" data-k="${k}" ${j.cost == null ? 'disabled' : ''}>${ic('play')}Make it</button>`}</div>`;
  const title = busy ? 'Making it' : j.state === 'done' ? 'Here it is' : j.state === 'failed' ? 'That didn’t work' : 'Make this in one click';
  open(`${view}<div class="rn-b">${hd(title)}${body}${RUN.preview && (busy || j.state === 'done') ? `<p class="quiet rn-n">A preview. It shows the original${Object.keys(own(k).to).length ? ' in your colours' : ''} and spends nothing.</p>` : ''}</div>`); dlg.classList.add('rn');
  if (!(busy && s.video)) wear($('.rn-v', dlg), s);
  const v = $('.rn-v video', dlg), cv = $('[data-veil]', dlg); if (v && !calm.matches) v.play().catch(() => {});
  if (cv) dotParts().then(() => { if (!cv.isConnected) return; veil = window.Veil?.(cv, { film: v }); if (veil) { veil.set('bare', 1); v.classList.add('under'); } else cv.remove(); }); paintRun(j);
}
/* Too dear in full? The shortest one the model makes, when that fits what you have. */
const less = w => { const secs = w.secs && Math.max(5, vm(w.model)?.min || 5), l = { ...w, secs }; return secs && secs < w.secs && price(l) <= have() ? l : null; };
/* While it's being made the film clears out of its dots, from the middle, as far as the work has got. */
function paintRun(j) { const p = j.p || 0, b = $('.rn-p', dlg); if (b) { $('i', b).style.transform = `scaleX(${p})`; b.setAttribute('aria-valuenow', Math.round(p * 100)); $('[data-pc]', dlg).textContent = Math.round(p * 100); } veil?.set('open', p); }
RUN.on((now, was) => {
  const here = dlg.open && runOpen === now.k; if (job?.k === now.k) drawRunB(); $('[data-mm]')?._paint?.();
  if (now.state === 'done' && was.state !== 'done') { AB.log('run_done', { k: now.k }); if (!here) toast('It’s ready.', ['Watch', () => { runOpen = now.k; drawRun(); }]); }
  if (here) now.state === was.state && now.cost === was.cost ? paintRun(now) : drawRun();
});
/* `close` arrives late. If another dialog is already up by then, leave it alone. */
dlg.addEventListener('close', () => { if (dlg.open) return; if (runOpen && RUN.get(runOpen).state === 'ask') RUN.cancel(runOpen); runOpen = ''; dropVeil(); dlg.classList.remove('rn'); dlg.innerHTML = ''; });

/* ---------- Apps: what else Sloosh does, and the first thing to do in each ---------- */
const APPS = window.SLOOSH_APPS, appsIn = g => APPS.filter(a => a.group === g), out = (a, c = '') => `href="${a.url}" target="_blank" rel="noopener" data-act="app" data-k="${a.k}"${c ? ` class="${c}"` : ''}`;
const appPic = a => `<img src="media/apps/${a.k}.webp" alt="" loading="lazy" style="object-position:${a.at || '50% 50%'}">`;
const faces = () => ['claude', 'chatgpt', 'cursor', 'codex'].map(k => logo(k)).join('');
const shade = a => `<a ${out(a, 'ad ad-' + a.k)}>${a.k === 'warehouse' ? '<i class="ob" data-ob="crate" aria-hidden="true"></i>' : `<img src="media/apps/${a.k}.webp" alt="" loading="lazy" fetchpriority="low" style="object-position:${a.at || '50% 50%'}">`}<span><b>${esc(a.name)}${a.isNew ? '<em>New</em>' : ''}</b><i><u>${esc(a.line)}</u></i></span></a>`;
const appMenu = () => `<div class="ad-in"><div class="ad-g">${[APPS[0], ...appsIn('make')].map(shade).join('')}</div><div class="ad-f"><a ${out(APPS[1])}>${faces()}<b>Use it in your agent</b></a><a href="#apps">See all apps${ic('next')}</a></div></div>`;
const startCard = a => `<article class="st-k st-${a.k}"><h2>${esc(a.name)}</h2><p>${esc(a.line)}</p>${a.k === 'warehouse' ? '<i class="ob" data-ob="crate" role="img" aria-label="A logo, colours, type and a photo drop into a crate"></i>' : `<div class="st-f">${faces().replace(/<svg/g, '<span><svg').replace(/<\/svg>/g, '</svg></span>')}</div>`}<a ${out(a, 'sl-btn sl-btn--48' + (a.k === 'warehouse' ? '' : ' paper'))}>${ic(a.k === 'warehouse' ? 'home' : 'link')}${esc(a.cta)}</a></article>`;
const appCard = a => `<a ${out(a, 'apc')}><div class="pic">${appPic(a)}</div><h3>${esc(a.name)}${a.isNew ? '<em>New</em>' : ''}</h3><p>${esc(a.line)}</p><span class="apc-f">${ic('send')}${esc(a.first)}</span></a>`;
const appStrip = () => `<section class="astrip"><div class="sec"><h2>Start with anything</h2><a class="sl-btn" href="#apps">${ic('next')}All apps</a></div><div class="row-x">${[...appsIn('make')].map(a => `<a ${out(a, 'asc')}><div class="pic">${appPic(a)}</div><b>${esc(a.name)}</b><span>${esc(a.first)}</span></a>`).join('')}</div></section>`;
function apps() {
  main.innerHTML = `<div class="head apps-h"><h1>Apps</h1></div><div class="starts">${appsIn('start').map(startCard).join('')}</div>
    <section class="asec"><div class="sec"><h2>Make something</h2></div><div class="apg bento">${appsIn('make').map(appCard).join('')}</div></section>
    <section class="asec"><div class="sec"><h2>One quick job</h2></div><div class="tls">${appsIn('tool').map(a => `<a ${out(a)}>${appPic(a)}<b>${esc(a.name)}</b></a>`).join('')}</div></section>
    ${shelf('lessons', 'Prompt sheets', lessons.map(l => `<a class="ac" href="#lesson-${l.k}"><div class="pic ac-p"><img src="media/${l.cover}.webp" alt="" loading="lazy"></div><h3>${esc(l.name)}</h3></a>`).join(''), `<a class="sl-btn" href="#learn">${ic('next')}See all</a>`)}${foot()}`; wake(main); mint(main);
}

/* ---------- plans: say what you'll make, and the plan picks itself. Every way in lands here ---------- */
let yearly = false, team = false, want = { films: 6, pics: 40 }, needsToo = { batch: false, people: false }, makes = ['ads', 'photos'], short_ = 0;
const usd = v => '$' + (Number.isInteger(v) ? v.toLocaleString('en-US') : v.toFixed(2)), num = v => v.toLocaleString('en-US'), needs = () => Math.ceil(want.films * 5 * PLANS.rate.kling + want.pics * PLANS.rate.picture);
const fit = () => { const l = PLANS.plans.filter(p => (!needsToo.batch || p.batch) && (!needsToo.people || p.seats > 1)); return l.find(p => p.credits >= needs()) || l.at(-1); };
/* What a plan costs today: the price, what it was, what you save, and what comes after. Saving is against paying the normal price every month. */
function money(p) {
  const s = onSale(); if (yearly && p.year) { const y = s ? p.yearSale : p.year; return { big: usd(y / 12), was: usd(p.month), per: p.seats > 1 ? 'a month, each' : 'a month', save: p.month * 12 - y, each: true, sub: s ? `${usd(y)}${p.seats > 1 ? ' each' : ''} now, then ${usd(p.year)} a year` : `${usd(y)}${p.seats > 1 ? ' each' : ''} a year` }; }
  return s && p.first ? { big: usd(p.first), was: usd(p.month), per: 'first month', save: p.month - p.first, sub: `Then ${usd(p.month)} a month` } : { big: usd(p.month), per: 'a month', sub: 'Billed monthly' };
}
const SMALL = ['clay-1', 'popup-2', 'anime-1', 'chalk-2', 'freeze-1', 'clay-3', 'dancer-1', 'popup-4', 'chalk-4', 'anime-3', 'dancer-3', 'freeze-3'];
/* Pricing. An offer, the plans, three questions that pick one for you, every plan side by side, then the answers. */
const saves = () => Math.round(Math.max(...PLANS.plans.filter(p => p.year).map(p => 1 - (onSale() ? p.yearSale : p.year) / (p.month * 12))) * 100);
const billing = () => `<button class="bill" type="button" role="switch" data-act="bill"><span>Monthly</span><i></i><span>Yearly</span><em>Save up to ${saves()}%</em></button>`;
const getPlan = (p, kind = '', icon = 'send') => { const m = money(p); return plan === p.k ? `<span class="sl-btn sl-btn--48 is-on ${kind}">${ic('check')}Your plan now</span>` : `<a class="sl-btn sl-btn--48 ${kind}" href="${SITE}/pricing" target="_blank" rel="noopener" data-act="checkout" data-k="${p.k}">${ic(icon)}Get ${p.name}${m.save ? `<small>Save ${usd(m.save)}</small>` : ''}</a>`; };
const planTop = (p, mark = '') => { const m = money(p); return `<div class="pc-t pc-${p.k}"><h3>${p.name}${mark}</h3><p>${p.who}</p><div class="pc-p">${m.was ? `<s><span class="vh">Was </span>${m.was}</s>` : ''}<b>${m.big}</b><span>${m.per}</span></div>${getPlan(p, p.k === PLANS.recommended ? 'sl-btn--primary' : p.k === 'max' ? 'ink' : 'paper')}<small class="pc-s">${m.sub}${p.seats > 1 && !m.each ? ", each person" : ""}</small></div>`; };
const yes = (ok, t, more = '') => `<li class="${ok ? '' : 'no'}">${ic(ok ? 'check' : 'x')}<span>${t}${more && ` <small>${more}</small>`}</span></li>`;
/* Each plan says only what it adds to the one before it. */
const PLUS = { lite: ['In the plan', ['Every model, up to 4K', 'Works in Claude and ChatGPT', 'Top up any time']], creator: ['Everything in Lite, plus', ['Half off Google models']], pro: ['Everything in Creator, plus', ['Up to 10 people', 'Batch runs']], max: ['Everything in Pro, plus', ['Twice the credits']] };
const planList = p => `<ul class="pc-c"><li>${credit(num(p.credits))}<small>credits a month${p.seats > 1 ? ', each' : ''}</small></li><li><b>${num(Math.floor(p.credits / PLANS.rate.picture))} pictures</b><small>Nano Banana 3</small></li><li><b>${num(Math.floor(p.credits / PLANS.rate.second / 5))} films</b><small>Seedance 2.5, 5 s each</small></li></ul>
  ${onSale() ? `<h4>Free until ${saleDay()}</h4><ul>${p.k === 'lite' ? `<li>${ic('gift')}<span>150 Google pictures</span></li><li>${ic('gift')}<span>5 Google films</span></li>` : `<li>${ic('gift')}<span>Unlimited Google models</span></li>`}</ul>` : ''}
  <h4>${PLUS[p.k][0]}</h4><ul>${PLUS[p.k][1].map(t => yes(1, t)).join('')}</ul>`;
const saleDay = () => new Date(PLANS.saleEnds + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
const teamCard = () => `<article class="pc"><div class="pc-t pc-teams"><h3>Teams</h3><p>For eleven people or more</p><div class="pc-p"><b>Custom</b></div><a class="sl-btn sl-btn--48 paper" href="${SITE}/pricing" target="_blank" rel="noopener" data-act="checkout" data-k="teams">${ic('mail')}Talk to us</a><small class="pc-s">Priced for what you make</small></div><ul class="pc-c"><li>${credit('Your own')}<small>credits, sized to you</small></li></ul><h4>In the plan</h4><ul>${['A seat for everyone', 'Everything in Max', 'Single sign-on', 'Pay by invoice', 'Help from our team first'].map(t => yes(1, t)).join('')}</ul></article>`;
/* What people come to make, and roughly what that takes in a month: films, pictures. Ticking one moves the two sliders. */
const MAKE = [['ads', 'Ads', 'horn', 6, 10], ['photos', 'Product photos', 'cam', 0, 30], ['films', 'Films', 'clap', 12, 0], ['social', 'Social posts', 'heart', 4, 40], ['fashion', 'Fashion shoots', 'shirt', 2, 60], ['threed', '3D', 'cube', 4, 10]];
const FAQ = [['Which plan should I pick?', 'Working alone? Pick the smallest. Move up when people join you, or when you run big batches.'], ['How do credits work?', 'Each picture or film costs credits. Longer and sharper costs more. You see the cost before you run anything.'], ['What if I run out?', `Top up and keep going. One dollar buys ${PLANS.topUp} credits. Your plan fills up again next month.`], ['Do unused credits carry over?', 'Plan credits start fresh each month. Top-ups last 12 months.'], ['What is a batch run?', 'One Space, run across a whole list. Give it your products and get pictures back for each.'], ['Can my agent use my plan?', 'Yes, on every plan. Connect Claude or another agent and it uses the same credits.'], ['How do seats work?', 'One seat is one person. Each seat brings its own credits.'], ['Can I try it first?', 'Yes. A new account starts with free credits.']];
const secs = v => v < 60 ? `${Math.floor(v)} s` : `${Math.floor(v / 60)} min${Math.floor(v % 60) ? ` ${Math.floor(v % 60)} s` : ''}`;
function compare() {
  const P = PLANS.plans, row = (name, small, f) => `<tr><th scope="row">${name}${small ? `<small>${small}</small>` : ''}</th>${P.map(p => { const v = f(p); return `<td>${v === true ? `${ic('check')}<span class="vh">Yes</span>` : v === false ? `<i class="no">${ic('x')}</i><span class="vh">No</span>` : v}</td>`; }).join('')}</tr>`, head = t => `<tr class="cmp-g"><th colspan="${P.length + 1}" scope="colgroup">${t}</th></tr>`;
  return `<table><thead><tr><td></td>${P.map(p => { const m = money(p); return `<th scope="col"><b>${p.name}</b><span>${m.big}</span><small>${m.per}</small>${getPlan(p, 'cmp-b')}</th>`; }).join('')}</tr></thead><tbody>${head('Films')}${PLANS.table.films.map(([n, r]) => row(n, `${r} credits a second`, p => secs(p.credits / r))).join('')}${head('Pictures')}${PLANS.table.pictures.map(([n, r]) => row(n, `${r} credits each`, p => num(Math.floor(p.credits / r)))).join('')}${head('Working together')}${row('People', '', p => p.seats > 1 ? `Up to ${p.seats}` : '1')}${row('Batch runs', 'One Space, a whole list', p => !!p.batch)}${row('Works in your agent', '', () => true)}${row('Share Spaces, earn coins', '', () => true)}${row('Top up any time', '', () => true)}</tbody></table>`;
}
function plansPage() {
  AB.log('plans_open', { need: short_ }); if (short_) { want = { films: Math.max(want.films, Math.ceil(short_ / 19)), pics: want.pics }; } const low = PLANS.plans[0], yr = Math.min(...PLANS.plans.filter(p => p.year).map(p => (onSale() ? p.yearSale : p.year) / 12));
  main.innerHTML = `<div class="prc">${onSale() ? `<section class="po"><div class="po-v" aria-hidden="true">${['sequin', 'anime', 'night2', 'burger', 'sax'].map(o => `<i><img src="media/${o}.webp" alt=""></i>`).join('')}</div><canvas aria-hidden="true"></canvas><div class="po-t"><h2><em>First month from ${usd(low.first)}</em><br>A year from ${usd(yr)} a month</h2><p>Every model on every plan. Ends ${saleDay()}.</p><div class="po-c" role="timer" aria-label="Offer ends ${saleDay()}">${['days', 'hours', 'min', 'sec'].map(k => `<span><b data-t="${k}">00</b>${k}</span>`).join('')}</div></div></section>` : ''}
    <div class="pr-h"><div><h1>All plans</h1><p>For one person or a whole team</p></div><div class="pr-c"><div class="seg" role="group" aria-label="Who it is for"><button type="button" data-act="who" data-v="">Just me</button><button type="button" data-act="who" data-v="1">My team</button></div>${billing()}</div></div>
    <h2 class="vh">Pick a plan</h2><div class="pls" role="group" aria-label="Plans" data-pls></div>
    <p class="pr-n">Prices in US dollars. ${onSale() ? 'Unlimited models have daily limits. ' : ''}<button type="button" class="lk" data-act="to-faq">How do credits work?</button></p>
    <section class="pf"><div class="pr-h"><div><h2>Find your plan</h2><p>Three questions, one answer</p></div></div><div class="pf-g"><ol class="pf-q">
      <li><h3>What will you make?</h3><p>Pick as many as you like</p><div class="pf-m">${MAKE.map(([k, t, i]) => `<button type="button" role="checkbox" data-act="make-kind" data-v="${k}"><i>${ic('check')}</i>${ic(i)}<b>${t}</b></button>`).join('')}</div></li>
      <li><h3>How much each month?</h3><p>Slide to change it</p><div class="pf-s"><input id="pf" type="range" min="0" max="50" step="1" aria-label="Films a month"><p>${ic('clap')}<span><b data-of></b></span><small data-cf></small></p><input id="pp" type="range" min="0" max="400" step="5" aria-label="Pictures a month"><p>${ic('pics')}<span><b data-op></b></span><small data-cp></small></p></div></li>
      <li><h3>Anything else?</h3><p>We’ll only show plans that have it</p><div class="pf-x"><button class="chip" type="button" data-act="need" data-v="people">${ic('plus')}${ic('check')}People with me</button><button class="chip" type="button" data-act="need" data-v="batch">${ic('plus')}${ic('check')}Batch runs</button></div></li></ol>
      <aside class="pf-r" data-best aria-live="polite"></aside></div></section>
    <section class="cmp" data-cmp><div class="pr-h"><div><h2>Compare plans</h2><p>What a month of credits makes</p></div>${billing()}</div><div class="cmp-t" tabindex="0" role="region" aria-label="Plans side by side"></div><button class="sl-btn sl-btn--48 cmp-m" type="button" data-act="cmp-more">${ic('down')}<span>Compare everything</span></button></section>
    <section class="faq" data-faq><h2>Questions, answered</h2>${FAQ.map(([a, b]) => `<details name="faq"><summary>${a}${ic('down')}</summary><p>${b}</p></details>`).join('')}</section></div>${foot()}`;
  $$('.pf-s input', main).forEach(i => i.addEventListener('input', () => { want = { films: +$('#pf').value, pics: +$('#pp').value }; drawPlans(1); })); $('#pf').value = want.films; $('#pp').value = want.pics; drawPlans();
  const po = $('.po', main);
  if (po) {
    const end = new Date(PLANS.saleEnds + 'T23:59:59'), b = $$('[data-t]', po);
    const tick = () => { const s = Math.max(0, Math.floor((end - Date.now()) / 1000)); [s / 86400, s / 3600 % 24, s / 60 % 60, s % 60].forEach((v, i) => { const x = String(Math.floor(v)).padStart(2, '0'); if (b[i].textContent !== x) b[i].textContent = x; }); };
    tick(); const h = setInterval(tick, 1000); live.push(() => clearInterval(h));
  }
  if (po && !calm.matches) sparks(po, $('canvas', po), 1)(12);
}
/* digits that roll into place, each on its own reel */
function odo(el, n) {
  const s = n.toLocaleString('en-US'); if (el.childElementCount !== s.length) el.innerHTML = [...s].map(d => /\d/.test(d) ? `<i>${Array.from({ length: 10 }, (_, k) => `<u>${k}</u>`).join('')}</i>` : `<i class="cm"><u>${d}</u></i>`).join('');
  [...s].forEach((d, i) => { if (/\d/.test(d)) el.children[i].style.setProperty('--d', d); }); el.setAttribute('aria-label', s);
}
/* only = just the answer beside the questions; nothing else on the page moved. */
function drawPlans(only) {
  const p = fit(), c = needs(), over = c > p.credits, used = Math.min(1, c / p.credits), cf = Math.ceil(want.films * 5 * PLANS.rate.kling), cp = Math.ceil(want.pics * PLANS.rate.picture), many = (n, a) => `${n} ${a}${n === 1 ? '' : 's'}`;
  [['#pf', want.films / 50], ['#pp', want.pics / 400]].forEach(([q, v]) => $(q).style.setProperty('--v', v)); $('[data-of]').textContent = many(want.films, 'film'); $('[data-op]').textContent = many(want.pics, 'picture'); $('[data-cf]').textContent = `${num(cf)} credits, 5 s on Kling 4.5`; $('[data-cp]').textContent = `${num(cp)} credits, Nano Banana 3`;
  $$('[data-act=make-kind]').forEach(b => b.setAttribute('aria-checked', makes.includes(b.dataset.v))); $$('[data-act=need]').forEach(b => b.setAttribute('aria-pressed', needsToo[b.dataset.v]));
  const box = $('[data-best]'), key = p.k + yearly + plan; if (box._k !== key) { const first = !box._k; box._k = key; box.innerHTML = `${billing()}<div class="pf-a">${planTop(p)}<div class="pf-u"><span>What you’ll use<b><i data-roll></i> of ${num(p.credits)} credits</b></span><u aria-hidden="true"></u></div><p class="pf-o" data-over></p><ul>${yes(1, 'Every model, up to 4K')}${yes(1, p.seats > 1 ? `Up to ${p.seats} people` : 'Made for one person')}${yes(p.batch, 'Batch runs')}${yes(1, 'Works in your agent')}</ul></div>`; if (!first && !calm.matches) $('.pf-a', box).animate([{ opacity: 0, transform: 'translateY(8px) scale(.985)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.23,1,.32,1)' }); }
  odo($('[data-roll]', box), c); $('.pf-u>u', box).style.setProperty('--v', used); $('[data-over]', box).textContent = over ? `${num(c - p.credits)} more, about $${Math.ceil((c - p.credits) / PLANS.topUp)} in top-ups` : '';
  $$('.bill').forEach(b => b.setAttribute('aria-checked', yearly)); if (only) return;
  $$('[data-act=who]').forEach(b => b.setAttribute('aria-pressed', !!b.dataset.v === team));
  $('[data-pls]').innerHTML = PLANS.plans.filter(q => !team || q.seats > 1).map(q => `<article class="pc">${planTop(q, plan === q.k ? '<em>Yours</em>' : q.k === PLANS.recommended ? `<em>${ic('star')}Our pick</em>` : '')}${planList(q)}</article>`).join('') + (team ? teamCard() : ''); $('[data-pls]').classList.toggle('three', team);
  $('.cmp-t').innerHTML = compare();
}
document.addEventListener('click', e => { const a = e.target.closest?.('a[href="#plans"]'); if (a) short_ = +a.dataset.need || 0; }, true);
const NAV = [['home', 'Spaces'], ['discover', 'Discover'], ['apps', 'Apps']];
const hide = () => $$('[popover]:popover-open').forEach(p => p.hidePopover());
/* The sound file loads late; its switch must not lie until then. */
try { $('[data-sl-mute]').setAttribute('aria-pressed', localStorage.getItem('sloosh-muted') === '1'); } catch {}
function shell() {
  $('[data-nav]').innerHTML = '<i class="slide" aria-hidden="true"></i>' + NAV.map(([h, t]) => h === 'apps' ? `<button type="button" data-apps aria-expanded="false" aria-controls="pop-apps" data-tab="apps">${nav(h)}<span>${t}</span></button>` : `<a href="#${h}" data-tab="${h}">${nav(h)}<span>${t}</span></a>`).join('');
  $('[data-tabs]').innerHTML = NAV.map(([h, t]) => `<a href="#${h}" data-tab="${h}">${nav(h)}${t}</a>`).join('');
  const c = $('[data-credits]'); c.innerHTML = `<span><span class="coin"><i></i></span>${plan === 'free' ? '<u class="lv"><i></i></u>' : `<b>${have()}</b>`}</span>${plan === 'free' ? '<em>Get Pro</em>' : ''}`; c.setAttribute('aria-label', plan === 'free' ? 'Your free credits. See plans' : `${have()} credits left. See plans`); c.hidden = plan === 'new'; $$('[data-new]').forEach(e => { e.hidden = plan !== 'new'; }); $('#pop-apps').innerHTML = appMenu();
  $('[data-menu]').innerHTML = `<button type="button" data-act="share">${ic('plus')}Share a Space</button><a href="${SITE}/mcp" target="_blank" rel="noopener">${ic('link')}Connect your agent</a><button type="button" data-act="coins">${ic('coin')}How coins work</button><a href="#plans">${ic('gift')}Plans</a>`;
  { const b = $('[data-act=still]'), on = calm.matches; b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', on ? 'Play moving pictures' : 'Pause moving pictures'); }
  $$('[data-plan-seg] button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === plan)); $$('[data-ver-seg] button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === AB.version)); mark();
}
function mark() {
  const h = nowHash || 'home', p = /^(apps|learn|lesson-)/.test(h) ? 'apps' : h === 'plans' ? 'plans' : h === 'discover' || /^(model-|templates|feed|space-tp-)/.test(h) || films.some(s => 'space-' + s.k === h) ? 'discover' : h === 'search' ? 'search' : 'home'; document.body.dataset.page = p; document.body.toggleAttribute('data-space', /^space-/.test(h)); let on;
  $$('[data-tab]').forEach(a => { if (a.dataset.tab === p) { a.setAttribute('aria-current', 'page'); if (a.closest('.links')) on = a; } else a.removeAttribute('aria-current'); }); place(on);
}
function place(a) { const s = $('.slide'); if (!s) return; s.style.opacity = a?.offsetWidth ? 1 : 0; if (a?.offsetWidth) { s.style.width = a.offsetWidth + 'px'; s.style.transform = `translateX(${a.offsetLeft}px)`; } }
document.fonts?.ready.then(() => mark());

/* ---------- share a Space ---------- */
function shrink(file) {
  return new Promise((ok, no) => {
    const url = URL.createObjectURL(file), done = (el, w, h) => {
      if (!w || !h) return no(); const k = Math.min(1, 900 / Math.max(w, h)), c = document.createElement('canvas');
      c.width = Math.round(w * k); c.height = Math.round(h * k); c.getContext('2d').drawImage(el, 0, 0, c.width, c.height); URL.revokeObjectURL(url); ok({ img: c.toDataURL('image/jpeg', .8), ratio: +(w / h).toFixed(4) });
    };
    if (file.type.startsWith('image/')) { const i = new Image(); i.onload = () => done(i, i.naturalWidth, i.naturalHeight); i.onerror = no; i.src = url; }
    else if (file.type.startsWith('video/')) { const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; v.onloadeddata = () => { v.currentTime = Math.min(1, (v.duration || 2) / 2); }; v.onseeked = () => done(v, v.videoWidth, v.videoHeight); v.onerror = no; v.src = url; }
    else no();
  });
}

/* What you own has changed: a wall kept from before, or the one on screen now, must be drawn again. */
const stale = () => { delete kept.home; if (shown === 'home') shown = null; };
function openShare(from = '') {
  let media = null;
  open(`<form class="form" novalidate>${hd('Share how you made it')}<div class="drop"><div data-drop>${ic('pics')}<b>Add your picture or video</b></div><input type="file" id="sh-file" accept="image/*,video/*" aria-label="Your picture or video"></div>
    <label for="sh-name">Name</label><div class="sl-input"><input id="sh-name" maxlength="60" autocomplete="off"></div><label for="sh-prompt">Prompt</label><textarea class="area" id="sh-prompt" maxlength="8000"></textarea>
    <label for="sh-from">Started from</label><select class="area" id="sh-from">${picker(from, 'My own idea')}</select><p class="err" role="alert" hidden></p><div class="dfoot up"><button class="sl-btn sl-btn--primary sl-btn--48" type="submit">${ic('plus')}Share it</button><span class="quiet">Saved in this browser only.</span></div></form>`);
  const drop = $('.drop', dlg), file = $('#sh-file'), err = $('.err', dlg), say = (m, el) => { err.hidden = !m; err.textContent = m || ''; el?.focus(); };
  const take = async f => { if (!f) return; try { media = await shrink(f); $('[data-drop]', dlg).innerHTML = `<img src="${media.img}" alt="Your upload">`; say(''); } catch { media = null; say('That file didn’t open. Try a JPG, PNG or MP4.'); } };
  file.addEventListener('change', () => take(file.files[0]));
  ['dragenter', 'dragover'].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.add('over'); }));
  ['dragleave', 'drop'].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.remove('over'); if (t === 'drop') take(e.dataTransfer.files[0]); }));
  $('form', dlg).addEventListener('submit', e => {
    e.preventDefault(); const name = $('#sh-name').value.trim(), prompt = $('#sh-prompt').value.trim(), f = $('#sh-from').value;
    if (!media) return say('Add a picture or video first.', file); if (!name) return say('Give it a name.', $('#sh-name')); if (!prompt) return say('Add the prompt.', $('#sh-prompt'));
    const s = { k: 'mine-' + Date.now().toString(36), type: 'mine', name, prompt, from: f, kinds: find(f)?.kinds || [], out: [], ...media };
    if (!store.set('mine', [s, ...mine])) return say('This browser is out of room. Try a smaller picture.');
    mine = [s, ...mine]; seed = 0; homeChip = 'Recent picks'; stale(); dlg.close(); toast('Shared. Only you can see it.'); location.hash = 'space-' + s.k;
  });
}

/* ---------- routes ---------- */
const places = new Map(); let nowHash = null, viaClick = false, clicked = null, keepFocus = false, lastY = 0;
/* Spaces and Discover are kept, not rebuilt. Coming back finds them exactly as they were. */
const kept = {}; let shown = null, live = [];
function render(h) {
  seen.disconnect(); tail.disconnect(); reel = line2 = null; live.forEach(f => f()); live = []; dock(null); mark();
  if (shown) { const f = document.createDocumentFragment(); f.append(...main.childNodes); kept[shown] = f; shown = null; }
  if (h !== 'search' && q.value) { q.value = ''; }
  if (kept[h]) { main.replaceChildren(kept[h]); delete kept[h]; shown = h; document.title = 'Sloosh'; $$('[data-ln],[data-mm]', main).forEach(e => e._wake?.()); $$('.grid', main).forEach(lay); wake(main); $$('[data-end]', main).forEach(e => e._more && tail.observe(e)); $('[data-show]')?._wake?.(); wakeBench(main); if (h === 'home') trail = keysOf([...homeList(), ...[]].map(asTile)); return; }
  const [, kind, key] = h.match(/^(space|lesson|kind|by|model)-(.+)$/) || [];
  if (kind === 'space') { const m = key.match(/^(.+?)(?:-shot(\d+))?$/), s = find(m[1]); if (s) { document.title = s.name + ' · Sloosh'; return space(s, +m[2]); } }
  document.title = 'Sloosh';
  if (kind === 'lesson') { const l = lessons.find(x => x.k === key); if (l) return lesson(l); }
  const pickBy = (f, t) => { const l = spaces.filter(s => f(s).some(v => v && slug(v) === key)); if (l.length) list(f(l[0]).find(v => slug(v) === key), l); return !!l.length; };
  if (h === 'kind-from-x') return list('From X', posts(), '', `<div class="head xh"><div><h1>Seen on X</h1><p>Someone made it. Someone else shows you how.</p></div><button class="sl-btn sl-btn--primary sl-btn--48" type="button" data-act="add-post">${ic('plus')}Add a post</button></div>`);
  if (kind === 'kind' && pickBy(s => s.kinds)) { if (key === 'techniques') { $('.head').insertAdjacentHTML('afterend', bench()); wakeBench(main); } return; }
  if (kind === 'by') { const k = makers().find(k => slug(k) === key); if (k) return maker(k); }
  if (kind === 'model') { const m = [...VM, ...PM].find(m => slug(m.name) === key), l = [...films, ...spaces].filter(s => s.model && slug(s.model) === key); if (m || l.length) return modelPage(m, m?.name || l[0].model, l); }
  if (h === 'search') return search(); if (h === 'discover') { shown = h; return discover(); } if (h === 'learn') return learn(); if (h === 'apps') return apps(); if (/^templates(-|$)/.test(h)) return templates(h.slice(10)); if (/^feed(-|$)/.test(h)) return feed(h.slice(5)); if (h === 'plans') return plansPage(); if (/^drop(-|$)/.test(h)) return drop(h.slice(5));
  if (h !== 'home' && h) { main.innerHTML = `<h1 class="vh">Not here</h1><div class="lost">${nil('That page isn’t here.', browse)}</div>`; mint(main); return; }
  shown = 'home'; home();
}
/* The test only counts people who arrive at the front door. */
const landing = () => AB.version === 'b' ? 'discover' : 'home';
/* The tab says where you are. */
const entitle = h => { const t = $('h1', main)?.textContent.trim(); document.title = !t || h === 'home' ? 'Sloosh' : `${h === 'plans' ? 'Plans' : t} · Sloosh`; };
async function go() {
  let h = decodeURIComponent(location.hash.slice(1)); if (!h) { h = landing(); AB.once('exposure', { isNew: AB.isNew && plan === 'new' }); }
  const from = nowHash; if (from !== null) places.set(from, lastY);
  const back = !viaClick && places.has(h), y = back ? places.get(h) : 0, el = clicked, mouse = viaClick === 'pointer' || (back && viaClick === false); clicked = null; viaClick = false; nowHash = h;
  const swap = () => { render(h); entitle(h); scrollTo({ top: y, behavior: 'instant' }); }, after = () => { if (from !== null && !keepFocus) main.focus({ preventScroll: true }); keepFocus = false; };
  if (from === null || !document.startViewTransition || calm.matches || !mouse || h === 'search' || from === 'search') { swap(); after(); return; }
  const src = el?.querySelector('.pic') || (/^space-/.test(from) && !/^space-/.test(h) ? $('[data-vt]') : null); if (src) src.style.viewTransitionName = 'piece'; carried = $('canvas.wt', src || main) && el ? $('canvas.wt', src) : null; document.documentElement.toggleAttribute('data-dyed', !!carried);
  const vt = document.startViewTransition(() => {
    if (src) src.style.viewTransitionName = ''; swap();
    const k = (el ? h : from).replace(/^space-/, '').replace(/-shot\d+$/, ''), to = src && (el ? $(`[data-vt="${CSS.escape(k)}"]`, main) : $(`.tile a[data-piece="${CSS.escape(k)}"] .pic`, main)); if (to) { to.style.viewTransitionName = 'piece'; vt.finished.finally(() => { to.style.viewTransitionName = ''; }); }
  });
  vt.finished.finally(() => document.documentElement.removeAttribute('data-dyed')); vt.updateCallbackDone.then(after).catch(() => {}); vt.ready.catch(() => {});
}
addEventListener('scroll', () => { lastY = scrollY; }, { passive: true });
addEventListener('hashchange', go); history.scrollRestoration = 'manual';
function step(d) { const k = (nowHash.match(/^space-(.+?)(?:-shot\d+)?$/) || [])[1]; if (!k) return; const i = trail.indexOf(k); viaClick = 'key'; location.replace('#space-' + trail[(i + d + trail.length) % trail.length]); }

/* ---------- clicks and keys ---------- */
const ACT = {
  copy: async b => { if ((await recipes(), 1) && await copy(ask(find(b.dataset.k)), `Copied. Paste it in ${(a => a.k === 'any' ? 'your agent' : a.name)(agentOf(find(b.dataset.k)))}.`)) { ticked(b); AB.log('handoff', { k: b.dataset.k, agent: 'copy' }); } },
  go: (b, e) => onward(e), agent: b => { if (job?.agent) job.agent = b.dataset.v; else store.set('agent', b.dataset.v); picks.hidePopover(); dock(job, true); $('[data-go]', dockEl).focus({ preventScroll: true }); },
  key: b => { if (b.dataset.t !== undefined) reel?.seek(+b.dataset.t + .03); else line2?.pick(+b.dataset.v); },
  recipe: b => { const o = b.getAttribute('aria-expanded') !== 'true', x = $('.rx-b'); b.setAttribute('aria-expanded', o); x.classList.toggle('is-open', o); x.firstElementChild.inert = !o; },
  mix: b => { const k = b.dataset.v, was = picked.includes(k); picked = was ? picked.filter(v => v !== k) : [...picked, k]; window.Sloosh?.sound?.play?.(was ? 'off' : 'on', 'd'); b.closest('[data-bench]')._mix.draw(was ? 0 : picked.length - 1); },
  clip: b => b.closest('[data-bench]')._mix.show(+b.dataset.v), sheet: () => copy(sheet, 'Shot sheet copied.'),
  look: b => { q.value = b.dataset.v; q.dispatchEvent(new Event('input', { bubbles: true })); }, close: () => dlg.close(), share: b => openShare(b.dataset.from), run: b => openRun(b.dataset.k || job?.k), make: b => startRun(b.dataset.k), shorter: async b => { const k = b.dataset.k, w = less(RUN.get(k).what); if (!w) return; RUN.cancel(k); await RUN.ask(k, w); startRun(k); }, refine: b => refine(b.dataset.k), again: b => { RUN.ask(b.dataset.k, runOf(find(b.dataset.k))); },
  bill: b => { const at = $$('.bill').indexOf(b); yearly = !yearly; drawPlans(); $$('.bill')[at]?.focus({ preventScroll: true }); }, who: b => { team = !!b.dataset.v; drawPlans(); if (!calm.matches) $$('.pc', main).forEach((c, i) => c.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 260, delay: i * 40, easing: 'cubic-bezier(.23,1,.32,1)', fill: 'backwards' })); },
  'make-kind': b => { const m = MAKE.find(x => x[0] === b.dataset.v), on = makes.includes(m[0]), d = on ? -1 : 1; makes = on ? makes.filter(k => k !== m[0]) : [...makes, m[0]]; want = { films: Math.max(0, Math.min(50, want.films + d * m[3])), pics: Math.max(0, Math.min(400, want.pics + d * m[4])) }; $('#pf').value = want.films; $('#pp').value = want.pics; drawPlans(1); },
  need: b => { needsToo[b.dataset.v] = !needsToo[b.dataset.v]; drawPlans(1); }, 'cmp-more': b => { const c = $('[data-cmp]'), on = c.classList.toggle('all'); $('span', b).textContent = on ? 'Show less' : 'Compare everything'; b.setAttribute('aria-expanded', on); if (!on) c.scrollIntoView({ block: 'start', behavior: 'instant' }); },
  'to-faq': (b, e) => { e?.preventDefault?.(); const d = $$('[data-faq] details')[1]; d.open = true; d.scrollIntoView({ block: 'center', behavior: calm.matches ? 'auto' : 'smooth' }); }, checkout: b => AB.log('checkout_click', { plan: b.dataset.k }), app: b => AB.log('app_open', { app: b.dataset.k }), signup: b => { AB.log('signup_click'); if (b.dataset.k) store.set('wait', b.dataset.k); },
  ver: b => { AB.set(b.dataset.v); delete kept.home; shell(); const to = landing(); if (nowHash === to && to === 'home') { shown = null; render('home'); } else location.hash = to; },
  'add-post': openPost, unpost: b => { stale(); myPosts = myPosts.filter(s => s.k !== b.dataset.k); store.set('posts', myPosts); location.hash = 'kind-from-x'; toast('Removed.'); },
  plan: b => { delete kept.home; plan = b.dataset.v; store.set('plan', plan); shell(); if (nowHash === 'home') { shown = null; render('home'); } else if (nowHash === 'plans') plansPage(); else dock(); const w = store.get('wait', ''); if (w && plan !== 'new') { store.set('wait', ''); openRun(w); } },
  'home-chip': b => { homeChip = b.dataset.v; seed = 0; press(b); drawHome(); }, paint: b => { const o = $('[data-pb]'); if (b.dataset.v === 'off') { if (colour) return setColour(''); } const up = o.classList.toggle('up'); $('.pb-b', o).setAttribute('aria-expanded', up); if (up) { ready(); $(colour ? `[data-wall='${colour}']` : '[data-wall]', o)?.focus({ preventScroll: true }); } else $('.pb-b', o).focus({ preventScroll: true }); }, shuffle: () => { seed = 1 + Math.floor(Math.random() * 1e6); drawHome(); },
  coins: openCoins,
  clear: () => { q.value = ''; search(); q.focus(); }, find: () => { keepFocus = true; if (nowHash !== 'search') location.hash = 'search'; setTimeout(() => q.focus(), 60); },
  to: b => $(`[data-sec="${b.dataset.v}"]`).scrollIntoView({ behavior: calm.matches ? 'instant' : 'smooth' }), side: b => { const r = $('.row-x', b.closest('section')); r.scrollBy({ left: +b.dataset.v * r.clientWidth * .8, behavior: calm.matches ? 'instant' : 'smooth' }); },
  /* Everything that moves stops, on every page, until you say otherwise. */
  still: () => { const on = !calm.matches, y = scrollY; store.set('still', on); document.documentElement.toggleAttribute('data-still', on); shown = null; for (const k in kept) kept[k] = undefined; near.clear(); render(nowHash); scrollTo({ top: y, behavior: 'instant' }); shell(); },
  'no-sale': () => { store.set('sale', 'off'); $('.sale').hidden = true; $('.mark').focus({ preventScroll: true }); },
  step: b => step(+b.dataset.v),
  example: b => { $$('.strip.pics button').forEach(o => o.setAttribute('aria-current', o === b)); $('.open').style.setProperty('--r', b.dataset.r); $('.open').style.setProperty('--ground', ground(b.dataset.v)); setTimeout(() => $('[data-my]')?._look?.(b.dataset.v)); const v = $('[data-film]'); if (v) { v._whole = false; v.dataset.src = v.src = `media/${b.dataset.v}.mp4`; reel.use(b.dataset.v); v.poster = `media/${b.dataset.v}.webp`; v.play().catch(() => {}); } else $('.media img').src = `media/${b.dataset.v}.webp`; },
  'lesson-step': b => showStep(lessons.find(l => 'lesson-' + l.k === nowHash), +b.dataset.v),
  remove: b => { const old = mine, k = b.dataset.k; mine = mine.filter(s => s.k !== k); stale(); store.set('mine', mine); viaClick = 'key'; location.hash = 'home'; toast('Removed.', ['Undo', () => { mine = old; stale(); store.set('mine', mine); location.hash = 'space-' + k; }]); },
};
const ticked = b => { const u = $('use', b); if (!u) return; const old = u.getAttribute('href'); if (old === '#i-check') return; u.setAttribute('href', '#i-check'); b.classList.add('did'); setTimeout(() => { u.setAttribute('href', old); b.classList.remove('did'); }, 1400); };
/* Small clicks for the small things. Big keys already have their own. */
const tapSound = (d = 'd') => window.Sloosh?.sound?.play?.('tap', d), SOFT = '.pl,.links button,.chip,.round,.kl button,.rx button,.links a,.tabs a,.reel button,.clip,.strip button,.pop--menu button,.pop--menu a,.tile>a,.ac,.take,.seg button,.seg a';
/* The sign-up card leans toward the pointer. */
document.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || calm.matches) return; const c = e.target.closest?.('[data-tilt]'); if (!c) return; const b = c.parentElement.getBoundingClientRect(); c.style.setProperty('--rx', ((e.clientY - b.top) / b.height - .5) * -11 + 'deg'); c.style.setProperty('--ry', ((e.clientX - b.left) / b.width - .5) * 13 + 'deg'); }, { passive: true });
document.addEventListener('pointerout', e => { const c = e.target.closest?.('[data-tilt]'); if (c && !c.contains(e.relatedTarget)) { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); } });
let soft = false; document.addEventListener('pointerdown', e => { if (e.button || e.pointerType === 'touch' && e.target.closest('.tile>a,.ac')) return; soft = !!e.target.closest(SOFT) && !e.target.closest('[data-sound],.sl-btn'); if (soft) tapSound(); }, true);
document.addEventListener('pointerup', () => { if (soft) tapSound('u'); soft = false; }, true);
/* Resting on a moment in the line shows its frame above the filmstrip. */
document.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse' || !reel) return; const b = e.target.closest?.('.kl [data-t]'); if (b) reel.peek(+b.dataset.t + .15); else if ($('.tl-peek.up')) reel.peek(null); }, { passive: true });
const press = b => $$('.chip[aria-pressed]', b.parentElement).forEach(o => o.setAttribute('aria-pressed', o === b));
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]');
  if (a && !e.metaKey && !e.ctrlKey) {
    if (a.dataset.skip !== undefined) { e.preventDefault(); main.focus(); return; }
    hide(); if (dlg.open) dlg.close();
    if (a.dataset.back !== undefined && places.size) { e.preventDefault(); history.back(); return; }
    viaClick = e.detail > 0 ? 'pointer' : 'key'; clicked = a.dataset.piece !== undefined ? a : null;
    if (a.hash.slice(1) === nowHash) { e.preventDefault(); viaClick = false; scrollTo({ top: 0, behavior: calm.matches ? 'instant' : 'smooth' }); }
    return;
  }
  const b = e.target.closest('[data-act]'); if (!b || !ACT[b.dataset.act]) return;
  if (b.closest('[popover]') && !/^(plan|ver|still)$/.test(b.dataset.act)) hide(); ACT[b.dataset.act](b, e);
});
dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
let typeT; q.addEventListener('input', () => { clearTimeout(typeT); typeT = setTimeout(() => { if (nowHash !== 'search') { keepFocus = true; location.hash = 'search'; } else { scrollTo({ top: 0, behavior: 'instant' }); search(); } }, 90); });
q.addEventListener('keydown', e => { if (e.key === 'Escape') { if (q.value) { q.value = ''; q.dispatchEvent(new Event('input')); } else q.blur(); } if (e.key === 'Enter') $('[data-feed] a')?.focus(); });
document.addEventListener('keydown', e => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('[data-go][role=button]')) { e.preventDefault(); return onward(); }
  if (e.metaKey || e.ctrlKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || dlg.open || picks.matches(':popover-open') || e.target.getAttribute?.('role') === 'slider') return;
  if (e.key === '/') { e.preventDefault(); if ($('.find').offsetWidth) q.focus(); else ACT.find(); }
  if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1);
});

/* ---------- the New Year bar: one square for each day left, and a few fireworks made of the same squares ---------- */
function sparks(el, cv, big) {
  const c = cv?.getContext('2d'); if (!c || calm.matches) return big ? () => {} : null; let bits = [], raf = 0, W, H, next = 0, shots = 0;
  const boom = x => { const n = 16 + Math.random() * 10 | 0, y = big ? H * (.18 + Math.random() * .4) : 12 + Math.random() * 18; for (let i = 0; i < n; i++) { const a = i / n * 6.283, v = (38 + (i % 3) * 26) * (big ? 2 : 1); bits.push({ x, y, u: Math.cos(a) * v * 1.5, v: Math.sin(a) * v * (big ? 1.2 : .7), t: 0, s: (i % 3 ? 3 : 4) * (big ? 1.6 : 1), c: ['#FECC15', '#AF8705', '#FAFAFA'][i % 3] }); } };
  let was = 0; const tick = now => { const d = Math.min(.04, (now - was) / 1000); was = now; if (shots && now > next) { shots--; next = now + 260 + Math.random() * 260; boom(W * (W > 1000 && Math.random() < .5 ? .03 + Math.random() * .2 : .74 + Math.random() * .2)); } c.clearRect(0, 0, W, H); bits = bits.filter(b => (b.t += d) < 1.1); bits.forEach(b => { b.v += 26 * d; b.x += b.u * d * (1 - b.t * .7); b.y += b.v * d * (1 - b.t * .5); const z = Math.ceil(b.s * (1 - b.t / 1.1)); c.fillStyle = b.c; c.fillRect(Math.round(b.x / 2) * 2, Math.round(b.y / 2) * 2, z, z); }); raf = shots || bits.length ? requestAnimationFrame(tick) : 0; };
  const go = n => { const d = Math.min(2, devicePixelRatio); W = el.clientWidth; H = el.clientHeight; cv.width = W * d; cv.height = H * d; c.setTransform(d, 0, 0, d, 0, 0); shots = n; if (!raf) { was = performance.now(); raf = requestAnimationFrame(tick); } };
  go.busy = () => !!raf; return go;
}
function sale() {
  if (!onSale() || store.get('sale', '') === 'off') return; const el = $('.sale'), left = Math.max(1, Math.ceil((new Date(PLANS.saleEnds + 'T23:59:59') - new Date()) / 864e5) - 1), last = new Date(PLANS.saleEnds + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  if (matchMedia('(max-width:620px)').matches) $('canvas', el).remove(); $('.sale-n', el).innerHTML = left > 1 ? `<b>${left}</b> days left` : 'Last day'; $('.sale-d', el).innerHTML = Array.from({ length: Math.min(31, left) }, (_, i) => `<i style="--i:${i}"></i>`).join('') + `<span>${last}</span>`; el.hidden = false;
  const go = sparks(el, $('canvas', el)); if (!go) return;
  setTimeout(() => go(9), 700); el.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && !go.busy()) go(4); });
}

/* ---------- opening: one frame cuts through work you haven't seen here lately, splits, and each piece flies to its place ---------- */
/* Eight small stills a visit (about 20 KB each). The deck is shuffled once and dealt in order, so nothing repeats until all of it has been seen. */
function deal() {
  const all = spaces.flatMap(s => s.shots?.length && s.type === 'recipe' ? s.shots.map((_, i) => `media/${s.k}-${i + 1}.webp`) : []); let d = store.get('deck', []).filter(u => all.includes(u));
  if (d.length < 8) d = [...d, ...mix(all.filter(u => !d.includes(u)), 1 + Math.floor(Math.random() * 1e6))]; store.set('deck', d.slice(8)); return d.slice(0, 8);
}
async function intro() {
  if (calm.matches || nowHash !== 'home' || document.visibilityState === 'hidden') return;
  const tiles = $$('[data-flow] .grid:first-child .tile').slice(0, 9); if (tiles.length < 9) return;
  const el = document.createElement('div'); el.className = 'intro'; el.setAttribute('aria-hidden', 'true'); el.innerHTML = '<i class="bg"></i><div class="cut"></div>'; document.body.append(el);
  let gone = false; const end = () => { if (gone) return; gone = true; el.remove(); ev.forEach(t => removeEventListener(t, end, true)); }, ev = ['pointerdown', 'keydown', 'wheel', 'touchstart']; ev.forEach(t => addEventListener(t, end, { capture: true, passive: true }));
  const srcs = tiles.map(t => t.matches('.join') ? '' : $('img', t).src), pics = deal().map(s => Object.assign(new Image(), { fetchPriority: 'high', src: s, alt: '' })), land = Promise.all(srcs.filter(Boolean).map(s => Object.assign(new Image(), { src: s }).decode().catch(() => {})));
  await Promise.race([Promise.all(pics.map(p => p.decode().catch(() => {}))), new Promise(r => setTimeout(r, 900))]); if (gone) return;
  const ready = pics.filter(p => p.complete && p.naturalWidth); if (ready.length < 4) return end();
  const cut = $('.cut', el); cut.append(...ready); const wait = ms => new Promise(r => setTimeout(r, ms));
  for (let i = 0; i < 8; i++) { ready.forEach((p, j) => { p.style.visibility = j === i % ready.length ? 'visible' : 'hidden'; }); await wait(i < 2 ? 150 : 92); if (gone) return; }
  await Promise.race([land, wait(500)]); if (gone) return;
  const f = cut.getBoundingClientRect(), cw = f.width / 3, ch = f.height / 3, last = [];
  tiles.forEach((t, i) => {
    if (!srcs[i]) return;
    const r = t.getBoundingClientRect(), d = document.createElement('div'); d.className = 'fly'; d.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`; d.innerHTML = `<img src="${srcs[i]}" alt="">`; el.append(d);
    const c = i % 3, w = Math.floor(i / 3), k = Math.max(cw / r.width, ch / r.height), ix = (r.width - cw / k) / 2, iy = (r.height - ch / k) / 2;
    const at = g => `translate(${f.left + c * cw + (c - 1) * g + cw / 2 - r.left - r.width / 2}px,${f.top + w * ch + (w - 1) * g + ch / 2 - r.top - r.height / 2}px) scale(${k})`, clip = `inset(${iy}px ${ix}px round ${8 / k}px)`;
    last.push(d.animate([{ transform: at(0), clipPath: `inset(${iy}px ${ix}px round 0px)`, easing: 'cubic-bezier(.23,1,.32,1)' }, { transform: at(10), clipPath: clip, offset: .24, easing: 'cubic-bezier(.77,0,.175,1)' }, { transform: 'none', clipPath: 'inset(0px 0px round 12px)' }], { duration: 1000, delay: Math.hypot(c - 1, w - 1) * 45, fill: 'both' }).finished);
  });
  cut.remove(); setTimeout(() => { if (!gone) $('.bg', el).classList.add('off'); }, 760); await Promise.all(last).catch(() => {}); await wait(60); end();
}
$$('.top~[popover]:not(#pop-agent)').forEach(p => p.addEventListener('beforetoggle', e => { if (e.newState === 'open') p.style.setProperty('--t', $('.top').getBoundingClientRect().bottom + 'px'); if (p.id === 'pop-menu') p.style.top = 'calc(var(--t) + 2px)'; }));
/* The Apps drawer opens when a mouse rests on Apps. A click goes to the full page. Touch and keys open it with a press. */
{ const d = $('#pop-apps'), b = () => $('[data-apps]'), up = () => d.matches(':popover-open'); let t, was = false, got = false;
  const ready = () => { if (got) return; got = true; things(); $$('img', d).forEach(i => i.decode?.().catch(() => {})); };
  const show = () => { clearTimeout(t); if (up()) return; ready(); d.showPopover({ source: b() }); things().then(() => window.Ob?.mount(d)); };
  const soon = (f, ms) => { clearTimeout(t); t = setTimeout(f, ms); }, shut = () => up() && d.hidePopover();
  document.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse') return; const on = e.target.closest?.('[data-apps]'), inn = e.target.closest?.('#pop-apps'); if (e.target.closest?.('.links')) ready(); if (on) return up() ? clearTimeout(t) : soon(show, 80); if (inn) return clearTimeout(t); soon(shut, e.target.closest?.('.bar') ? 260 : 160); });
  document.documentElement.addEventListener('pointerleave', () => { if (!d.contains(document.activeElement)) soon(shut, 400); });
  document.addEventListener('pointerdown', e => { if (e.target.closest?.('[data-apps]')) was = up(); }, true);
  document.addEventListener('click', e => { if (!e.target.closest?.('[data-apps]')) { if (e.target.closest?.('#pop-apps a')) shut(); return; } clearTimeout(t); if (!e.detail) { if (up()) shut(); else { show(); $('a', d).focus(); } } else if (e.pointerType === 'mouse') { shut(); location.hash = 'apps'; } else if (was) shut(); else show(); });
  d.addEventListener('toggle', e => { const on = e.newState === 'open'; b().setAttribute('aria-expanded', on); if (on) place(b()); else mark(); });
}
/* The next picture is fetched as soon as a pointer rests on it, so opening never waits. */
document.addEventListener('pointerover', e => { const a = e.target.closest?.('a[data-piece]'); if (!a || a._got) return; a._got = 1; const s = find(a.dataset.piece); if (s?.out[0]) new Image().src = `media/${s.out[0]}.webp`; }, { passive: true });
document.addEventListener('pointerover', e => { const a = e.pointerType === 'mouse' && !calm.matches && e.target.closest?.('[data-tab=home]'), p = a && $('.b', a); if (!p || p._on) return; p._on = 1; const t0 = performance.now(), step = t => { const k = Math.min(1, (t - t0) / 900); p.setAttribute('d', mirrors((1 - (1 - k) ** 3) * Math.PI * .4)); if (k < 1) requestAnimationFrame(step); else { p.setAttribute('d', mirrors(0)); p._on = 0; } }; requestAnimationFrame(step); }, { passive: true });
addEventListener('resize', () => place($('.links [aria-current]')));
/* A picture that never arrives leaves a quiet plate, not a torn icon. */
document.addEventListener('error', e => { if (e.target.tagName === 'IMG') e.target.classList.add('gone'); }, true); document.addEventListener('load', e => { if (e.target.tagName === 'IMG') e.target.classList.remove('gone'); }, true);
/* A row with more to the right fades there, so it reads as a row you can move. */
const more = el => el.toggleAttribute('data-more', el.scrollWidth - el.clientWidth - el.scrollLeft > 6), rows = () => $$('.chips,.mt-s,.pt-l', main).forEach(more);
new MutationObserver(() => requestAnimationFrame(rows)).observe(main, { childList: true, subtree: true }); addEventListener('resize', rows); document.addEventListener('scroll', e => e.target.matches?.('.chips,.mt-s,.pt-l') && more(e.target), { capture: true, passive: true });
/* The one seam for features that ship on their own: a script loaded before this one adds a function to SLOOSH_ADD.
   It gets the parts of the site it may use, and `wrap(name, was => now)` to build on one of these. */
const WRAP = { homeList: f => { homeList = f(homeList); }, tile: f => { tile = f(tile); }, askFor: f => { askFor = f(askFor); }, space: f => { space = f(space); }, maker: f => { maker = f(maker); }, discover: f => { discover = f(discover); }, apps: f => { apps = f(apps); }, plansPage: f => { plansPage = f(plansPage); }, shell: f => { shell = f(shell); }, openRun: f => { openRun = f(openRun); }, drawRun: f => { drawRun = f(drawRun); }, drawRunB: f => { drawRunB = f(drawRunB); }, render: f => { render = f(render); }, mark: f => { mark = f(mark); }, have: f => { have = f(have); }, list: f => { list = f(list); } };
(window.SLOOSH_ADD || []).forEach(f => f({ $, $$, main, dlg, esc, slug, ic, I, credit, store, spaces, find, open, hd, nil, foot, toast, mint, wake, burst, copy, shrink, poster, still, pic, av, logo, agent, price, have, runOf, day, n, calm, shelf, ACT, AB, JOIN, kept, tapSound, plan: () => plan, job: () => job, dock, wrap: (k, f) => WRAP[k](f) }));
sale(); shell(); go().then(intro).catch(() => {}).finally(() => { (window.requestIdleCallback || setTimeout)(() => { recipes(); coinParts(); need('sloosh-sounds.js'); }); document.documentElement.classList.add('up'); const c = $('.jn'); if (c?._in) { c._t = 0; gleam(c); } });
})();

