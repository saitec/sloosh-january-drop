/* Everything the January drop shows. The three brands, their pictures and all the sample work are made up. */
const pic = (...k) => k.map(x => 'w-' + x);
export const BRANDS = [
  { k: 'northwind', name: 'Northwind Apparel', short: 'Northwind', cover: 'w-ridge-coffee', folders: [['Products', pic('jacket', 'pack', 'bottle')], ['Ads', pic('ad-muddy', 'ad-weather', 'ad-hat')], ['Photos', pic('rain', 'tent-lake', 'coast-walk')]],
    rules: ['Show it in bad weather', 'Never a clean boot', 'Four words at most', 'No sun, ever'] },
  { k: 'harbor', name: 'Harbor Home', short: 'Harbor', cover: 'w-harbor-sofa', folders: [['Products', pic('jug', 'chair', 'wool-stack')], ['Photos', pic('linen-light', 'sun', 'harbor-sofa')]],
    rules: ['Morning light only', 'Leave room to breathe', 'No people', 'One thing in the frame'] },
  { k: 'juniper', name: 'Juniper Kids', short: 'Juniper', cover: 'w-juniper-boots', folders: [['Products', pic('kidcaps', 'kidtees', 'launchpack')], ['Ads', pic('kidrain', 'turntable', 'juniper-boots')]],
    rules: ['Bright, never neon', 'Show every colour', 'Words a five year old knows', 'No faces'] }
];
export const NAMES = { jacket: 'Waxed jacket', pack: 'Field pack', bottle: 'Flask', 'ad-muddy': 'Muddy is fine', 'ad-weather': 'Made for weather', 'ad-hat': 'Bring the hat', rain: 'Hood up', 'tent-lake': 'One night out', 'coast-walk': 'The coast path', 'ridge-coffee': 'Coffee on the ridge',
  jug: 'Plum jug', chair: 'Pier chair', 'wool-stack': 'Wool throw', 'linen-light': 'Slow morning', sun: 'First cup', 'harbor-sofa': 'The good seat', kidcaps: 'Sun caps', kidtees: 'Four tees', launchpack: 'Little pack', kidrain: 'Splash day', turntable: 'Red runners', 'juniper-boots': 'Puddle boots' };

/* The five places looked at before anything is made. */
export const PLACES = ['Your Warehouse', 'The Sloosh library', 'Pinterest', 'The internet', 'Great work'];
export const ASKS = [
  { k: 'pictures', ask: 'Four pictures of our serum.', finds: [['c-shot-2', 'Wet leaves'], ['c-shot-1', 'Black stone'], ['c-shot-3', 'Warm wood']], r: 1.81, take: 'Low angle. Hard side light.', leave: 'Cloth. Every rival uses it.', cost: 3.16, what: '4 pictures', out: ['c-shot-2', 'c-shot-1', 'c-shot-3', 'c-shot-4'] },
  { k: 'ad', ask: 'An ad that looks like a real person.', finds: [['c-ad-1', 'Straight to camera'], ['c-board-4', 'One big move'], ['c-clip', 'Say it plainly']], r: .562, take: 'Product in the first second.', leave: 'Soft and quiet. Not your voice.', cost: 34.67, what: 'A 10 second film', film: 'c-ad', out: ['c-ad-1'] },
  { k: 'chase', ask: 'A man who nearly misses his ferry.', finds: [['c-board-1', 'Start on the feet'], ['c-board-3', 'Over the bins'], ['c-board-5', 'The jump']], r: .562, take: 'Always running. Warm, low sun.', leave: 'Any shot where he stops.', cost: 34.67, what: 'A 10 second film', film: 'c-episode', out: ['c-board-6'] }
];

/* Shell: one job goes back and forth between a brand and the company working for it. */
export const TEAMS = [
  { k: 'crafeed', name: 'Crafeed', job: 'Ads that bring in orders', work: [['w-ad-muddy', 'Muddy is fine'], ['w-ad-weather', 'Made for weather'], ['w-ad-hat', 'Bring the hat']], why: [['The opening', 'Show the product in 3 seconds'], ['The words', 'Say one thing'], ['The look', 'Keep it looking like us']] },
  { k: 'ktlg', name: 'KTLG', job: 'Product pictures that sell', work: [['w-pack', 'Field pack'], ['w-jacket', 'Waxed jacket'], ['w-bottle', 'Flask']], why: [['The colour', 'Match the real colour'], ['The angle', 'Show the front first'], ['The crop', 'Leave room around it']] },
  { k: 'content', name: 'Content Factory', job: 'A new post every day', work: [['w-tent-lake', 'One night out'], ['w-coast-walk', 'The coast path'], ['w-rain', 'Hood up']], why: [['The opening', 'Start in the middle'], ['The length', 'End before they leave'], ['The words', 'Say one thing']] },
  { k: 'herd', name: 'Herd Unherd', job: 'A campaign people talk about', work: [['w-rain', 'Bad weather club'], ['w-coast-walk', 'The long way home'], ['w-ad-muddy', 'Leave it muddy']], why: [['Seen it before', 'Never look like the category'], ['The words', 'Six words at most'], ['The craft', 'Finish every edge']] },
  { k: 'lunches', name: '4Lunches', job: 'Know what customers want', work: [['', 'What did you nearly buy instead?'], ['', 'When did you last get properly wet?'], ['', 'Who chose your last jacket?']], why: [['Too long', 'One breath at most'], ['The tone', 'Sound like a person'], ['Too leading', 'Never lead the answer']] }
];

/* What is real today. From the drop's README, 26 December 2026. */
export const STATUS = [
  ['One way in', 'Works as a demo.', 'Real accounts, and a link to book a call.'],
  ['Spaces', 'Works as a demo.', 'Sign-in, and a yes from the makers of some of the work.'],
  ['Any chat', 'Works with pretend credits.', 'The real backend.'],
  ['105 skills', 'Real today.', 'Nothing. A recount before we print the number.'],
  ['The Warehouse', 'Real code, made-up brands.', 'A check on real data, then a merge.'],
  ['Coins', 'Works as a demo.', 'A decision on what coins buy.'],
  ['Shell', 'Works as a demo.', 'One real brand to try it with.'],
  ['The film course', 'Works.', 'A yes from the course’s maker and the film makers.']
];
