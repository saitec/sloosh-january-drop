/* Everything the explore pages know: models, looks, people, contests, events. Facts about models, prices, the film award and the
   event were read on sloosh.ai on `read`. The other contests and the five demo people are made up for the prototype. */
import SPACES from '../../data/spaces.js';
import { PLANS } from '../../data/plans.js';

/* ---- models ---- */
/* Credits a picture, or a second of film. From sloosh.ai/pricing: a Max month (1,135 credits) over what it says that makes.
   A model that isn't here has no published price, so we say so. */
export const RATES = { read: '2026-12-26', 'Nano Banana 3': PLANS.rate.picture, 'Kling 4.5 Preview': PLANS.rate.kling, 'Seedance 2.5': PLANS.rate.second, 'Seedream 5.5': .53, 'GPT Image 2.6 Sunburst': .65, 'Muse Image 2': .15, 'FLUX 3 Image': .75, HappyWan: PLANS.rate.happy, 'Gemini Omni 1.2 Flash': 1.04, 'Muse Video 2': 1.2 };
/* name | who makes it | good at | biggest | shortest-longest seconds | takes | flags | search words
   flags: w words in the picture, f keeps a face, s with sound, q quick, e changes what you have, i needs a picture first, n new */
const T = {
  image: `Nano Banana 3|Google|Campaigns and careful edits|4K||14 pictures|wfe
GPT Image 2.6 Sunburst|OpenAI|Tiny detail, exact edits||||we
GPT Image 2.6 Flare|OpenAI|Everyday pictures, nice light||||qe
Nano Banana 2.1|Google|Real-looking, sharp words|4K||14 pictures|wfq
GPT Image 2.5 Sunburst|OpenAI|Changing one thing exactly|4K||16 pictures|we
GPT Image 2.5 Flare|OpenAI|Everyday pictures, no waiting|4K||16 pictures|q
FLUX 2 Pro|Black Forest Labs|Mixing many pictures|1K||8 pictures|fe
FLUX 3 Image|Black Forest Labs|Words in many languages|4K||10 pictures|wf
FLUX 3 Image Klein|Black Forest Labs|Drafts, on open weights|1K||10 pictures|q
GPT Image 2|OpenAI|Long, fussy requests|4K||16 pictures|wfe
Grok Imagine Image 2.0|xAI|Pictures and edits|2K||5 pictures|e
Ideogram 4.5|Ideogram|Editing over and over|2K||5 pictures|we
Ideogram 4.6|Ideogram|Posters and lettering|4K|||w
Kling Image 3.0|Kuaishou|A new style for one picture|2K||1 picture|e
Kling Image 4.0|Kuaishou|Long words, real-looking|4K||10 pictures|wf
Kling Image O3|Kuaishou|Mixing many pictures|4K||10 pictures|fe
Krea 3|Krea|Looks like a photo|4 MP||8 pictures|fe
Meta Muse|Meta|Knows how the world looks|1K||10 pictures|
MiniMax H3 Image|MiniMax|Does exactly what you said|4K||16 pictures|f
MiniMax H3 Image Highspeed|MiniMax|The same, in a hurry|4K||16 pictures|fq
Muse Image 2|Meta|Photos and posters|4 MP||10 pictures|wf
Nano Banana 2|Google|Lots of ideas, quickly|4K||14 pictures|q
Nano Banana Lite|Google|Cheap first tries|1K||14 pictures|q
Nano Banana Pro|Google|Finished work, good lettering|4K||14 pictures|wf
Qwen Image 3|Alibaba|Words in the picture|2K||3 pictures|w
Recraft V4.1 Flash|Recraft|Brand and layout|1K||Words only|q
Seedream 5 Pro|ByteDance|Changing one corner|2K||10 pictures|fe
Seedream 5.5|ByteDance|Edits, and see-through backgrounds|2K||10 pictures|wfe
SenseNova U1 Infographic||Charts that read well|1K||Words only|w
Soul 2|Higgsfield|Fashion photos|2K|||
Uni-1|Luma|Pictures and edits, fast|2K||9 pictures|qe
Uni-1 Max|Luma|The same, finer|2K||9 pictures|e`,
  video: `Seedance 2.6|ByteDance|Long, detailed directions|4K|4-30|Words, frames, films, sound|fsen
Seedance 2.5|ByteDance|Long stories|4K|4-30|Words, frames, films, sound|fse
Kling 4.5 Preview|Kuaishou|One long take|1080p|3-45|Words, first and last frame|
HappyWan|Alibaba|The longest films here|1080p|2-45|Words, pictures, films|fse
Seedance 2.5 Flash|ByteDance|Long films for less|720p|4-30|Words and 20 references|fsq
Gemini Omni 1.2 Flash|Google|Changing a film by chatting|4K|3-15|Words, pictures, films|se
Gemini Omni 1.1 Flash|Google|Make it, then talk it better|4K|3-10|Words, 6 references|se
Muse Video 2|Meta|People talking|720p|4-30|20 pictures, 4 films, 5 sounds|fse
Wan 3|Alibaba|Long takes|1080p|2-30|10 pictures, 5 films, 5 sounds|fs
Wan 3 Prime|Alibaba|Long takes, sooner|1080p|2-30|Words and pictures|sq
HappyWan Prime|Alibaba|Long films, sooner|1080p|2-45|Words, pictures, films|fsq
Kling 4.0|Kuaishou|Following your references|1080p|3-30|10 pictures, 5 films|fs
Kling 4.0 Flash|Kuaishou|The same, in a hurry|720p|3-20|10 pictures, 5 films|fsq
Kling 4.5 Preview Draft|Kuaishou|A cheap look before the real one|480p|3-45|Words, first and last frame|q
Kling 3.0|Kuaishou|Bringing one picture to life||3-15|A first frame|si
Kling O3|Kuaishou|The same person, every shot||3-15|7 references|fs
Kling V3 Omni|Kuaishou|Making and editing in one|1080p|3-15|7 references|fse
Kling 2.5|Kuaishou|Animating one picture||5-10|A first frame|i
Seedance 2.0|ByteDance|Careful short films|4K|4-15|9 references|fs
Seedance 2.0 Fast|ByteDance|Short films for less||4-15|9 references|fsq
Seedance 2.5 Draft|ByteDance|A cheap look before the real one|480p|||q
FLUX 3|Black Forest Labs|A storyboard of eight pictures|1080p|5-20|Up to 8 pictures|s
FLUX 3.1|Black Forest Labs|Big and sharp|4K|5-20|Words or a first frame|s
FLUX 3.1 Reference|Black Forest Labs|Big, with your references|4K|5-20|8 references|fse
Cinema Studio 4.0|Higgsfield|Feels like cinema|720p|4-30|30 pictures, 10 sounds|fs
Grok Imagine|xAI|Short clips from pictures||4-10|7 pictures|s
Grok Imagine 1.5|xAI|Lips that match the words|1080p|4-15|14 pictures|fs
Happy Horse 1.1|Alibaba|Lips that match the words|1080p|3-15|9 pictures|fs
LTX 2.3|Lightricks|Big films, open source|4K|6-10|Words or a picture|s
LTX 2.3 Fast|Lightricks|Big films, sooner|4K|6-20|Words or a picture|sq
LTX 2.5|Lightricks|Clean short films|1080p|6-10|Words or a picture|s
LTX 2.5 Fast|Lightricks|Big films, sooner|4K|6-20|Words or a picture|sq
MAGI-2|Sand AI|Building from many references|1080p|4-30|10 pictures, 5 films, 5 sounds|fs
MiniMax H3|MiniMax|Big films from anything|4K|5-15|First and last frame|s
MiniMax H3 Max|MiniMax|Good and quick|1080p|5-15|First and last frame|sq
MiniMax H3 Max Reference|MiniMax|Quick, with your references||5-15|9 references|fsq
MiniMax H3 Max Turbo|MiniMax|Quickest of its family|1080p|5-15|First and last frame|sq
MiniMax H3 Reference|MiniMax|Following your references||5-15|9 pictures, 3 films, 3 sounds|fs
Pruna P-Video 2 Pro|Pruna|From one frame to another|768p|5-15|First and last frame|
Ray 3.2|Luma|From one frame to another|1080p|5-10|First and last frame|`,
  audio: `ElevenLabs v4|ElevenLabs|Reading with feeling|5,000 letters||Words|v
ElevenLabs v4 Turbo|ElevenLabs|The same voices, sooner|5,000 letters||Words|vq
ElevenLabs v4 (direct)|ElevenLabs|Long reads, your own voice|10,000 letters||Words|v
ElevenLabs Multilingual v2|ElevenLabs|29 languages|||Words|v
Fish Audio Drama 3|Fish Audio|Acting, with pauses|||Words|v
Fish Audio S3 Pro|Fish Audio|Names and numbers said right|||Words|v
Fish Audio S3 Pro Free|Fish Audio|68 languages|||Words|v
Fish Audio S2.1 Pro|Fish Audio|83 languages|||Words|v
Fish Audio S2.1 Pro Free|Fish Audio|83 languages|||Words|v
Gemini 3.8 Flash TTS|Google|30 voices that take direction|||Words|v
Gemini 3.8 Flash Lite TTS|Google|30 voices for less|||Words|vq
MiniMax Speech 2.8 HD|MiniMax|Narration, 300 voices|||Words|v
Seed Audio 1.5||A whole scene from one script||1-120|Words|v
ElevenLabs Voice Changer|ElevenLabs|Your timing, another voice|||A recording|v
ElevenLabs Dubbing|ElevenLabs|Your voice, another language|||A film or a recording|vd
Seed Audio 1.5 Dubbing||Films in 30 languages|||A film|vd
Lyria 4|Google|Songs planned part by part||45-300|Words|m
Lyria 3.5|Google|Verses, choruses, bridges|||Words|m
Lyria 3 Pro|Google|Full songs with words|||Words|m
Lyria 3 Clip|Google|Loops and previews||30-30|Words|m
ElevenLabs Music v2.5|ElevenLabs|Songs or just the tune||3-60|Words|m
MiniMax Music 3|MiniMax|Your lyrics, their band||1-300|Words|m
ACE-Step 1.5||Songs in 50 languages||1-300|Words|m
ElevenLabs Sound Effects v2|ElevenLabs|One sound, from words||1-22|Words|x
Mirelo SFX 2.0|Mirelo|One sound, from words|||Words|x
Mirelo SFX 2.0 (video)|Mirelo|Sounds that fit your film|||A film|x
Seed Audio 1.5 (video)||Everything you hear in a film|||A film|x
Seed Audio 1.5 Change voice||New voices, same picture|||A film|v
Sync Lipsync 3|Sync|Lips, face and head|||A film and a voice|l
Sync Lipsync 2 Pro|Sync|Fine mouths and teeth|||A film and a voice|l
Sync Lipsync 2|Sync|Lips on a new voice|||A film and a voice|l
VEED Lipsync v2|VEED|Lips on a new voice|||A film and a voice|l
MiniMax H3 Max Lip Sync|MiniMax|One portrait, talking|2K||A picture and a voice|l
ElevenLabs Scribe v2|ElevenLabs|Turning talk into words|||A recording|t`
};
export const slug = n => n.toLowerCase().replace(/[()]/g, '').replace(/\s+/g, '-');
const AKA = { 'Wan 3.0': 'Wan 3', 'Seedream 5.0 Pro': 'Seedream 5 Pro', 'Muse Image 1.0': 'Meta Muse' };
export const realName = m => AKA[m] || m;
/* what a model really made: only pieces that say so in data/spaces.js */
const WORK = {}; for (const s of SPACES) if (s.model && s.type !== 'post') (WORK[realName(s.model)] ??= []).push(s);
/* the best-looking one first */
const FACE = { 'Seedance 2.6': 'coupe', 'Seedance 2.5': 'sax', HappyWan: 'jazz', 'Nano Banana 3': 'sequin', 'Nano Banana 2.1': 'rings', 'Nano Banana Pro': 'flash-food', 'Meta Muse': 'horse', 'Seedream 5.5': 'moodboard-shoot' };
export const MODELS = Object.entries(T).flatMap(([kind, t]) => t.split('\n').map(l => {
  const [name, maker, good, size, len, takes, fl = ''] = l.split('|'), [min, max] = len ? len.split('-').map(Number) : [0, 0];
  const work = [...(WORK[name] || [])].sort((a, b) => (b.k === FACE[name]) - (a.k === FACE[name]));
  return { k: slug(name), name, maker, good, size, min, max, takes, fl, kind, work, rate: RATES[name] || 0 };
}));
export const model = k => MODELS.find(m => m.k === k || m.name === k || m.name === realName(k)) || MODELS.find(m => m.k === slug(k || ''));
export const NEEDS = [['w', 'Words in the picture', 'image'], ['f', 'Keeps a face', 'image video'], ['e', 'Changes what I have', 'image video'], ['long', 'A long film', 'video'], ['s', 'With sound', 'video'], ['big', 'Really big', 'image video'], ['q', 'Quick', 'image video audio'], ['v', 'A voice', 'audio'], ['m', 'Music', 'audio'], ['x', 'Sounds', 'audio'], ['l', 'Moving lips', 'audio']];
export const fits = (m, n) => n === 'long' ? m.kind === 'video' && m.max >= 30 : n === 'big' ? /4K|4 MP/.test(m.size) : n === 'p' ? !!m.rate : m.fl.includes(n);
export const KINDS = { image: ['Picture', 'Pictures', 'pic'], video: ['Film', 'Films', 'film'], audio: ['Sound', 'Sound', 'music'] };
export const secsOf = m => !m.max ? '' : m.max >= 60 ? `${m.max / 60} min` : `${m.max} seconds`;
export const speedOf = m => m.fl.includes('q') ? 'Quick' : m.name === 'Nano Banana Pro' ? 'Slow, worth it' : '';
export const studio = (m, more = '') => `#studio/${m.kind}?model=${encodeURIComponent(m.name)}${more}`;
/* What a run costs. A published rate if there is one, otherwise the site’s own for that kind. */
export const costOf = (name, { secs = 0, n = 1 } = {}) => { const r = RATES[realName(name)]; return Math.ceil(secs ? n * secs * (typeof r === 'number' ? r : /^Kling/.test(name) ? PLANS.rate.kling : PLANS.rate.second) : n * (typeof r === 'number' ? r : PLANS.rate.picture)); };

