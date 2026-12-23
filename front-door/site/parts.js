// Small pieces every version shares.
const I = {
  spark: '<path d="M12 3l2.1 6.9L21 12l-6.9 2.1L12 21l-2.1-6.9L3 12l6.9-2.1z" fill="currentColor"/>',
  play: '<path d="M7 4.5l12 7.5-12 7.5z" fill="currentColor"/>', arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  left: '<path d="M19 12H5M11 6l-6 6 6 6"/>', plus: '<path d="M12 5v14M5 12h14"/>',
  copy: '<rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M5 15V6.5A2.5 2.5 0 0 1 7.5 4H15"/>',
  grid: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>',
  redo: '<path d="M20 11a8 8 0 1 0-2.4 5.7"/><path d="M20 4v7h-7"/>', plug: '<path d="M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0zM12 17v4"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
  alert: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5M12 16.5v.01"/>', spin: '<path d="M12 3a9 9 0 1 0 9 9"/>',
  tag: '<path d="M4 4h7.5L20 12.5 12.5 20 4 11.5z"/><circle cx="8.5" cy="8.5" r="1" fill="currentColor"/>',
  coin: '<circle cx="12" cy="12" r="8.5"/><path d="M12 8v8M9.5 10h3.7a1.6 1.6 0 0 1 0 3.2H10"/>',
  upload: '<path d="M12 16V5M7 9l5-5 5 5M5 20h14"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>', pencil: '<path d="M4 20l4-1L19 8l-3-3L5 16z"/>',
  sound: '<path d="M4 10v4h3l5 4V6l-5 4z" fill="currentColor"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>',
  mute: '<path d="M4 10v4h3l5 4V6l-5 4z" fill="currentColor"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>',
  eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',
  lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3"/>', talk: '<path d="M4 5h16v11h-9l-4.500 3.500V16H4z"/>',
  mail: '<rect x="3.5" y="5.5" width="17" height="13" rx="2.5"/><path d="M4.5 8l7.5 5.5L19.5 8"/>',
  google: '<path d="M20 12h-7.5M20 12a8 8 0 1 1-2.6-5.9"/>', post: '<path d="M4.5 4.5l15 15M19 4.5l-14.5 15"/>',
};
const ic = (n, c = '') => `<svg class="${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n]}</svg>`;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// kind: primary, ghost or '' for the plain key
const btn = (icon, label, act, kind = '', size = '48', extra = '') =>
  `<button type="button" class="sl-btn ${kind && 'sl-btn--' + kind} ${size && 'sl-btn--' + size}" data-act="${act}" ${extra}>${ic(icon)}<span>${label}</span></button>`;
const pic = (n, alt = '') => `<img src="img/${n}.webp" alt="${alt}" draggable="false">`;
const critter = (n, cls = '') => `<img class="crit ${cls}" src="critters/${n}.webp" alt="" draggable="false">`;
const mark = tone => `<img class="mark" src="ds/wordmark-${tone}.svg" alt="Sloosh">`;

// The wordmark's own eyes. Pupils are round, eyes are eggs, the ring is one weight all the way round.
const EYES = ['M716.711 346.684C703.231 377.664 682.871 407.744 653.221 423.994C623.151 440.474 588.061 437.714 561.171 416.554C548.721 406.754 538.641 395.224 530.311 381.534C484.411 306.104 485.541 200.924 517.771 120.164C525.331 101.224 535.081 84.484 547.641 68.954C559.441 54.374 573.651 43.284 591.051 36.304C624.081 23.054 658.481 33.404 682.841 58.214C712.471 88.384 728.991 135.564 736.011 177.024C739.301 196.454 740.121 215.264 739.791 235.004C739.131 273.614 732.111 311.264 716.701 346.684H716.711Z', 'M973.38 407.396C944.49 434.966 906.35 444.186 871.54 422.966C837.37 402.136 816.54 362.456 805.44 324.236C785.74 256.376 789.51 183.906 815.99 118.396C823.71 99.2955 833.77 81.9955 847.1 66.5855C872.2 37.5755 909.5 21.4655 946.14 35.9755C985.16 51.4155 1007.82 92.8655 1020.23 131.846C1038.48 189.166 1039.62 249.916 1025.14 308.306C1016.32 343.876 999.69 382.276 973.37 407.386L973.38 407.396Z'];
const eyePair = (cls = '', label = '') => `<svg class="eyepair ${cls}" viewBox="466 2 598 462" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}>
  <defs><clipPath id="el"><path d="${EYES[0]}"/></clipPath><clipPath id="er"><path d="${EYES[1]}"/></clipPath></defs>
  <g stroke="#0A0A0A" stroke-width="56" stroke-linejoin="round">${EYES.map(d => `<path d="${d}"/>`).join('')}</g>
  ${EYES.map((d, i) => `<g clip-path="url(#${i ? 'er' : 'el'})"><path d="${d}" fill="#FFF"/><circle class="pp" cx="${i ? 914 : 617}" cy="238" r="50"/><g class="ld"><rect x="${i ? 780 : 480}" y="-480" width="270" height="480"/><rect x="${i ? 780 : 480}" y="-22" width="270" height="22" fill="#0A0A0A"/></g><path class="lash" d="M${i ? 838 : 541} 270q76 62 152 0" fill="none" stroke="var(--lash,#0A0A0A)" stroke-width="22" stroke-linecap="round"/></g>`).join('')}</svg>`;
