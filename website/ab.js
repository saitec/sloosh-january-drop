/* Which front page a visitor gets, and a record of what they did with it. Runs before anything is drawn, so nothing flickers.
   a: one idea at a time, then the feed. b: Explore, a big card that moves along, then shelves.
   Half and half, and a visitor always gets the same one. ?v=a or ?v=b forces one, before the # or after it (#home?v=b), and nothing in that tab is ever counted.
   Nothing leaves this browser until window.SLOOSH_CONFIG = { send: event => … } is set above this script. */
(() => {
  const V = ['a', 'b'], NAME = { a: 'One idea', b: 'Explore' }, TEST = 'home-explore-2027-01', K = 'sloosh-ab', root = document.documentElement, url = new URLSearchParams(location.search);
  const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
  const tab = (k, v) => { try { return v === undefined ? sessionStorage.getItem(k) : sessionStorage.setItem(k, v); } catch { return null; } };
  /* FNV-1a, then mixed: the same id always lands in the same half */
  const hash = s => { let h = 0x811c9dc5; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 0x01000193); h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); return (h ^ h >>> 16) >>> 0; };
  let me = read(K, null); if (!me?.id) me = { id: crypto.randomUUID?.() || Math.random().toString(36).slice(2) + Date.now().toString(36) };
  let visit = tab(K); if (!visit) tab(K, visit = Date.now().toString(36) + Math.random().toString(36).slice(2, 6));
  me.first ||= visit; write(K, me);
  /* asked for in the address, picked on the preview switch in this tab, or stamped on the page by whoever put it up */
  const inHash = () => new URLSearchParams(location.hash.split('?')[1] || '').get('v'), asked = [url.get('v'), inHash(), tab(K + '-pick'), root.dataset.v].find(v => V.includes(v)), preview = root.hasAttribute('data-preview');
  let forced = !!asked, late = false, version = asked || V[hash(TEST + ':' + me.id) % 2]; root.dataset.v = version;
  const keep = () => { forced = true; tab(K + '-pick', version); }; if (V.includes(url.get('v')) || V.includes(inHash())) keep(); /* it holds for the whole tab, reloads too */

  /* ---- writing things down ---- */
  /* fresh: what this tab has not saved yet. Saving adds to what is there, so two tabs never write over each other. mem is for a browser that won't keep anything. */
  const LOG = K + '-log', fresh = [], posed = [], seen = new Set(), cfg = window.SLOOSH_CONFIG || {}; let mem = [], later;
  /* what a made-up person does is kept in memory only, like everything else of theirs */
  const saved = () => read(LOG, mem), all = () => [...saved(), ...posed, ...fresh], save = () => { clearTimeout(later); if (pretend()) posed.push(...fresh.splice(0)); if (fresh.length) write(LOG, mem = [...saved(), ...fresh.splice(0)].slice(-600)); };
  /* the preview, and a made-up person (?as=), are looked at by us and not by customers. Once made up, the tab stays made up. */
  const pretend = () => { if (/[?&](as|credits|free|items)=/.test(location.hash)) tab(K + '-mock', '1'); return tab(K + '-mock') === '1' || /[?&](as|credits|free|items)=/.test(location.hash); };
  const log = (name, more = {}) => {
    const e = { test: TEST, name, version, forced: forced || preview || pretend(), visitor: me.id, visit, t: Date.now(), ...more }; fresh.push(e);
    clearTimeout(later); later = setTimeout(save, 400); try { cfg.send?.(e); } catch {} return e;
  };
  addEventListener('pagehide', save);
  const plain = () => /^#?(home)?(\?|$)/.test(location.hash), drawn = () => version === 'a' || !!document.querySelector('#explore:not([hidden]) [data-explore]');
  const shown = f => document.hidden ? document.addEventListener('visibilitychange', f, { once: true }) : f();
  /* assigned: they came to the plain front page. Said at the same early moment for both, before either is drawn, so a version that loses people while it loads can be seen to. */
  function assigned() { if (!seen.has('assigned') && plain()) shown(() => { if (!seen.has('assigned') && plain()) { seen.add('assigned'); log('assigned'); } }); }
  /* exposure: they really saw it. The plain address, in a tab that is showing, with Explore drawn when Explore is theirs.
     js/main.js says once('exposure') on every visit home and js/home-explore.js when it has drawn. Whichever comes too early does nothing. */
  function exposed() { if (!seen.has('exposure') && !late && plain() && drawn()) shown(() => { if (!seen.has('exposure') && !late && plain() && drawn()) { assigned(); seen.add('exposure'); log('exposure'); } }); }
  const once = (name, more) => { if (name === 'exposure') return exposed(); if (!seen.has(name)) { seen.add(name); log(name, more); } };
  /* The answer, from any list of these events: of the visitors who saw each one, how many got as far as each step. started is "made a first thing".
     A tab with anything forced in it is left out whole, and so is a visitor who was late once: they have seen both. If saw is much lower than assigned in one version only, that version is slow and its rate flatters it. */
  const STEPS = ['make', 'signed_in', 'started', 'opened'];
  const compare = (events = all()) => { const out = new Set(events.filter(e => e.forced).map(e => e.visit)), real = events.filter(e => e.test === TEST && !e.forced && !(e.visit && out.has(e.visit))), slow = new Set(real.filter(e => e.name === 'late').map(e => e.visitor)); return Object.fromEntries(V.map(v => {
    const l = real.filter(e => e.version === v), saw = new Map(); l.forEach(e => e.name === 'exposure' && !slow.has(e.visitor) && !saw.has(e.visitor) && saw.set(e.visitor, e.t));
    const got = n => new Set(l.filter(e => e.name === n && saw.has(e.visitor) && e.t >= saw.get(e.visitor)).map(e => e.visitor)).size;
    return [v, { name: NAME[v], assigned: new Set(l.filter(e => e.name === 'assigned').map(e => e.visitor)).size, saw: saw.size, ...Object.fromEntries(STEPS.map(n => [n, got(n)])), rate: saw.size ? got('started') / saw.size : 0 }];
  })); };

  /* Changes the version on the spot. js/home.js answers 'sloosh:ab' with preventDefault() once it has swapped; if nobody answers, the page loads again. */
  const swap = v => { version = v; root.dataset.v = v; paint(); return dispatchEvent(new CustomEvent('sloosh:ab', { detail: v, cancelable: true })); };
  function set(v) {
    if (!V.includes(v)) return; if (v === version) return keep(); version = v; keep(); /* asking for the one you already have still makes it a forced one */
    if (url.has('v') || inHash()) { const u = new URL(location.href); if (url.has('v')) u.searchParams.set('v', v); u.hash = u.hash.replace(/([?&]v=)[ab]\b/, '$1' + v); history.replaceState(history.state, '', u); }
    if (swap(v)) location.reload();
  }
  addEventListener('hashchange', () => { pretend(); if (inHash()) set(inHash()); assigned(); wait(); }); pretend(); assigned();
  window.AB = { get version() { return version; }, get forced() { return forced; }, get exposed() { return seen.has('exposure'); }, get late() { return late; }, isNew: me.first === visit, set, hash, TEST, log, once, compare, all, clear: () => { fresh.length = posed.length = 0; write(LOG, mem = []); } };

  /* ---- what it draws ---- */
  const css = document.createElement('style');
  /* The markup is version a. For an Explore visitor it stays unseen until Explore is there, and Explore's files are fetched at once.
     After two seconds they get version a instead, for as long as this page is open: nobody has a page swapped under their hands. They are not counted. */
  if (version === 'b') {
    const at = new URL('.', document.currentScript?.src || location.href), ahead = (rel, href, as) => document.head.append(Object.assign(document.createElement('link'), { rel, href: new URL(href, at).href }, as && { as }));
    ahead('modulepreload', 'js/home-explore.js'); ahead('modulepreload', 'data/shelves.js'); if (plain()) ahead('preload', 'home-explore.css', 'style');
  }
  function wait() {
    if (version !== 'b' || !plain() || root.dataset.abWait !== undefined || document.querySelector('#explore')) return; root.dataset.abWait = '';
    setTimeout(() => { if (root.dataset.abWait === undefined) return; if (!forced && version === 'b' && plain()) { log('late'); late = true; swap('a'); } delete root.dataset.abWait; }, 2000);
  }
  wait();
  css.textContent = `:root[data-ab-wait] #home>:not(#explore){visibility:hidden}
.ab-switch{position:fixed;left:12px;bottom:calc(12px + var(--tabs,0px));z-index:19;display:flex;padding:3px;border-radius:13px;background:var(--popover);box-shadow:0 0 0 1px var(--border)}
.ab-switch button{position:relative;height:30px;padding:0 11px;border:0;border-radius:10px;background:none;color:var(--muted-foreground);font:650 13px/1 var(--font-sans);cursor:pointer}
.ab-switch button::after{content:"";position:absolute;inset:-7px 0}
.ab-switch [aria-pressed=true]{background:var(--secondary);color:var(--foreground)}
.ab-switch button:focus-visible{outline:3px solid var(--ring);outline-offset:0}
@media(hover:hover){.ab-switch button:hover{color:var(--foreground)}}
:root:not([data-page=home]) .ab-switch{display:none}
@media(min-width:861px){:root[data-v=a] .ab-switch{bottom:76px}} /* above the row of words */
/* on a phone version a's buttons stand right there, so it waits for the first scroll */
@media(max-width:860px){:root[data-v=a]:not([data-stuck]) .ab-switch{display:none}}`;
  document.head.append(css);
  let box; const paint = () => box?.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === version));
  if (preview) { const put = () => {
    box = document.createElement('div'); box.className = 'ab-switch'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'Preview: which front page');
    box.innerHTML = V.map(v => `<button type="button" data-v="${v}">${NAME[v]}</button>`).join(''); box.addEventListener('click', e => { const b = e.target.closest('button'); if (b) set(b.dataset.v); }); document.body.append(box); paint();
  }; document.body ? put() : addEventListener('DOMContentLoaded', put); }
})();