/* ---- looks: the Spaces you can put your own thing in ---- */
const PEOPLE = 'dancer rings orbit stairs alpine sequin flash-night moodboard-shoot family teal freeze paparazzi vlog park'.split(' '), EFFECT = 'freeze paparazzi fisheye chalk popup pool portal orbit clay dancer granny lamp'.split(' '), EDIT = 'teal retro-video three-clips doc-film'.split(' ');
export const LOOKS = SPACES.filter(s => !['post', 'tech'].includes(s.type));
export const look = k => LOOKS.find(s => s.k === k);
export const CATS = [['', 'All of them', () => 1], ['product', 'Product shots', s => s.kinds.includes('Product') && !s.film], ['fashion', 'Fashion', s => s.kinds.includes('Fashion')], ['ads', 'Ads', s => s.kinds.includes('Ads')], ['film', 'Product films', s => s.film && /Product|Ads/.test(s.kinds)], ['effects', 'Wild effects', s => EFFECT.includes(s.k)], ['people', 'People', s => PEOPLE.includes(s.k)], ['edit', 'Fix and change', s => EDIT.includes(s.k)], ['saved', 'Saved', null]];

/* ---- people ---- */
const pic = (m, title, more) => ({ m, title, r: .799, ...more });
export const DEMO = {
  Nina: { line: 'Works better in bad weather.', work: [pic('w-ridge-coffee', 'Coffee, slightly wet'), pic('w-rain', 'Hood up'), pic('w-coast-walk', 'The long way home'), pic('w-tent-lake', 'One light on'), pic('w-ad-weather', 'Made for weather'), pic('w-ad-muddy', 'Muddy is fine')], parts: ['Fog that hides the background', 'One warm light in a cold place', 'Everyone seen from behind'] },
  Leo: { line: 'One thing. One colour. Done.', work: [pic('w-ad-hat', 'Bring the hat'), pic('w-turntable', 'A shoe on a biscuit'), pic('w-launchpack', 'The orange pack'), pic('w-kidrain', 'Splash day'), pic('w-pack', 'Yellow on plum'), pic('w-bottle', 'Hot bottle'), pic('w-kidcaps', 'Three caps')], parts: ['A flat colour stolen from the product', 'One hard shadow, low on the left', 'The headline in four words'] },
  Sam: { line: 'Quiet rooms, loud wool.', work: [pic('w-wool-stack', 'Four jumpers, one bench'), pic('w-linen-light', 'Sunday, nine o’clock'), pic('w-chair', 'A shirt, resting'), pic('w-harbor-sofa', 'The blue sofa'), pic('w-jug', 'Jug and friends')], parts: ['Window light from the left', 'Nobody in the room, someone just left', 'Three colours you could eat'] },
  Theo: { line: 'Shoots first, runs later.', work: [{ m: 'c-board-4', title: 'The jump', r: .563, film: 'c-episode' }, { m: 'c-board-1', title: 'Down the steps', r: .563 }, { m: 'c-board-3', title: 'Out of the alley', r: .563 }, { m: 'c-board-5', title: 'Nearly there', r: .563 }, { m: 'c-board-6', title: 'Made it', r: .563 }], parts: ['A camera that runs with him', 'Cut on every footstep', 'One yellow jacket to follow'] }
};
export const MAKERS = [...new Set(SPACES.filter(s => s.type !== 'post' && s.by).map(s => s.by))];
export const madeBy = n => SPACES.filter(s => s.by === n && s.type !== 'post');
export const piece = s => ({ k: s.k, m: s.m, title: s.name, r: s.r, film: s.film ? s.m : '', sound: s.sound });

