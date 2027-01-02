/* Every Space you can run: what it asks for, what it hands back, what it costs. Rich ones are written out here; the rest of
   data/spaces.js gets a short form so nothing you can look at is a dead end. */
import FEED from '../../data/spaces.js';
import { runOf, price as priceOf } from '../../data/plans.js';

/* media name -> true shape. A film has an .mp4 beside its picture. */
const R = { alpine: .7465, balm: .75, band: .7497, burger: .7465, ginger: .67, night2: 1, orbit: .75, paella: .805, photog1: .8, ribbon: 1, rings: .7465, sequin: .75, stairs: .75, street: .5617, teal: 1.25, 'tool-hat': 1.14, 'tool-hat-0': 1.14, 'tool-light': .8, 'tool-light-0': .8, 'tool-white': .8, 'tool-white-0': .8, toy: 1, family: 1.5, 'c-ad': .5626, 'c-clip': 1 };
const FILMS = new Set(['band', 'bag3v', 'c-ad', 'serum', ...FEED.filter(s => s.film).map(s => s.m)]);
/* 'band.' asks for the still of something that also moves */
export const thing = k => { const still = k.endsWith('.'), m = still ? k.slice(0, -1) : k, f = FEED.find(s => s.m === m); return { m, src: `media/${m === 'c-ad' ? 'c-ad-1' : m}.webp`, film: !still && FILMS.has(m) ? `media/${m}.mp4` : null, r: R[m] || f?.r || (m.startsWith('w-') ? .8 : 1) }; };

export const CATS = [['', 'All'], ['product-shots', 'Product shots'], ['fashion', 'Fashion'], ['ads', 'Ads and marketing'], ['product-video', 'Product video'], ['effects', 'Viral effects'], ['people', 'People and portraits'], ['edit', 'Edit and enhance']];
const PICS = ['Nano Banana 3', 'Seedream 5.5', 'GPT Image 2.5 Sunburst'], MOVES = ['Seedance 2.5', 'Kling 4.5'];

/* the parts a form is made of */
const pic = (id, label, ask, more) => ({ id, type: 'pic', label, ask, need: 1, ...more });
const pics = (id, label, ask, more) => ({ id, type: 'pics', label, ask, need: 1, min: 1, max: 6, ...more });
const look = (list, more) => ({ id: 'look', type: 'look', label: 'Look', ask: 'Pick a look', need: 1, opts: list.map(([k, n, m]) => ({ k, n, m })), ...more });
const count = (value = 4, max = 6) => ({ id: 'count', type: 'slider', label: 'How many', min: 1, max, value });
const secs = (value = 5, max = 15) => ({ id: 'secs', type: 'slider', label: 'Seconds', min: 3, max, value });
const shape = (value = '4:5') => ({ id: 'shape', type: 'choice', label: 'Shape', value, opts: [['4:5', 'Post'], ['1:1', 'Square'], ['9:16', 'Story'], ['16:9', 'Wide']] });
const model = film => ({ id: 'model', type: 'model', label: 'Model', value: film ? MOVES[0] : PICS[0], opts: film ? MOVES : PICS });
const consent = { id: 'ok', type: 'switch', label: 'I’m allowed to use this face', ask: 'Say you’re allowed', need: 1, value: false };

