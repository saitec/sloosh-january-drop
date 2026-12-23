// Version 2. One line. The biggest thing on every screen is the only thing you touch.
const Line = {
  mount(root) {
    root.innerHTML = `<section class="line" data-theme="yellow"><div class="lt"></div><div class="lb"></div></section>`;
    this.el = root.firstElementChild;
    this.fit = () => { const b = this.el.querySelector('[data-fit]'); if (!b) return;
      const text = b.value !== undefined ? (b.value || b.placeholder) : b.textContent, w = b.parentElement.clientWidth, max = Math.min(innerWidth * .1, innerHeight * .19, 148);
      this.ctx ||= document.createElement('canvas').getContext('2d'); this.ctx.font = '800 100px Outfit';
      const m = this.ctx.measureText(text).width * .97; b.style.fontSize = Math.max(26, Math.min(max, w / (m / 100) * .97)) + 'px'; };
    addEventListener('resize', this.fit); this.el.addEventListener('input', this.fit);
  },
  unmount() { removeEventListener('resize', this.fit); },
  update() {
    const s = step(), a = arrival(), big = (html, c = '') => `<div class="big ${c}">${html}</div>`, G = known();
    const mail = bad => `<form class="big" data-form="email" novalidate><label class="sr" for="email">Email</label><input data-fit id="email" type="email" autocomplete="email" placeholder="you@brand.com" value="${esc(S.email)}" ${bad ? 'aria-invalid="true" aria-describedby="fix"' : ''}></form>`;
    const mailKeys = G ? btn('google', 'Continue with Google', 'google', 'primary') + btn('arrow', 'Use email', 'email', '') : btn('arrow', 'Come in', 'email', 'primary') + btn('google', 'Continue with Google', 'google', '');
    const v = {
      door: () => ({ say: a.line, big: mail(), foot: mailKeys, note: G ? 'You used Google last time.' : a.team ? 'Northside covers your credits.' : COPY.offer }),
      typo: () => ({ say: COPY.typo[0], big: mail(1), foot: mailKeys, note: `<span id="fix">${COPY.typo[1]}</span>` }),
      code: () => ({ say: `${s.h} ${s.p}`, big: codeField(0), foot: s.foot }),
      wrong: () => ({ say: s.h, big: codeField(1), foot: s.foot, note: s.p }),
      blocked: () => ({ say: s.p, big: big(`<h1 data-fit>${s.h}</h1>`), foot: s.foot }),
      loading: () => ({ say: '<span data-lines>' + s.h + '</span>', big: loaderEyes, foot: '' }),
      welcome: () => ({ say: s.p, big: big(`<h1 data-fit>${a.known ? 'Welcome back.' : 'You are in.'}</h1>`), foot: s.foot, note: a.known || a.team ? '' : `${OFFER.start} credits are in your account.` }),
      key: () => ({ say: s.h, big: keyField(0), foot: s.foot }),
      badkey: () => ({ say: s.h, big: keyField(1), foot: s.foot, note: s.p }),
      open: () => ({ say: s.p, big: big(`<h1 data-fit>${s.h}</h1>`), foot: s.foot }),
      make: () => ({ say: s.h + ' ' + s.p, big: starterCards(), foot: s.foot }),
      first: () => ({ say: s.p, big: big(`<h1 data-fit>${s.h}</h1>`), foot: s.foot, extra: `<div class="hang">${pic(starter().img, starter().title)}</div>` }),
      connect: () => ({ say: s.h, big: `<div class="pickline" role="group" aria-label="Your agent">${AGENTS.map(g => `<button type="button" data-sound="tap" class="${g.id === S.agent ? 'is-on' : ''}" aria-pressed="${g.id === S.agent}" data-act="agent:${g.id}">${g.name}</button>`).join(' ')}</div>`, foot: s.foot, note: AGENTS.find(g => g.id === S.agent).how + `<code>${esc(AGENTS.find(g => g.id === S.agent).copy)}</code>` }),
      wait: () => ({ say: s.p, big: big(`<h1 data-fit>${HELLO}</h1>`), foot: s.foot, extra: loaderEyes }),
      invite: () => ({ say: `${s.h} ${s.p}`, big: big(`<h1 data-fit>${LINK}</h1>`), foot: s.foot, extra: friendRows() }),
      shout: () => ({ say: `${s.h} ${s.p}`, big: `<textarea id="tweet" class="draft" rows="4" aria-label="Your post">${esc(tweetText())}</textarea>`, foot: s.foot }),
      check: () => ({ say: s.p, big: big(`<h1 data-fit>Looking for your post.</h1>`), foot: s.foot, extra: loaderEyes }),
      earned: () => ({ say: s.p, big: big(`<h1 data-fit>${s.h}</h1>`), foot: s.foot, extra: earnedRows() }),
      low: () => ({ say: `${s.h} ${s.p}`, big: `<div class="pickline"><button type="button" data-sound="key" data-act="go:invite">Invite a friend, get ${OFFER.friend}.</button><button type="button" data-sound="key" data-act="go:shout">Post about it, get ${OFFER.post}.</button><button type="button" data-sound="key" data-act="go:connect">Get Lite for $1.</button></div>`, foot: '' }),
    }[S.step]();
    const inn = !['door', 'typo', 'code', 'wrong', 'blocked', 'loading'].includes(S.step);
    this.el.dataset.step = S.step;
    this.el.querySelector('.lt').innerHTML = inn ? `<header class="top">${mark('ink')}</header>` : topbar('ink');
    this.el.querySelector('.lb').innerHTML = `<p class="say arrive">${v.say}</p><div class="mid arrive">${v.big}</div><div class="foot arrive">${v.foot || ''}</div><div class="note arrive">${v.note || ''}${S.step === 'door' || S.step === 'typo' ? `<p class="legal">${LEGAL}</p>` : ''}</div>${v.extra ? `<div class="extra arrive">${v.extra}</div>` : ''}`;
    this.fit();
  },
};
