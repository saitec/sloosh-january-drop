// Today's screens next to the new ones, then every screen drawn. Each picture opens its live version.
const Compare = {
  unmount() {}, update() {},
  mount(root) {
    const old = (img, name, text) => `<div class="shot"><img src="shots/${img}.webp" alt="${name}" loading="lazy"><b>${name}</b><span>${text}</span></div>`;
    const live = (skin, id, name, text = '', from = 'direct') => `<button type="button" class="shot" data-sound="tap" data-act="see:${skin}-${id}-${from}"><img src="shots/${skin}-${id}-${from}.webp" alt="" loading="lazy">${text ? `<b>${name}</b><span>${text}</span>` : name}</button>`;
    const rows = [
      ['', 'Today', 'New'],
      ['Joining by email', 'First name, last name and email', 'Email'],
      ['Pressing Log in, first visit', 'Opens the sign up form', 'Opens the login'],
      ['What Sloosh is', '"Make images and videos with AI."', '"The front page of taste for your brand."'],
      ['Headline', 'The same for everyone', `${ARRIVALS.length} headlines, one for each way in`],
      ['Free credits', `${OFFER.start}`, `Still ${OFFER.start}`],
      ['After sign in', 'Everyone lands on Explore (September audit)', 'Three things to make, one already picked'],
      ['Your agent', 'A link in the menu', 'Offered right after the first make, and checked'],
      ['Invite codes', 'Asked for at the Discussions door', 'Carried through sign up, or typed after it'],
      ['Friends and posts', 'No reward yet', 'Both pay, and you watch the credits land'],
    ];
    const bars = (list, top) => list.map(([n, t, note]) => `<div><span>${t}${note ? `<br><small>${note}</small>` : ''}</span><span class="b"><i style="width:${n / top * 80}%"></i>${n}</span></div>`).join('');
    const board = (skin, name) => `<section><h2>${name}</h2><div class="board">${STEPS.map(([id, n]) => id === 'login' ? live(skin, 'door', n, '', 'back') : live(skin, id, n)).join('')}</div></section>`;
    root.innerHTML = `<div class="cmp" data-theme="light">
      <section><h1>Today, and three ways in.</h1><p class="lead">Today's screens were captured from sloosh.ai on 23 December. Press any new screen to use it.</p>
        <div class="shot4">${old('old-signup', 'Sign up today', 'Three fields, or Google.')}${old('old-login', 'Login today', 'The same page with one field.')}
        ${live('eyes', 'door', 'Eyes', 'Sloosh looks at you, then you fall in.')}${live('line', 'door', 'One line', 'One question on an empty page.')}
        ${live('game', 'door', 'Taste test', 'Four picks, then sign up to keep them.')}${live('game', 'earned', 'Taste pass', 'It fills up as you go.')}</div></section>
      <section><h2>What changes</h2><div class="diff">${rows.map((r, i) => `<div class="${i ? '' : 'hd'}"><b>${r[0]}</b><span>${r[1]}</span><span>${r[2]}</span></div>`).join('')}</div></section>
      <section><h2>Where people stop today</h2><p class="lead">PostHog, 14 to 20 December, from the team's weekly report in Slack.</p>
        <div class="leak"><b>On the website, 232 people signed up</b>${bars([[232, 'Signed up', ''], [131, 'Made something', '14.4 minutes to the first one, in the middle case'], [71, 'Opened Studio or a Space, never pressed Generate', 'So: three starters and one button']], 232)}
        <b>In the ChatGPT app, 124 people signed up</b>${bars([[124, 'Signed up', ''], [49, 'Said yes, never got connected', 'So: a hello that proves it works'], [19, 'Made something', '']], 124)}</div>
        <p class="lead">The front door matters less than the minute after it. That is why the first make now comes before connecting an agent.</p></section>
      <section><h2>What the best ones do</h2><div class="lessons">
        ${[['Let people start first', 'Duolingo moved sign up behind a lesson. Its growth lead put the gain at about 20% more daily users. Taste test does this with four picks.', 'https://taplytics.com/blog/duolingo-ab-test-onboarding', 'Taplytics on Duolingo'],
          ['Make before the account', 'Lovable puts a working prompt on its homepage. The starters here could move in front of sign up next.', 'https://supademo.com/user-flow-examples/lovable', 'Supademo on Lovable'],
          ['Never open on a blank page', 'Canva opens on templates people can react to. Every new account here opens on three starters.', 'https://supademo.com/user-flow-examples/canva', 'Supademo on Canva'],
          ['Pay for use, for both sides', 'Dropbox gives both friends space once the new one has installed it. Here the friend has to make something first.', 'https://help.dropbox.com/storage-space/earn-space-referring-friends', 'Dropbox help'],
          ['Let the data pick the moment', 'PostHog tests which early action best predicts people staying. My guess is one thing made in the first day.', 'https://posthog.com/product-engineers/activation-metrics', 'PostHog on activation']]
          .map(([h, t, u, n]) => `<div><h3>${h}</h3><span>${t}</span><a href="${u}" target="_blank" rel="noopener">${n}</a></div>`).join('')}</div></section>
      <section><h2>What PostHog should hear</h2><p class="lead">The calls are in the code and stay silent until PostHog is on the page. Each one says which version and where the person came from. No emails, no codes.</p>
        <div class="diff two">${[...Object.values(EVENTS).filter(e => e[1]), ['first_make_started', 'They press Make this one'], ['agent_connected', 'The hello lands']].map(([e, t]) => `<div><code>${e}</code><span>${t}</span></div>`).join('')}</div></section>
      <section><h2>Where I would use each</h2><div class="diff">
        <div class="hd"><b></b><span>Use it for</span><span>Because</span></div>
        <div><b>Eyes</b><span>The main sign up and login page</span><span>It shows the work and keeps the form in view.</span></div>
        <div><b>One line</b><span>The plugin, and anyone mid-task</span><span>They want to get back to what they were doing.</span></div>
        <div><b>Taste test</b><span>Links from friends, and launch invites</span><span>It gives a friend something to do first.</span></div></div>
        <p class="lead">This is my judgement. No visitor has used these yet, so test Eyes against today's page first.</p></section>
      <section><h2>Numbers to approve</h2><div class="diff">
        <div class="hd"><b></b><span>Credits</span><span>Paid when</span></div>
        <div><b>Signing up</b><span>${OFFER.start}, live today</span><span>The account opens</span></div>
        <div><b>Bringing a friend</b><span>${OFFER.friend}, my suggestion</span><span>The friend makes their first thing</span></div>
        <div><b>Posting on X</b><span>${OFFER.post}, my suggestion</span><span>We find the post, once per person</span></div></div></section>
      <section><h2>Every way in</h2><div class="board">${ARRIVALS.map(a => live('eyes', 'door', a.name, '', a.id)).join('')}</div></section>
      ${board('eyes', 'Every screen of Eyes')}${board('line', 'Every screen of One line')}${board('game', 'Every screen of Taste test')}
    </div>`;
  },
};
