/* Creator earnings: any Space can have a price. A workflow, a skill, a 3D scene, a motion template, an episode.
   One price, one rule: the buyer pays 15 credits per $1, the maker gets the whole $1.
     Each run          the maker earns every time someone runs it
     Once, to keep     one payment, then it's theirs
   Pages: #sell publish, #earnings what you made, #makers who is most used. It adds itself to the site through SLOOSH_ADD (see app.js).
   A preview: nothing is charged and everything is kept in this browser. People and numbers here are samples. */
(window.SLOOSH_ADD ??= []).push(api => {
  const { $, $$, main, dlg, esc, slug, ic, I, credit, store, spaces, find, open, hd, foot, toast, mint, wake, burst, shrink, poster, day, n, calm, shelf, ACT, AB, JOIN, kept, have, price, tapSound, wrap } = api;
  const IN = 15, BACK = 10, HOLD = 14, MIN = 50;   // credits a buyer pays per $1, credits $1 turns into, days held, smallest cash-out
  const usd = v => '$' + (Number.isInteger(v) ? v.toLocaleString('en-US') : v.toFixed(2)), cr = d => d * IN;
  const icon = (k, d) => { if (!document.getElementById('i-' + k)) document.getElementById('icons').insertAdjacentHTML('beforeend', `<symbol id="i-${k}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round">${d}</symbol>`); };
  icon('tick', '<path d="M12 2.500l2.600 1.900 3.200-.1.900 3.100 2.600 1.900-1.100 3 1.100 3-2.600 1.900-.9 3.100-3.200-.1L12 22l-2.600-1.800-3.200.1-.9-3.100-2.600-1.900 1.100-3-1.100-3 2.600-1.900.9-3.100 3.200.1z" fill="var(--y)" stroke="none"/><path d="m8.500 12.300 2.400 2.400 4.700-5" stroke="#0A0A0A"/>');
  icon('bank', '<rect x="2.500" y="6" width="19" height="12" rx="2.500"/><circle cx="12" cy="12" r="2.600"/><path d="M6 12h.01M18 12h.01"/>'); icon('file', '<path d="M6 3h8l4.500 4.500V21H6zM14 3v5h4.500"/>'); icon('note', '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>'); icon('trophy', '<path d="M7 4h10v6a5 5 0 0 1-10 0zM7 6H3.500c0 3 1.500 5 4 5M17 6h3.500c0 3-1.500 5-4 5M12 15v3M8 21h8M9.500 18h5v3h-5z"/>');

  /* ---------- what a Space can be ---------- */
  const KIND = { Workflow: 'mix', Skill: 'book', '3D scene': 'cube', 'Motion template': 'play', Episode: 'clap', Game: 'star', Design: 'pics', Sound: 'note', Guide: 'news', Film: 'clap', File: 'file' };
  const EXT = { md: 'Skill', skill: 'Skill', zip: 'Skill', glb: '3D scene', gltf: '3D scene', blend: '3D scene', usdz: '3D scene', obj: '3D scene', fbx: '3D scene', html: 'Game', js: 'Game', ts: 'Game', jsx: 'Game', tsx: 'Game', json: 'Motion template', lottie: 'Motion template', aep: 'Motion template', riv: 'Motion template', mogrt: 'Motion template', mp4: 'Film', mov: 'Film', webm: 'Film', png: 'Design', jpg: 'Design', jpeg: 'Design', webp: 'Design', psd: 'Design', fig: 'Design', svg: 'Design', wav: 'Sound', mp3: 'Sound', m4a: 'Sound', pdf: 'Guide', docx: 'Guide' };
  const kindOf = f => EXT[(f.name.split('.').pop() || '').toLowerCase()] || (/^image/.test(f.type) ? 'Design' : /^video/.test(f.type) ? 'Film' : /^audio/.test(f.type) ? 'Sound' : 'File');

  /* sample makers and their Spaces */
  const WHO = { 'Mira Shah': { used: 412, line: 'Ads that look like a friend filmed them' }, 'Dev Rao': { used: 268, line: 'Motion, one shape at a time' }, 'Lena Park': { used: 187, line: 'Small stories and the skills behind them' }, 'Omar Ali': { used: 94, line: '3D you can hold' } };
  const good = o => ({ type: 'good', out: [o.film], video: true, ratio: window.SLOOSH_DISCOVER.strips[o.film]?.ratio || 1.7778, kinds: ['For sale'], used: 0, secs: window.SLOOSH_DISCOVER.strips[o.film]?.secs, ...o });
  const GOODS = [
    good({ k: 'g-unbox', name: 'Unboxing kit', by: 'Mira Shah', kind: 'Workflow', usd: 1, pay: 'run', film: 'bag3v', uses: 236, line: 'Hands in, product out, ready to post', steps: ['Your product photo goes in', 'Three camera moves to choose from', 'A finished 10 second ad comes out'], get: '10 seconds, 9:16', run: { model: 'Seedance 2.6', secs: 10 } }),
    good({ k: 'g-shape', name: 'Shape story', by: 'Dev Rao', kind: 'Motion template', usd: 5, pay: 'once', film: 't-circle', uses: 121, line: 'Swap the words, keep the timing', steps: ['The template file', 'Six scenes, one circle', 'A sheet to change the colours'], get: 'Yours to keep and change' }),
    good({ k: 'g-hook', name: 'Cold open writer', by: 'Lena Park', kind: 'Skill', usd: 3, pay: 'once', film: 'lamb', uses: 98, line: 'Teaches your agent to start well', steps: ['One SKILL.md for any agent', 'Twelve openings that held people', 'A checklist it runs on your draft'], get: 'Yours to keep and change' }),
    good({ k: 'g-ball', name: 'Mirror ball', by: 'Omar Ali', kind: '3D scene', usd: 10, pay: 'once', film: 'd-ball', uses: 41, line: 'Drop it in a page and spin it', steps: ['The 3D scene, ready for the web', 'Lights you can recolour', 'A still for email'], get: 'Yours to keep and change' }),
    good({ k: 'g-lamp', name: 'The lamplighter, episode 2', by: 'Lena Park', kind: 'Episode', usd: 1, pay: 'run', film: 'lamp', uses: 89, line: 'Pick what he finds at the door', steps: ['Choose who knocks', 'Choose what he says', 'Your own episode comes out'], get: '15 seconds, 16:9', run: { model: 'HappyWan', secs: 15 } }),
    good({ k: 'g-desk', name: 'Desk review', by: 'Mira Shah', kind: 'Workflow', usd: 1, pay: 'run', film: 'cans', uses: 176, line: 'One product, three facts, no fluff', steps: ['Your product and three facts', 'A presenter who fits your brand', 'A finished review comes out'], get: '15 seconds, 9:16', run: { model: 'Seedance 2.6', secs: 15 } })
  ];
  const FREE = [0, 1, 3, 5, 10], blank = () => ({ owned: {}, mine: [], month: false, sales: [], out: 0, board: false });
  let me = { ...blank(), ...store.get('earn', {}) }; const save = () => store.set('earn', me);
  const fee = g => (g.pay === 'run' && g.usd ? { fee: cr(g.usd) } : {}); GOODS.forEach(g => Object.assign(g, fee(g)));
  let left = have; wrap('have', was => (left = () => was() - Object.keys(me.owned).reduce((a, k) => a + cr(find(k)?.usd || 0), 0) + (me.turned || 0)));
  const isGood = s => s?.type === 'good', mineGood = s => isGood(s) && s.own, owned = s => !!me.owned[s.k] || mineGood(s) || !s.usd;
  spaces.push(...me.mine.slice().reverse(), ...GOODS);
  const put = s => { const i = spaces.findIndex(x => x.k === s.k); if (i < 0) spaces.unshift(s); else spaces[i] = s; delete kept.home; };
  const tag = s => s.usd ? credit(cr(s.usd)) : credit('Free');

  /* ---------- the money. Always in dollars, always apart from credits ---------- */
  const DAY = 864e5, SAMPLE = [[1, 0], [1, 1], [2, 0], [3, 2], [3, 0], [4, 1], [5, 0], [6, 0], [7, 2], [8, 1], [9, 0], [11, 0], [12, 2], [13, 1], [15, 2], [15, 0], [16, 1], [17, 2], [18, 0], [19, 2], [20, 1], [21, 2], [22, 2], [23, 0], [24, 1], [26, 2], [27, 2], [28, 1], [29, 2], [30, 2]];
  const ITEMS = [['Winter launch kit', 1, 'run'], ['Soft light look', 3, 'once'], ['Poster set', 5, 'once']];
  const sales = () => [...me.sales.map(s => ({ ...s })), ...(me.month ? SAMPLE.map(([d, i]) => ({ name: ITEMS[i][0], usd: ITEMS[i][1], pay: ITEMS[i][2], at: Date.now() - d * DAY })) : [])].sort((a, b) => b.at - a.at);
  const sums = () => { const l = sales(), held = l.filter(s => Date.now() - s.at < HOLD * DAY).reduce((a, s) => a + s.usd, 0), total = l.reduce((a, s) => a + s.usd, 0); return { l, held, total, ready: Math.max(0, total - held - me.out) }; };

  /* ---------- on the feed: what kind it is and what it costs ---------- */
  wrap('homeList', was => () => { const l = was(); if (!l.length || !l.some(isGood)) return l; const g = l.filter(s => isGood(s) && !s.own), o = l.filter(s => !isGood(s) || s.own); g.forEach((s, i) => o.splice(Math.min(o.length, 2 + i * 5), 0, s)); return o; });
  wrap('tile', was => (t, i) => { const h = was(t, i); if (!isGood(t.s)) return h; return h.replace('class="tile in"', 'class="tile in sell"').replace('</a>', `</a><span class="kd">${ic(KIND[t.s.kind])}${t.s.kind}</span><span class="pr">${tag(t.s)}</span>`); });
  wrap('askFor', was => s => !isGood(s) ? was(s) : `Use Sloosh to ${s.pay === 'run' ? 'run' : 'get me'} the Space "${s.name}"${s.own ? ', which I made' : ` by ${s.by}`} (${s.k}).${s.usd && !s.own ? ` It costs ${cr(s.usd)} credits ${s.pay === 'run' ? 'each run, plus the model' : 'once, and then it’s mine to keep'}. ${s.by} earns from it. Show me the total and wait for my yes before you pay.` : ''} Ask me for what it needs.`);

  /* ---------- a Space with a price ---------- */
  const verb = s => s.pay === 'run' ? 'Run' : 'Keep';
  wrap('space', was => (s, shot) => {
    was(s, shot); if (!isGood(s)) return; const m = $('.maker', main), w = WHO[s.by];
    if (m && !s.own) m.innerHTML = `<i class="av">${esc(s.by[0])}</i><div>${esc(s.by)}${w ? ic('tick') : ''}<span>${s.uses} people use this</span></div>`; else if (m) m.outerHTML = `<div class="maker"><i class="av">Y</i><div>You${s.usd ? `<span>You get ${usd(s.usd)} ${s.pay === 'run' ? 'every run' : 'each time'}</span>` : '<span>Free for everyone</span>'}</div></div>`;
    const f = $('.facts', main) || $('.rail h1', main).parentElement.insertAdjacentElement('afterend', Object.assign(document.createElement('p'), { className: 'facts' })); f.insertAdjacentHTML('afterbegin', `<span class="st">${ic(KIND[s.kind])}${s.kind}</span>`);
    if (s.usd && !s.own) $('.rail', main).insertAdjacentHTML('beforeend', `<p class="gets-y">${ic('tick')}<span>${owned(s) ? `You keep this. ${esc(s.by)} earned ${usd(s.usd)}.` : `${esc(s.by)} earns ${usd(s.usd)} ${s.pay === 'run' ? 'each time you run it' : 'when you keep it'}`}</span></p>`);
    if (s.own) $('.rail', main).insertAdjacentHTML('beforeend', `<div class="own-b"><a class="sl-btn" href="#earnings">${ic('bank')}Earnings</a><button class="sl-btn sl-btn--ghost" type="button" data-act="unsell" data-k="${s.k}">${ic('x')}Take it down</button></div>`);
    $$('.also .sl-btn[data-act=share]', main).forEach(b => b.remove());
  });
  /* the big button: what you pay is on it before you press */
  wrap('drawRunB', was => () => {
    was(); const s = find(api.job()?.space || ''), b = $('[data-runb]'); if (!isGood(s)) return; b.hidden = false; b.dataset.k = s.k; if (s.pay === 'run' && s.run) return;
    b.innerHTML = owned(s) ? `${ic('check')}<span>Open your <i>${esc(s.kind.toLowerCase())}</i></span>` : `${ic('plus')}<span>Keep it</span><b class="cost">${credit(cr(s.usd))}</b>`;
  });
  wrap('openRun', was => (k, what) => { const s = find(k); return isGood(s) && !(s.pay === 'run' && s.run) ? buy(s) : was(k, what); });
  /* the two things a run says about money: before, who earns; after, that yours could too */
  wrap('drawRun', was => () => {
    was(); const b = $('.rn-b', dlg), t = $('#dlg-h', dlg)?.textContent, k = $('[data-act=make],[data-act=signup],[data-act=again]', dlg)?.dataset.k, s = k && find(k); if (!b || !s) return;
    if (s.fee && t === 'Make this in one click') $('.quiet', b).insertAdjacentHTML('afterend', `<p class="split"><span>${esc(s.by)} earns ${usd(s.usd)}</span>${credit(s.fee)}<span>The model</span>${credit(price({ ...api.runOf(s), fee: 0 }))}</p>`);
    if (t === 'Here it is') b.insertAdjacentHTML('beforeend', `<a class="rn-w pub" href="#sell" data-close><i class="ob" data-ob="toaster" aria-hidden="true"></i><span><b>Publish this as a Space</b>Set a price, or give it away</span>${ic('next')}</a>`); mint(dlg);
  });
  document.addEventListener('click', e => { if (e.target.closest?.('[data-close]') && dlg.open) dlg.close(); }, true);

  const canBack = s => { const o = me.owned[s.k]; return o && !o.opened && Date.now() - o.at < HOLD * DAY; };
  function buy(s) {
    const view = `<div class="rn-v" style="--r:${s.ratio}">${s.video ? `<video src="media/${s.out[0]}-loop.mp4" poster="media/${s.out[0]}.webp" muted loop playsinline aria-hidden="true" tabindex="-1"></video>` : `<img src="${s.img}" alt="">`}</div>`, c = cr(s.usd), p = api.plan();
    if (owned(s)) { open(`${view}<div class="rn-b">${hd('It’s yours')}<ul class="files">${s.steps.map(f => `<li>${ic('file')}${esc(f)}</li>`).join('')}</ul><div class="dfoot up"><button class="sl-btn paper sl-btn--48" type="button" data-act="own-open" data-k="${s.k}">${ic('send')}Open in ${esc(api.agent().name)}</button>${canBack(s) ? `<button class="sl-btn sl-btn--ghost" type="button" data-act="refund" data-k="${s.k}">${ic('back')}Get my credits back</button>` : ''}</div><p class="quiet rn-n">${canBack(s) ? 'Unopened? You have 14 days to change your mind.' : ''}</p></div>`); dlg.classList.add('rn'); return go(); }
    open(`${view}<div class="rn-b">${hd(`Keep ${esc(s.name)}`)}<p class="quiet">Pay once. It’s yours, in every agent.</p><div class="rn-c"><span class="c3" data-coin="1" role="img" aria-label="Sloosh coin"></span><p><b>${c}</b>credits</p></div><p class="split one"><span>${esc(s.by)} earns ${usd(s.usd)}</span></p><div class="dfoot up">${p === 'new' ? `<a class="sl-btn sl-btn--primary sl-btn--48" href="${JOIN}" target="_blank" rel="noopener" data-act="signup" data-k="${s.k}">${ic('gift')}Continue with free credits</a>` : p === 'free' ? `<a class="sl-btn sl-btn--primary sl-btn--48" href="#plans" data-close>${ic('gift')}See plans</a><span class="quiet">Free credits can’t pay makers.</span>` : c > left() ? `<a class="sl-btn sl-btn--primary sl-btn--48" href="#plans" data-need="${c}" data-close>${ic('gift')}See plans</a><span class="quiet">You’re ${c - left()} credits short.</span>` : `<button class="sl-btn sl-btn--primary sl-btn--48" type="button" data-act="keep" data-k="${s.k}">${ic('check')}Keep it</button>`}</div></div>`); dlg.classList.add('rn'); go();
    function go() { const v = $('.rn-v video', dlg); if (v && !calm.matches) v.play().catch(() => {}); }
  }
  Object.assign(ACT, {
    keep: b => { const s = find(b.dataset.k); if (me.owned[s.k]) return; me.owned[s.k] = { at: Date.now() }; save(); wasShell(); AB.log('keep', { k: s.k }); buy(s); burst($('.rn-b .hd', dlg)); tapSound('u'); refresh(s); },
    refund: b => { const s = find(b.dataset.k); delete me.owned[s.k]; save(); wasShell(); dlg.close(); toast(`${cr(s.usd)} credits are back.`); refresh(s); },
    'own-open': b => { const s = find(b.dataset.k), a = api.agent(); if (me.owned[s.k]) { me.owned[s.k].opened = 1; save(); buy(s); } const t = `Open my copy of "${s.name}" from Sloosh and ask me what I want to change first.`; if (a.url) window.open(a.url + encodeURIComponent(t), '_blank', 'noopener'); else api.copy(t, `Copied. Paste it in ${a.name}.`); },
    unsell: b => { const s = find(b.dataset.k), i = spaces.indexOf(s), old = me.mine; me.mine = me.mine.filter(x => x.k !== s.k); spaces.splice(i, 1); save(); delete kept.home; location.hash = 'earnings'; toast('Taken down. People who paid keep theirs.', ['Undo', () => { me.mine = old; put(s); save(); location.hash = 'space-' + s.k; }]); },
    'first-sale': () => { const s = me.mine[0]; if (!s) return; me.sales.unshift({ name: s.name, usd: s.usd || 1, pay: s.pay, at: Date.now() }); save(); drawMoney(true); toast(`You earned ${usd(s.usd || 1)}.`); tapSound('u'); },
    month: b => { me.month = !!b.dataset.v; save(); earnings(); }, cash: () => cash(), turn: () => turn(), receipt: () => receipt(), board: b => { me.board = !me.board; save(); b.setAttribute('aria-pressed', me.board); $('.sl-switch', b)?.setAttribute('aria-checked', me.board); board(); }
  });
  const refresh = s => { if (location.hash === '#space-' + s.k) { const y = scrollY; api.dock(); const g = $('.gets-y span', main); if (g) g.textContent = owned(s) ? `You keep this. ${s.by} earned ${usd(s.usd)}.` : `${s.by} earns ${usd(s.usd)} when you keep it`; scrollTo(0, y); } };

  /* ---------- publish: one screen ---------- */
  let draft = null; const fresh = () => ({ files: [], name: '', kind: '', usd: 3, pay: 'once', img: '', ratio: 1.3333 });
  const coverOf = k => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600"><rect width="800" height="600" fill="#262626"/><g transform="translate(280 180) scale(10)" fill="none" stroke="#FECC15" stroke-width="1.600" stroke-linecap="round" stroke-linejoin="round">${document.getElementById('i-' + KIND[k]).innerHTML}</g></svg>`);
  function sell() {
    document.title = 'Publish a Space · Sloosh'; draft ??= fresh();
    main.innerHTML = `<div class="sl-pg"><form class="sl-f" novalidate><h1>Publish a Space</h1>
      <div class="drop sl-d"><div data-dz></div><input type="file" multiple aria-label="Add your files"></div>
      <label for="se-n">Name</label><div class="sl-input"><input id="se-n" maxlength="48" autocomplete="off"></div>
      <div class="sl-k" role="group" aria-label="What is it?"></div>
      <fieldset><legend>Price</legend><div class="sl-p">${FREE.map(v => `<button class="chip" type="button" data-usd="${v}">${v ? usd(v) : 'Free'}</button>`).join('')}<label class="chip sl-o"><span class="vh">Another price in dollars</span>$<input inputmode="decimal" placeholder="Other" maxlength="5"></label></div></fieldset>
      <div class="seg sl-s" role="group" aria-label="When people pay"><button type="button" data-pay="run">Each run</button><button type="button" data-pay="once">Once, to keep</button></div>
      <p class="err" role="alert" hidden></p><button class="sl-btn sl-btn--primary sl-btn--48" type="submit">${ic('up')}Publish</button></form>
      <aside class="sl-v"><i class="ob" data-ob="toaster" aria-hidden="true"></i><div class="sl-c"></div><p class="sl-m" aria-live="polite"></p></aside></div>${foot()}`; mint(main);
    const f = $('.sl-f'), nm = $('#se-n'), other = $('.sl-o input'), err = $('.err', f), fi = $('.drop input', f), dz = $('.drop', f);
    const say = (m, el) => { err.hidden = !m; err.textContent = m || ''; el?.focus(); };
    const draw = () => {
      const d = draft, k = d.kind, ready = d.files.length; $('[data-dz]').innerHTML = ready ? `<ul class="files">${d.files.slice(0, 4).map(x => `<li>${ic('file')}<span>${esc(x)}</span></li>`).join('')}${d.files.length > 4 ? `<li>and ${d.files.length - 4} more</li>` : ''}</ul>` : `<b>Drop anything here</b><p>A workflow, skill, 3D scene, template, game or film</p>`;
      if (document.activeElement !== nm) nm.value = d.name; $('.sl-k').innerHTML = ready ? Object.keys(KIND).filter(x => x !== 'File').map(x => `<button class="chip" type="button" data-kind="${x}" aria-pressed="${x === k}">${ic(KIND[x])}${x}</button>`).join('') : '';
      $$('[data-usd]', f).forEach(b => b.setAttribute('aria-pressed', +b.dataset.usd === d.usd)); $('.sl-o').toggleAttribute('data-on', !FREE.includes(d.usd)); $$('[data-pay]', f).forEach(b => b.setAttribute('aria-pressed', b.dataset.pay === d.pay)); $('.sl-s').hidden = !d.usd;
      $('.sl-v .ob').hidden = !!ready; $('.sl-c').innerHTML = ready ? `<article class="tile sell" style="aspect-ratio:${d.ratio}"><div class="pic"><img src="${d.img || coverOf(k)}" alt=""></div><span class="kd">${ic(KIND[k])}${k}</span><span class="pr">${d.usd ? credit(cr(d.usd)) : credit('Free')}</span></article><b>${esc(d.name || 'Your Space')}</b>` : '';
      $('.sl-m').innerHTML = d.usd ? `<span>Buyer pays ${credit(cr(d.usd))}</span><span>You get <b>${usd(d.usd)}</b></span>` : '<span>Free for everyone. You still get the credit.</span>';
    };
    const take = async fs => {
      fs = [...fs].slice(0, 40); if (!fs.length) return; const first = fs.find(x => kindOf(x) !== 'File') || fs[0]; draft.files = fs.map(x => x.name); draft.kind = kindOf(first); if (draft.kind === 'File') draft.kind = 'Workflow'; if (!nm.value.trim()) draft.name = first.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').replace(/^./, c => c.toUpperCase()).slice(0, 48); draft.pay = /Workflow|Film|Episode/.test(draft.kind) ? 'run' : 'once'; draft.img = '';
      const pic = fs.find(x => /^(image|video)\//.test(x.type)); if (pic) try { const m = await shrink(pic); draft.img = m.img; draft.ratio = Math.max(.6, Math.min(1.8, m.ratio)); } catch {} else draft.ratio = 1.3333; say(''); draw(); tapSound('u');
    };
    fi.onchange = () => take(fi.files); ['dragenter', 'dragover'].forEach(t => dz.addEventListener(t, e => { e.preventDefault(); dz.classList.add('over'); })); ['dragleave', 'drop'].forEach(t => dz.addEventListener(t, e => { e.preventDefault(); dz.classList.remove('over'); if (t === 'drop') take(e.dataTransfer.files); }));
    nm.oninput = () => { draft.name = nm.value; const b = $('.sl-c>b'); if (b) b.textContent = nm.value || 'Your Space'; };
    other.oninput = () => { const v = Math.round(parseFloat(other.value.replace(/[^\d.]/g, '')) * 100) / 100; if (v > 0) { draft.usd = v; draw(); } };
    f.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.usd) { draft.usd = +b.dataset.usd; other.value = ''; } else if (b.dataset.pay) draft.pay = b.dataset.pay; else if (b.dataset.kind) draft.kind = b.dataset.kind; else return; say(''); const at = b.dataset.kind; draw(); if (at) $(`[data-kind="${at}"]`).focus({ preventScroll: true }); });
    f.onsubmit = e => {
      e.preventDefault(); const d = draft; d.name = nm.value.trim(); if (!d.files.length) return say('Add at least one file.', fi); if (!d.name) return say('Give it a name.', nm); if (other.value && !(parseFloat(other.value.replace(/[^\d.]/g, '')) > 0)) return say('Type a price in dollars, like 4.', other); if (d.usd > 500) return say('The most you can ask is $500.', other);
      const s = { k: 'g-me-' + Date.now().toString(36), type: 'good', own: 1, by: '', name: d.name, kind: d.kind, usd: d.usd, pay: d.pay, img: d.img || coverOf(d.kind), ratio: d.ratio, out: [], kinds: ['For sale'], used: 0, uses: 0, line: '', steps: d.files.slice(0, 6), get: d.pay === 'run' ? 'A new one every run' : 'Theirs to keep and change', published: new Date().toISOString().slice(0, 10) };
      const old = me.mine; me.mine = [s, ...me.mine]; if (!save()) { me.mine = old; return say('This browser is out of room. Try a smaller picture.'); } put(s); draft = null; AB.log('publish', { kind: s.kind, usd: s.usd, pay: s.pay }); wasShell(); done(s);
    }; draw();
  }
  function done(s) { location.hash = 'earnings'; setTimeout(() => { open(`<div class="pub-d"><i class="ob" data-ob="toaster" aria-hidden="true"></i>${hd(`${esc(s.name)} is out`)}<p>${s.usd ? `You get ${usd(s.usd)} ${s.pay === 'run' ? 'every time someone runs it' : 'every time someone keeps it'}.` : 'Free for everyone.'}</p><div class="dfoot up"><a class="sl-btn sl-btn--primary sl-btn--48" href="#space-${s.k}" data-close>${ic('eye')}See it</a><button class="sl-btn sl-btn--48" type="button" data-act="close">${ic('check')}Done</button></div></div>`); const o = $('[data-ob]', dlg)._ob; o?.poke(); }, 320); }

  /* ---------- earnings: the pile is the chart ---------- */
  function earnings() {
    document.title = 'Earnings · Sloosh'; const any = me.mine.length || me.month;
    main.innerHTML = `<div class="head er-h"><h1>Earnings</h1><div class="er-d"><span>Sample</span><div class="seg" role="group" aria-label="Sample data"><button type="button" data-act="month" data-v="" aria-pressed="${!me.month}">Just started</button><button type="button" data-act="month" data-v="1" aria-pressed="${me.month}">After a month</button></div></div></div>
      ${any ? `<section class="er"><div class="er-t"></div><div class="er-p"><i class="ob" data-ob="pile" aria-hidden="true"></i><i class="ob er-c" data-ob="crate" aria-hidden="true"></i></div></section><div class="er-g"><section><div class="sec"><h2>Your Spaces</h2><a class="sl-btn" href="#sell">${ic('plus')}Publish</a></div><ul class="er-s"></ul></section><section><div class="sec"><h2>Sales</h2></div><ul class="er-l"></ul></section></div>`
      : `<div class="nil"><i class="ob" data-ob="crate" aria-hidden="true"></i><p class="ph2">Publish something. Get paid when it’s used.</p><a class="sl-btn sl-btn--primary sl-btn--48" href="#sell">${ic('up')}Publish a Space</a></div>`}${foot()}`; mint(main); if (any) drawMoney();
  }
  function drawMoney(fresh) {
    if (!$('.er-t')) return; const { l, held, total, ready } = sums(), short = Math.max(0, MIN - ready), pile = $('.er-p .ob'), wait = l.filter(s => Date.now() - s.at < HOLD * DAY).length, free = Math.round((l.length - wait) * (total - held ? ready / (total - held) : 0));
    pile.hidden = !total; $('.er-c').hidden = !!total;
    $('.er-t').innerHTML = `<p>${ready || !held ? 'Ready' : 'On its way'}</p><b class="er-n">${usd(ready || held)}</b>${held && ready ? `<p class="er-w"><i></i>${usd(held)} held for ${HOLD} days</p>` : held ? `<p class="er-w"><i></i>Ready ${HOLD} days after each sale</p>` : !total ? '<p>Your first sale lands here</p>' : ''}<div class="er-b"><button class="sl-btn sl-btn--primary sl-btn--48" type="button" data-act="cash" ${ready >= MIN ? '' : 'disabled'}>${ic('bank')}Cash out</button><button class="sl-btn sl-btn--48" type="button" data-act="turn" ${ready >= 1 ? '' : 'disabled'}>${ic('coin')}Turn into credits</button></div>${ready < MIN ? `<p class="er-m">${total ? `${usd(short)} to go. ` : ''}Cash out from ${usd(MIN)}.</p>` : `<button class="er-m lnk" type="button" data-act="receipt">${ic('out')}Share your month</button>`}`;
    const set = () => pile?._ob?.set(Math.min(48, free), Math.min(28, wait)); pile?._ob ? set() : setTimeout(set, 400); if (fresh) { burst($('.er-n')); }
    $('.er-s').innerHTML = me.mine.length || me.month ? [...me.mine.map(s => ({ href: '#space-' + s.k, img: s.img, name: s.name, kind: s.kind, usd: s.usd, pay: s.pay, c: me.sales.filter(x => x.name === s.name).length })), ...(me.month ? ITEMS.map(([name, u, pay], i) => ({ img: `media/${['bag1v', 'silk', 't-dots'][i]}.webp`, name, kind: ['Workflow', 'Design', 'Motion template'][i], usd: u, pay, c: SAMPLE.filter(x => x[1] === i).length })) : [])].map(s => `<li>${s.href ? `<a href="${s.href}">` : '<div>'}<img src="${s.img}" alt=""><span><b>${esc(s.name)}</b><small>${ic(KIND[s.kind])}${s.kind}, ${s.usd ? `${usd(s.usd)} ${s.pay === 'run' ? 'a run' : 'to keep'}` : 'free'}</small></span><em>${n(s.c, 'sale')}</em>${s.href ? '</a>' : '</div>'}</li>`).join('') : '';
    $('.er-l').innerHTML = l.length ? l.slice(0, 12).map((s, i) => { const h = Date.now() - s.at < HOLD * DAY; return `<li${fresh && !i ? ' class="new"' : ''}><time>${day(new Date(s.at).toISOString().slice(0, 10))}</time><span>${esc(s.name)}</span><small>${s.pay === 'run' ? 'Run' : 'Kept'}</small><b class="${h ? 'held' : ''}">${usd(s.usd)}</b></li>`; }).join('') : `<li class="none"><span>No sales yet.</span><button class="sl-btn sl-btn--ghost" type="button" data-act="first-sale">${ic('play')}Try a sample sale</button></li>`;
  }
  function cash() { const { ready } = sums(); if (ready < MIN) return; open(`<div class="pub-d"><i class="ob" data-ob="plane" aria-hidden="true"></i>${hd(`Cash out ${usd(ready)}`)}<p>We check each one by hand, then send it to your bank.</p><div class="dfoot up"><button class="sl-btn sl-btn--primary sl-btn--48" type="button" data-cash>${ic('bank')}Ask for ${usd(ready)}</button><button class="sl-btn sl-btn--48" type="button" data-act="close">${ic('x')}Not now</button></div><p class="quiet">A preview. No money moves.</p></div>`);
    $('[data-cash]', dlg).onclick = () => { me.out += ready; save(); $('[data-ob]', dlg)._ob?.poke(); $('#dlg-h', dlg).textContent = `${usd(ready)} is on its way`; $('.dfoot', dlg).innerHTML = `<button class="sl-btn sl-btn--48" type="button" data-act="close">${ic('check')}Done</button>`; $('.dfoot button', dlg).focus(); drawMoney(); }; }
  function turn() { const { ready } = sums(), max = Math.floor(ready); if (max < 1) return; let v = Math.min(max, 10); open(`<div class="pub-d turn">${hd('Turn into credits')}<div class="tn"><b data-d></b>${ic('next')}<b data-c></b></div><input type="range" min="1" max="${max}" value="${v}" aria-label="Dollars to turn into credits"><p>Buyers pay ${IN} credits per $1. You get ${BACK} back.</p><div class="dfoot up"><button class="sl-btn sl-btn--primary sl-btn--48" type="button" data-turn></button></div><p class="quiet">One way. They last 12 months.</p></div>`);
    const r = $('input', dlg), draw = () => { v = +r.value; r.style.setProperty('--v', max > 1 ? (v - 1) / (max - 1) : 1); $('[data-d]', dlg).textContent = usd(v); $('[data-c]', dlg).innerHTML = credit(v * BACK); $('[data-turn]', dlg).innerHTML = `${ic('coin')}Get ${v * BACK} credits`; }; r.oninput = draw; draw();
    $('[data-turn]', dlg).onclick = () => { me.out += v; me.turned = (me.turned || 0) + v * BACK; save(); wasShell(); dlg.close(); drawMoney(); toast(`${v * BACK} credits added.`); tapSound('u'); }; }
  /* the receipt people post. A picture, stamped Sample while this is a preview */
  async function receipt() { const { total, l } = sums(); open(`<div class="pub-d">${hd('Share your month')}<canvas class="rcp" width="1080" height="1350" role="img" aria-label="I made ${usd(total)} on Sloosh. Sample."></canvas><div class="dfoot up"><button class="sl-btn sl-btn--primary sl-btn--48" type="button" data-save>${ic('down')}Save the picture</button></div></div>`);
    const c = $('.rcp', dlg), g = c.getContext('2d'); await document.fonts.ready; const T = (t, x, y, z, w, f, al = 'left') => { g.font = `${w} ${z}px Outfit, sans-serif`; g.fillStyle = f; g.textAlign = al; g.fillText(t, x, y); };
    g.fillStyle = '#0A0A0A'; g.fillRect(0, 0, 1080, 1350); T('I made', 80, 190, 64, 700, '#A3A3A3'); g.letterSpacing = '-14px'; T(usd(total), 68, 450, 290, 800, '#FAFAFA'); g.letterSpacing = '0px'; T('on Sloosh this month', 80, 545, 52, 700, '#FAFAFA'); T(`${n(l.length, 'sale')}, ${n(new Set(l.map(s => s.name)).size, 'Space')}`, 80, 612, 40, 500, '#A3A3A3');
    const hs = [5, 9, 13, 10, 16, 12, 7]; hs.forEach((h, i) => { const x = 150 + i * 130; for (let r = 0; r < h; r++) { const y = 1190 - r * 26; g.fillStyle = '#AF8705'; g.beginPath(); g.ellipse(x, y, 60, 16, 0, 0, 7); g.fill(); g.fillRect(x - 60, y - 15, 120, 15); g.fillStyle = r === h - 1 ? '#FFDB4D' : '#FECC15'; g.beginPath(); g.ellipse(x, y - 15, 60, 16, 0, 0, 7); g.fill(); } });
    T('sloosh.ai', 80, 1290, 38, 700, '#FAFAFA'); T('Sample', 1000, 1290, 38, 700, '#FECC15', 'right');
    $('[data-save]', dlg).onclick = () => { const a = document.createElement('a'); a.download = 'sloosh-month.png'; a.href = c.toDataURL('image/png'); a.click(); }; }

  /* ---------- makers ---------- */
  wrap('maker', was => k => { was(k); const w = WHO[k]; if (!w) return; const p = $('.who-p', main), l = GOODS.filter(s => s.by === k); if (p) p.innerHTML = `<i class="av">${esc(k[0])}</i><h1>${esc(k)}${ic('tick')}</h1><p>${w.line}</p><div class="stats"><div><b>${w.used}</b>people use their work</div><div><b>${l.length}</b>${l.length === 1 ? 'Space' : 'Spaces'}</div></div><p class="quiet">Sample maker</p>`; });
  function board() {
    document.title = 'Makers · Sloosh'; const rows = [...Object.entries(WHO).map(([name, w]) => ({ name, ...w, s: GOODS.find(g => g.by === name) })), ...(me.board && me.mine.length ? [{ name: 'You', used: sums().l.length, line: 'Your Spaces', me: 1, s: me.mine[0] }] : [])].sort((a, b) => b.used - a.used);
    main.innerHTML = `<div class="head er-h"><h1>Most used makers</h1><div class="er-d"><span>Sample</span></div></div><ol class="bd">${rows.map((r, i) => `<li><a href="${r.me ? '#earnings' : '#by-' + slug(r.name)}"><i>${i + 1}</i><img src="${r.s.img || `media/${r.s.out[0]}.webp`}" alt=""><span><b>${esc(r.name)}${r.me ? '' : ic('tick')}</b><small>${esc(r.line)}</small></span><em>${r.used}<small>uses</small></em></a></li>`).join('')}</ol>${me.mine.length ? `<button class="bd-o" type="button" data-act="board" role="switch" aria-checked="${me.board}"><span>Show me here</span><i></i></button>` : ''}${foot()}`;
  }

  /* ---------- across the site ---------- */
  wrap('render', was => h => { const p = { sell, earnings, makers: board }[h]; if (!p) return was(h); was('plans'); document.body.dataset.page = 'earn'; api.dock(null); p(); });
  wrap('mark', was => () => { was(); if (!/^#(sell|earnings|makers)$/.test(location.hash)) return; document.body.dataset.page = 'earn'; $$('[data-tab]').forEach(t => t.removeAttribute('aria-current')); $('.slide').style.opacity = 0; });
  let wasShell = () => {}; wrap('shell', was => (wasShell = () => { was(); const m = $('[data-menu]'); m.querySelector('[data-act=share]')?.remove(); m.querySelector('[data-act=coins]')?.remove(); m.insertAdjacentHTML('afterbegin', `<a href="#sell">${ic('up')}Publish a Space</a>${me.mine.length || me.month ? `<a href="#earnings">${ic('bank')}Earnings</a>` : ''}<a href="#makers">${ic('trophy')}Makers</a>`); }));
  const priced = s => `<a class="tp sell" href="#space-${s.k}" data-piece="${s.k}"><div class="pic">${poster(s.out[0], 1)}<span class="pr">${tag(s)}</span></div><b>${esc(s.name)}</b><span>${ic(KIND[s.kind])}${s.kind} by ${esc(s.by)}</span></a>`;
  wrap('discover', was => () => { was(); const a = $('.lc-3d', main); a?.insertAdjacentHTML('beforebegin', `<section class="mk-r"><div class="sec"><h2>From makers</h2><a class="sl-btn" href="#makers">${ic('trophy')}See makers</a></div><div class="tpg">${GOODS.map(priced).join('')}</div></section>`); wake($('.mk-r', main)); });
  wrap('plansPage', was => () => { was(); $('.pls', main)?.insertAdjacentHTML('afterend', `<p class="pay-m">${ic('tick')}Credits you buy here also pay makers.</p>`); });
  wrap('apps', was => () => { was(); $('.starts', main)?.insertAdjacentHTML('afterend', `<a class="er-a" href="#sell"><i class="ob" data-ob="toaster" aria-hidden="true"></i><span><b>Made something good?</b>Publish it and get paid when it’s used</span>${ic('next')}</a>`); mint(main); });
  document.addEventListener('click', e => { const b = e.target.closest?.('[data-act=share]'); if (b) { e.preventDefault(); e.stopImmediatePropagation(); location.hash = 'sell'; } }, true);
});
