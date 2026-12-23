// Version 3. Four picks make a taste pass. You sign up to keep it, and every step after that adds a stamp.
const READS = {
  'quiet moody': ['Quiet and moody', 'cat', 'You let the product whisper.'], 'quiet bright': ['Quiet and bright', 'bird', 'You like room to breathe.'],
  'loud moody': ['Loud and moody', 'mouse', 'You like a little drama.'], 'loud bright': ['Loud and bright', 'dog', 'You want to be seen from space.'],
};
const STAMPS = [['user', 'Signed in'], ['spark', 'Made one'], ['plug', 'Connected'], ['user', 'Brought a friend'], ['post', 'Told people']];
// How many stamps each step has earned.
const EARNED = { welcome: 1, key: 1, badkey: 1, open: 1, make: 1, first: 2, connect: 2, wait: 2, invite: 3, shout: 3, check: 3, low: 3, earned: 5 };
const Game = {
  mount(root) {
    root.innerHTML = `<section class="game" data-theme="dark"></section>`; this.el = root.firstElementChild;
    this.key = e => { if (S.step !== 'door' || S.picks.length >= 4 || known() || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      const i = { ArrowLeft: 0, ArrowRight: 1 }[e.key]; if (i === undefined || e.repeat) return; e.preventDefault(); const b = this.el.querySelectorAll('.pair button')[i]; if (b) { Sloosh.sound.play('key', 'd'); setTimeout(() => Sloosh.sound.play('key', 'u'), 80); b.click(); } };
    addEventListener('keydown', this.key);
    this.tilt = e => { const p = this.el.querySelector('.pass'); if (!p || calm() || e.pointerType === 'touch') return; const r = p.getBoundingClientRect(); p.style.setProperty('--ry', ((e.clientX - r.left - r.width / 2) / innerWidth * 16).toFixed(2) + 'deg'); p.style.setProperty('--rx', (-(e.clientY - r.top - r.height / 2) / innerHeight * 12).toFixed(2) + 'deg'); };
    addEventListener('pointermove', this.tilt);
  },
  unmount() { removeEventListener('keydown', this.key); removeEventListener('pointermove', this.tilt); },
  picks() { return S.picks.length === 4 ? S.picks : [0, 1, 1, 0].map((d, i) => S.picks[i] ?? d); },
  read() { const w = this.picks().map((k, i) => PAIRS[i][k][1]); return { w, r: READS[`${w[0]} ${w[1]}`] }; },
  pass(fresh) {
    const { r } = this.read(), n0 = EARNED[S.step] || (known() ? 3 : 0), on = STAMPS.map((_, i) => i < n0);
    return `<div class="pass ${fresh ? 'fresh' : ''}" data-theme="yellow">
      <div class="phead">${mark('ink')}</div>
      <h2>${r[0]}.</h2><p>${r[2]}</p>
      <div class="pwho">${critter(r[1])}<div class="ppics">${this.picks().map((k, i) => pic(PAIRS[i][k][0])).join('')}</div></div>
      <div class="stamps">${STAMPS.map(([i, t], n) => `<span class="${on[n] ? 'on' : ''}">${ic(i)}<small>${t}</small></span>`).join('')}</div>
    </div>`;
  },
  update(prev) {
    const s = step(), a = arrival(), n = S.picks.length, el = this.el;
    el.dataset.step = S.step;
    if (S.step === 'door' && n < 4 && !known()) {
      el.dataset.mode = 'play';
      const again = prev && prev.skin === 'game' && prev.step === 'door' && n;
      const q = ['Which one would you post?', 'And out of these?', 'Which feels like you?', 'Last one. Go with your gut.'][n];
      el.innerHTML = `<header class="top">${mark('yellow')}${btn('arrow', 'Skip to sign in', 'skip', 'ghost', '')}</header>
        <div class="ask ${again ? '' : 'arrive'}"><p class="lead">${n ? 'Your taste pass is filling up.' : a.id === 'direct' ? 'Four picks, and your agent knows your taste.' : a.line}</p><h1>${q}</h1></div>
        <div class="pair">${PAIRS[n].map(([p, w], i) => `<button type="button" data-sound="big" data-act="pick:${i}" class="arrive" aria-label="Pick the ${w} one">${pic(p)}<span class="cap">${ic(i ? 'arrow' : 'left')}</span></button>`).join('')}</div>
        <div class="tray" aria-label="Your picks">${PAIRS.map((p, i) => `<span>${i < n ? pic(p[S.picks[i]][0]) : ''}</span>`).join('')}</div>`;
      return;
    }
    el.dataset.mode = 'pass';
    const fresh = S.step === 'door' && prev && prev.skin === 'game' && prev.picks.length === 3 && n === 4;
    const w = this.read().w;
    const body = { door: () => signIn(), typo: () => signIn({ error: 1 }), code: () => codeField(0), wrong: () => codeField(1), loading: () => loaderEyes, first: () => chatCard(), shout: () => tweetCard(true), check: () => tweetCard(false) }[S.step];
    const h = S.step === 'door' && !known() ? 'Keep your taste pass.' : s.h;
    const p = S.step === 'door' && !known() ? `You go for ${w[0]}, ${w[1]} and ${w[2]}, with ${w[3]} up front. Your agent will too.` : s.p;
    const inn = !['door', 'typo', 'code', 'wrong', 'blocked', 'loading'].includes(S.step);
    el.innerHTML = `${inn ? `<header class="top">${mark('yellow')}</header>` : topbar('yellow')}
      <div class="table"><div class="hold">${this.pass(fresh)}</div>
      <div class="next arrive"><h1 ${S.step === 'loading' ? 'data-lines' : ''}>${h}</h1>${p ? `<p class="lead">${p}</p>` : ''}${body ? body() : s.body || ''}${s.foot ? `<div class="foot">${s.foot}</div>` : ''}${S.step === 'door' && !known() ? btn('redo', 'Pick again', 'again', 'ghost', '') : ''}</div></div>`;
  },
};