const loaderEyes = eyePair('look', 'Loading');

const arrival = () => ARRIVALS.find(a => a.id === S.from);
const known = () => arrival().known;

const emailField = (o = {}) => `
  <form class="mailform" data-form="email" novalidate>
    <div class="sl-field ${o.error ? 'is-error' : ''}">
      <label for="email">Email</label>
      <div class="sl-input"><input id="email" type="email" inputmode="email" autocomplete="email" placeholder="you@brand.com" value="${esc(S.email)}" ${o.error ? 'aria-invalid="true" aria-describedby="fix"' : ''}>
        <button class="sl-btn sl-btn--primary go" aria-label="Continue with email" type="submit">${ic('arrow')}<span>Come in</span></button></div>
      ${o.error ? `<div class="fix" id="fix">${ic('alert')}<span>${COPY.typo[1]}</span></div>` : ''}
    </div>
  </form>`;

const codeField = bad => `
  <form class="codeform ${bad ? 'is-bad' : ''}" data-form="code">
    <label class="sr" for="code">Six digit code</label>
    <div class="slots" aria-hidden="true">${'<i></i>'.repeat(6)}</div>
    <input id="code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="[0-9]*">
  </form>`;

// The launch invite: one code, typed as keycaps. The eyes open a little with every letter.
const keyField = bad => `
  <form class="keyform ${bad ? 'is-bad' : ''}" data-form="key" style="--open:${bad ? 0 : Math.min(1, S.key.length / 6)}">
    ${eyePair('peek')}
    <label class="sr" for="key">Your invite code</label>
    <div class="caps"><div class="capline" aria-hidden="true"></div><input id="key" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="12" value="${esc(S.key)}"></div>
  </form>`;

// Three things to make, so nobody starts at an empty box.
const starter = () => STARTERS.find(s => s.id === S.starter);
const starterCards = () => `<div class="starters" role="group" aria-label="Pick one">${STARTERS.map(s => `<button type="button" data-sound="tap" data-act="starter:${s.id}" aria-pressed="${s.id === S.starter}" class="${s.id === S.starter ? 'is-on' : ''}">${pic(s.img)}<span>${s.title}</span></button>`).join('')}</div>`;
const tweetText = () => S.tweet ?? TWEET(starter().thing);

// The chat a person sees after their first make: what the harness did, step by step.
const chatCard = () => `
  <div class="chat" data-theme="light">
    <p class="you">${starter().prompt}</p>
    <div class="sl-mcp">
      <div class="sl-mcp__head"><h4>${starter().title}</h4><span class="sl-state sl-state--done">${ic('check')}Keep it</span></div>
      <div class="sl-mcp__body">
        <div class="made">${pic(starter().img, starter().title)}</div>
        <div class="sl-steps">
          ${['Looked at good work first', 'Agreed one bold idea with you', 'Checked it against your brand', 'Saved what you liked'].map(t => `<div class="sl-step is-done"><span class="dot">${ic('check')}</span>${t}</div>`).join('')}
        </div>
      </div>
    </div>
  </div>`;

const tweetCard = live => `
  <div class="tweet" data-theme="dark">
    <div class="who"><span class="av">${critter('bird')}</span><b>You</b></div>
    ${live ? `<textarea id="tweet" aria-label="Your post" rows="4">${esc(tweetText())}</textarea>` : `<p>${esc(tweetText())}</p>`}
    <div class="shot">${pic(starter().img, starter().title)}</div>
  </div>`;

const friendRows = () => `
  <div class="rows">
    <div>${ic('check')}<span>Ines made their first thing</span><b>+${OFFER.friend}</b></div>
    <div>${ic('clock')}<span>Tom signed up and is looking around</span><b>Soon</b></div>
  </div>`;
const earnedRows = () => `
  <div class="rows">
    <div>${ic('user')}<span>Ines made their first thing</span><b>+${OFFER.friend}</b></div>
    <div>${ic('post')}<span>You posted about Sloosh</span><b>+${OFFER.post}</b></div>
  </div>`;
const builtIn = () => `<ul class="built">${BUILT_IN.map(([i, t]) => `<li>${ic(i)}<span>${t}</span></li>`).join('')}</ul>`;

const agentPicker = () => {
  const a = AGENTS.find(a => a.id === S.agent);
  return `<div class="agents" role="group" aria-label="Your agent">${AGENTS.map(g => `<button type="button" class="sl-pill sl-pill--choice ${g.id === S.agent ? 'is-on' : ''}" aria-pressed="${g.id === S.agent}" data-act="agent:${g.id}">${g.name}</button>`).join('')}</div>
    <p class="how">${a.how}</p>
    <div class="copyline"><code>${esc(a.copy)}</code></div>`;
};
const line = t => `<div class="copyline"><code>${esc(t)}</code></div>`;

