/* A drop is a month with a theme. Newest first; the first one leads the site. To add next month, add one object.
   run: the model that makes it here in one click, or false when it can only be made in an agent.
   agent: the agent this kind of work needs. It doesn't change the one a person picked for everything else. */
window.SLOOSH_DROPS = [
  { k: 'december', name: 'December', tabs: [
    { k: '3d', name: '3D', line: 'Built in code. Needs ChatGPT.', agent: 'chatgpt', run: false,
      items: ['d-ball', 'd-coin', 'x-2135477256680333553', 'x-2135352552531108343', 'x-2135423715362140325', 'x-2135395121692565862', 'x-2135365672230437338', 'x-2135434714299482393', 'x-2135374102181626022', 'x-2135519942820942253'] },
    { k: 'animation', name: 'Animation', line: 'One click, made with Kling.', run: { model: 'Kling 4.5 Preview', secs: 5 },
      items: ['clay', 'popup', 'jazz', 'puppets', 'anime', 'chalk', 'noodle', 'lamp', 'granny', 'freeze', 'race'] }
  ] }
];
/* Two 3D pieces of our own, drawn in code. */
(() => {
  const base = { type: 'tech', by: 'Sloosh', used: 0, published: '2026-12-23', kinds: ['3D'], secs: 6, video: true, ratio: 1.7778, ratios: [1.7778] };
  const st = window.SLOOSH_DISCOVER.strips; ['d-ball', 'd-coin'].forEach(k => { st[k] = { ratio: 1.7778, secs: 6, cuts: [0] }; });
  window.SLOOSH_DATA.spaces.push(
    { ...base, k: 'd-ball', name: 'A disco ball for your logo', title: 'A disco ball for your logo', line: 'Four flat colours, hundreds of mirrors.', out: ['d-ball'], tags: '3d disco ball mirror code canvas three.js spin logo',
      shots: [{ at: 0, label: 'Rings of mirrors' }, { at: 1.5, label: 'Four tones, no shine' }, { at: 3, label: 'Squares of light' }, { at: 4.5, label: 'Loops for ever' }],
      prompt: 'Build a turning disco ball in the browser, in code, on one HTML canvas. Ask me for two brand colours first.\n\nThe ball:\n- 19 rings of square mirrors, fewer near the top and bottom, so each stays square.\n- Give every mirror one of four flat tones, picked by how much it faces the light, up and to the left. No gradients and no glow.\n- Turn a few mirrors a hair off true, so they catch the light one at a time.\n\nThe light:\n- Throw hard-edged squares across the background. They slide as the ball turns.\n\nHow it moves:\n- One slow turn, looping. Dragging spins it and it slows down again.\n- If someone asked for less motion, show one still.\n\nShow me the still first. Then save a 6 second loop as an MP4 at 1280 by 720.' },
    { ...base, k: 'd-coin', name: 'A coin that flips', title: 'A coin that flips', line: 'Your mark on one side, a surprise on the other.', out: ['d-coin'], tags: '3d coin flip zdog logo code reward',
      shots: [{ at: 0, label: 'The surprise side' }, { at: .4, label: 'Up and over' }, { at: 1.9, label: 'Lands on your mark' }, { at: 3, label: 'And back again' }],
      prompt: 'Build a 3D coin that flips, in code, with Zdog drawn as SVG. Ask me for my logo as an SVG and one brand colour first.\n\nThe coin:\n- A thick disc with 48 ridges on the edge and a ring inside each face.\n- My logo on one side. A simple star on the other.\n- Flat colour only: a lighter face when it catches the light, a darker edge.\n\nHow it moves:\n- It hops and turns half way in just over a second, then rests.\n- Drag to spin it, click to flip it. It settles on a side.\n- If someone asked for less motion, show one still.\n\nShow me the still first. Then save a 6 second loop as an MP4 at 1280 by 720.' });
})();
