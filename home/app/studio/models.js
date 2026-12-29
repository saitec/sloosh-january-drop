/* What each model can take and give, copied from sloosh.ai/docs/models, /models and /docs/audio-studio.
   refs: how many pictures it takes. start, end: frames. edit: changes a film. move: copies a move from a film. */
const I = (n, say, refs, ...res) => ({ n, say, refs, res });
const V = (n, say, secs, res, sound, more = {}) => ({ n, say, secs, res, sound, refs: 0, ...more });
const upto = (a, b) => [3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30, 45].filter(s => s >= a && s <= b);
const both = { start: 1, end: 1 };
export const MODELS = {
  image: [
    I('Nano Banana 3', 'Sharp detail, true words, one steady subject', 14, '1K', '2K', '4K'),
    I('GPT Image 2.6 Sunburst', 'The most intricate detail and careful edits', 16, '1K', '2K', '4K'),
    I('GPT Image 2.6 Flare', 'Fast. Natural light, busy layouts', 16, '1K', '2K', '4K'),
    I('Seedream 5.5', 'Changes one thing, leaves the rest alone', 10, '1K', '2K'),
    I('FLUX 3 Image', 'Words in any language', 10, '1K', '2K', '4K'),
    I('Kling Image 4.0', 'Real-looking photos, long text in the picture', 10, '2K', '4K'),
    I('Muse Image 2', 'Posters and drawings with clear words', 10, '1K', '2K'),
    I('Ideogram 4.6', 'Lettering and logos', 0, '2K', '4K'),
    I('Soul 2', 'Fashion photos', 0, '1K', '2K'),
    I('MiniMax H3 Image', 'Does exactly what you say', 16, '1K', '2K', '4K'),
    I('Uni-1 Max', 'The better of the two Luma models', 9, '2K'),
    I('Uni-1', 'Quick Luma pictures', 9, '2K'),
    I('Nano Banana 2.1', 'Fast, realistic, sharp text', 14, '1K', '2K', '4K'),
    I('Nano Banana Pro', 'High quality, takes its time', 14, '1K', '2K', '4K'),
    I('Nano Banana Lite', 'The quickest one', 14, '1K'),
    I('GPT Image 2.5 Sunburst', 'Very capable, slower', 16, '1K', '2K', '4K'),
    I('GPT Image 2', 'Precise edits, strong text', 16, '1K', '2K', '4K'),
    I('Seedream 5 Pro', 'Many references at once', 10, '1K', '2K'),
    I('Krea 3', 'Photos that look like photos', 8, '1K', '2K'),
    I('Qwen Image 3', 'Good with long descriptions', 3, '1K', '2K'),
    I('Grok Imagine Image 2.0', 'Loose and quick', 5, '1K', '2K'),
    I('Recraft V4.1 Flash', 'Flat graphics and icons', 0, '1K'),
    I('SenseNova U1 Infographic', 'Charts and explainers', 0, '1K')
  ],
  video: [
    V('Kling 4.5 Preview', 'Long, steady shots from words or a frame', upto(3, 45), ['1080p'], '', { ...both }),
    V('Seedance 2.6', 'Up to 50 references, and it edits', upto(4, 30), ['720p', '1080p', '4K'], '', { ...both, refs: 50, edit: 1, move: 1 }),
    V('Seedance 2.5', 'Long stories', upto(4, 30), ['720p', '1080p'], 'choose', { ...both, refs: 30 }),
    V('Seedance 2.5 Flash', 'The same idea, quicker', upto(4, 30), ['720p'], '', { ...both, refs: 20, edit: 1 }),
    V('Kling 4.0', 'Copies people and moves from your films', upto(3, 30), ['720p', '1080p'], '', { ...both, refs: 10, move: 1 }),
    V('Kling 4.0 Flash', 'Quicker Kling', upto(3, 20), ['720p'], '', { start: 1, refs: 10, move: 1 }),
    V('Gemini Omni 1.2 Flash', 'Tell it what to change, again and again', upto(3, 15), ['720p', '1080p', '4K'], 'always', { ...both, refs: 6, edit: 1 }),
    V('Muse Video 2', 'People talking, with sound', upto(4, 30), ['720p'], 'always', { start: 1, refs: 20, edit: 1 }),
    V('HappyWan', 'Up to 45 seconds, with sound', upto(3, 45), ['720p', '1080p'], 'always', { ...both, refs: 9, edit: 1 }),
    V('HappyWan Prime', 'HappyWan, in a hurry', upto(3, 45), ['720p', '1080p'], 'always', { ...both, refs: 9, edit: 1 }),
    V('Wan 3 Prime', 'Long takes, with sound', upto(5, 30), ['720p', '1080p'], 'always', { ...both, refs: 10, move: 1 }),
    V('MAGI-2', 'Pictures, films and voices as references', upto(4, 30), ['1080p'], 'always', { ...both, refs: 10, move: 1 }),
    V('Cinema Studio 4.0', 'Looks like a film set', upto(4, 30), ['480p', '720p'], 'always', { refs: 30 }),
    V('FLUX 3.1', 'Up to 4K, with sound', upto(5, 20), ['720p', '1080p', '4K'], 'always', { start: 1 }),
    V('LTX 2.5', 'Short, quick, with sound', [6, 8, 10], ['720p', '1080p'], 'always', { ...both }),
    V('Ray 3.2', 'First frame to last frame', [5, 10], ['720p', '1080p'], '', { ...both }),
    V('Kling V3 Omni', 'Makes and edits in one place', upto(3, 15), ['720p', '1080p', '4K'], 'choose', { ...both, refs: 7, edit: 1 }),
    V('Kling O3', 'Seven references, sound if you want it', upto(3, 15), ['720p', '1080p'], 'choose', { ...both, refs: 7 }),
    V('MiniMax H3 Max', 'Words or a picture to film', upto(5, 15), ['720p', '1080p'], 'always', { ...both }),
    V('Grok Imagine 1.5', 'Loose and quick', [4, 6, 8, 10, 15], ['720p'], 'always', { ...both, refs: 14 }),
    V('Pruna P-Video 2 Pro', 'Small, fast, first and last frame', upto(5, 15), ['480p', '768p'], '', { ...both })
  ],
  voice: [
    { n: 'ElevenLabs v4', say: 'Acts it out. Reads [whispers] and [laughs]', max: 5000 },
    { n: 'ElevenLabs v4 (direct)', say: 'The same, for long scripts', max: 10000 },
    { n: 'ElevenLabs v4 Turbo', say: 'Quicker', max: 5000 },
    { n: 'ElevenLabs Multilingual v2', say: '29 languages', max: 5000 },
    { n: 'Fish Audio S3 Pro', say: 'Names and numbers, 68 languages', max: 5000 },
    { n: 'Fish Audio Drama 3', say: 'Takes direction word by word', max: 5000 },
    { n: 'Gemini 3.8 Flash TTS', say: '30 voices, takes style notes', max: 5000 },
    { n: 'MiniMax Speech 2.8 HD', say: 'Pauses and small noises', max: 5000 },
    { n: 'Seed Audio 1.5', say: 'Voices, room and music in one go', max: 5000 }
  ],
  music: [
    { n: 'Lyria 4', say: 'Whole songs, clean stereo', secs: [45, 60, 90, 120] },
    { n: 'ElevenLabs Music v2.5', say: 'Short pieces, up to a minute', secs: [5, 10, 15, 30, 60] },
    { n: 'Lyria 3 Clip', say: 'Always 30 seconds', secs: [30] },
    { n: 'MiniMax Music 3', say: 'Up to five minutes', secs: [30, 60, 120, 180] },
    { n: 'ACE-Step 1.5', say: 'Open source, 50 languages', secs: [30, 60, 120, 180] }
  ],
  sfx: [
    { n: 'ElevenLabs Sound Effects v2', say: 'Up to 22 seconds', secs: [2, 4, 8, 15, 22] },
    { n: 'Mirelo SFX 2.0', say: 'Quick, close sounds', secs: [2, 4, 8] }
  ]
};
export const SHAPES = { image: ['1:1', '4:5', '3:4', '2:3', '9:16', '5:4', '4:3', '3:2', '16:9', '21:9'], video: ['16:9', '9:16', '1:1', '4:3', '3:4', '21:9'] };
export const ratio = a => { const [w, h] = String(a).split(':').map(Number); return h ? w / h : 0; };
/* the plan a size needs. A model's smallest size is open to everyone */
export const needs = (s, m) => s === m?.res?.[0] ? '' : s === '4K' ? 'pro' : /2K|1080p/.test(s) ? 'creator' : '';
/* a tiny drawing of a shape */
export const glyph = a => { const r = ratio(a) || 1, w = r >= 1 ? 18 : 18 * r, h = r >= 1 ? 18 / r : 18; return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linejoin="round" aria-hidden="true"><rect x="${12 - w / 2}" y="${12 - h / 2}" width="${w}" height="${h}" rx="1.500"${a === 'Auto' ? ' stroke-dasharray="4 3"' : ''}/></svg>`; };
/* why a model can't do this. '' when it can */
export function wont(m, d) {
  if (d.kind !== 'video') { const n = d.refs?.length || 0; return d.kind === 'image' && n > m.refs ? m.refs ? `Takes ${m.refs} pictures` : 'Takes no pictures' : ''; }
  if (d.mode === 'frames') return !m.start ? 'Takes no frames' : d.slot.end && !m.end ? 'Takes no last frame' : '';
  if (d.mode === 'refs') return !m.refs ? 'Takes no references' : d.refs.length > m.refs ? `Takes ${m.refs} references` : '';
  if (d.mode === 'edit') return m.edit ? '' : 'Can’t edit a film';
  if (d.mode === 'move') return m.move ? '' : 'Can’t copy a move';
  return '';
}
export const listFor = d => MODELS[d.kind === 'audio' ? d.mode : d.kind];
export const facts = (m, d) => d.kind === 'image' ? [m.refs ? `${m.refs} pictures` : 'Words only', `up to ${m.res.at(-1)}`].join(', ') : d.kind === 'video' ? [`${m.secs[0]} to ${m.secs.at(-1)} seconds`, `up to ${m.res.at(-1)}`].join(', ') : m.max ? `${m.max.toLocaleString('en-US')} letters` : m.secs.length > 1 ? `up to ${m.secs.at(-1)} seconds` : `${m.secs[0]} seconds`;
