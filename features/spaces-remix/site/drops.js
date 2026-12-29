/* A drop is a month with a theme. Newest first; the first one leads the site. To add next month, add one object.
   launch: the card on top of the tab: what dropped, and how to use it.
   run: the model that makes it here in one click, or false when it can only be made in an agent.
   agent: the agent this kind of work needs. It doesn't change the one a person picked for everything else. */
window.SLOOSH_DROPS = [
  { k: 'december', name: 'December', tabs: [
    { k: '3d', name: '3D', launch: { title: 'ChatGPT dropped Astra', line: '3D just got a lot crazier. Here’s the wildest of it, one click away.', steps: ['Pick one', 'Fit it to your brief', 'Astra builds it'] }, agent: 'chatgpt', run: false,
      items: ['d-ball', 'x-2135374102181626022', 'd-coin', 'x-2135365672230437338', 'x-2135434714299482393', 'x-2135519942820942253', 'x-2135477256680333553', 'x-2135352552531108343', 'x-2135423715362140325', 'x-2135395121692565862'] },
    { k: 'animation', name: 'Animation', launch: { title: 'Kling 4.5 has dropped', line: 'Longer, smoother animation. Remake any of these in one click.', steps: ['Pick one', 'Fit it to your brief', 'Kling animates it'], clips: ['popup', 'anime', 'jazz', 'puppets'] }, run: { model: 'Kling 4.5 Preview', secs: 5 },
      items: ['clay', 'popup', 'jazz', 'puppets', 'anime', 'chalk', 'noodle', 'lamp', 'granny', 'freeze', 'race'] }
  ] }
];
/* Two 3D pieces of our own, drawn in code. */
(() => {
  const base = { type: 'tech', by: 'Sloosh', used: 0, published: '2026-12-23', kinds: ['3D'], secs: 6, video: true, ratio: 1.7778, ratios: [1.7778] };
  const st = window.SLOOSH_DISCOVER.strips; ['d-ball', 'd-coin'].forEach(k => { st[k] = { ratio: 1.7778, secs: 6, cuts: [0] }; });
  window.SLOOSH_DATA.spaces.push(
    { ...base, k: 'd-ball', name: 'A disco ball for your logo', title: 'A disco ball for your logo', line: 'Hundreds of mirrors, each one catching the light.', out: ['d-ball'], tags: '3d disco ball mirror code canvas three.js spin logo',
      shots: [{ at: 0, label: 'Rings of mirrors' }, { at: 1.5, label: 'Each reflects the room' }, { at: 3, label: 'Light lands on the wall' }, { at: 4.5, label: 'Loops for ever' }],
      prompt: 'Build a turning disco ball in the browser, in code, on one HTML canvas. Ask me for two brand colours first.\n\nThe ball:\n- 24 rings of mirrors in straight columns. Use fewer mirrors only near the top and bottom, in steps of four.\n- Colour each mirror by what it reflects: a dark room, one bright lamp up and to the left, a smaller one low on the right. Use nine flat tones, dark gold to white. No gradients and no glow.\n- Tilt every mirror a hair off true, so they catch the lamp one at a time.\n- Where a mirror looks straight into the lamp, draw a thin four-point star.\n- Hang it from a cord with a small metal cap.\n\nThe light:\n- Send a beam from the mirrors to a flat wall behind. The spots sit on long curves, grow as they leave the ball, and slide as it turns.\n\nHow it moves:\n- One slow turn, looping. Dragging spins it and it slows down again.\n- If someone asked for less motion, show one still.\n\nShow me the still first. Then save a 6 second loop as an MP4 at 1280 by 720.' },
    { ...base, k: 'd-coin', name: 'A coin that flips', title: 'A coin that flips', line: 'Your mark on one side, a surprise on the other.', out: ['d-coin'], tags: '3d coin flip zdog logo code reward',
      shots: [{ at: 0, label: 'The surprise side' }, { at: .4, label: 'Up and over' }, { at: 1.9, label: 'Lands on your mark' }, { at: 3, label: 'And back again' }],
      prompt: 'Build a 3D coin that flips, in code, with Zdog drawn as SVG. Ask me for my logo as an SVG and one brand colour first.\n\nThe coin:\n- A thick disc with 48 ridges on the edge and a ring inside each face.\n- My logo on one side. A simple star on the other.\n- Flat colour only: a lighter face when it catches the light, a darker edge.\n\nHow it moves:\n- It hops and turns half way in just over a second, then rests.\n- Drag to spin it, click to flip it. It settles on a side.\n- If someone asked for less motion, show one still.\n\nShow me the still first. Then save a 6 second loop as an MP4 at 1280 by 720.' });
})();

/* Discover. `launches` are the newest models, newest first: film = one of our own films made with that model; without one, its longest film goes up on the board.
   `makes` are the films in the yellow machine, as the end of the sentence "Make 30 seconds of ...". `news` is short, and every line has its source. */
window.SLOOSH_DROPS_DISCOVER = {
  launches: [
    { tab: 'Seedance 2.6', model: 'Seedance 2.6', film: 'coupe', h: '4K film, sound included', line: 'The newest from ByteDance.', make: 'coupe' },
    { tab: 'Kling 4.5', model: 'Kling 4.5 Preview', h: 'One take, up to 45 seconds', line: 'Out now as a preview.', go: '#drop-animation', label: 'Animate with it' },
    { tab: 'Astra', agent: 'chatgpt', h: 'Whole 3D worlds from ChatGPT', line: 'Ask, and Astra builds it in code.', go: '#drop-3d', label: 'Make it 3D' },
    { tab: 'HappyWan', model: 'HappyWan', film: 'race', h: 'Hand it 50 references', line: 'Long films with sound, from Alibaba.', make: 'race' }
  ],
  makes: [{ k: 'race', hero: 1, say: 'a city-wide race' }, { k: 'noodle', say: 'noodles by bicycle' }, { k: 'granny', say: 'tea, then ninjas' }, { k: 'coupe', hero: 1, say: 'a downhill drift' }, { k: 'puppets', say: 'a puppet fight' }, { k: 'jazz', say: 'a painted jazz club' }, { k: 'lamp', hero: 1, say: 'a lamplighter' }, { k: 'portal', hero: 1, say: 'a wild chase' }],
  news: [
    { d: '2026-12-16', h: 'Seedance 2.6 is out', p: 'ByteDance says people stay the same.', url: 'https://technode.com/2026/12/16/bytedance-launches-seedance-2-6-with-improved-video-editing-and-extension/' },
    { d: '2026-12-16', h: 'Muse Video 2 is here', p: 'Meta plans to put it in its ad tools.', url: 'https://ppc.land/thirty-seconds-sound-included-metas-new-video-model-heads-for-ad-tools/' },
    { d: '2026-12-14', h: 'Kling 4.5 opened as a preview', p: 'Films up to 45 seconds.', url: 'https://technode.com/2026/12/15/kling-launches-4-5-preview-with-45-second-videos-and-lower-cost-draft-mode/' },
    { d: '2026-12-11', h: 'GPT-6.3 Astra got better at 3D', p: 'OpenAI’s newest, for harder builds.', url: 'https://9to5mac.com/2026/12/11/openai-gpt-6-3-astra-announcement/' }
  ]
};
