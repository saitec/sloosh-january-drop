/* Light or dark, in one place: <html data-theme>. Runs before the stylesheets, so nothing flashes.
   First answer wins: ?theme= for this visit, what you picked in settings, what the page around us says, your computer. */
(() => {
  const K = 'sloosh8-look', r = document.documentElement, sys = matchMedia('(prefers-color-scheme:dark)'), ok = v => v === 'light' || v === 'dark' ? v : '';
  const read = () => { try { return JSON.parse(localStorage.getItem(K)) || {}; } catch { return {}; } };
  let asked = ok(new URLSearchParams(location.search).get('theme')), host = ok(r.dataset.theme), now = '';
  const go = () => {
    const was = now; now = asked || ok(read().theme) || host || (sys.matches ? 'dark' : 'light'); if (r.dataset.theme !== now) r.dataset.theme = now;
    const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = now === 'dark' ? '#0A0A0A' : '#FAFAFA';
    if (was && was !== now) dispatchEvent(new Event('sloosh:theme'));
  };
  /* somebody else changed the stamp. On the design system page that is its own light switch, which lasts until refresh(); anywhere else it is the page around us */
  new MutationObserver(() => { const t = ok(r.dataset.theme); if (t === now) return; if (r.dataset.page === 'system' && t) asked = t; else host = t; go(); }).observe(r, { attributes: true, attributeFilter: ['data-theme'] });
  sys.addEventListener('change', go); addEventListener('storage', e => e.key === K && go());
  window.THEME = { get now() { return now; }, get pick() { return ok(read().theme) || 'auto'; }, refresh: () => { asked = ''; go(); } }; go();
})();