const lowChoices = () => `
  <div class="ways">
    <button type="button" data-sound="key" data-act="go:invite">${ic('user')}<span>Invite a friend</span><b>+${OFFER.friend}</b></button>
    <button type="button" data-sound="key" data-act="go:shout">${ic('post')}<span>Post about it on X</span><b>+${OFFER.post}</b></button>
    <button type="button" data-sound="key" data-act="go:connect">${ic('tag')}<span>Get Lite for the first month</span><b>$1</b></button>
  </div>`;

// Words and actions for a step. Layout is each version's own job.
function step() {
  const a = arrival(), c = COPY[S.step];
  switch (S.step) {
    case 'door': case 'typo': return { h: a.line, p: a.sub };
    case 'code': return { h: c[0], p: `${c[1]} ${esc(S.email || 'you@brand.com')}.`, foot: btn('redo', 'Send a new code', 'resend', 'ghost', '') + btn('left', 'Change email', 'go:door', 'ghost', '') };
    case 'wrong': return { h: c[0], p: c[1], foot: btn('redo', 'Send a new code', 'resend', '', '') + btn('left', 'Change email', 'go:door', 'ghost', '') };
    case 'blocked': return { h: c[0], p: c[1], foot: btn('pencil', 'Write to a person', 'note:This would open a message to support.', 'primary') + btn('left', 'Use another email', 'go:door', 'ghost') };
    case 'loading': return { h: c[0], p: '' };
    case 'welcome': return { h: a.known ? 'Welcome back.' : a.team ? 'You are in Northside.' : `You are in, with ${OFFER.start} credits.`, p: a.after,
      foot: btn(a.next[0], a.next[1], 'go:' + a.next[2], 'primary') + (a.next[2] === 'key' ? btn('play', 'Skip for now', 'go:make', 'ghost') : btn('lock', 'I have an invite code', 'go:key', 'ghost')) };
    case 'key': return { h: c[0], p: c[1], body: keyField(0), foot: btn('lock', 'Unlock', 'unlock', 'primary') + btn('play', 'Skip for now', 'go:make', 'ghost') };
    case 'badkey': return { h: c[0], p: c[1], body: keyField(1), foot: btn('lock', 'Unlock', 'unlock', 'primary') + btn('play', 'Skip for now', 'go:make', 'ghost') };
    case 'open': return { h: c[0], p: c[1], foot: btn('talk', 'See what people ask', 'note:This would open Discussions.', 'primary') + btn('spark', 'Make something', 'go:make', 'ghost') };
    case 'make': return { h: c[0], p: c[1], body: starterCards(), foot: btn('spark', 'Make this one', 'make', 'primary') + '<span class="hint">About 1 credit</span>' };
    case 'first': return { h: c[0], p: c[1], foot: btn('plug', 'Do this in my agent', 'go:connect', 'primary') + btn('user', `Share it, get ${OFFER.friend}`, 'go:invite', 'ghost') };
    case 'connect': return { h: c[0], p: c[1], body: agentPicker(), foot: btn('copy', 'Copy', 'copy:agent', 'primary') + btn('check', 'I added it', 'go:wait', 'ghost') };
    case 'wait': return { h: c[0], p: c[1], body: line(HELLO), foot: btn('copy', 'Copy hello', 'copy:hello', 'primary') + btn('play', 'Make one here', 'go:make', 'ghost') };
    case 'invite': return { h: c[0], p: c[1], body: line(LINK) + friendRows(), foot: btn('copy', 'Copy my link', 'copy:link', 'primary') + btn('post', 'Post about it', 'go:shout', 'ghost') };
    case 'shout': return { h: c[0], p: c[1], foot: btn('post', 'Post on X', 'go:check', 'primary') + btn('user', 'Invite a friend', 'go:invite', 'ghost') };
    case 'check': return { h: c[0], p: c[1], foot: btn('spark', 'Keep making', 'go:earned', 'primary') };
    case 'earned': return { h: `${OFFER.friend + OFFER.post} credits landed.`, p: c[1], body: earnedRows(), foot: btn('spark', 'Make something', 'go:make', 'primary') + btn('user', 'Invite another', 'go:invite', 'ghost') };
    case 'low': return { h: c[0], p: c[1], body: lowChoices() };
  }
}

// Sign in choices. Returning people see the way they used last time, first.
const signIn = o => (known()
  ? `${btn('google', 'Continue with Google', 'google', 'primary', '48', 'data-wide')}<p class="hint">You used Google last time.</p>${emailField(o)}`
  : `${btn('google', 'Continue with Google', 'google', 'primary', '48', 'data-wide')}${emailField(o)}<p class="hint">${ic('coin')}${arrival().team ? 'Northside covers your credits.' : COPY.offer}</p>`) + `<p class="legal">${LEGAL}</p>`;

const topbar = tone => `<header class="top">${mark(tone)}${known()
  ? btn('plus', 'I am new here', 'from:direct', 'ghost', '') : btn('user', 'I have been here', 'from:back', 'ghost', '')}</header>`;