const MINE = [
  { k: 'ad-set', name: 'Social ad set', line: 'One product, a handful of ads that shout.', by: 'Nina', cats: ['ads', 'product-shots'], many: 'headline',
    fields: [pic('product', 'Your product', 'Add your picture'), { id: 'headline', type: 'text', label: 'Headline', ask: 'Write your headline', need: 1, min: 3, max: 40, hint: 'Bring the hat' }, look([['flat', 'Flat colour', 'w-ad-hat'], ['mud', 'In the mud', 'w-ad-muddy'], ['wet', 'Out in it', 'w-ad-weather'], ['splash', 'Splash day', 'w-kidrain'], ['type', 'Big type', 'balm'], ['loud', 'Loud', 'street']]), { id: 'colour', type: 'colour', label: 'Your colour', value: '#FECC15' }, { id: 'link', type: 'link', label: 'Product page', hint: 'https://' }, { id: 'ends', type: 'date', label: 'Offer ends' }, shape(), count(4), model()],
    outs: ['w-ad-hat', 'w-ad-muddy', 'w-ad-weather', 'w-kidrain', 'balm', 'street'], steps: ['Reading your product', { n: 'Writing the words', ask: 'Happy with this one?' }, 'Making the ads', 'Fitting the shapes'], show: { headline: 'Bring the hat', product: 'tool-hat-0', look: 'flat' } },
  { k: 'gradient-studio', name: 'Gradient product studio', line: 'Your product on a sweep of colour, shop ready.', by: 'Sloosh', cats: ['product-shots'], many: 'name',
    fields: [pic('product', 'Your product', 'Add your picture'), look([['soft', 'Soft top light', 'w-pack'], ['dark', 'Dark corners', 'w-bottle'], ['lift', 'Lifted', 'w-turntable'], ['wine', 'Deep colour', 'w-launchpack'], ['home', 'On a shelf', 'w-jug']], { label: 'Backdrop', ask: 'Pick a backdrop' }), { id: 'size', type: 'choice', label: 'Size in the frame', value: 'Medium', opts: ['Small', 'Medium', 'Large', 'Extra large'] }, { id: 'glow', type: 'slider', label: 'Glow', min: 0, max: 100, step: 10, value: 30 }, { id: 'c', type: 'colour', label: 'Backdrop colour', value: '#A9D3EA' }, count(3), model()],
    outs: ['w-pack', 'w-bottle', 'w-turntable', 'w-launchpack', 'w-jug', 'tool-hat'], steps: ['Cutting it out', 'Setting the light', 'Taking the pictures', 'Retouching'], show: { product: 'w-pack', look: 'soft' } },
  { k: 'sneaker-pack', name: 'Sneaker studio pack', line: 'Phone photos in. Studio set and a clean angle out.', by: 'Leo', cats: ['product-shots', 'product-video', 'ads'],
    fields: [pics('shoes', 'Sneaker photos', 'Add your photos', { min: 2, max: 10, help: 'Three or four angles is best.' }), { id: 'name', type: 'text', label: 'What it’s called', max: 40, hint: 'Ridge 2' }, { id: 'worn', type: 'switch', label: 'One on a foot', value: true }, count(4), { id: 'mail', type: 'email', label: 'Email it to', hint: 'nina@northwind.co' }, model()],
    outs: ['w-turntable', 'w-ad-muddy', 'w-ridge-coffee', 'alpine', 'w-pack', 'w-launchpack'], steps: ['Removing the background', { n: 'Studio picture', ask: 'Is that your shoe?' }, 'The other angles', 'Checking the sole'], show: { shoes: ['w-turntable', 'w-ad-muddy'], name: 'Ridge 2' } },
  { k: 'scene-outfit', name: 'Persona scene and outfit', line: 'Your jacket, on someone who’d actually wear it.', by: 'Sam', cats: ['fashion', 'people', 'product-shots'], many: 'where',
    fields: [pic('wear', 'What they wear', 'Add your picture'), look([['ridge', 'Coffee on a ridge', 'w-ridge-coffee'], ['rain', 'Proper rain', 'w-rain'], ['coast', 'Coast walk', 'w-coast-walk'], ['trail', 'Up the trail', 'alpine'], ['sea', 'Grey sea', 'w-ad-weather'], ['camp', 'Late camp', 'w-tent-lake']], { label: 'Place', ask: 'Pick a place' }), { id: 'who', type: 'long', label: 'Who’s wearing it', hint: 'Late thirties, up before everyone', max: 300 }, { id: 'people', type: 'number', label: 'People', min: 1, max: 4, value: 1 }, shape(), count(4), model()],
    outs: ['w-ridge-coffee', 'w-rain', 'w-coast-walk', 'alpine', 'w-tent-lake', 'w-jacket'], steps: ['Looking at the cloth', { n: 'Casting', ask: 'Is this your person?' }, 'Finding the place', 'Taking the pictures'], show: { wear: 'w-jacket', look: 'ridge' } },
  { k: 'moodboard-shoot', fields: [pics('product', 'Your product', 'Add your product', { max: 4 }), pics('mood', 'Moodboard', 'Add your moodboard', { min: 3, max: 8, help: 'Three pictures or more. Drag to reorder.' }), { id: 'story', type: 'long', label: 'The story', ask: 'Tell the story', need: 1, min: 12, max: 500, hint: 'A slow Sunday, somewhere hot' }, { id: 'when', type: 'choice', label: 'Time of day', value: 'Late sun', opts: ['Morning', 'Noon', 'Late sun', 'Night'] }, count(4), model()],
    cats: ['fashion', 'product-shots', 'ads'], outs: ['photog1', 'stairs', 'rings', 'teal', 'sequin', 'alpine'], steps: ['Reading the board', { n: 'First frame', ask: 'Is this the mood?' }, 'Shooting the rest', 'Grading'], show: { product: ['w-jacket'], mood: ['photog1', 'rings', 'teal'], story: 'A slow Sunday, somewhere hot.' } },
  { k: 'room-stylist', name: 'Furniture room stylist', line: 'One sofa, four homes it could live in.', by: 'Theo', cats: ['product-shots'], many: 'name',
    fields: [pic('piece', 'Your furniture', 'Add your picture'), look([['harbor', 'By the harbour', 'w-harbor-sofa'], ['linen', 'Soft linen', 'w-linen-light'], ['wall', 'Plaster wall', 'w-chair'], ['sun', 'Morning sun', 'w-sun']], { label: 'Room', ask: 'Pick a room' }), { id: 'keep', type: 'switch', label: 'Keep the fabric exact', value: true }, count(3, 4), model()],
    outs: ['w-harbor-sofa', 'w-linen-light', 'w-chair', 'w-sun'], steps: ['Measuring it up', 'Building the room', 'Moving it in', 'Opening the curtains'], show: { piece: 'w-chair', look: 'harbor' } },
  { k: 'ugc-ad', cats: ['ads', 'product-video', 'people'], fields: [pic('product', 'Your product', 'Add your picture'), { id: 'link', type: 'link', label: 'Product page', ask: 'Add your link', need: 1, hint: 'https://', help: 'It reads the page and writes the lines.' }, look([['desk', 'At his desk', 'cans'], ['room', 'In her bedroom', 'vlog'], ['calm', 'Calm and close', 'serum'], ['window', 'By the window', 'c-ad']], { label: 'Who says it', ask: 'Pick who says it' }), { id: 'say', type: 'long', label: 'What to say', hint: 'Leave it empty and it writes its own', max: 400 }, secs(8), { id: 'sound', type: 'switch', label: 'Sound', value: true }, model(1)],
    outs: ['cans', 'vlog', 'serum'], steps: ['Reading your page', { n: 'First frame', ask: 'Right face for it?' }, 'Filming', 'Mixing the sound'], show: { product: 'w-bottle', link: 'https://northwind.co/bottle', look: 'desk' } },
  { k: 'three-clips', cats: ['product-video', 'ads', 'product-shots'], fields: [pic('product', 'Your product', 'Add your picture'), { id: 'moves', type: 'choice', label: 'The move', value: 'Turn', opts: ['Turn', 'Push in', 'Pick it up'] }, secs(5, 10), model(1)], outs: ['bag3v', 'serum', 'cans'], clips: 3, steps: ['Looking all round it', 'First clip', 'Second clip', 'Third clip'], show: { product: 'w-pack' } },
  { k: 'jewel-worn', cats: ['fashion', 'people', 'product-video'], fields: [pics('jewel', 'Your jewellery', 'Add your jewellery', { max: 3 }), { id: 'part', type: 'tiles', label: 'Worn where', ask: 'Pick where it’s worn', need: 1, opts: [{ k: 'neck', n: 'Neck', m: 'collar' }, { k: 'hand', n: 'Hand', m: 'band' }, { k: 'fingers', n: 'Every finger', m: 'rings' }] }, secs(6, 12), model(1)], outs: ['collar', 'band', 'sapphire'], steps: ['Counting the stones', { n: 'Trying it on', ask: 'Does it sit right?' }, 'Filming'], show: { jewel: ['sapphire.'], part: 'neck' } },
  { k: 'retro-video', cats: ['effects', 'edit'], fields: [{ id: 'film', type: 'film', label: 'Your film', ask: 'Add your film', need: 1 }, look([['vhs', 'Cold tape', 'vhsskate'], ['fish', 'Fisheye', 'fisheye'], ['ink', 'Two inks', 'sax'], ['stop', 'Stop and paint', 'freeze']], { label: 'Filter', ask: 'Pick a filter' }), { id: 'much', type: 'slider', label: 'How worn out', min: 0, max: 100, step: 10, value: 60 }, { id: 'date', type: 'switch', label: 'Date in the corner', value: false }, model(1)], outs: ['vhsskate', 'fisheye', 'sax', 'freeze'], secs: 5, steps: ['Watching your film', 'Wearing it out', 'Putting it back together'], show: { film: 'vhsskate', look: 'vhs' } },
  { k: 'packshot', name: 'Lifestyle to packshot', line: 'Any messy photo, tidied up for the shop.', by: 'Sloosh', cats: ['edit', 'product-shots'], many: 'name',
    fields: [pic('photo', 'Your photo', 'Add your picture'), { id: 'bg', type: 'tiles', label: 'Finish', ask: 'Pick a finish', need: 1, opts: [{ k: 'white', n: 'Plain white', m: 'tool-white' }, { k: 'sun', n: 'Low sun', m: 'tool-light' }, { k: 'flat', n: 'Flat colour', m: 'tool-hat' }] }, { id: 'crease', type: 'switch', label: 'Iron out creases', value: true }, count(1, 3), model()],
    outs: ['tool-white', 'tool-light', 'tool-hat'], steps: ['Finding the edges', 'Cleaning it up', 'Lighting it'], show: { photo: 'tool-white-0', bg: 'white' } },
  { k: 'festive', name: 'Festive product edition', line: 'Your product, dressed for the holidays.', by: 'Jules', cats: ['product-shots', 'ads'], many: 'name',
    fields: [pic('product', 'Your product', 'Add your picture'), look([['ginger', 'Gingerbread', 'ginger'], ['ribbon', 'Red ribbon', 'ribbon'], ['wool', 'Warm wool', 'w-wool-stack']]), { id: 'day', type: 'date', label: 'Goes out on', ask: 'Pick the day', need: 1 }, { id: 'words', type: 'text', label: 'Words on it', max: 30, hint: 'Save me one' }, count(2, 3), model()],
    outs: ['ginger', 'ribbon', 'w-wool-stack'], steps: ['Unwrapping it', 'Dressing the set', 'Taking the pictures'], show: { product: 'balm', look: 'ginger', day: '2027-01-15' } },
  { k: 'flash-night', cats: ['people', 'effects', 'fashion'], fields: [pics('faces', 'Who’s out', 'Add your people', { max: 3 }), look([['three', 'Everyone in', 'night2'], ['street', 'Running late', 'sequin'], ['stairs', 'You coming?', 'stairs']], { label: 'Shot', ask: 'Pick a shot' }), { id: 'time', type: 'choice', label: 'How late', value: '2 am', opts: ['10 pm', '2 am', 'Sunrise'] }, consent, count(3, 3), model()], outs: ['night2', 'sequin', 'stairs'], steps: ['Meeting everyone', 'Finding the street', 'Flash'], show: { faces: ['photog1'], look: 'three', ok: true } },
  { k: 'paparazzi', cats: ['effects', 'people'], fields: [pic('you', 'You', 'Add your picture'), { id: 'bodies', type: 'number', label: 'Bodyguards', min: 0, max: 6, value: 2 }, { id: 'mood', type: 'choice', label: 'Your mood', value: 'Annoyed', opts: ['Annoyed', 'Loving it', 'Late'] }, consent, secs(5, 12), model(1)], outs: ['paparazzi', 'freeze'], steps: ['Tipping off the press', { n: 'First frame', ask: 'Is that you?' }, 'Flash, flash, flash'], show: { you: 'photog1', ok: true } },
  { k: 'flash-food', cats: ['product-shots', 'ads'], many: 'dish', fields: [pic('plate', 'Your dish', 'Add your picture'), { id: 'dish', type: 'text', label: 'What it is', ask: 'Name the dish', need: 1, max: 40, hint: 'Double cheeseburger' }, { id: 'hands', type: 'choice', label: 'Hands', value: 'Two', opts: ['None', 'One', 'Two', 'A table full'] }, shape(), count(2, 3), model()], outs: ['burger', 'paella', 'family'], steps: ['Smelling it', 'Plating up', 'Flash'], show: { plate: 'burger', dish: 'Double cheeseburger' } },
  { k: 'doc-film', cats: ['ads', 'effects'], fields: [{ id: 'link', type: 'link', label: 'Link to the document', ask: 'Add your link', need: 1, hint: 'https://' }, { id: 'point', type: 'long', label: 'The one thing to remember', hint: 'We grow it ourselves', max: 200 }, look([['felt', 'Green hills', 'lamb'], ['flat', 'Flat shapes', 'jazz'], ['paper', 'Paper town', 'popup']], { label: 'Style', ask: 'Pick a style' }), secs(10), model(1)], outs: ['lamb', 'jazz', 'popup'], steps: ['Reading it twice', { n: 'Storyboard', ask: 'Is this the story?' }, 'Animating', 'Adding sound'], show: { link: 'https://northwind.co/report', look: 'felt' } }
];
/* the rest, with a short form */
const KIND = { Product: 'product-shots', Fashion: 'fashion', Ads: 'ads', Food: 'product-shots', Handmade: 'effects' };
const rest = s => ({ k: s.k, cats: [...new Set([...s.kinds.map(x => x === 'Photo' ? 'people' : x === 'Motion' ? (s.kinds.includes('Product') ? 'product-video' : 'effects') : x === 'Food' && !s.kinds.includes('Photo') ? '' : KIND[x]).filter(Boolean), ...(s.k === 'teal' ? ['edit'] : [])])],
  fields: [{ id: 'change', type: 'long', label: 'What to change', ask: 'Say what to change', need: 1, min: 4, max: 400, hint: 'My dog instead of the car' }, pics('refs', 'Your pictures', '', { need: 0, max: 4 }), ...(s.film ? [secs(5, 12)] : [count(1, 4)]), model(s.film)], outs: [s.m], steps: s.film ? ['Watching the original', { n: 'First frame', ask: 'Going the right way?' }, 'Filming'] : ['Looking at the original', 'Making yours'], show: { change: 'Same light, but with our orange bottle in it.' } });
