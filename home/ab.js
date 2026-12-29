/* Which front door a visitor gets, and a record of what they did with it. Runs before anything is drawn, so nothing flickers.
   ?v=a the feed first, ?v=b what the models can do first, ?v=c the apps first. A ?v= visit is marked forced and never counts.
   Nothing leaves this browser until window.SLOOSH_CONFIG = { send: event => … } is set above this script. */
(() => {
  const V = ['a', 'b', 'c'], TEST = 'home-2027-01', K = 'sloosh-ab', url = new URLSearchParams(location.search);
  const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
  /* FNV-1a, then mixed: the same id always lands in the same third */
  const hash = s => { let h = 0x811c9dc5; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 0x01000193); h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); return (h ^ h >>> 16) >>> 0; };
  let me = read(K, null); if (!me?.id) { me = { id: (crypto.randomUUID?.() || Math.random().toString(36).slice(2) + Date.now().toString(36)) }; write(K, me); }
  const asked = url.get('v') || document.documentElement.dataset.door; let forced = V.includes(asked), version = forced ? asked : V[hash(TEST + ':' + me.id) % 3];
  let visit; try { visit = sessionStorage.getItem(K) || Date.now().toString(36) + Math.random().toString(36).slice(2, 6); sessionStorage.setItem(K, visit); } catch { visit = 'one'; }
  me.first ||= visit; write(K, me);
  const list = read(K + '-log', []), seen = new Set(), cfg = window.SLOOSH_CONFIG || {}; let later;
  const log = (name, more = {}) => {
    const e = { test: TEST, name, version, forced, visitor: me.id, visit, t: Date.now(), ...more }; list.push(e); if (list.length > 600) list.splice(0, list.length - 600);
    clearTimeout(later); later = setTimeout(() => write(K + '-log', list), 400); try { cfg.send?.(e); } catch {} return e;
  };
  addEventListener('pagehide', () => write(K + '-log', list));
  document.documentElement.dataset.v = version;
  window.AB = { get version() { return version; }, get forced() { return forced; }, isNew: me.first === visit, set: v => { version = v; forced = true; document.documentElement.dataset.v = v; }, hash, TEST, log, once: (name, more) => { if (!seen.has(name)) { seen.add(name); log(name, more); } }, all: () => [...list], clear: () => { list.length = 0; write(K + '-log', []); } };
})();
