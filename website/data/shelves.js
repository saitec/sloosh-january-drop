/* The Explore version of home: which pieces, in what order, and what we say about them. Words and choices only, no layout.
   k is a key in data/spaces.js. Titles, films, makers, pictures' descriptions and lengths are read from there, never repeated here.
   at: the part of the picture to keep when it is cut, as a CSS object-position. Left out, it is the middle.
   Chosen by eye for these frames, width over height: featured 16/9, three 16/9, big-and-two 3/2 then 16/9 twice, tall 4/5, model pictures 16/9 then 1/1. */

/* panel: a flat colour taken from the picture. White words on it pass 4.5:1 with room to spare, and so do white words at 80%. */
export const FEATURED = [
  { k: 'x-702153', panel: '#A3211A', at: '50% 50%', text: 'Ayomide told the story of the Mona Lisa with torn paper. Yours can be the story of your shop, with your own products cut out.' },
  { k: 'rings', panel: '#044D96', at: '50% 71%', text: 'Put the camera on the floor, look up, and small rings turn enormous. Made for anything you wear on a hand.' },
  { k: 'noodle', panel: '#17543A', at: '50% 50%', text: 'Lunch for a whole street, balanced on one hand and a bicycle. Send your own dish along for the ride.' },
  { k: 'sax', panel: '#8F2A5C', at: '50% 20%', text: 'A jazz solo that looks like it came off an old printing press. Bring your own tune.' },
  { k: 'flash-food', panel: '#6A3613', at: '50% 44%', text: 'One hard flash and two hands that can’t wait. Your dish, straight out of a late-night food magazine.' },
  { k: 'alpine', panel: '#44472B', at: '50% 25%', text: 'Sharp rocks, clean air and a good long walk. Nobody had to carry a camera up there.' }
];

/* k: the address of the model's own page. Facts are the ones in app/studio/models.js and app/explore/data.js. Every picture was made with the model it sits under. What you get comes first; the numbers are on the model's own page. */
export const MODELS = {
  title: 'The models behind it', line: 'Each one is good at something different.', all: '#models',
  cards: [
    { k: 'seedance-2.6', name: 'Seedance 2.6', maker: 'ByteDance', makes: 'film', to: '#models/seedance-2.6', text: 'Makes films. It can also change a film you already have.', pieces: [{ k: 'coupe', at: '50% 50%' }, { k: 'moto', at: '25% 20%' }] },
    { k: 'nano-banana-3', name: 'Nano Banana 3', maker: 'Google', makes: 'picture', to: '#models/nano-banana-3', text: 'Makes pictures, and spells the words in them right.', pieces: [{ k: 'library', at: '50% 50%' }, { k: 'sequin', at: '50% 15%' }] }
  ]
};

/* all: where Show all goes, only when the feed has that word, every piece here is on that page, and no other shelf goes there.
   In big-and-two the first piece is the big one. */
export const SHELVES = [
  { id: 'free', title: 'Start with a poster', line: 'In the rain, in three words, in the mud.', shape: 'tall',
    pieces: [{ k: 'free-rain' }, { k: 'free-hat' }, { k: 'free-muddy' }] },
  { id: 'food', title: 'Make them hungry', line: 'For menus, kitchens and anyone who feeds people.', shape: 'big-and-two', all: '#home/food',
    pieces: [{ k: 'hands-at-the-table', at: '50% 60%' }, { k: 'clay', at: '50% 38%' }, { k: 'pixelfood', at: '50% 50%' }] },
  { id: 'dressed', title: 'Your product, all dressed up', line: 'A ribbon, a biscuit and a very loud poster.', shape: 'tall', all: '#home/ads',
    pieces: [{ k: 'ribbon', at: '50% 50%' }, { k: 'ginger', at: '60% 85%' }, { k: 'street', at: '50% 0%' }] },
  { id: 'x', title: 'We saw it on X and wanted one', line: 'Real posts by real people. Get your own.', shape: 'three', all: '#home/x',
    pieces: [{ k: 'x-626022', at: '62% 50%' }, { k: 'x-333553', at: '100% 50%' }, { k: 'x-108343', at: '70% 50%' }] },
  { id: 'shine', title: 'For small things that shine', line: 'A stone, a ring and a necklace, filmed close.', shape: 'tall',
    pieces: [{ k: 'jewel-close', at: '50% 60%' }, { k: 'jewel-studio', at: '50% 60%' }, { k: 'jewel-worn', at: '50% 44%' }] },
  { id: 'hand', title: 'It looks made by hand', line: 'Wood, paper and chalk that get up and move.', shape: 'big-and-two', all: '#home/handmade',
    pieces: [{ k: 'puppets', at: '50% 50%' }, { k: 'popup', at: '50% 65%' }, { k: 'chalk', at: '50% 20%' }] },
  { id: 'hold', title: 'Someone to hold it up', line: 'Short films of a person showing off your product.', shape: 'tall',
    pieces: [{ k: 'serum', at: '50% 50%' }, { k: 'ugc-ad', at: '50% 45%' }, { k: 'vlog', at: '50% 55%' }] },
  { id: 'story', title: 'Tell them a story', line: 'Films with ninjas, a last train and a red briefcase.', shape: 'big-and-two', all: '#home/motion',
    pieces: [{ k: 'granny', at: '50% 50%' }, { k: 'rainy', at: '50% 50%' }, { k: 'portal', at: '50% 50%' }] },
  { id: 'jacket', title: 'Take your jacket somewhere', line: 'Into orbit, out far too late, or across a street that turns to paint.', shape: 'tall', all: '#home/fashion',
    pieces: [{ k: 'orbit', at: '50% 100%' }, { k: 'stairs', at: '50% 20%' }, { k: 'freeze', at: '50% 30%' }] }
];

/* From top to bottom. 'models' is the models row; everything else is a shelf's id. */
export const ORDER = ['free', 'food', 'dressed', 'x', 'models', 'shine', 'hand', 'hold', 'story', 'jacket'];
