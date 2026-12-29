#!/usr/bin/env node
/* The numbers behind the home page test. No packages.
     node tools/ab.cjs size [weekly new visitors]    how many people each version needs
     node tools/ab.cjs read events.json              reads events from the site and says what they show
     node tools/ab.cjs check                         proves the maths on made-up data: same rates, different rates, a broken split */
const fs = require('fs'), V = ['a', 'b', 'c'];
const erf = x => { const t = 1 / (1 + .3275911 * Math.abs(x)), y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - .284496736) * t + .254829592) * t * Math.exp(-x * x); return x < 0 ? -y : y; };
const cdf = z => .5 * (1 + erf(z / Math.SQRT2)), inv = p => { let a = -8, b = 8; for (let i = 0; i < 80; i++) { const m = (a + b) / 2; cdf(m) < p ? a = m : b = m; } return a; };
/* two comparisons share a 5% error rate; planned at the stricter 2.5%, 80% chance of seeing a real lift */
const need = (p, q, alpha = .025, power = .8) => { const za = inv(1 - alpha / 2), zb = inv(power), m = (p + q) / 2; return Math.ceil((za * Math.sqrt(2 * m * (1 - m)) + zb * Math.sqrt(p * (1 - p) + q * (1 - q))) ** 2 / (q - p) ** 2); };
const two = (x1, n1, x2, n2) => { const p1 = x1 / n1, p2 = x2 / n2, m = (x1 + x2) / (n1 + n2), se = Math.sqrt(m * (1 - m) * (1 / n1 + 1 / n2)), z = se ? (p2 - p1) / se : 0, s = Math.sqrt(p1 * (1 - p1) / n1 + p2 * (1 - p2) / n2), w = inv(1 - .025 / 2); return { lift: p2 - p1, p: 2 * (1 - cdf(Math.abs(z))), lo: p2 - p1 - w * s, hi: p2 - p1 + w * s }; };
const split = n => { const t = n.reduce((a, b) => a + b), e = t / n.length; return Math.exp(-n.reduce((a, x) => a + (x - e) ** 2 / e, 0) / 2); }; // chi-square, 2 degrees of freedom
const MADE = ['run_start', 'handoff'];
function count(ev) {
  const seen = new Map(); [...ev].filter(e => !e.forced).sort((a, b) => a.t - b.t).forEach(e => { let v = seen.get(e.visitor); if (e.name === 'exposure' && !v && e.isNew !== false) seen.set(e.visitor, v = { v: e.version, visit: e.visit, made: false, up: false }); if (!v || e.visit !== v.visit) return; if (MADE.includes(e.name)) v.made = true; if (e.name === 'signup_click') v.up = true; });
  return V.map(v => { const l = [...seen.values()].filter(x => x.v === v); return { v, n: l.length, made: l.filter(x => x.made).length, up: l.filter(x => x.up).length }; });
}
const pct = x => (x * 100).toFixed(1) + '%';
function read(r, say = console.log) {
  const [a, b, c] = r; r.forEach(x => say(`${x.v.toUpperCase()}  ${x.n} people  ${x.made} made something (${x.n ? pct(x.made / x.n) : '-'})  ${x.up} went to sign up`)); if (r.some(x => !x.n)) { say('Not enough people yet.'); return 'wait'; }
  const s = split(r.map(x => x.n)); if (s < .001) { say(`Stop. The split isn't even (p ${s.toExponential(1)}). Fix that before reading anything else.`); return 'split'; }
  const t = [['B', two(a.made, a.n, b.made, b.n)], ['C', two(a.made, a.n, c.made, c.n)]].sort((x, y) => x[1].p - y[1].p); let open = true, win = '';
  t.forEach(([k, x], i) => { open = open && x.p < .05 / (2 - i); if (open && x.lift > 0 && !win) win = k; say(`${k} against A  ${x.lift >= 0 ? '+' : ''}${(x.lift * 100).toFixed(1)} points, likely ${(x.lo * 100).toFixed(1)} to ${(x.hi * 100).toFixed(1)}  p ${x.p.toFixed(4)}  ${open ? 'holds up' : 'could be chance'}`); });
  say(win ? `${win} beat A.` : 'No version beat A. Keep A.'); return win || 'none';
}
const [, , cmd, arg] = process.argv;
if (cmd === 'size') { console.log("today's rate  lift to  people per version  all three" + (arg ? '  weeks' : '')); [[.05, .06], [.05, .07], [.1, .12], [.1, .13], [.2, .23], [.2, .25]].forEach(([p, q]) => { const n = need(p, q); console.log(`${pct(p).padEnd(14)}${pct(q).padEnd(9)}${String(n).padEnd(20)}${String(n * 3).padEnd(9)}${arg ? '  ' + Math.max(2, Math.ceil(n * 3 / arg)) : ''}`); }); }
else if (cmd === 'read') read(count(JSON.parse(fs.readFileSync(arg, 'utf8'))));
else if (cmd === 'check') {
  const quiet = () => {}, draw = (n, p) => { let x = 0; for (let i = 0; i < n; i++) x += Math.random() < p; return x; }, sim = (pa, pb, pc, n, times = 1500) => { let w = { B: 0, C: 0, none: 0 }; for (let i = 0; i < times; i++) w[read([['a', pa], ['b', pb], ['c', pc]].map(([v, p]) => ({ v, n, made: draw(n, p), up: 0 })), quiet)]++; return w; }, n = need(.1, .13);
  const same = sim(.1, .1, .1, n), real = sim(.1, .13, .1, n), ok = (t, v) => { console.log(v ? 'ok  ' : 'BAD ', t); if (!v) process.exitCode = 1; };
  ok(`no real difference: a false winner ${pct((same.B + same.C) / 1500)} of the time (5% at most, one way 2.5%)`, (same.B + same.C) / 1500 < .05); ok(`B really is better: found ${pct(real.B / 1500)} of the time (planned for 80%)`, real.B / 1500 > .75);
  ok('an uneven split is caught', read([{ v: 'a', n: 5000, made: 500, up: 0 }, { v: 'b', n: 4500, made: 500, up: 0 }, { v: 'c', n: 5000, made: 500, up: 0 }], quiet) === 'split');
  const w = { window: {}, localStorage: { getItem: () => null, setItem() {} }, sessionStorage: { getItem: () => null, setItem() {} }, location: { search: '' }, crypto, addEventListener() {}, document: { documentElement: { dataset: {} } }, URLSearchParams, setTimeout, clearTimeout }; const vm = require('vm'); vm.createContext(w); vm.runInContext(fs.readFileSync(require('path').join(__dirname, '../site/ab.js'), 'utf8'), w);
  const c3 = [0, 0, 0]; for (let i = 0; i < 90000; i++) c3[w.window.AB.hash('home-2027-01:' + crypto.randomUUID()) % 3]++; ok(`90,000 ids split ${c3.join(' / ')}`, split(c3) > .001);
} else console.log('size, read or check');