const from = new Map(FEED.map(s => [s.k, s])), by = k => ({ name: ['Jules', 'Nina', 'Leo', 'Sam', 'Theo'][[...k].reduce((n, c) => n + c.charCodeAt(0), 0) % 5] }).name;
const have = new Set(MINE.map(s => s.k));
export const SPACES = [...MINE, ...FEED.filter(s => !have.has(s.k) && !['post', 'tech'].includes(s.type) && s.drop !== '3d').map(rest)].map((s, i) => {
  const f = from.get(s.k), first = thing(s.outs[0]), o = { name: f?.name, line: f?.line, by: by(s.k), ...s, i, look: !!f, r: first.r, m: first.m, film: !!s.fields.find(x => x.type === 'model' && x.opts === MOVES) };
  /* the form starts where the idea's own page does, so both show the same number */
  const run = f && runOf(f); if (run) { o.run = run; o.fields = s.fields.map(x => x.type === 'model' ? { ...x, value: run.model, opts: [run.model, ...x.opts.filter(m => m !== run.model && !run.model.startsWith(m + ' '))] } : x.id === 'secs' ? { ...x, value: run.secs } : x.id === 'count' && run.pictures ? { ...x, value: run.pictures } : x); }
  o.models = o.fields.find(x => x.type === 'model')?.opts || (o.film ? MOVES : PICS); o.from = price(o, defaults(o)); return o;
});
const map = new Map(SPACES.map(s => [s.k, s]));
export const find = k => map.get(k);
export function defaults(s) { return Object.fromEntries(s.fields.map(f => [f.id, f.value ?? (f.type === 'pics' ? [] : f.type === 'slider' || f.type === 'number' ? f.min : '')])); }
/* filled in with our own things, to see how it goes */
export function example(s) { const v = defaults(s); for (const [k, x] of Object.entries(s.show || {})) { const t = s.fields.find(f => f.id === k)?.type; v[k] = t === 'pic' || t === 'film' ? asFile(x) : t === 'pics' ? x.map(asFile) : x; } return v; }
const asFile = k => { const t = thing(k); return { src: t.src, film: t.film, r: t.r, title: t.m + (t.film ? '.mp4' : '.jpg') }; };