/* ---- contests. phase: open | judging | done ---- */
export const CONTESTS = [
  { k: 'one-object', name: 'One object, ten seconds', phase: 'open', when: '5 days left', face: 'ribbon', kind: 'video', brief: 'Pick something within reach. Make us want it. You have ten seconds.', judge: ['Do we want it now?', 'Did you surprise us?', 'Would we watch it twice?'], rules: ['Ten seconds or less', 'One object, and it’s yours', 'Made on Sloosh', 'One entry each'], wall: ['jewel-studio', 'serum', 'three-clips', 'fisheye', 'jewel-close'] },
  { k: 'ugly-shoes', name: 'Make ugly shoes win', phase: 'open', when: '12 days left', face: { m: 'w-turntable', r: .799 }, kind: 'image', brief: 'Find the worst shoes you own. Give them a poster they don’t deserve.', judge: ['Are they truly ugly?', 'Do we want them anyway?', 'Can we read it from across a road?'], rules: ['One poster', 'Real shoes, really yours', 'Made on Sloosh', 'One entry each'], wall: [] },
  { k: 'ai-film-award', name: 'AI Film Award 2027', phase: 'judging', when: 'Premiere 8 to 10 January', face: 'rainy', real: 1, vote: 1, prize: '$1,000,000 for one film', brief: 'A film of five to seven minutes, mostly made with Seedance, on one of five themes.', by: 'Run by the 1 Billion Followers Summit and BytePlus Seedance. Not by us.', themes: ['Society and community', 'Truth and fake news', 'Humans and AI', 'Climate and nature', 'Human relationships'], judge: ['Story', 'Original', 'People who change', 'Shape', 'How it looks', 'How it uses Seedance'], rules: ['At least 70% made with Seedance', 'Five to seven minutes, 16:9, 1080p', 'English subtitles', 'Original work, 18 or over', 'Every AI tool named', 'No fakes of real people'], steps: [['30 September', 'Doors opened'], ['5 December', 'Doors shut'], ['15 December', 'Ten films, public vote'], ['25 December', 'Five films'], ['8 to 10 January', 'One winner, in Dubai']], wall: [] },
  { k: 'night-shift', name: 'Night shift', phase: 'judging', when: 'Winners in about a week', face: 'flash-night', kind: 'image', brief: 'Show us somebody at work while everybody else is asleep.', judge: ['Do we know their name by the end?', 'Does the light feel like 3 AM?', 'Would they like it?'], rules: ['One picture', 'After dark', 'Made on Sloosh', 'One entry each'], wall: ['orbit', 'sequin', 'dish', 'stairs', 'horse', 'library'] },
  { k: 'only-paper', name: 'Only paper', phase: 'done', when: 'Finished', face: 'popup', kind: 'video', brief: 'A film where everything is paper, clay, wood or chalk. No pixels showing.', judge: ['Could a hand have made it?', 'Does it move like the real thing?', 'Is there a story?'], rules: ['Fifteen seconds or less', 'Made on Sloosh', 'One entry each'], win: ['popup', 'clay', 'chalk'], wall: ['puppets', 'jazz', 'lamp', 'noodle'] }
];
export const contest = k => CONTESTS.find(c => c.k === k);

/* ---- events ---- */
export const EVENTS = [{ k: 'dead-ideas-society', name: 'Dead Ideas Society', when: 'Wednesday 28 October 2026', at: '8:30 PM, India time', where: 'Live on Zoom, then 48 hours to build', line: 'One night for the ideas you gave up on.' }];
export const DEAD = ['An app for one person', 'The musical about tax', 'A hat for your hat', 'Soup, but a subscription', 'A very slow taxi', 'The film with no ending'];
