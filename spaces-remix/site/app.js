/* Sloosh front page, fourth version. Plain script, no build step.
   Spaces is what creators make and earn. Discover is what the models can do. Apps is everything else Sloosh does, and where to start.
   Routes: #home #discover #search #apps #plans #drop-<tab> (a tab in Spaces) #learn #saved #space-<key>[-shot<n>] #lesson-<key>
   and lists: #kind-<name> #by-<name> #model-<name> #kind-ads and #kind-techniques are the brand ones. */
(() => {
const { spaces, lessons, sheet, news } = window.SLOOSH_DATA;
const { films, video: VM, pictures: PM, slides, can, strips, count } = window.SLOOSH_DISCOVER;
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
  menu: '<path d="M4 8h16M4 16h16"/>', coin: '<circle cx="12" cy="12" r="8.5"/><path d="M12 8v8"/>', lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>', mix: '<path d="M3 7h4l10 10h4m-3-3 3 3-3 3M3 17h4l2.5-2.5M14 9.500 17 7h4m-3-3 3 3-3 3"/>', link: '<path d="M10 14a4 4 0 0 0 6 .5l3-3a4 4 0 0 0-5.700-5.700L12 7M14 10a4 4 0 0 0-6-.5l-3 3a4 4 0 0 0 5.700 5.700L12 17"/>', up: '<path d="m6 15 6-6 6 6"/>', next: '<path d="m9 5 7 7-7 7"/>', prev: '<path d="m15 5-7 7 7 7"/>', play: '<path d="M7 4.5v15l12-7.5z"/>', pause: '<path d="M8 5v14M16 5v14"/>', check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>',
  back: '<path d="M19 12H5m6-6-6 6 6 6"/>', out: '<path d="M8 16 17 7M9 7h8v8"/>', down: '<path d="m6 9 6 6 6-6"/>', eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  gift: '<path d="M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7C8 7 7 3 9.500 3S12 7 12 7s0-4 2.500-4S16 7 12 7z"/>', bolt: '<path d="M13 3 5 13.500h6L10 21l8-10.500h-6z"/>', pics: '<rect x="3" y="6" width="13" height="13" rx="2"/><path d="M8 3h11a2 2 0 0 1 2 2v11"/>',
  home: '<path d="M4 10.5 12 4l8 6.5V20h-5.5v-6h-5v6H4z"/>', news: '<path d="M4 5h13v14H6a2 2 0 0 1-2-2z"/><path d="M17 9h3v8a2 2 0 0 1-2 2M8 9h5M8 13h5"/>',
  book: '<path d="M12 6.5C10 5 7 4.5 3.5 4.5v14c3.5 0 6.5.5 8.5 2 2-1.5 5-2 8.5-2v-14C17 4.5 14 5 12 6.5zM12 6.5v14"/>', send: '<path d="M4 12h15m-6-6 6 6-6 6"/>'
};
$('#icons').innerHTML = Object.entries(I).map(([k, v]) => `<symbol id="i-${k}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${v}</symbol>`).join('');
const NAVI = {
  /* a disco ball, hung from the top */
  home: '<path d="M12 1.200v3"/><circle cx="12" cy="13" r="8.700"/><path d="M4.700 9h14.600M4.700 17h14.600"/><ellipse class="n" cx="12" cy="13" rx="3.900" ry="8.700"/><rect class="f" x="9" y="10.200" width="6" height="5.600" rx=".6"/>',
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
let saved = store.get('saved', []), mine = store.get('mine', []), plan = store.get('plan', 'new'), myPosts = store.get('posts', []);
const all = () => [...mine, ...spaces], posts = () => [...myPosts, ...POSTS], find = k => all().find(s => s.k === k) || films.find(s => s.k === k) || posts().find(s => s.k === k);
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
const DROP = window.SLOOSH_DROPS[0], DROPT = DROP.name + ' drop', tabOf = s => DROP.tabs.find(d => d.items.includes(s.k)), itemsOf = d => d.items.map(find).filter(Boolean);
/* What one click on Sloosh makes. null means this one can only be made in an agent. */
const runOf = s => { const d = tabOf(s); if (d) return d.run ? { ...d.run } : null; return s.type !== 'recipe' ? null : s.video ? { model: s.model, secs: Math.round(s.secs || 5) } : { model: s.model, pictures: 1 }; };

/* ---------- parts that aren't needed for the first picture load after it ---------- */
const got = {}, need = f => got[f] ??= new Promise(ok => { const s = document.createElement('script'); s.src = f; s.onload = s.onerror = () => ok(); document.head.append(s); });
const recipes = () => need('prompts.js').then(() => { const P = window.SLOOSH_PROMPTS || {}; spaces.forEach(s => { if (P[s.k]) s.prompt = P[s.k]; }); });
const coinParts = () => need('zdog.js').then(() => need('coin.js')), things = () => need('zdog.js').then(() => need('things.js')), dotParts = () => need('dots.js');

/* ---------- credits ---------- */
const PLANS = window.SLOOSH_PLANS, planOf = k => PLANS.plans.find(p => p.k === k), onSale = () => new Date() <= new Date(PLANS.saleEnds + 'T23:59:59');
const have = () => planOf(plan)?.credits ?? PLANS.free;
const price = r => r && Math.ceil(r.pictures ? r.pictures * PLANS.rate.picture : r.secs * (/^Kling/.test(r.model) ? PLANS.rate.kling : PLANS.rate.second)), cost = s => price(runOf(s));

/* ---------- hand it to an agent: the one main action, bottom right on every Space ----------
   `url` agents open in a new tab with the text already in the box. The rest get it copied.
   Link formats: Cursor's own docs, and Vercel's AI Elements (Apache 2.0) for Claude and ChatGPT. */
const FIRST = 'Before you make anything, look for references: my Sloosh Warehouse if it’s connected, then the web. Show me three and let me pick.';
const ask = s => `${askFor(s) || ''}\n\n${FIRST}`;
function askFor(s) {
  if (s.type === 'post') return `${s.prompt || `Teach me to make something in the spirit of this post: ${s.steps.join('. ')}.`}\n\nThe idea comes from this post by @${s.at}: https://x.com/${s.at}/status/${s.id}\nLearn from it, but make something of my own: don’t copy its footage, characters or sound, and credit @${s.at} if I post the result. Use Sloosh for pictures, video and sound if it’s connected, and show me the cost before you run anything.`;
  if (s.type === 'mine') return `Recreate this with Sloosh: "${s.name}".\n\n${s.prompt}`;
  if (s.type === 'tech') return s.prompt;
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
function dock(j = job, turn = false) {
  job = j; clearTimeout(dockT); dockEl.hidden = !j; document.body.toggleAttribute('data-docked', !!j); document.body.toggleAttribute('data-two', !!(j && (j.k || j.link))); if (!j) { if (picks.matches(':popover-open')) picks.hidePopover(); return; }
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
function open(html) { dlg.innerHTML = `<div class="in-dlg">${html}</div>`; if (!dlg.open) dlg.showModal(); mint(dlg); }
const hd = t => `<div class="hd"><h2 id="dlg-h">${t}</h2>${x}</div>`;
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
  if (window.Coin === undefined && $('[data-coin]', root)) coinParts().then(() => mint(root.isConnected === false ? document : root)); if ($('[data-ball]', root)) need('ball.js').then(() => $$('[data-ball]', root).forEach(e => window.Ball?.(e, { rings: +e.dataset.ball || 15, light: e.parentElement.querySelector('[data-light]'), from: () => { const a = e.getBoundingClientRect(), b = e.parentElement.getBoundingClientRect(); return [a.left - b.left + a.width / 2, a.top - b.top + a.height / 2]; }, avoid: () => { const w = e.parentElement.querySelector('.dr-t,h2'), b = e.parentElement.getBoundingClientRect(); if (!w) return; const r = w.getBoundingClientRect(); return [r.left - b.left, r.top - b.top, r.right - b.left, r.bottom - b.top]; } })));
  if ($('[data-crate]', root)) things().then(() => $$('[data-crate]', root).forEach(e => window.Crate(e)));
  $$('[data-coin]', root).forEach(e => window.Coin?.(e, { scroll: e.dataset.coin === 'scroll', busy: e.dataset.coin === 'busy' })); $$('.mk-n,.rain', root).forEach(e => rolled.observe(e)); };
const wake = root => mint(root) || $$('.jn', root).forEach(c => lit.observe(c)) || $$('video[data-loop]', root).forEach(v => { if (!v.dataset.on) { v.dataset.on = 1; v.addEventListener('playing', () => v.classList.add('ready')); } seen.observe(v); });
const clock = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
function film(root, s, on = () => {}) {
  const v = $('video[data-film]', root), box = $('[data-tl]', root); if (!v) return;
  let key = s.out[0], raf, want = null, held = false, cur = -1, W = 1, len = 1, marks = [0], picture = 1;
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
  const frame = (el, t, w, h) => { const f = Math.min(11, Math.max(0, Math.floor(t / len * 12))); el.style.backgroundImage = `url(media/${key}-strip.webp)`; el.style.backgroundSize = `${w * 12}px ${h}px`; el.style.backgroundPosition = `${-f * w}px 0`; };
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
  return { seek: t => seek(t, !calm.matches), peek: t => { if (t === null) return peek.classList.remove('up'); const h = 120, w = h * picture; peek.style.width = w + 'px'; peek.style.transform = `translateX(${Math.min(W - w, Math.max(0, t / len * W))}px)`; frame(peek, t, w, h); peek.dataset.t = clock(t); peek.classList.add('up'); }, use: k => { key = k; build(); } };
}
const line = `<div class="tl" data-tl><div class="tl-rule" aria-hidden="true"></div><div class="tl-track" role="slider" tabindex="0" aria-label="Move through the film" aria-valuemin="0" aria-valuemax="1" aria-valuenow="0"><div class="tl-cells"></div><div class="tl-peek" aria-hidden="true"></div><div class="tl-head" aria-hidden="true"></div></div><time class="tl-time"></time></div>`;

/* ---------- tiles ---------- */
const still = (s, o = s.out[0]) => s.type === 'mine' ? s.img : `media/${o}${s.video ? '' : '-s'}.webp`;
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
const postTile = (s, i) => `<article class="tile in xp" style="--i:${i % 6}"><a href="#space-${s.k}" data-piece="${s.k}" aria-label="${esc(s.name)}, from a post by @${esc(s.at)}"><div class="pic">${shot(s)}</div></a><span class="xp-l">${X}${esc(s.shot ? s.name : '@' + s.at)}</span><button class="take" type="button" data-act="copy" data-k="${s.k}" aria-label="Copy ${esc(s.name)} for your agent">${ic('copy')}Copy</button></article>`;
/* A tile is {s, r} for a Space, with o for another picture of it or shot for one shot. */
function tile(t, i) {
  if (t.join) return joinCard(i); if (t.s.type === 'post') return postTile(t.s, i);
  const s = t.s, shot = t.shot, h = `space-${s.k}${shot ? '-shot' + shot : ''}`;
  const name = shot ? `Shot ${shot}, ${s.name}` : s.name;
  const isNew = !shot && !t.o && (s.type === 'mine' || s.published >= NEW_SINCE);
  return `<article class="tile in" style="--i:${i % 6}"><a href="#${h}" data-piece="${s.k}" aria-label="${esc(name)} by ${esc(s.by || 'you')}">${shot ? `<div class="pic"><img src="media/${s.k}-${shot}.webp" alt="" loading="lazy"></div>` : pic(s, t.o || s.out[0])}</a>
    ${isNew ? `<span class="tag">${s.type === 'mine' ? 'Yours' : 'New'}</span>` : ''}<div class="who" aria-hidden="true"><i>${esc((s.by || 'You')[0])}</i><span>${esc(name)}</span></div>${!shot && earned(s) ? coin(earned(s)) : ''}
    <button class="take" type="button" data-act="copy" data-k="${s.k}" aria-label="Copy ${esc(name)} for your agent">${ic('copy')}Copy</button></article>`;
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

const chips = (list, on, act, label) => `<div class="chips" role="group" aria-label="${label}">${list.map(c => `<button class="chip" type="button" data-act="${act}" data-v="${c}" aria-pressed="${c === on}">${c === DROPT ? nav('home') : ''}${c}</button>`).join('')}${act === 'home-chip' ? `<button class="chip" type="button" data-act="shuffle">${ic('mix')}Shuffle</button>` : ''}</div>`;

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
const KINDS = ['From X', 'Ads', 'Techniques', 'Motion', 'Photo', 'Product', 'Fashion', 'Food', 'Handmade'];
const nil = (msg, act = '') => `<div class="nil"><div class="sl-disc"><img src="img/cat.webp" alt=""></div><p class="ph2">${msg}</p>${act}</div>`;
const browse = `<a class="sl-btn sl-btn--primary" href="#home">${ic('home')}See all Spaces</a>`;

/* ---------- Spaces: the creators' side ---------- */
let homeChip = 'Recent picks', seed = 0;
const mix = (l, r) => { const rnd = () => (r = r * 16807 % 2147483647) / 2147483647; l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
const newest = l => [...l].sort((a, b) => (b.published || '9').localeCompare(a.published || '9'));
function homeList() {
  if (homeChip === DROPT) return itemsOf(DROP.tabs.find(d => d.k === dropTab));
  if (homeChip === 'From X') return posts();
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
let dropTab = DROP.tabs[0].k;
function home() {
  main.innerHTML = `<h1 class="vh">Spaces</h1>${AB.version === 'c' ? appStrip() : ''}${chips([DROPT, 'Recent picks', ...KINDS, 'Newest', 'Most recreated'], homeChip, 'home-chip', 'Filter Spaces')}<div data-dt></div>
    <div class="flow" data-flow></div><div class="end" data-end></div>${foot()}`; drawHome(); mint(main);
}
/* The drop is a tab in Spaces, with its two themes under it. */
function drawDropTab() {
  const el = $('[data-dt]', main), here = homeChip === DROPT; if (!here) { el.innerHTML = ''; return; } const d = DROP.tabs.find(x => x.k === dropTab);
  if (!el.firstChild) { el.innerHTML = `<div class="dt"><canvas data-ball="13" role="img" aria-label="A disco ball. Drag it to spin."></canvas><div class="seg" role="group" aria-label="${DROPT}">${DROP.tabs.map(d => `<button type="button" data-act="drop-tab" data-v="${d.k}">${d.name}</button>`).join('')}</div><p></p></div>`; mint(el); }
  $$('.seg button', el).forEach(b => b.setAttribute('aria-pressed', b.dataset.v === dropTab)); $('p', el).innerHTML = (d.agent ? logo(d.agent) : ic('play')) + esc(d.line);
}
function drop(k) { if (DROP.tabs.some(d => d.k === k)) dropTab = k; homeChip = DROPT; seed = 0; delete kept.home; shown = 'home'; home(); }
/* New here: the third card is the way in. */
const firstLook = l => { const t = l.map(asTile); if (plan === 'new' && homeChip === 'Recent picks' && !seed) t.splice(innerWidth < 620 ? 1 : 2, 0, { join: 1, r: innerWidth < 760 ? .62 : .8 }); return t; };
const xShelf = () => shelf('x', 'Seen on X', posts().slice(0, 10).map((s, i) => `<div class="xs">${postTile(s, i)}</div>`).join(''), `<a class="sl-btn" href="#kind-from-x">${ic('next')}See all</a>`);
function drawHome() {
  drawDropTab(); let l = homeList(); if (seed) l = mix(l, seed);
  flow($('[data-flow]'), [...firstLook(l), ...details(l)], { between: k => homeChip === 'Recent picks' ? [, adShelf, xShelf, bench, creators, band][k]?.() || '' : '', done: '' });
}
const makers = () => [...new Set(spaces.map(s => s.by))].sort((a, b) => coins(b) - coins(a));
function creators() {
  return `<section class="makers"><div class="sec"><h2>Top creators</h2><button class="sl-btn" type="button" data-act="coins">${ic('coin')}How coins work</button></div><div class="mk">${makers().map((k, i) => { const l = spaces.filter(s => s.by === k).sort((a, b) => (b.used || 0) - (a.used || 0)), p = [...l.map(s => still(s)), ...l.flatMap(s => s.out.slice(1).map(o => still(s, o))), ...l.flatMap(s => (s.type === 'recipe' && s.shots || []).map((_, i) => `media/${s.k}-${i + 1}.webp`))].slice(0, 3); return `<a class="mk-c m${p.length}" href="#by-${slug(k)}" style="--i:${i}"><div class="mk-p">${i < 3 && coins(k) ? `<em class="rk"><span class="vh">Rank </span>${i + 1}</em>` : ''}${p.map(o => `<img src="${o}" alt="" loading="lazy">`).join('')}</div><div class="mk-n"><b>${esc(k)}</b>${coin(coins(k))}</div></a>`; }).join('')}</div></section>`;
}
const band = () => `<section class="band"><div class="c3" data-coin role="img" aria-label="A Sloosh coin. Drag it to spin."></div><div><h2>Share a Space.<br>Earn coins.</h2><div class="rain" aria-hidden="true">${[0, 1, 2, 3, 4].map(i => `<span class="coin" style="--i:${i}"><i></i></span>`).join('')}</div></div><button class="sl-btn sl-btn--primary sl-btn--48 band-b" type="button" data-act="share">${ic('plus')}Share a Space</button></section>`;
const foot = () => `<footer class="foot"><a href="#plans">Plans</a><a href="#apps">Apps</a><a href="#learn">Prompt sheets</a><a href="${SITE}/mcp" target="_blank" rel="noopener">Connect your agent</a><a href="${SITE}/spaces" target="_blank" rel="noopener">Sloosh.ai</a></footer>`;
/* What a brand needs, and the Space that makes it. */
const WANTS = ['ugc-ad', 'jewel-close', 'three-clips', 'street', 'doc-film', 'serum', 'jewel-worn', 'moodboard-shoot', 'flash-food', 'balm'];
const adShelf = () => shelf('ads', 'Ads for your brand', WANTS.map(k => { const s = find(k); return `<a class="ac" href="#space-${k}" data-piece="${k}"><div class="pic ac-p">${poster(s.out[0], s.video)}</div><h3>${esc(s.name)}</h3></a>`; }).join(''));

/* Techniques you can string together. Tap them in the order you want. The film above plays the result. */
let picked = ['t-circle', 't-dots', 't-loud'];
const techs = () => spaces.filter(s => s.type === 'tech' && s.kinds.includes('Techniques'));
function together() {
  const l = picked.map(find), total = +l.reduce((a, s) => a + s.secs, 0).toFixed(1); let at = 0;
  return l.length === 1 ? l[0].prompt : `Make one film from these ${l.length} techniques, in this order, ${total} seconds in all. Cut hard between them.\n\n` + l.map((s, i) => { const from = at; at += s.secs; return `PART ${i + 1}, ${from.toFixed(1)} to ${at.toFixed(1)} seconds: ${s.name}\nTimes below start from 0 for this part.\n${s.prompt.split('\n\nChange for my brand:')[0]}`; }).join('\n\n') + '\n\nUse one set of brand colours and one font across all parts. Ask me for my words, pictures and colours before you start.';
}
const bench = () => `<section class="bench" data-bench><div class="sec"><h2>Put a few together</h2></div><div class="bn"><div class="bn-s"></div><div class="bn-l" role="group" aria-label="Techniques">${techs().map(s => `<button type="button" data-act="mix" data-v="${s.k}" data-sound="off"><img src="media/${s.out[0]}.webp" alt="" loading="lazy"><span><b>${esc(s.name)}</b>${s.secs} seconds</span><i>${ic('plus')}${ic('check')}</i></button>`).join('')}</div></div><div class="bn-t" role="group" aria-label="Your film, in order"></div></section>`;
function bond(el) {
  const st = $('.bn-s', el), tr = $('.bn-t', el); let cur = 0, on = false, raf = 0; const vids = {};
  const show = i => { cur = i; const k = picked[i]; Object.entries(vids).forEach(([v, x]) => { x.classList.toggle('on', v === k); if (v !== k) x.pause(); }); if (!k) return; const x = vids[k]; x.currentTime = 0; if (on && !calm.matches) x.play().catch(() => {}); $$('.clip', tr).forEach((c, j) => { c.setAttribute('aria-current', j === i); $('i', c).style.transform = j < i ? 'scaleX(1)' : 'scaleX(0)'; }); };
  const tick = () => { raf = 0; if (!on || !el.isConnected) return; const x = vids[picked[cur]], c = $$('.clip', tr)[cur]; if (x && c) $('i', c).style.transform = `scaleX(${Math.min(1, x.currentTime / (x.duration || 6))})`; raf = requestAnimationFrame(tick); };
  const draw = (keep = 0) => {
    picked.forEach(k => { if (vids[k]) return; const x = Object.assign(document.createElement('video'), { muted: true, playsInline: true, preload: 'none', src: `media/${k}.mp4`, poster: `media/${k}.webp` }); x.setAttribute('aria-hidden', 'true'); x.addEventListener('ended', () => show((picked.indexOf(k) + 1) % picked.length)); st.append(x); vids[k] = x; });
    st.classList.toggle('none', !picked.length); $$('[data-act=mix]', el).forEach(b => b.setAttribute('aria-pressed', picked.includes(b.dataset.v)));
    tr.innerHTML = picked.length ? picked.map((k, i) => { const s = find(k); return `<button class="clip" type="button" data-act="clip" data-v="${i}" style="flex-grow:${s.secs};--s:url(media/${k}-strip.webp)" aria-label="Part ${i + 1}, ${esc(s.name)}"><i></i><span>${esc(s.name)}</span></button>`; }).join('') : '<p>Tap a technique to start your film.</p>';
    show(Math.min(keep, Math.max(0, picked.length - 1))); if (on) dock(picked.length ? { text: together } : null);
  };
  const io = new IntersectionObserver(e => { on = e.at(-1).isIntersecting; if (on) { show(cur); if (!raf) raf = requestAnimationFrame(tick); dock(picked.length ? { text: together } : null); } else { Object.values(vids).forEach(x => x.pause()); if (!/^space-/.test(nowHash)) dock(null); } }, { rootMargin: '-28% 0px -28% 0px' });
  el._mix = { draw, show }; el._wake = () => { io.unobserve(el); io.observe(el); }; draw(); io.observe(el);
}
const wakeBench = root => { const b = $('[data-bench]', root); if (b) b._mix ? b._wake() : bond(b); };
function openCoins() {
  const s = spaces.reduce((a, b) => (b.used || 0) > (a.used || 0) ? b : a);
  open(`${hd('Earn coins')}<ol class="how"><li><img src="${still(s)}" alt=""><b>Share a Space</b></li><li><div class="lgs">${['claude', 'chatgpt', 'cursor', 'codex'].map(k => logo(k)).join('')}</div><b>People remix it</b></li><li><div><span class="c3" data-coin role="img" aria-label="A Sloosh coin"></span></div><b>You earn coins</b></li></ol><p class="quiet">Every new person counts. Totals here are estimates.</p><div class="dfoot"><button class="sl-btn sl-btn--primary" type="button" data-act="share">${ic('plus')}Share a Space</button></div>`);
}
function list(title, l, empty, head = '') {
  main.innerHTML = `${head || `<div class="head"><div><h1>${esc(title)}</h1><p>${n(l.length, 'Space')}</p></div></div>`}<div class="flow" data-list></div><div class="end" data-end></div>`;
  mint(main); if (l.length) flow($('[data-list]'), l.map(asTile)); else $('[data-end]').outerHTML = empty || nil('Nothing here yet.', browse);
}
function maker(k) {
  const l = spaces.filter(s => s.by === k).sort((a, b) => (b.used || 0) - (a.used || 0));
  list(k, l, '', `<div class="who-p"><i class="av">${esc(k[0])}</i><h1>${esc(k)}</h1><div class="stats"><div class="st-c"><span class="c3" data-coin role="img" aria-label="Sloosh coin"></span><b>${coins(k)}</b>coins</div><div><b>${l.length}</b>Spaces</div></div></div>`);
}
const specs = m => `${m.max ? `<span>${m.max} s</span>` : ''}<span>${m.res}</span>${m.sound ? `<span>${ic('sound')}Sound</span>` : ''}${m.refs ? `<span>${ic('pics')}${m.refs} pictures</span>` : ''}`;
function modelPage(m, name, l) {
  list(name, l, nil('No films from this one here yet.', `<a class="sl-btn sl-btn--primary" href="${SITE}" target="_blank" rel="noopener">${ic('play')}Try it on Sloosh</a>`), m ? `<div class="who-p"><h1>${esc(name)}</h1><p>${esc(m.line)}</p><div class="stats">${m.max ? `<div><b>${m.max} s</b>longest</div>` : ''}<div><b>${m.res}</b>sharpest</div>${m.refs ? `<div><b>${m.refs}</b>pictures</div>` : ''}${m.video ? `<div><b>${m.sound ? 'Yes' : 'No'}</b>sound</div>` : ''}</div></div>` : '');
}
function search() {
  const w = q.value.toLowerCase().trim().split(/\s+/).filter(Boolean), hay = s => [s.name, s.at, s.who, s.title, s.line, s.model, s.by, s.tags, s.prompt, ...(s.kinds || [])].join(' ').toLowerCase();
  const score = s => w.filter(v => s.name.toLowerCase().includes(v)).length * 5 + w.filter(v => (s.kinds.join() + s.line).toLowerCase().includes(v)).length;
  const l = [...newest(all()), ...posts(), ...films].filter(s => w.every(v => hay(s).includes(v))).sort((a, b) => w.length ? score(b) - score(a) : 0), ms = w.length ? [...VM, ...PM].filter(m => w.every(v => m.name.toLowerCase().includes(v))).slice(0, 6) : [];
  main.innerHTML = `<h1 class="vh">Search</h1><div class="chips found">${ms.map(m => `<a class="chip on" href="#model-${slug(m.name)}">${ic('play')}${esc(m.name)}</a>`).join('')}</div><div class="flow" data-feed></div><div class="end" data-end></div>`;
  if (l.length) flow($('[data-feed]'), l.map(asTile)); else $('[data-end]').innerHTML = nil('Nothing for that yet.', `<button class="sl-btn sl-btn--primary" type="button" data-act="clear">${ic('x')}Clear search</button>`);
}

/* ---------- a Space, opened ---------- */
const splitKeys = (p, keys) => { let h = esc(p); (keys || []).forEach(k => { const e = esc(k); h = h.replace(e, () => `<mark>${e}</mark>`); }); return h; };
const calmCaps = t => t.replace(/\b(?!VHS|CGI|CRT|RGB)[A-Z]{3,}\b/g, w => w[0] + w.slice(1).toLowerCase());
const short = r => { const m = r.match(/^[^.]*?\.(?=\s|$)/); return calmCaps(m ? m[0] : r); };
let reel = null;
const saveB = k => `<button class="round" type="button" data-act="save" data-k="${k}" aria-pressed="${saved.includes(k)}" aria-label="${saved.includes(k) ? 'Saved' : 'Save'}">${ic(saved.includes(k) ? 'check' : 'save')}</button>`;
/* How it was made, down one line. A film's line is its own clock. A picture's line is the order you read it in, so it has no times. */
function keysOfSpace(s) {
  const say = t => { t = short(t); return t[0].toUpperCase() + t.slice(1); };
  if (s.shots) return { rows: s.shots.map(x => ({ t: x.at, h: calmCaps(x.label), })) };
  if (s.type === 'post') return { rows: [...s.steps.map(h => ({ h })), ...(s.get ? [{ h: s.get, end: 1 }] : [])] };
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
    if (!store.set('posts', [s, ...myPosts])) return say('This browser won’t save it.', u); myPosts = [s, ...myPosts]; delete kept.home; dlg.close(); location.hash = 'space-' + s.k;
  });
}
function space(s, shotN) {
  if (s.long && !s.prompt) recipes().then(() => { const p = $('.rx pre', main); if (nowHash.startsWith('space-' + s.k) && p && s.prompt) { p.innerHTML = splitKeys(s.prompt, s.keys); if (job) dock(); } });
  AB.log('open_space', { k: s.k }); const inDrop = tabOf(s), moving = s.video && s.type !== 'mine', c = cost(s), src = o => s.type === 'post' ? embed(s) : moving ? `<video data-film data-src="media/${o}.mp4" poster="media/${o}.webp" muted loop playsinline preload="none" aria-label="${esc(s.name)}"></video>` : `<img src="${s.type === 'mine' ? s.img : `media/${o}.webp`}" alt="${esc(s.name)}">`;
  const kids = mine.filter(m => m.from === s.k), parent = s.from && find(s.from);
  const stat = (i, v, say) => `<span class="st">${i}<i class="vh">${say} </i>${v}</span>`;
  const facts = [inDrop && `<a class="st" href="#drop-${inDrop.k}">${nav('home')}${DROP.name} drop</a>`, s.secs && stat(ic('clock'), `${Math.round(s.secs)} s`, 'Length'), s.type === 'tech' ? credit('Free') : s.type === 'space' ? credit('Varies') : '', s.model && `<a class="st" href="#model-${slug(s.model)}">${esc(s.model)}</a>`, parent && `<a class="st" href="#space-${parent.k}">${ic('mix')}${esc(parent.name)}</a>`].filter(Boolean);
  const like = s.type === 'post' ? posts().filter(t => t !== s).slice(0, 6) : (films.includes(s) ? [...films, ...spaces.filter(t => t.video)] : spaces).filter(t => t.k !== s.k).map((t, i) => [t.kinds.filter(k => s.kinds.includes(k)).length * 3 + (t.video === s.video ? 1 : 0) + (t.model && t.model === s.model ? 1 : 0) - i / 100, t]).sort((a, b) => b[0] - a[0]).slice(0, 6).map(a => a[1]);
  main.innerHTML = `<div class="open${moving ? ' moving' : ''}${s.type === 'post' ? ' posted' : ''}" style="--r:${s.ratio}"><div class="left"><div class="stage"><div class="media" data-vt="${s.k}">${src(s.out[0])}</div>
      <div class="ctl tl"><a class="round" href="#home" data-back aria-label="Back">${ic('back')}</a></div>
      <div class="ctl tr">${s.own ? `<button class="round" type="button" data-act="unpost" data-k="${s.k}" aria-label="Remove">${ic('x')}</button>` : s.type === 'mine' ? `<button class="round" type="button" data-act="remove" data-k="${s.k}" aria-label="Remove">${ic('x')}</button>` : saveB(s.k)}<button class="round" type="button" data-act="step" data-v="-1" aria-label="Previous">${ic('prev')}</button><button class="round" type="button" data-act="step" data-v="1" aria-label="Next">${ic('next')}</button></div>
      ${moving ? `<div class="ctl bl"><button class="round" type="button" data-act="play"></button>${s.type === 'tech' ? '' : '<button class="round" type="button" data-act="film-sound"></button>'}</div>` : ''}</div>
      <div class="under">${moving ? line : ''}${s.out.length > 1 ? `<div class="strip pics">${s.out.map((o, i) => `<button type="button" data-act="example" data-v="${o}" data-r="${s.ratios?.[i] || s.ratio}" aria-label="Example ${i + 1}" aria-current="${!i}"><img src="${still(s, o)}" alt=""></button>`).join('')}</div>` : ''}</div></div>
    <aside class="rail">${s.type === 'post' ? `<div class="duo"><a href="https://x.com/${esc(s.at)}" target="_blank" rel="noopener"><small>Made by</small>${X}@${esc(s.at)}</a>${ic('next')}<span><small>Taught by</small>${av(s.by)}${esc(s.by || 'You')}</span></div>` : s.by ? `<a class="maker" href="#by-${slug(s.by)}">${av(s.by)}<div>${esc(s.by)}</div>${coin(coins(s.by))}<small>earned</small></a>` : `<div class="maker">${av()}<div>You<span>Only you can see this</span></div></div>`}
      <div><h1>${esc(s.name)}</h1>${s.line ? `<p>${esc(s.line)}</p>` : ''}</div>${facts.length ? `<p class="facts">${facts.join('')}</p>` : ''}${rail(s)}</aside></div>
    ${kids.length ? `<section class="also"><div class="also-h"><h2 class="ph2">You made from this</h2></div><div class="grid" data-kids></div></section>` : ''}
    <section class="also"><div class="also-h"><h2 class="ph2">More like this</h2>${s.type === 'mine' || s.type === 'post' ? '' : `<button class="sl-btn sl-btn--ghost" type="button" data-act="share" data-from="${s.k}">${ic('plus')}Share your version</button>`}</div><div class="grid" data-like></div></section>`;
  const keep = trail; fill($('[data-like]'), like.map(asTile), { batch: 6 }); if (kids.length) fill($('[data-kids]'), kids.map(asTile), {}); trail = keep.includes(s.k) ? keep : (films.includes(s) ? films : s.type === 'post' ? posts() : all()).map(t => t.k);
  line2 = lineUp(s); if (moving) { reel = film(main, s, line2.clock); if (shotN && s.shots?.[shotN - 1]) reel.seek(s.shots[shotN - 1].at + .03); }
  dock({ text: () => ask(s), space: s.k, agent: inDrop?.agent, k: runOf(s) ? s.k : '', link: s.type === 'space' ? SITE + '/spaces' : '' });
}

/* ---------- Discover: what the models can do ---------- */
const modelOf = s => [...VM, ...PM].find(m => m.name === s.model);
const half = m => /^Gemini/.test(m.name) ? '<span class="tag">Half off</span>' : '';
const shelf = (id, title, cards, extra = '') => `<section class="shelf" data-sec="${id}"><div class="sec"><h2>${title}</h2><div class="arrows">${extra}<button class="round" type="button" data-act="side" data-v="-1" aria-label="Back">${ic('back')}</button><button class="round" type="button" data-act="side" data-v="1" aria-label="More">${ic('send')}</button></div></div><div class="row-x">${cards}</div></section>`;
const poster = (o, moving) => `<img src="media/${o}.webp" alt="" loading="lazy">${moving ? `<video data-loop data-src="media/${o}-loop.mp4" muted loop playsinline preload="none" aria-hidden="true" tabindex="-1"></video>` : ''}`;
const modelCard = m => `<a class="mc" href="#model-${slug(m.name)}" style="--tone:${m.tone || '#171717'}"><div class="mc-p">${m.media ? poster(m.media, m.video) : ''}</div>${half(m)}<div class="mc-t"><h3>${esc(m.name)}</h3><div class="sp">${specs(m)}</div></div></a>`;
function discover() {
  const long = ['HappyWan', 'Kling 4.5 Preview', 'Seedance 2.6', 'Seedance 2.5', 'Kling 4.0', 'FLUX 3.1', 'Gemini Omni 1.1 Flash'].map(k => VM.find(m => m.name === k)), top = 45;
  main.innerHTML = `<h1 class="vh">Discover</h1>
  <section class="show" data-show><div class="screen"><video muted playsinline preload="auto" class="on" aria-hidden="true" tabindex="-1"></video><video muted playsinline preload="none" aria-hidden="true" tabindex="-1"></video><canvas aria-hidden="true"></canvas><a class="over" data-over><span class="vh"></span></a></div>
    <div class="cap"><div data-cap aria-live="off"></div><div class="cap-b" data-cap-b></div></div>
    <div class="reel" role="group" aria-label="Featured films">${slides.map((s, i) => `<button type="button" data-slide="${i}" aria-label="${esc(s.h)}"><img src="media/${s.k}.webp" alt=""><i></i></button>`).join('')}</div></section>
  <section class="bento"><a class="offer" href="#plans"><h2>Half off every Gemini model</h2><p>With any paid plan</p><span class="sl-btn sl-btn--48">${ic('gift')}See plans</span><img src="img/cat-and-mouse.webp" alt="" loading="lazy"></a>
    <a class="bc" href="#kind-ads"><div class="bc-p">${poster('sapphire', 1)}</div><h3>Make an ad</h3></a>
    <a class="bc" href="#kind-techniques"><div class="bc-p">${poster('t-circle', 1)}</div><h3>Borrow a technique</h3></a>
    <a class="bc" href="#space-doc-film"><div class="bc-p">${poster('lamb', 1)}</div><h3>Film a document</h3></a>
    <a class="bc" href="${SITE}/mcp" target="_blank" rel="noopener"><div class="bc-p lgs">${['claude', 'chatgpt', 'cursor', 'codex'].map(k => logo(k)).join('')}</div><h3>Use your own agent</h3></a></section>
  ${shelf('can', 'What you could make', can.map(c => { const s = find(c.k); return `<a class="cc" href="#space-${c.k}" data-piece="${c.k}" style="--tone:${c.tone}"><div class="pic cc-p">${poster(c.k, 1)}</div><h3>${esc(c.h)}</h3></a>`; }).join(''))}
  <section class="long" data-sec="long"><div class="sec"><h2>Longest film</h2></div><div class="lg"><div class="lg-r" aria-hidden="true">${[0, 15, 30, 45].map(t => `<span style="left:${t / top * 100}%">${t}${t ? '' : ' seconds'}</span>`).join('')}</div>${long.map((m, i) => { const k = m.media && strips[m.media] ? m.media : ''; return `<a class="lg-l" href="#model-${slug(m.name)}" style="--i:${i}"><b>${esc(m.name)}</b><span class="lg-t"><span class="lg-b${k ? '' : ' no'}" style="width:${m.max / top * 100}%${k ? `;--s:url(media/${k}-strip.webp);--w:${strips[k].ratio * 12 * 52}px` : ''}"><em>${m.max} s</em></span></span></a>`; }).join('')}</div></section>
  ${shelf('films', 'Video models', VM.filter(m => m.media).map(modelCard).join(''))}
  ${shelf('pictures', 'Picture models', PM.filter(m => m.media).map(modelCard).join(''))}
  <section class="land"><div class="sec"><h2>Just landed</h2></div><div class="days">${Object.entries(news.reduce((o, x, i) => (/Models|Tools/.test(x.kind) && (o[x.d] ||= []).push(i), o), {})).sort((a, b) => b[0].localeCompare(a[0])).map(([d, l]) => `<div class="day"><time datetime="${d}">${day(d)}</time><div>${l.map(i => `<button type="button" data-act="news" data-n="${i}"><b>${esc(news[i].h)}</b>${news[i].piece ? `<img src="${still(find(news[i].piece))}" alt="" loading="lazy">` : ''}</button>`).join('')}</div></div>`).join('')}</div></section>
  <div class="sec wall"><h2>Keep watching</h2></div><div class="flow" data-feed></div><div class="end" data-end></div>${foot()}`;
  const vids = [...films, ...spaces.filter(s => s.video)]; flow($('[data-feed]'), [...vids.map(asTile), ...details(vids)], { done: '' });
  wake(main); dotParts(); show($('[data-show]'));
  const lg = $('.lg'), io = new IntersectionObserver(e => { if (e[0].isIntersecting) { lg.classList.add('go'); io.disconnect(); } }, { rootMargin: '-15%' }); io.observe(lg);
}
/* The big screen. One film opens inside dots over the last, and the strip below is its timeline. */
function show(el) {
  let [a, b] = $$('video', el), cur = -1, busy = false, seenIt = false, raf = 0; const cv = $('canvas', el), bars = $$('.reel button', el), cap = $('[data-cap]', el), capB = $('[data-cap-b]', el);
  const src = i => `media/${slides[i].k}-hero.mp4`;
  const words = i => {
    const s = find(slides[i].k); cap.innerHTML = `<h2>${esc(slides[i].h)}</h2><p>${esc(s.model)}</p>`; $('[data-over]', el).href = '#space-' + s.k; $('[data-over] span', el).textContent = 'Watch ' + s.name;
    capB.innerHTML = `<a class="sl-btn sl-btn--primary sl-btn--48" href="#space-${s.k}">${ic('play')}Watch it all</a>`; bars.forEach((r, j) => r.setAttribute('aria-current', j === i));
  };
  const can2 = v => v.readyState > 2 ? 1 : new Promise(ok => { v.addEventListener('canplay', ok, { once: true }); setTimeout(ok, 4000); });
  async function to(i) {
    if (busy || i === cur) return; busy = true; const first = cur < 0; if (first) { a.poster = `media/${slides[i].k}.webp`; a.src = src(i); cur = i; words(i); busy = false; if (seenIt && !calm.matches) a.play().catch(() => {}); return; }
    b.poster = `media/${slides[i].k}.webp`; if (!b.src.endsWith(src(i))) { b.src = src(i); } b.preload = 'auto'; if (!calm.matches) { b.load(); await can2(b); b.play().catch(() => {}); if (b.readyState < 2) await new Promise(r => setTimeout(r, 60)); }
    if (!el.isConnected) { busy = false; return; } cur = i; words(i); bars.forEach(r => $('i', r).style.transform = '');
    await (window.Dots ? Dots(cv, a, b, 1100) : 0); b.classList.add('on'); a.classList.remove('on'); a.pause(); [a, b] = [b, a]; busy = false;
    const nx = (i + 1) % slides.length; b.src = src(nx); b.preload = 'metadata';
  }
  const tick = () => { raf = 0; if (!el.isConnected || !seenIt) return; const d = a.duration || 7, p = Math.min(1, a.currentTime / d); if (!busy) { $('i', bars[cur]).style.transform = `scaleX(${p})`; if (p > .985 || a.ended) to((cur + 1) % slides.length); } raf = requestAnimationFrame(tick); };
  const io = new IntersectionObserver(e => { seenIt = e.at(-1).isIntersecting; if (calm.matches) return; if (seenIt) { a.play().catch(() => {}); if (!raf) raf = requestAnimationFrame(tick); } else a.pause(); }, { threshold: .15 }); io.observe($('.screen', el));
  el._wake = () => { io.unobserve($('.screen', el)); io.observe($('.screen', el)); };
  $('.reel', el).addEventListener('click', e => { const r = e.target.closest('[data-slide]'); if (r) to(+r.dataset.slide); }); to(0);
}
function readNews(i) {
  const x = news[i], s = x.piece && find(x.piece);
  open(`${hd(esc(x.h))}<p>${esc(x.p)}</p><p class="quiet" style="margin-top:8px">${day(x.d)}${x.src ? ', ' + esc(x.src) : ''}</p><div class="dfoot">${s ? `<a class="sl-btn sl-btn--primary" href="#space-${s.k}">${ic('eye')}${/older/.test(x.pt) ? 'See the older one' : 'See the Space'}</a>` : ''}${x.url ? `<a class="sl-btn${s ? '' : ' sl-btn--primary'}" href="${esc(x.url)}" target="_blank" rel="noopener">${ic('out')}Read the story</a>` : ''}</div>`);
}

/* ---------- lessons ---------- */
function learn() {
  main.innerHTML = `<div class="head"><h1>Prompt sheets</h1></div><div class="cards">${lessons.map(l => `<a class="card" href="#lesson-${l.k}"><div class="pic"><img src="media/${l.cover}.webp" alt="" loading="lazy"></div><h2>${esc(l.name)}</h2><p>${n(l.steps.length, 'step')}</p></a>`).join('')}
    <button class="card" type="button" data-act="sheet"><div class="pic sheet">Shot<br>sheet</div><h2>Copy a blank shot sheet</h2><p>Fill it in, then paste it</p></button></div>`;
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
function openRun(k) {
  if (!k) { if (job?.link) window.open(job.link, '_blank', 'noopener'); return; }
  const s = find(k); AB.log('run_ask', { k }); if (/idle|failed/.test(RUN.get(k).state)) RUN.ask(k, runOf(s)); runOpen = k; drawRun(); dotParts();
}
function startRun(k) { AB.log('run_start', { k }); RUN.start(k); }
const refineText = s => `I just made my own version of "${s.name}" on Sloosh. Help me make it better for my brand.\n\nAsk me what I'd change first: the words, the product, the colours or the pace. Then use Sloosh to make the next version, and show me the cost before you run it.\n\nThis is how the original was made:\n${ask(s)}`;
async function refine(k) { await recipes(); const s = find(k), a = agentOf(s), t = refineText(s), u = linkTo(a, t); AB.log('handoff', { k, agent: a.k, refine: 1 }); if (u) window.open(u, '_blank', 'noopener'); else copy(t, `Copied. Paste it in ${a.k === 'any' ? 'your agent' : a.name}.`); }
function drawRun() {
  const k = runOpen, s = find(k), j = RUN.get(k), w = j.what || runOf(s), poor = j.cost != null && j.cost > have(), busy = /queued|making/.test(j.state), src = s.out[0], a = agentOf(s); dropVeil();
  const made = `<p class="quiet">${esc(w.model || 'Sloosh')}${w.secs ? `, ${w.secs} seconds` : ''}${tabOf(s)?.run && s.model && s.model !== w.model ? `. The original used ${esc(s.model)}.` : ''}</p>`;
  const view = `<div class="rn-v" style="--r:${s.ratio}">${busy && s.video ? `<canvas data-veil aria-hidden="true"></canvas>` : ''}${s.video ? `<video ${j.state === 'done' ? 'class="on"' : ''} src="media/${src}-loop.mp4" poster="media/${src}.webp" muted loop playsinline aria-hidden="true" tabindex="-1"></video>` : `<img src="media/${src}.webp" alt="">`}</div>`;
  const pile = (b, say) => `<div class="rn-c"><span class="c3" data-coin="${busy ? 'busy' : 1}" role="img" aria-label="Sloosh coin"></span><p><b>${b}</b>${say}</p></div>`;
  const body = busy ? `${pile('<span data-pc>0</span>%', '')}<div class="rn-p" role="progressbar" aria-label="Making it" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i></div><a class="rn-w" href="${APPS[0].url}" target="_blank" rel="noopener" data-act="app" data-k="warehouse"><img src="img/cat-key.webp" alt=""><span><b>Get more free credits</b>Set up your Warehouse</span>${ic('next')}</a>`
    : j.state === 'done' ? `<p>Want to refine it?</p><div class="dfoot up"><button class="sl-btn paper sl-btn--48" type="button" data-act="refine" data-k="${k}">${logo(a.k)}Refine with ${esc(a.name)}</button><button class="sl-btn sl-btn--48" type="button" data-act="again" data-k="${k}">${ic('play')}Make another</button></div>`
    : j.state === 'failed' ? `<p>Something broke on our side. It cost you nothing.</p><div class="dfoot"><button class="sl-btn sl-btn--primary sl-btn--48" type="button" data-act="again" data-k="${k}">${ic('play')}Try again</button></div>`
    : `${made}${pile(j.cost ?? '', 'credits')}<div class="dfoot up">${plan === 'new' ? `<a class="sl-btn sl-btn--primary sl-btn--48" href="${JOIN}" target="_blank" rel="noopener" data-act="signup" data-k="${k}">${ic('gift')}Continue with free credits</a>` : poor ? `<a class="sl-btn sl-btn--primary sl-btn--48" href="#plans" data-need="${j.cost}">${ic('gift')}See plans</a><span class="quiet">You’re ${j.cost - have()} credits short.</span>` : `<button class="sl-btn sl-btn--primary sl-btn--48" type="button" data-act="make" data-k="${k}" ${j.cost == null ? 'disabled' : ''}>${ic('play')}Make it</button>`}</div>`;
  const title = busy ? 'Making it' : j.state === 'done' ? 'Here it is' : j.state === 'failed' ? 'That didn’t work' : 'Make this in one click';
  open(`${view}<div class="rn-b">${hd(title)}${body}${RUN.preview && (busy || j.state === 'done') ? '<p class="quiet rn-n">A preview. It shows the original and spends nothing.</p>' : ''}</div>`); dlg.classList.add('rn');
  const v = $('.rn-v video', dlg), cv = $('[data-veil]', dlg); if (v && !calm.matches) v.play().catch(() => {});
  if (cv) dotParts().then(() => { if (!cv.isConnected) return; veil = window.Veil?.(cv, { film: v }); if (veil) { veil.set('bare', 1); v.classList.add('under'); } else cv.remove(); }); paintRun(j);
}
/* While it's being made the film clears out of its dots, from the middle, as far as the work has got. */
function paintRun(j) { const p = j.p || 0, b = $('.rn-p', dlg); if (b) { $('i', b).style.transform = `scaleX(${p})`; b.setAttribute('aria-valuenow', Math.round(p * 100)); $('[data-pc]', dlg).textContent = Math.round(p * 100); } veil?.set('open', p); }
RUN.on((now, was) => {
  const here = dlg.open && runOpen === now.k; if (job?.k === now.k) drawRunB();
  if (now.state === 'done' && was.state !== 'done') { AB.log('run_done', { k: now.k }); if (!here) toast('It’s ready.', ['Watch', () => { runOpen = now.k; drawRun(); }]); }
  if (here) now.state === was.state && now.cost === was.cost ? paintRun(now) : drawRun();
});
dlg.addEventListener('close', () => { if (runOpen && RUN.get(runOpen).state === 'ask') RUN.cancel(runOpen); runOpen = ''; dropVeil(); dlg.classList.remove('rn'); dlg.innerHTML = ''; });

/* ---------- Apps: what else Sloosh does, and the first thing to do in each ---------- */
const APPS = window.SLOOSH_APPS, appsIn = g => APPS.filter(a => a.group === g), out = (a, c = '') => `href="${a.url}" target="_blank" rel="noopener" data-act="app" data-k="${a.k}"${c ? ` class="${c}"` : ''}`;
const appPic = a => `<img src="media/apps/${a.k}.webp" alt="" loading="lazy" style="object-position:${a.at || '50% 50%'}">`;
const faces = () => ['claude', 'chatgpt', 'cursor', 'codex'].map(k => logo(k)).join('');
const appMenu = () => `<div class="am-s">${appsIn('start').map(a => `<a ${out(a, 'am-' + a.k)}>${a.k === 'warehouse' ? '<img src="img/cat-key.webp" alt="">' : `<i>${faces()}</i>`}<span><b>${esc(a.name)}</b>${esc(a.line)}</span></a>`).join('')}</div><div class="am-l">${appsIn('make').map(a => `<a ${out(a)}>${appPic(a)}<span><b>${esc(a.name)}${a.isNew ? '<em>New</em>' : ''}</b>${esc(a.line)}</span></a>`).join('')}</div><a class="am-all" href="#apps">${ic('next')}See all apps</a>`;
const startCard = a => `<article class="st-k st-${a.k}"><h2>${esc(a.name)}</h2><p>${esc(a.line)}</p>${a.k === 'warehouse' ? '<canvas data-crate role="img" aria-label="A logo, colours, type and a photo drop into a crate"></canvas>' : `<div class="st-f">${faces().replace(/<svg/g, '<span><svg').replace(/<\/svg>/g, '</svg></span>')}</div>`}<a ${out(a, 'sl-btn sl-btn--48' + (a.k === 'warehouse' ? ' ink' : ' paper'))}>${ic(a.k === 'warehouse' ? 'home' : 'link')}${esc(a.cta)}</a></article>`;
const appCard = a => `<a ${out(a, 'apc')}><div class="pic">${appPic(a)}</div><h3>${esc(a.name)}${a.isNew ? '<em>New</em>' : ''}</h3><p>${esc(a.line)}</p><span class="apc-f">${ic('send')}${esc(a.first)}</span></a>`;
const appStrip = () => `<section class="astrip"><div class="sec"><h2>Start with anything</h2><a class="sl-btn" href="#apps">${ic('next')}All apps</a></div><div class="row-x">${[...appsIn('make')].map(a => `<a ${out(a, 'asc')}><div class="pic">${appPic(a)}</div><b>${esc(a.name)}</b><span>${esc(a.first)}</span></a>`).join('')}</div></section>`;
function apps() {
  main.innerHTML = `<div class="head apps-h"><h1>Apps</h1></div><div class="starts">${appsIn('start').map(startCard).join('')}</div>
    <section class="asec"><div class="sec"><h2>Make something</h2></div><div class="apg">${appsIn('make').map(appCard).join('')}</div></section>
    <section class="asec"><div class="sec"><h2>One quick job</h2></div><div class="tls">${appsIn('tool').map(a => `<a ${out(a)}>${appPic(a)}<b>${esc(a.name)}</b></a>`).join('')}</div></section>
    ${shelf('lessons', 'Prompt sheets', lessons.map(l => `<a class="ac" href="#lesson-${l.k}"><div class="pic ac-p"><img src="media/${l.cover}.webp" alt="" loading="lazy"></div><h3>${esc(l.name)}</h3></a>`).join(''), `<a class="sl-btn" href="#learn">${ic('next')}See all</a>`)}${foot()}`; wake(main); mint(main);
}

/* ---------- plans: say what you'll make, and the plan picks itself. Every way in lands here ---------- */
let yearly = false, pickedPlan = '', want = { films: 6, pics: 40 }, short_ = 0;
const usd = v => '$' + (Number.isInteger(v) ? v : v.toFixed(2)), needs = () => Math.ceil(want.films * 5 * PLANS.rate.kling + want.pics * PLANS.rate.picture);
const fit = () => PLANS.plans.find(p => p.credits >= needs()) || PLANS.plans.at(-1);
function money(p) {
  const s = onSale(); if (yearly && p.year) { const y = s ? p.yearSale : p.year; return { big: usd(y / 12), per: 'a month', sub: `${usd(y)} for ${s ? 'your first year' : 'the year'}` }; }
  return s && p.first ? { big: usd(p.first), per: 'your first month', sub: `Then ${usd(p.month)} a month` } : { big: usd(p.month), per: 'a month', sub: 'Billed monthly' };
}
const SMALL = ['clay-1', 'popup-2', 'anime-1', 'chalk-2', 'freeze-1', 'clay-3', 'dancer-1', 'popup-4', 'chalk-4', 'anime-3', 'dancer-3', 'freeze-3'];
function plansPage() {
  AB.log('plans_open', { need: short_ }); if (short_) { want = { films: Math.max(want.films, Math.ceil(short_ / 19)), pics: want.pics }; }
  main.innerHTML = `<div class="plx"><section class="pl-a"><h1>What will you make?</h1><label for="pf"><span>Films a month</span><output data-of></output></label><input id="pf" type="range" min="0" max="50" step="1" value="${want.films}"><label for="pp"><span>Pictures a month</span><output data-op></output></label><input id="pp" type="range" min="0" max="400" step="5" value="${want.pics}"><div class="pile"><canvas data-pile aria-hidden="true"></canvas><p><b data-roll></b>credits a month</p></div></section><section class="pl-b" data-theme="yellow" data-best aria-live="polite"></section></div>
    <div class="pl-h"><div class="seg" role="group" aria-label="Billing"><button type="button" data-act="bill" data-v="">Monthly</button><button type="button" data-act="bill" data-v="1">Yearly</button></div></div>
    <div class="pls" role="group" aria-label="Plans" data-pls></div>
    <ul class="inc"><li>${ic('play')}Every model</li><li>${ic('link')}Works in your agent</li><li>${ic('coin')}Publish and earn coins</li><li>${ic('plus')}Top up any time</li></ul>${foot()}`;
  $$('.pl-a input', main).forEach(i => i.addEventListener('input', () => { want = { films: +$('#pf').value, pics: +$('#pp').value }; pickedPlan = ''; drawPlans(); })); drawPlans(); things().then(() => { const c = $('[data-pile]', main); if (c) { window.Pile(c); drawPlans(); } });
}
/* digits that roll into place, each on its own reel */
function odo(el, n) {
  const s = n.toLocaleString('en-US'); if (el.childElementCount !== s.length) el.innerHTML = [...s].map(d => /\d/.test(d) ? `<i>${Array.from({ length: 10 }, (_, k) => `<u>${k}</u>`).join('')}</i>` : `<i class="cm"><u>${d}</u></i>`).join('');
  [...s].forEach((d, i) => { if (/\d/.test(d)) el.children[i].style.setProperty('--d', d); }); el.setAttribute('aria-label', s);
}
function drawPlans() {
  const best = fit(), p = planOf(pickedPlan) || best, c = needs(), m = money(p), over = c > p.credits, mineIt = plan === p.k; $('[data-of]').textContent = want.films; $('[data-op]').textContent = want.pics;
  [['#pf', want.films / 50], ['#pp', want.pics / 400]].forEach(([q, v]) => $(q).style.setProperty('--v', v)); odo($('[data-roll]'), c); $('[data-pile]')._pile?.set(Math.ceil(c / 12));
  $('[data-best]').innerHTML = `<div class="pb-t"><h2>${p.name}</h2><p>${credit(p.credits.toLocaleString('en-US'))} a month${p.seats > 1 ? ', per seat' : ''}</p></div><div class="pb-m"><b>${m.big}</b><span>${m.per}</span></div><p class="pb-s">${m.sub}</p>
    <div class="pb-w" aria-hidden="true">${SMALL.slice(0, Math.max(1, Math.min(6, want.films || 1))).map((k, i) => `<img src="media/${k}.webp" alt="" style="--i:${i}">`).join('')}</div><p class="pb-n">${over ? `Plus ${(c - p.credits).toLocaleString('en-US')} more, about $${Math.ceil((c - p.credits) / PLANS.topUp)}` : ''}</p>${mineIt ? `<span class="sl-btn sl-btn--48 ink is-on">${ic('check')}This is your plan</span>` : `<a class="sl-btn sl-btn--48 ink" href="${SITE}/pricing" target="_blank" rel="noopener" data-act="checkout" data-k="${p.k}">${ic('send')}Get ${p.name}</a>`}`;
  $$('[data-act=bill]').forEach(b => b.setAttribute('aria-pressed', !!b.dataset.v === yearly));
  const html = q => { const m = money(q); return `<b>${q.name}</b><span class="pl-p">${m.big}<small>${m.per}</small></span>${credit(q.credits.toLocaleString('en-US'))}<small>${m.sub}</small><em>${plan === q.k ? 'Your plan' : q === best ? 'Fits you' : ''}</em>`; }, box = $('[data-pls]');
  if (!box.children.length) box.innerHTML = PLANS.plans.map(q => `<button class="pl" type="button" data-act="pick-plan" data-v="${q.k}"></button>`).join(''); [...box.children].forEach((b, i) => { b.innerHTML = html(PLANS.plans[i]); b.setAttribute('aria-pressed', PLANS.plans[i] === p); });
}
document.addEventListener('click', e => { const a = e.target.closest?.('a[href="#plans"]'); if (a) short_ = +a.dataset.need || 0; }, true);
const NAV = [['home', 'Spaces'], ['discover', 'Discover'], ['apps', 'Apps']];
const hide = () => $$('[popover]:popover-open').forEach(p => p.hidePopover());
function shell() {
  $('[data-nav]').innerHTML = '<i class="slide" aria-hidden="true"></i>' + NAV.map(([h, t]) => h === 'apps' ? `<button type="button" popovertarget="pop-apps" aria-haspopup="true" data-tab="apps">${nav(h)}<span>${t}</span>${ic('down')}</button>` : `<a href="#${h}" data-tab="${h}">${nav(h)}<span>${t}</span></a>`).join('');
  $('[data-tabs]').innerHTML = NAV.map(([h, t]) => `<a href="#${h}" data-tab="${h}">${nav(h)}${t}</a>`).join('');
  const c = $('[data-credits]'); c.innerHTML = `<span><span class="coin"><i></i></span>${plan === 'free' ? '<u class="mt"><i></i></u>' : `<b>${have()}</b>`}</span>${plan === 'free' ? '<em>Get Pro</em>' : ''}`; c.setAttribute('aria-label', plan === 'free' ? 'Your free credits. See plans' : `${have()} credits left. See plans`); c.hidden = plan === 'new'; $$('[data-new]').forEach(e => { e.hidden = plan !== 'new'; }); $('#pop-apps').innerHTML = appMenu();
  $('[data-menu]').innerHTML = `<button type="button" data-act="share">${ic('plus')}Share a Space</button><a href="#saved">${ic('save')}Saved<em>${saved.filter(find).length || ''}</em></a><a href="${SITE}/mcp" target="_blank" rel="noopener">${ic('link')}Connect your agent</a><button type="button" data-act="coins">${ic('coin')}How coins work</button><a href="#plans">${ic('gift')}Plans</a>`;
  $$('[data-plan-seg] button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === plan)); $$('[data-ver-seg] button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === AB.version)); mark();
}
function mark() {
  const h = nowHash || 'home', p = /^(apps|learn|lesson-)/.test(h) ? 'apps' : h === 'plans' ? 'plans' : h === 'discover' || /^model-/.test(h) || films.some(s => 'space-' + s.k === h) ? 'discover' : h === 'search' ? 'search' : 'home'; document.body.dataset.page = p; document.body.toggleAttribute('data-space', /^space-/.test(h)); let on;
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

function openShare(from = '') {
  let media = null;
  open(`<form class="form" novalidate>${hd('Share how you made it')}<div class="drop"><div data-drop><b>Add your picture or video</b></div><input type="file" id="sh-file" accept="image/*,video/*" aria-label="Your picture or video"></div>
    <label for="sh-name">Name</label><div class="sl-input"><input id="sh-name" maxlength="60" autocomplete="off"></div><label for="sh-prompt">Prompt</label><textarea class="area" id="sh-prompt" maxlength="8000"></textarea>
    <label for="sh-from">Started from</label><select class="area" id="sh-from">${picker(from, 'My own idea')}</select><p class="err" role="alert" hidden></p><div class="dfoot"><button class="sl-btn sl-btn--primary" type="submit">${ic('plus')}Share it</button><span class="quiet">Saved in this browser only.</span></div></form>`);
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
    mine = [s, ...mine]; seed = 0; homeChip = 'Recent picks'; delete kept.home; dlg.close(); toast('Shared. Only you can see it.'); location.hash = 'space-' + s.k;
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
  if (kept[h]) { main.replaceChildren(kept[h]); delete kept[h]; shown = h; document.title = 'Sloosh'; $$('.grid', main).forEach(lay); wake(main); $$('[data-end]', main).forEach(e => e._more && tail.observe(e)); $('[data-show]')?._wake?.(); wakeBench(main); if (h === 'home') trail = keysOf([...homeList(), ...[]].map(asTile)); return; }
  const [, kind, key] = h.match(/^(space|lesson|kind|by|model)-(.+)$/) || [];
  if (kind === 'space') { const m = key.match(/^(.+?)(?:-shot(\d+))?$/), s = find(m[1]); if (s) { document.title = s.name + ' · Sloosh'; return space(s, +m[2]); } }
  document.title = 'Sloosh';
  if (kind === 'lesson') { const l = lessons.find(x => x.k === key); if (l) return lesson(l); }
  const pickBy = (f, t) => { const l = spaces.filter(s => f(s).some(v => v && slug(v) === key)); if (l.length) list(f(l[0]).find(v => slug(v) === key), l); return !!l.length; };
  if (h === 'kind-from-x') return list('From X', posts(), '', `<div class="head xh"><div><h1>Seen on X</h1><p>Someone made it. Someone else shows you how.</p></div><button class="sl-btn sl-btn--primary sl-btn--48" type="button" data-act="add-post">${ic('plus')}Add a post</button></div>`);
  if (kind === 'kind' && pickBy(s => s.kinds)) { if (key === 'techniques') { $('.head').insertAdjacentHTML('afterend', bench()); wakeBench(main); } return; }
  if (kind === 'by') { const k = makers().find(k => slug(k) === key); if (k) return maker(k); }
  if (kind === 'model') { const m = [...VM, ...PM].find(m => slug(m.name) === key), l = [...films, ...spaces].filter(s => s.model && slug(s.model) === key); if (m || l.length) return modelPage(m, m?.name || l[0].model, l); }
  if (h === 'search') return search(); if (h === 'discover') { shown = h; return discover(); } if (h === 'learn') return learn(); if (h === 'apps') return apps(); if (h === 'plans') return plansPage(); if (/^drop(-|$)/.test(h)) return drop(h.slice(5));
  if (h === 'saved') return list('Saved', saved.map(find).filter(Boolean), nil('Save a Space and it waits here.', browse));
  if (h !== 'home' && h) { list('Not here', [], nil('That page isn’t here.', browse)); return; }
  shown = 'home'; home();
}
const rank = h => NAV.findIndex(v => v[0] === (h === 'learn' ? 'apps' : h));
/* The test only counts people who arrive at the front door. */
const landing = () => AB.version === 'b' ? 'discover' : 'home';
async function go() {
  let h = decodeURIComponent(location.hash.slice(1)); if (!h) { h = landing(); AB.once('exposure', { isNew: AB.isNew && plan === 'new' }); }
  const from = nowHash; if (from !== null) places.set(from, lastY);
  const back = !viaClick && places.has(h), y = back ? places.get(h) : 0, el = clicked, mouse = viaClick === 'pointer' || (back && viaClick === false); clicked = null; viaClick = false; nowHash = h;
  const swap = () => { render(h); scrollTo({ top: y, behavior: 'instant' }); }, after = () => { if (from !== null && !keepFocus) main.focus({ preventScroll: true }); keepFocus = false; };
  if (from === null || !document.startViewTransition || calm.matches || !mouse || h === 'search' || from === 'search') { swap(); after(); return; }
  const src = el?.querySelector('.pic') || (/^space-/.test(from) && !/^space-/.test(h) ? $('[data-vt]') : null); if (src) src.style.viewTransitionName = 'piece';
  const a = rank(from), z = rank(h); document.documentElement.dataset.vt = src ? 'piece' : a >= 0 && z >= 0 && a !== z ? z > a ? 'right' : 'left' : 'fade';
  const vt = document.startViewTransition(() => {
    if (src) src.style.viewTransitionName = ''; swap();
    const k = (el ? h : from).replace(/^space-/, '').replace(/-shot\d+$/, ''), to = src && (el ? $(`[data-vt="${CSS.escape(k)}"]`, main) : $(`.tile a[data-piece="${CSS.escape(k)}"] .pic`, main)); if (to) { to.style.viewTransitionName = 'piece'; vt.finished.finally(() => { to.style.viewTransitionName = ''; }); }
  });
  vt.updateCallbackDone.then(after).catch(() => {}); vt.ready.catch(() => {});
}
addEventListener('scroll', () => { lastY = scrollY; }, { passive: true });
addEventListener('hashchange', go); history.scrollRestoration = 'manual';
function step(d) { const k = (nowHash.match(/^space-(.+?)(?:-shot\d+)?$/) || [])[1]; if (!k) return; const i = trail.indexOf(k); viaClick = 'key'; location.replace('#space-' + trail[(i + d + trail.length) % trail.length]); }

/* ---------- clicks and keys ---------- */
const ACT = {
  copy: async b => { if ((await recipes(), 1) && await copy(ask(find(b.dataset.k)), `Copied. Paste it in ${(a => a.k === 'any' ? 'your agent' : a.name)(agentOf(find(b.dataset.k)))}.`)) { ticked(b); AB.log('handoff', { k: b.dataset.k, agent: 'copy' }); } },
  go: handOff, agent: b => { if (job?.agent) job.agent = b.dataset.v; else store.set('agent', b.dataset.v); picks.hidePopover(); dock(job, true); $('[data-go]', dockEl).focus({ preventScroll: true }); },
  key: b => { if (b.dataset.t !== undefined) reel?.seek(+b.dataset.t + .03); else line2?.pick(+b.dataset.v); },
  recipe: b => { const o = b.getAttribute('aria-expanded') !== 'true', x = $('.rx-b'); b.setAttribute('aria-expanded', o); x.classList.toggle('open', o); x.firstElementChild.inert = !o; },
  mix: b => { const k = b.dataset.v, was = picked.includes(k); picked = was ? picked.filter(v => v !== k) : [...picked, k]; window.Sloosh?.sound?.play?.(was ? 'off' : 'on', 'd'); b.closest('[data-bench]')._mix.draw(was ? 0 : picked.length - 1); },
  clip: b => b.closest('[data-bench]')._mix.show(+b.dataset.v), sheet: () => copy(sheet, 'Shot sheet copied.'),
  close: () => dlg.close(), share: b => openShare(b.dataset.from), run: b => openRun(b.dataset.k || job?.k), make: b => startRun(b.dataset.k), refine: b => refine(b.dataset.k), again: b => { RUN.ask(b.dataset.k, runOf(find(b.dataset.k))); },
  bill: b => { yearly = !!b.dataset.v; drawPlans(); }, 'pick-plan': b => { pickedPlan = b.dataset.v; drawPlans(); AB.log('plan_pick', { plan: pickedPlan }); }, checkout: b => AB.log('checkout_click', { plan: b.dataset.k }), app: b => AB.log('app_open', { app: b.dataset.k }), signup: b => { AB.log('signup_click'); if (b.dataset.k) store.set('wait', b.dataset.k); },
  'drop-tab': b => { if (dropTab === b.dataset.v) return; dropTab = b.dataset.v; $('[data-ball]', main)?._ball?.push(9); drawHome(); },
  ver: b => { AB.set(b.dataset.v); delete kept.home; shell(); const to = landing(); if (nowHash === to && to === 'home') { shown = null; render('home'); } else location.hash = to; },
  'add-post': openPost, unpost: b => { myPosts = myPosts.filter(s => s.k !== b.dataset.k); store.set('posts', myPosts); location.hash = 'kind-from-x'; toast('Removed.'); },
  plan: b => { delete kept.home; plan = b.dataset.v; store.set('plan', plan); shell(); if (nowHash === 'home') { shown = null; render('home'); } else if (nowHash === 'plans') plansPage(); else dock(); const w = store.get('wait', ''); if (w && plan !== 'new') { store.set('wait', ''); openRun(w); } },
  'home-chip': b => { homeChip = b.dataset.v; seed = 0; press(b); drawHome(); }, shuffle: () => { seed = 1 + Math.floor(Math.random() * 1e6); drawHome(); },
  coins: openCoins,
  clear: () => { q.value = ''; search(); q.focus(); }, find: () => { keepFocus = true; if (nowHash !== 'search') location.hash = 'search'; setTimeout(() => q.focus(), 60); },
  to: b => $(`[data-sec="${b.dataset.v}"]`).scrollIntoView({ behavior: calm.matches ? 'instant' : 'smooth' }), side: b => { const r = $('.row-x', b.closest('section')); r.scrollBy({ left: +b.dataset.v * r.clientWidth * .8, behavior: calm.matches ? 'instant' : 'smooth' }); },
  'no-sale': () => { store.set('sale', 'off'); $('.sale').hidden = true; $('.mark').focus({ preventScroll: true }); },
  news: b => readNews(+b.dataset.n), step: b => step(+b.dataset.v),
  example: b => { $$('.strip.pics button').forEach(o => o.setAttribute('aria-current', o === b)); $('.open').style.setProperty('--r', b.dataset.r); const v = $('[data-film]'); if (v) { v._whole = false; v.dataset.src = v.src = `media/${b.dataset.v}.mp4`; reel.use(b.dataset.v); v.poster = `media/${b.dataset.v}.webp`; v.play().catch(() => {}); } else $('.media img').src = `media/${b.dataset.v}.webp`; },
  'lesson-step': b => showStep(lessons.find(l => 'lesson-' + l.k === nowHash), +b.dataset.v),
  remove: b => { const old = mine, k = b.dataset.k; mine = mine.filter(s => s.k !== k); delete kept.home; store.set('mine', mine); viaClick = 'key'; location.hash = 'home'; toast('Removed.', ['Undo', () => { mine = old; store.set('mine', mine); location.hash = 'space-' + k; }]); },
  save: b => { const k = b.dataset.k, next = saved.includes(k) ? saved.filter(v => v !== k) : [k, ...saved]; if (!store.set('saved', next)) return toast('This browser won’t let us save it.'); saved = next; b.outerHTML = saveB(k); $(`[data-act="save"][data-k="${CSS.escape(k)}"]`).classList.add('pop1'); $(`[data-act="save"][data-k="${CSS.escape(k)}"]`).focus({ preventScroll: true }); shell(); }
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
  if (b.closest('[popover]') && !/^(plan|ver)$/.test(b.dataset.act)) hide(); ACT[b.dataset.act](b, e);
});
dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
let typeT; q.addEventListener('input', () => { clearTimeout(typeT); typeT = setTimeout(() => { if (nowHash !== 'search') { keepFocus = true; location.hash = 'search'; } else { scrollTo({ top: 0, behavior: 'instant' }); search(); } }, 90); });
q.addEventListener('keydown', e => { if (e.key === 'Escape') { if (q.value) { q.value = ''; q.dispatchEvent(new Event('input')); } else q.blur(); } if (e.key === 'Enter') $('[data-feed] a')?.focus(); });
document.addEventListener('keydown', e => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('[data-go][role=button]')) { e.preventDefault(); return handOff(); }
  if (e.metaKey || e.ctrlKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || dlg.open || picks.matches(':popover-open') || e.target.getAttribute?.('role') === 'slider') return;
  if (e.key === '/') { e.preventDefault(); if ($('.find').offsetWidth) q.focus(); else ACT.find(); }
  if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1);
});

/* ---------- the holiday strip: the one real offer, drawn in squares and line icons ---------- */
const LINES = ['<path d="M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7C8 7 7 3 9.500 3S12 7 12 7s0-4 2.500-4S16 7 12 7z"/>', '<path d="m12 3 2.700 5.700 6.300.8-4.600 4.300 1.200 6.200L12 17l-5.600 3 1.200-6.200L3 9.500l6.300-.8z"/>', '<circle cx="12" cy="14" r="7"/><path d="M10 7V4.500h4V7M5.500 13l3 2 3.500-2 3.500 2 3-2"/>', '<path d="M12 2.500v19M3.800 7.200l16.400 9.600M20.200 7.200 3.800 16.800M9.500 4.500 12 7l2.500-2.500M9.500 19.500 12 17l2.500 2.500"/>', '<path d="M12 3 7 9.500h2.500L5.500 15h13l-4-5.500H17zM12 15v6"/>'];
function sale() { if (onSale() && store.get('sale', '') !== 'off') $('.sale').hidden = false; }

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
$$('.top~[popover]:not(#pop-agent)').forEach(p => p.addEventListener('beforetoggle', e => { if (e.newState === 'open') p.style.top = $('.top').getBoundingClientRect().bottom + 2 + 'px'; if (p.id === 'pop-apps') p.style.left = Math.max(12, Math.min(innerWidth - p.offsetWidth - 12, $('.links [data-tab=apps]').getBoundingClientRect().left - 12)) + 'px'; }));
/* The next picture is fetched as soon as a pointer rests on it, so opening never waits. */
document.addEventListener('pointerover', e => { const a = e.target.closest?.('a[data-piece]'); if (!a || a._got) return; a._got = 1; const s = find(a.dataset.piece); if (s?.out[0]) new Image().src = `media/${s.out[0]}.webp`; }, { passive: true });
addEventListener('resize', () => place($('.links [aria-current]')));
sale(); shell(); go().then(intro).catch(() => {}).finally(() => { (window.requestIdleCallback || setTimeout)(() => { recipes(); coinParts(); need('sloosh-sounds.js'); }); document.documentElement.classList.add('up'); const c = $('.jn'); if (c?._in) { c._t = 0; gleam(c); } });
})();