/* ---- money: only from data/plans.js ---- */
export function price(s, v) { return priceOf(s.film ? { model: v.model, secs: (v.secs || s.run?.secs || s.secs || 5) * (s.clips || 1) } : { model: v.model, pictures: v.count || 1 }); }
export const stepPrice = () => priceOf({ pictures: 1 });

/* ---- what comes back ---- */
export function results(s, v, n) {
  const pick = s.fields.filter(f => f.opts?.[0]?.m).map(f => f.opts.find(o => o.k === v[f.id])?.m).filter(Boolean), c = n || (s.film ? s.clips || 1 : v.count || 1);
  const l = [...new Set([...pick, ...s.outs])].map(thing).filter(t => !!t.film === s.film); return Array.from({ length: c }, (_, i) => l[i % Math.max(1, l.length)] || thing(s.outs[0]));
}
export const stepsOf = s => s.steps.map(x => typeof x === 'string' ? { n: x } : x);

/* ---- is it filled in? In the order the button asks for things. ---- */
export function check(f, v) {
  const none = v === '' || v == null || v === false || (Array.isArray(v) && !v.length) || (typeof v === 'string' && !v.trim());
  if (none) return f.need ? { miss: 1, msg: f.type === 'switch' ? 'Switch this on to continue' : `${f.ask}` } : null;
  if (f.type === 'pics' && v.length < f.min) return { msg: `Add at least ${f.min} pictures`, miss: 1, say: `Add ${f.min - v.length} more to ${f.label.toLowerCase()}` };
  if (f.type === 'text' || f.type === 'long') { if (f.min && v.trim().length < f.min) return { msg: `Must be at least ${f.min} characters` }; if (f.max && v.length > f.max) return { msg: `Must be at most ${f.max} characters` }; }
  if (f.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return { msg: 'Enter a valid email address' };
  if (f.type === 'link') { let ok = false; try { const u = new URL(v); ok = /^https?:$/.test(u.protocol) && u.hostname.includes('.'); } catch {} if (!ok) return { msg: 'Enter a valid link' }; }
  if (f.type === 'number' && (v < f.min || v > f.max || !Number.isInteger(+v))) return { msg: `Pick a number from ${f.min} to ${f.max}` };
  if (f.type === 'date' && v < today()) return { msg: 'Pick a day that hasn’t gone' };
  return null;
}
export const today = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
export function problems(s, v, skip = []) {
  const all = s.fields.filter(f => !skip.includes(f.id)).map(f => ({ f, ...check(f, v[f.id]), bad: !!check(f, v[f.id]) })).filter(x => x.bad), rank = x => x.miss ? (x.f.type === 'pic' || x.f.type === 'pics' || x.f.type === 'film' ? 0 : x.f.type === 'look' ? 1 : 2) : 3;
  return all.sort((a, b) => rank(a) - rank(b));
}
export const blocker = p => p && `${p.miss ? p.say || p.f.ask : `Fix “${p.f.label}”`} to make it`;
export const pictureField = s => s.fields.find(f => f.type === 'pic' || f.type === 'pics');
