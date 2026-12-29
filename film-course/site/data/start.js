/* The beginner's path. READ is the maker's own prompt for lesson 1, word for word, beside the second it shows up in the film. */
export const READ = [
  [0, 'Lightning illuminates the enormous ship surrounded by mountainous waves.'],
  [2, 'Sailors scramble across the flooded deck.'],
  [3.9, 'Extreme close-up of Lucas’s hands tightening around the wooden wheel.'],
  [4.6, 'Lightning illuminates his determined expression.'],
  [8, 'Matt sliding across the flooded deck before planting his boots and pulling a heavy rope.'],
  [11, 'Extreme macro shot of Aidan’s silver left-hand hook catching a loose rope.'],
  [12, 'Rapid upward camera tilt toward his black tricorn and left eyepatch.'],
  [14.9, 'Hard cut to an extreme close-up of Lucas’s eyes.'],
  [19.8, 'Reveal an impossibly gigantic, nearly vertical wall of ocean water.'],
  [21.9, 'The entire pirate ship becomes a tiny silhouette.']
];
/* one question at a time: key, question, what the answer does, then choices: words, short name, picture, its shape */
const W = 16 / 9, T = 9 / 16;
export const ASK = [
  ['look', 'What does it look like?', 'Say this first. Everything else gets drawn this way.', [
    ['Real film, 35mm, soft grain', 'Real film', 'real', T], ['Hand-drawn anime, bold black ink', 'Ink anime', 'ink', W], ['Stop-motion paper cut-outs with real shadows', 'Paper', 'paper', T], ['Hand-drawn animation, thin brown pencil lines, flat colour', 'Pencil', 'drawn', W], ['1940s black-and-white film, deep blacks', 'Black and white', 'mono', W], ['Warm painterly 3D animation', 'Storybook', 'story', W]]],
  ['who', 'Who’s in it?', 'Give them one thing you’d spot from across the street.', [
    ['a small robot in a red scarf', 'A robot', 'robot2', W], ['a pirate captain with an eyepatch', 'A pirate', 'pirate', W], ['a masked swordsman in a straw hat', 'A swordsman', 'ink', W], ['a dancer in a flowered dress', 'A dancer', 'mono', W], ['a girl in a yellow raincoat', 'A girl', 'ruin', W], ['a traveller in a green hood', 'A traveller', 'drawn', W]]],
  ['where', 'Where are they?', 'One place. Name the floor, so the feet have something to stand on.', [
    ['on the wet deck of a ship in a storm', 'A ship', 'deck', W], ['on the icy ground of a small harbour', 'A frozen harbour', 'robot', W], ['on the wooden floor of an old dance hall', 'A dance hall', 'hall', W], ['on the hard floor of an empty night train', 'A night train', 'train', W], ['in shallow water in a flooded ruin', 'A flooded ruin', 'ruin', W], ['on a green hill under black clouds', 'A green hill', 'overalls', T]]],
  ['does', 'What do they do?', 'One small thing. Five seconds goes fast.', [
    ['turns around slowly', 'Turns around'], ['takes one slow step forward', 'Takes a step'], ['looks up, then holds still', 'Looks up'], ['bends down and picks something up', 'Picks something up'], ['stands completely still', 'Stands still']]],
  /* light has two wordings: outside, and inside */
  ['light', 'Where does the light come from?', 'Name the thing that’s making it. “Cinematic” isn’t a lamp.', [
    [['Cold blue lightning flashes from behind', 'Cold blue lightning flashes through the windows'], 'Lightning', 'bolt', W], [['Low sun from one side, long shadows', 'Low sun through one small window'], 'Low sun', 'window', W], [['One hard lamp high above', 'One hard lamp right overhead'], 'One lamp', 'lamp', W], [['Soft grey daylight, no hard shadows', 'Soft grey daylight from the windows, no hard shadows'], 'A grey day', 'grey', W], [['Red and violet neon in the rain', 'Red and violet neon through the windows'], 'Neon', 'neon', W], [['Orange sunset behind them', 'Orange sunset through the windows'], 'Sunset', 'robot2', W]]]
];
/* the places with a roof, and what colours turn into in a black-and-white film */
export const INSIDE = [2, 3];
export const GREY = [[/Cold blue l/, 'Bright l'], [/Red and violet neon/, 'Bright neon signs'], [/Orange sunset/, 'Low sunset'], [/red scarf/, 'dark scarf'], [/yellow raincoat/, 'pale raincoat'], [/green hood/, 'dark hood'], [/green hill/, 'grassy hill']];
export const SIZE = [['Wide shot', 'Wide', 1], ['Medium shot', 'Medium', 1.5], ['Close-up', 'Close', 2.3]];
/* from and to: how much bigger, how far across, how far down, in parts of the picture */
export const MOVE = [
  ['The camera holds still', 'Hold still', [1, 0, 0], [1, 0, 0], 'Best for your first one. The person moves, the camera doesn’t.'],
  ['The camera moves slowly closer', 'Move closer', [1, 0, 0], [1.32, 0, 0], 'We lean in. Good when something matters.'],
  ['The camera moves slowly back', 'Move back', [1.32, 0, 0], [1, 0, 0], 'Shows how small they are, or what they didn’t see.'],
  ['The camera pans slowly to the right', 'Look right', [1.24, .1, 0], [1.24, -.1, 0], 'It turns its head. It stays where it is.'],
  ['The camera tilts slowly up', 'Look up', [1.24, 0, -.1], [1.24, 0, .1], 'From the ground to the face. Makes them feel tall.'],
  ['Handheld camera, small natural shake', 'Handheld', [1.1, 0, 0], 'shake', 'Somebody is there, holding it.']
];
export const FOCUS = { robot2: [69, 46], pirate: [60, 42], ink: [56, 42], mono: [22, 34], ruin: [20, 34], drawn: [66, 52] };
export const LOOKED = [['Did the camera do only one thing?', 1], ['Is it the same person all the way through?', 4], ['Do the feet stick to the floor?', 14], ['Do the hands look like hands?', 7], ['Does it stop without a stutter?', 24]];
/* Words people say on a set. The fourth part finds them in a prompt, the fifth is a lesson that shows it, the last is a camera move or size to try. */
export const WORDS = [
  ['Camera', 'Locked-off', 'The camera is on a tripod and never moves.', /locked[- ]off|\btripod|holds? its position/i, 1, 'm0'],
  ['Camera', 'Dolly-in', 'The whole camera rolls closer. A zoom only makes the picture bigger.', /dolly-in|dolly in\b|push(es)? in/i, 6, 'm1'],
  ['Camera', 'Pull back', 'The camera rolls away and shows more of the place.', /pull(s)? back/i, 24, 'm2'],
  ['Camera', 'Pan', 'The camera stays put and turns its head left or right.', /\bpans?\b/i, 6, 'm3'],
  ['Camera', 'Tilt', 'The camera stays put and nods up or down.', /\btilts?\b/i, 20, 'm4'],
  ['Camera', 'Handheld', 'Somebody is holding it, so it moves a little.', /handheld/i, 19, 'm5'],
  ['Camera', 'Tracking shot', 'The camera moves next to somebody, at their speed.', /track(s|ing)/i, 10],
  ['Camera', 'Low angle', 'The camera is near the ground, looking up. Things look big.', /low[- ](wide )?angle|low wide/i, 10],
  ['Camera', '180-degree line', 'Left stays left, right stays right, so you always know who’s facing who.', /180-degree line/i, 16],
  ['Size', 'Wide shot', 'You see the whole person and the place.', /\bwide (shot|view)|wide photograph/i, 1, 's0'],
  ['Size', 'Medium shot', 'From the waist up. Good for people doing things.', /medium (shot|wide)/i, 4, 's1'],
  ['Size', 'Close-up', 'A face, or a hand. You see what they feel.', /close-?up/i, 5, 's2'],
  ['Size', 'Macro', 'So close that a clasp fills the screen.', /macro/i, 7],
  ['Lens', '24mm', 'A wide lens. It fits a lot in and makes near things huge.', /24mm/i, 3],
  ['Lens', '35mm', 'Close to how a room feels when you’re in it. It’s also the name of the film size.', /35mm/i, 6],
  ['Lens', '85mm', 'A portrait lens. It flattens things and flatters faces.', /85mm/i, 5],
  ['Lens', '180-degree shutter', 'Moving things blur a little, the way they do in films.', /180-degree shutter/i, 1],
  ['Lens', 'Rack focus', 'The sharp part jumps from one thing to another.', /rack focus/i, 6],
  ['Light', 'Key light', 'The main light. Say which side it comes from.', /key light/i, 7],
  ['Light', 'Rim light', 'Light from behind that draws a bright edge.', /rim light/i, 16],
  ['Light', 'Practical light', 'A lamp you can see in the shot, that really lights it.', /practical/i, 17],
  ['Light', 'Halation', 'The soft red glow old film gets around bright lights.', /halation/i, 23],
  ['Finish', 'Film grain', 'Tiny specks, like real film. A little hides a lot.', /grain/i, 12],
  ['Finish', 'LUT', 'A saved colour look. Put one over every shot so they match.', /\bLUT\b/, 12],
  ['Finish', 'Hard cut', 'One shot ends, the next one starts. No fade.', /hard[- ]cuts?/i, 16],
  ['Finish', 'SFX', 'Sound effects. Write the exact noise, and when it stops.', /\bSFX\b/, 9],
  ['Finish', 'Room tone', 'The quiet sound a room makes when nobody talks.', /room tone/i, 9],
  ['Finish', 'Foley', 'Footsteps, cloth and touches, recorded on purpose.', /foley/i, 12],
  ['Drawn', 'Sakuga', 'The bit of an anime where the drawing suddenly gets amazing.', /sakuga/i, 22],
  ['Drawn', 'Impact frame', 'One black-and-white drawing, right on the hit.', /impact frame/i, 22],
  ['Drawn', 'Line boil', 'Lines that wobble because every frame was drawn again.', /line boil/i, 21],
  ['Drawn', '12fps', 'Twelve drawings a second. Rougher, and it feels handmade.', /12fps/i, 21]
];
