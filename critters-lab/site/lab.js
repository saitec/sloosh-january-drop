/* The lab page. The kit is critters.js and coin.js. This file only wires the buttons. */
(() => {
  const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)], of = el => el._critter;
  $$('[data-logo]').forEach(s => { s.setAttribute('fill', 'currentColor'); s.innerHTML = LOGOS[s.dataset.logo]; });
  $$('[data-c]').forEach(i => { i.innerHTML = Coin.both(+i.dataset.c); });
  Critter.mount();
  const click = (r = 'tap') => { try { Sloosh.sound.play(r, 'd'); } catch {} };

  /* the four, and their moods */
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, box = $('.moods'), stage = $('.stage'), names = { idle: 'Resting', hello: 'Hello', happy: 'Thrilled', wow: 'Wow', love: 'Love', paid: 'Paid', curious: 'Nosy', think: 'Thinking', wait: 'Waiting', sly: 'Sly', cross: 'Cross', oops: 'Oops', sad: 'Sad', dizzy: 'Dizzy', asleep: 'Asleep' };
  const four = $$('[data-hero]').map(el => { const c = Critter(el, { who: el.dataset.hero, box: 290, grab: true, handle: el.closest('figure'), onpoke: () => click() }); el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); c.poke(.4, -.3); click(); } }); return c; });
  box.innerHTML = Object.entries(names).map(([k, n]) => `<button type="button" role="radio" data-sound="tap" data-m="${k}" aria-checked="${k === 'idle'}" tabindex="${k === 'idle' ? 0 : -1}">${n}</button>`).join('');
  const mood = m => { $$('button', box).forEach(b => { const on = b.dataset.m === m; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; }); four.forEach((c, i) => setTimeout(() => c.set(m), i * 80)); };
  box.addEventListener('click', e => { const b = e.target.closest('button'); if (b) mood(b.dataset.m); });
  box.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); const l = $$('button', box), n = l[(l.indexOf(document.activeElement) + d + l.length) % l.length]; n.focus(); mood(n.dataset.m); });
  $('#ground').addEventListener('click', e => { const y = stage.dataset.ground !== 'yellow'; stage.dataset.ground = y ? 'yellow' : 'black'; e.target.textContent = y ? 'On black' : 'On yellow'; e.target.setAttribute('aria-pressed', y); four.forEach(c => c.be(c.who, y ? 'ink' : 'gold')); });

  /* the wall: the same eyes, close up, each saying one thing the product needs to say */
  const wall = $('.eyes'); wall.innerHTML = [['dot', 'wow', 'Your ad is ready'], ['box', 'love', 'Someone saved your Space'], ['star', 'paid', 'You earned coins'], ['tri', 'curious', 'What are we making?'], ['box', 'oops', 'That broke'], ['dot', 'sad', 'Out of credits'], ['tri', 'cross', 'Do not delete that'], ['star', 'asleep', 'Nothing to do']].map(([w, m, t]) => `<figure><canvas data-critter="${w}" data-mood="${m}" data-box="${m === 'oops' ? 200 : 164}" data-follow="off"></canvas><figcaption>${t}</figcaption></figure>`).join(''); Critter.mount(wall);
  /* fill up, wait a moment, start again */
  const full = of($('#fill')), pct = $('#pct'); let v = 0, rest = 0; const show = () => { full.fill(v / 100); pct.textContent = v + '%'; };
  if (calm) { v = 60; show(); } else setInterval(() => { if (!full.seen) return; if (v >= 100) { if (++rest === 1) full.set('happy'); if (rest > 11) { v = rest = 0; full.set('fill'); full.rig.level = 0; show(); } return; } v = Math.min(100, v + Math.ceil(Math.random() * 7)); show(); }, 220);

  /* the coin */
  const big = $('.big'), coin = Coin(big, { room: .62, lift: 440 }), sum = $('.sum'), pile = Coin.pile($('.pile'), { per: 10, spots: [0, -1, 1], onland: n => { sum.textContent = n; click(); } });
  big.addEventListener('coinface', e => $('.turn').classList.toggle('star', e.detail === 'sparkle')); pile.still(7);
  $('.acts').addEventListener('click', e => { const k = e.target.dataset.coin; if (k === 'turn') coin.spin(1); if (k === 'toss') coin.toss(); if (k === 'add') { if (pile.count >= 30) { pile.clear(); sum.textContent = 0; } pile.set(pile.count + 5); if (matchMedia('(prefers-reduced-motion: reduce)').matches) sum.textContent = pile.count; } });
  $('#swap').addEventListener('click', () => $('.inline').classList.toggle('over'));

  /* in the product */
  const acts = {
    hi: b => of($('canvas', b.closest('.s'))).set('hello', 1.5),
    link: b => { const s = b.closest('.s'), c = of($('canvas', s)), h = $('h3', s); if (s.classList.contains('going')) return; if (s.classList.contains('done')) { s.classList.remove('done'); h.textContent = 'Connect Claude'; b.textContent = 'Connect'; return c.set('idle'); } s.classList.add('going'); h.textContent = 'Connecting'; c.set('think'); setTimeout(() => { s.classList.replace('going', 'done'); h.textContent = 'Claude is connected'; b.textContent = 'Start again'; c.set('idle').set('happy', 2.4); }, 1600); },
    remix: b => of($('canvas', b.closest('.s'))).set('wow', 2.4),
    retry: b => { const s = b.closest('.s'), c = of($('canvas', s)), h = $('h3', s); if (b.disabled) return; b.disabled = true; h.textContent = 'Trying again'; c.set('orbit'); setTimeout(() => { b.disabled = false; h.textContent = 'That didn’t work'; c.set('sad').set('oops', 2.6); }, 2300); },
    news: b => { of($('canvas', b)).set('love', 2.4); const p = $('.plus', b); p.classList.remove('pop'); void p.offsetWidth; p.classList.add('pop'); click(); },
    ask: b => of($('canvas', b)).set('hello', 1.5)
  };
  document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b) acts[b.dataset.act](b); });
  /* Box reads the code as you type it */
  const code = $('#code'), boxes = $$('.digits kbd'), reader = of($('.mail canvas'));
  const read = () => { const v = code.value = code.value.replace(/\D/g, '').slice(0, 6), n = v.length; boxes.forEach((k, i) => { k.textContent = v[i] || ''; k.classList.toggle('at', i === Math.min(5, n)); }); if (document.activeElement === code && n < 6) { reader.mood !== 'idle' && reader.set('idle'); reader.look((Math.min(5, n) - 2.5) / 2.5, .8); } else reader.look(); if (n === 6) reader.set('happy', 2.3); };
  code.addEventListener('input', read); code.addEventListener('focus', read); code.addEventListener('blur', () => reader.look());
  /* fewer credits, heavier lids */
  const tank = $('#tank'), dot = of($('.low canvas')), drain = () => { const n = +tank.value; $('#left').textContent = n; const m = n === 0 ? 'asleep' : n < 4 ? 'sad' : n < 9 ? 'wait' : n > 17 ? 'paid' : 'idle'; if (dot.mood !== m) dot.set(m); }; tank.addEventListener('input', drain); drain();

  let step = 1; if (!calm) setInterval(() => { $('#eta').textContent = `Step ${step = step % 3 + 1} of 3`; }, 3400);

  /* numbers. Sizes were weighed with gzip -9. Speed is read from this device, now */
  const nums = $('.nums'); nums.innerHTML = [['19 KB', 'all four shapes, every mood'], ['386 KB', '17 clay pictures, one pose each'], ['<span id="ms">0.0 ms</span>', 'to draw one, on this device'], ['<span id="fps">60</span>', 'frames a second, right now']].map(([a, b]) => `<div><dt>${b}</dt><dd>${a}</dd></div>`).join('');
  setInterval(() => { const s = Critter.stats; if (s.on) { $('#ms').textContent = (s.ms / s.on).toFixed(2) + ' ms'; $('#fps').textContent = Math.round(s.fps); } }, 600);
})();
