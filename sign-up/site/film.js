/* The left side: one 26 second film of what Sloosh does. Research, remix, make.
   Every moving part is a CSS animation as long as the whole film, so it can be paused, jumped and looped as one.
   Ideas borrowed, code our own: the leaning wall and the trailing pictures come from Codrops (tympanus.net). */
const STEPS = [{ name: 'Research', line: 'Finds work worth learning from', at: 2.4 }, { name: 'Remix', line: 'Keeps the best part of each', at: 9.3 }, { name: 'Make', line: 'Films, photos, posters, ads', at: 15.8 }];
const Film = (() => {
  const D = 1.6, T = 24 + D, root = document.querySelector('.film'), bar = document.querySelector('.steps'), out = 'cubic-bezier(.23,1,.32,1)', io = 'cubic-bezier(.77,0,.175,1)', cut = 'steps(1,end)';
  const WALL = ['rings', 'horse', 'popup', 'orbit', 'stairs', 'ferry', 'kurta', 'octopus', 'alpine', 'toy', 'sequin', 'serum', 'anime', 'balm', 'clay', 'fisheye', 'street', 'ribbon', 'moto', 'dish', 'dancer', 'ginger', 'pixelfood', 'paparazzi', 'donuts', 'freeze', 'chalk', 'sax', 'rainy', 'coupe'];
  const PICKS = [['toy', 'One object', 6.1], ['balm', 'Big type', 6.9], ['street', 'Loud colour', 7.7]], CUTS = ['moto', 'sax', 'popup', 'coupe', 'clay', 'anime', 'chalk', 'dancer'];
  const LINES = [[0, 'Ask anything'], [4.5, 'Reading your brand'], [5.8, 'Looking at the best work'], [7.2, 'Picking three']];
  let anims = [], clock, videos = [], W, H, raf, playing = false, line, box, who, lastLine;
  const px = v => v.toFixed(2) + 'px';
  /* The opening line runs before the clock's zero (from -1.6), so the three steps keep round times.
     frames: [second, {x y z s r rx ry o clip}, easing to the next one] */
  const move = (el, frames) => { const all = frames.map(([t, ...x]) => [t === 0 ? 0 : t + D, ...x]); if (all[0][0] > 0) all.unshift([0, all[0][1]]); if (all.at(-1)[0] < T) all.push([T, all.at(-1)[1]]); const fades = all.some(f => f[1].o !== undefined); /* a fade flattens 3D, so only parts that fade get one */
    const a = el.animate(all.map(([t, p, easing = 'linear']) => ({ offset: t / T, easing, ...(fades ? { opacity: p.o ?? 1 } : {}), transform: p.raw || `translate3d(${px(p.x || 0)},${px(p.y || 0)},${px(p.z || 0)}) rotateX(${p.rx || 0}deg) rotateY(${p.ry || 0}deg) rotate(${p.r || 0}deg) scale(${p.s ?? 1})`, ...(p.clip ? { clipPath: p.clip } : {}) })), { duration: T * 1000, iterations: Infinity, fill: 'both' }); a.pause(); anims.push(a); return a; };
  const el = (cls, html = '', parent = root) => { const e = document.createElement('div'); e.className = cls; e.innerHTML = html; parent.append(e); return e; };
  const mid = (e, w, h) => Object.assign(e.style, { width: px(w), height: px(h), left: '50%', top: '50%', marginLeft: px(-w / 2), marginTop: px(-h / 2) }) && e;
  const pic = k => `<img decoding="async" fetchpriority="low" src="${k === 'hat' || k === 'ad-hat' ? 'img' : 'media'}/${k}.webp" alt="">`, blank = { o: 0 };
  let fly, restT;

  function build(agentLogo, logos, all) {
    const now = clock?.currentTime || 0; anims.forEach(a => a.cancel()); anims = []; videos = []; root.innerHTML = ''; W = root.clientWidth; H = root.clientHeight; const small = W < 560, m = Math.min(W, H * 1.15);

    /* opening line: the word "agent" rolls into the agents themselves, and the last one drops into the chat bar */
    const aw = Math.min(W * .9, 580), ah = small ? 50 : 66, big = small ? 1 : Math.min(1.6, W * .9 / aw);
    { const f = small ? Math.min(W * .17, H * .215) : Math.min(W * .19, H * .245), o = mid(el('say3'), W, f * 3.3), S = t => t - D; o.style.fontSize = px(f); if (small) o.style.top = '56%';
      ['<span>Give your</span>', '<span class="slot"></span>', '<span class="y">taste</span>'].forEach((h, i) => { const e = el('row', h, o).firstChild; if (i !== 1) move(e, [[0, { y: f * 1.25 }], [S(.1 + i * .1), { y: f * 1.25 }, out], [S(.75 + i * .1), {}], [2.05, {}, io], [2.5, { y: -f * 1.25 }]]); });
      const slot = o.querySelector('.slot'), roll = f * 1.3, n = logos.length; ['agent', ...logos].forEach((h, i) => { const e = el('face', h, slot), a = i ? S(.95 + i * .5) : S(.2), z = S(.95 + (i + 1) * .5), end = i === n;
        move(e, [[0, { y: roll, o: 0 }, cut], [a, { y: roll }, i ? io : out], [a + (i ? .26 : .6), {}], ...(end ? [[2.05, {}, cut], [2.06, blank]] : [[z, {}, io], [z + .26, { y: -roll }, cut], [z + .27, { y: -roll, o: 0 }]])]); });
      fly = mid(el('fly', logos[n - 1]), f * .86, f * .86); const lift = small ? H * .06 : 0; move(fly, [[0, blank, cut], [2.05, { y: lift }, io], [2.6, { x: (31 - aw / 2) * big, s: 26 * big / (f * .86) }], [2.9, { x: (31 - aw / 2) * big, s: 26 * big / (f * .86) }, cut], [2.91, { x: (31 - aw / 2) * big, s: .2, o: 0 }]]); }

    /* the ask, typed in the agent they picked */
    box = mid(el('ask', `<span class="who">${agentLogo}</span><span class="line"></span><img src="img/sloosh-wordmark.svg" alt=""><i class="send"><svg viewBox="0 0 24 24"><path d="M12 19V6m-6 5.500 6-6 6 6"/></svg></i>`), aw, ah); line = box.querySelector('.line'); who = box.querySelector('.who'); lastLine = '';
    const low = H / 2 - ah / 2 - (small ? 10 : 26); move(box, [[2.3, { s: .94 * big, o: 0 }, out], [2.7, { s: big }], [4.2, { s: big }, io], [4.8, { y: low }], [8.3, { y: low }, out], [8.6, { y: low + 30, o: 0 }]]);
    move(box.querySelector('img'), [[0, blank, cut], [4.45, {}]]); move(box.querySelector('.send'), [[0, {}], [4.05, {}, out], [4.12, { s: .86 }, out], [4.25, {}], [4.4, {}, cut], [4.45, blank]]);

    clock = anims[0]; anims.forEach(a => a.currentTime = now);
    /* nothing below shows for the first 5 seconds, so the card's own pictures get the line to themselves */
    clearTimeout(restT); const mine = root.firstChild, more = () => { if (root.firstChild !== mine) return; const at = clock.currentTime; rest(); anims.forEach(a => { a.currentTime = at; if (playing) a.play(); }); };
    if (all || now > 1000 || !playing) more(); else restT = setTimeout(more, 900);
    if (playing) run_(); else paint();

    function rest() {
    /* the leaning wall */
    const deep = el('deep'), wall = el('wall3', '', deep), cols = small ? 5 : 6, rows = small ? 4 : 5, tw = m * (small ? .3 : .27), th = tw * 1.25, g = 12; mid(wall, cols * (tw + g), rows * (th + g)); const spot = {};
    move(wall, [[3.9, { raw: 'translate3d(0,8%,-700px) rotateX(64deg) rotateZ(-38deg)' }, out], [5.7, { raw: 'translate3d(-2%,1%,-120px) rotateX(48deg) rotateZ(-24deg)' }], [8.2, { raw: 'translate3d(-5%,-3%,40px) rotateX(38deg) rotateZ(-15deg)' }, io], [9.2, { raw: 'translate3d(-5%,-3%,520px) rotateX(20deg) rotateZ(-6deg)' }]]);
    /* the three it picks sit near the middle of the wall */
    const order = WALL.filter(k => !PICKS.some(p => p[0] === k)); (small ? [[7, 'toy'], [12, 'balm'], [17, 'street']] : [[8, 'toy'], [15, 'balm'], [20, 'street']]).forEach(([i, k]) => order.splice(i, 0, k));
    const tiles = {}; order.slice(0, cols * rows).forEach((k, i) => { const c = i % cols, r = i / cols | 0, x = c * (tw + g), y = r * (th + g), e = el('t3', pic(k), wall), p = PICKS.find(p => p[0] === k), d = 4 + Math.hypot(c - 2.5, r - 2) * .16 + (i * 7 % 5) * .05;
      Object.assign(e.style, { width: px(tw), height: px(th), left: px(x), top: px(y) }); spot[k] = [x, y]; tiles[k] = e;
      if (p) { const [, , t] = p; e.append(document.createElement('u')); move(e, [[d, { z: 900, o: 0 }, out], [d + .7, {}], [t, {}, out], [t + .3, { z: 70 }], [8.45, { z: 90 }, cut], [8.5, { z: 90, o: 0 }]]); move(e.querySelector('u'), [[0, blank, cut], [t + .05, {}]]); }
      else move(e, [[d, { z: 900, o: 0 }, out], [d + .7, {}], [7.6, {}, out], [8.1, { o: .22 }], [8.5, { o: .22 }, out], [8.9, blank]]); });
    { const s = el('scan', '', wall), hops = ['popup', 'horse', 'toy', 'sequin', 'balm', 'ribbon', 'dancer', 'street'].map((k, i) => spot[k] ? k : order[i + 1]); Object.assign(s.style, { width: px(tw + 12), height: px(th + 12) }); const at = k => ({ x: spot[k][0] - 6, y: spot[k][1] - 6, z: 95 });
      const f = [[5.2, { ...at(hops[0]), o: 0 }, out], [5.35, at(hops[0])]]; const when = [5.35, 5.7, 6.05, 6.45, 6.85, 7.1, 7.35, 7.65]; hops.forEach((k, i) => { if (!i) return; f.push([when[i] - .16, at(hops[i - 1]), io], [when[i], at(k)]); }); f.push([8.2, at('street'), cut], [8.25, { ...at('street'), o: 0 }]); move(s, f); }

    /* measure where the picks stand on screen, so they can leave the wall from there */
    anims.forEach(a => a.currentTime = 8440 + D * 1000); const R = root.getBoundingClientRect(), from = PICKS.map(([k]) => { const r = tiles[k].getBoundingClientRect(); return { x: r.left + r.width / 2 - R.left - W / 2, y: r.top + r.height / 2 - R.top - H / 2, w: r.width }; });

    /* three picks, each trailed by its own copies */
    const cw = Math.min(W * .3, H * .7 * .8), ch = cw * 1.25;
    PICKS.forEach(([k, tag], i) => { const to = { x: (i - 1) * (cw + (small ? 8 : 18)), y: 0 }, a = from[i], s0 = a.w / cw * .72, t0 = 8.45 + i * .08;
      for (let n = small ? 3 : 6; n >= 0; n--) { const c = mid(el('pick', pic(k)), cw, ch), d = n * .055; if (n) move(c, [[0, blank, cut], [t0 + d, { x: a.x, y: a.y, s: s0, r: -13 }, io], [t0 + d + .72, { ...to }, cut], [t0 + d + .73, { ...to, o: 0 }]]);
        else { move(c, [[0, blank, cut], [t0, { x: a.x, y: a.y, s: s0, r: -13 }, io], [t0 + .72, to], [11, to, io], [11.45, { x: to.x * .3, y: to.y, s: .7, o: 0 }]]); const p = el('tag', tag, c); move(p, [[9.6 + i * .28, { y: 14, o: 0 }, out], [9.85 + i * .28, {}]]); } } });

    /* cut into strips, shuffled, then turned over one by one */
    const fh = Math.min(H * .86, W * .84 / .8), fw = fh * .8, N = 9, made = mid(el('made3'), fw, fh);
    move(made, [[0, {}], [15.55, {}, io], [16, { s: .5, y: -H * .16, o: 0 }]]);
    for (let i = 0; i < N; i++) { const s = el('strip', `<b></b><b></b>`, made), src = PICKS[i % 3][0], off = Math.abs(i - 4), up = i % 2 ? 1 : -1; Object.assign(s.style, { left: px(i * fw / N), width: px(fw / N + .6), height: px(fh) });
      [`media/${src}.webp`, 'img/ad-hat.webp'].forEach((u, j) => Object.assign(s.children[j].style, { backgroundImage: `url(${u})`, backgroundSize: `${px(fw)} ${px(fh)}`, backgroundPosition: `${px(-i * fw / N)} 0` }));
      move(s, [[11.05 + i * .05, { y: up * H * 1.1 }, out], [11.75 + i * .05, {}], [13.1 + off * .07, {}, io], [13.65 + off * .07, { ry: 180 }]]); }
    { const w = Math.min(fw * .56, 260), h = mid(el('pick yours', pic('hat') + '<div class="tag">Your hat</div>'), w, w * 1.25); move(h, [[12.05, { s: 1.5, r: 5, o: 0 }, out], [12.4, { r: -4 }], [13, { r: -4 }, io], [13.35, { r: 0, s: .5, o: 0 }]]);
      const b = mid(el('scan big'), fw + 18, fh + 18); [['Big type', 'left:7%;top:25%;bottom:auto', 14.2], ['One object', 'left:auto;right:7%;bottom:22%', 14.45], ['Loud colour', 'left:7%;bottom:6%', 14.7]].forEach(([t, css, at]) => { const c = el('tag', t, b); c.style.cssText = css; move(c, [[at, { y: 14, o: 0 }, out], [at + .25, {}]]); }); move(b, [[14.1, { s: 1.04, o: 0 }, out], [14.35, {}], [15.4, {}, out], [15.55, blank]]); }

    /* the edit: hard cuts on top, the timeline running underneath */
    const lane = small ? 34 : Math.max(48, H * .085), pw = Math.min(W * .88, (H - lane * 2 - (small ? 34 : 86)) * 16 / 9), ph = pw * 9 / 16, top = -(lane * 2 + 28) / 2, per = small ? 86 : Math.max(120, W * .19), gap = .5, t0 = 16.1;
    const edit = el('edit'); move(edit, [[15.7, { y: 30, o: 0 }, out], [16.05, {}], [20.4, {}, io], [20.85, { s: .72, o: 0 }]]);
    const view = mid(el('view', pic('ad-hat'), edit), pw, ph); view.style.marginTop = px(top - ph / 2); 
    CUTS.forEach((k, i) => { const v = document.createElement('video'); Object.assign(v, { muted: true, loop: true, playsInline: true, preload: 'none', poster: `media/${k}.webp` }); v.dataset.src = `media/${k}-loop.mp4`; const a = t0 + (i + 1) * gap; v.from = a - 2.5; v.to = a + gap + .6; view.append(v); videos.push(v); move(v, [[0, blank, cut], [a, {}, cut], ...(i < CUTS.length - 1 ? [[a + gap + .05, blank]] : [])]); });
    const y = H / 2 + top + ph / 2 + 16, lanes = el('lanes', '', edit); Object.assign(lanes.style, { top: px(y), height: px(lane * 1.9 + 8) });
    const run = el('run', '', lanes); run.innerHTML = [`<b style="width:${px(per - 4)};height:${px(lane)};background-image:url(img/ad-hat.webp);background-size:cover;background-position:50% 60%"></b>`, ...CUTS.map(k => `<b style="width:${px(per - 4)};height:${px(lane)};background-image:url(media/${k}-strip.webp)"></b>`)].join('');
    const bars = Math.round(per * 9 / 6), wave = el('wave', `<svg width="${per * 9}" height="${lane * .8}" viewBox="0 0 ${bars} 20" preserveAspectRatio="none"><path d="${Array.from({ length: bars }, (_, i) => { const beat = i % (bars / 9) / (bars / 9), h = 2 + 7.500 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * .41)) * (1 - beat * .6) + (beat < .12 ? 6 : 0); return `M${i} ${10 - h * .62}V${10 + h * .62}`; }).join('')}"/></svg>`, lanes); wave.style.top = px(lane + 8);
    [run, wave].forEach(r => move(r, [[0, { x: W / 2 }], [t0, { x: W / 2 }], [t0 + 9 * gap, { x: W / 2 - per * 9 }]])); el('head', '', lanes);

    /* everything it makes, at once */
    const GRID = small ? [[0, 0, 1, 2, 'v:anime', 'Film'], [1, 0, 2, 1, 'v:coupe', 'Film'], [3, 0, 1, 1, 'toy', 'Character'], [1, 1, 1, 1, 'ad-hat', 'Ad'], [2, 1, 1, 1, 'm:toaster', ''], [3, 1, 1, 1, 'street', 'Poster']]
      : [[0, 0, 1, 2, 'v:anime', 'Film'], [1, 0, 2, 1, 'v:coupe', 'Car film'], [3, 0, 1, 1, 'toy', 'Character'], [1, 1, 1, 1, 'ad-hat', 'Ad'], [2, 1, 1, 2, 'street', 'Poster'], [3, 1, 1, 1, 'm:toaster', ''], [0, 2, 2, 1, 'v:sax', 'Music video'], [3, 2, 1, 1, 'pixelfood', 'Icons']];
    const C = 4, Q = small ? 2 : 3, pad = small ? 6 : 10, uw = (W - pad * (C + 1)) / C, uh = (H - pad * (Q + 1)) / Q;
    GRID.forEach(([c, r, w, h, k, tag], i) => { const bw = uw * w + pad * (w - 1), bh = uh * h + pad * (h - 1), x = pad + c * (uw + pad) + bw / 2 - W / 2, yy = pad + r * (uh + pad) + bh / 2 - H / 2, [kind, name] = k.includes(':') ? k.split(':') : ['', k];
      const e = mid(el('cell' + (kind === 'm' ? ' mas' : ''), kind === 'm' ? `<i class="ob" data-ob="${name}"></i>` : pic(name) + (tag ? `<div class="tag">${tag}</div>` : '')), bw, bh); if (kind === 'm') window.Ob?.mount(e); if (kind === 'v') { const v = document.createElement('video'); Object.assign(v, { muted: true, loop: true, playsInline: true, preload: 'none' }); v.dataset.src = `media/${name}-loop.mp4`; v.from = 18.5; v.to = 23.9; e.querySelector('img').after(v); videos.push(v); }
      const a = 20.45 + i * .06, z = 23.2 + i * .035; move(e, [[a, { x: x * .15, y: yy * .15, s: .3, r: (i % 2 ? 1 : -1) * 14, o: 0 }, out], [a + .12, { x: x * .4, y: yy * .4, s: .5, r: (i % 2 ? 1 : -1) * 8 }, out], [a + .85, { x, y: yy }], [z, { x, y: yy }, io], [z + .5, { x: 0, y: 0, s: .1, o: 0 }]]); });

    }
  }
  const time = () => (clock?.currentTime || 0) / 1000 % T - D;
  function paint() { const t = time(); let s = (LINES.findLast(l => t >= l[0]) || LINES[0])[1]; const ask = JOBS[0].ask; if (t > 2.95 && t < 4.35) s = ask.slice(0, Math.ceil((t - 2.95) / 1 * ask.length)); if (s !== lastLine) { lastLine = s; line.textContent = s; box.classList.toggle('full', t > 2.95 && t < 4.35); }
    const n = STEPS.findLastIndex(x => t >= x.at); [...bar.children].forEach((b, i) => { const a = STEPS[i].at, z = STEPS[i + 1]?.at || T - D; b.classList.toggle('on', i === n); b.style.setProperty('--p', Math.min(1, Math.max(0, (t - a) / (z - a))).toFixed(3)); });
    videos.forEach(v => { const show = t > v.from && t < v.to; if (show && !v.src) v.src = v.dataset.src; if (show && playing) v.paused && v.play().catch(() => {}); else if (!v.paused) v.pause(); }); }
  const tick = () => { paint(); raf = requestAnimationFrame(tick); };
  const run_ = () => { cancelAnimationFrame(raf); anims.forEach(a => a.play()); const t = clock.currentTime; anims.forEach(a => a.currentTime = t); tick(); };
  return { build, seek: t => { anims.forEach(a => a.currentTime = (t + D) * 1000); paint(); }, play: () => { playing = true; run_(); }, stop: () => { playing = false; cancelAnimationFrame(raf); anims.forEach(a => a.pause()); if (clock) paint(); }, agent: l => { if (who) who.innerHTML = fly.innerHTML = l; }, get t() { return time(); }, get ready() { return !!clock; } };
})();
window.Film = Film;
