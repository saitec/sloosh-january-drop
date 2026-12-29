/* Making something on Sloosh in one click. One job per Space; a job survives moving around the site.
     idle -> ask -> queued -> making -> done | failed        (ask -> idle on cancel, failed -> ask on another try)
   Everything that touches Sloosh is in `backend`: quote, start and watch. This one is a preview: it starts nothing, spends nothing
   and hands back the Space's own finished film. Swap it for the real calls and nothing else changes. */
(() => {
  const NEXT = { idle: ['ask'], ask: ['idle', 'queued'], queued: ['making', 'failed'], making: ['done', 'failed'], done: ['ask', 'idle'], failed: ['ask', 'idle'] };
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const backend = {
    preview: true,
    quote: async ({ model, secs, pictures, fee = 0 }) => { const r = window.SLOOSH_PLANS.rate; return fee + Math.ceil(pictures ? pictures * r.picture : secs * (/^Kling/.test(model) ? r.kling : r.second)); },
    start: async job => ({ id: 'preview-' + job.k + '-' + Date.now().toString(36) }),
    watch: async (id, on) => { await wait(900); on({ state: 'making', p: 0 }); const T = 7000, t0 = performance.now(); for (;;) { const p = Math.min(1, (performance.now() - t0) / T); on({ state: 'making', p }); if (p === 1) break; await wait(160); } on({ state: 'done' }); }
  };
  const jobs = new Map(), subs = new Set(), get = k => jobs.get(k) || { k, state: 'idle' };
  const put = (k, more) => { const was = get(k), now = { ...was, ...more }; if (more.state && more.state !== was.state && !NEXT[was.state].includes(more.state)) return false; jobs.set(k, now); subs.forEach(f => f(now, was)); return true; };
  window.RUN = {
    preview: backend.preview, get, on: f => { subs.add(f); return () => subs.delete(f); }, NEXT,
    busy: () => [...jobs.values()].filter(j => /queued|making/.test(j.state)),
    ask: async (k, what) => { if (!put(k, { state: 'ask', what, cost: null })) return; const cost = await backend.quote(what); if (get(k).state === 'ask') put(k, { cost }); },
    cancel: k => put(k, { state: 'idle' }),
    /* a second press finds the job already queued and does nothing, so nobody pays twice */
    start: async k => { const j = get(k); if (j.state !== 'ask' || j.cost == null || !put(k, { state: 'queued', p: 0, at: Date.now() })) return; try { const { id } = await backend.start(j); put(k, { id }); await backend.watch(id, u => put(k, u)); } catch { put(k, { state: 'failed' }); } },
    use: b => Object.assign(backend, b)
  };
})();
