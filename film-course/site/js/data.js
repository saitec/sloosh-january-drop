/* Everything the pages share: the lessons, the makers' own prompts, the shelf, and what you have done. */
import { store } from './lib.js';
export const LESSONS = await fetch(new URL('../data/lessons.json', import.meta.url)).then(r => r.json());
const R = { 2: .75, 3: 16 / 9, 5: 848 / 480, 6: 1276 / 720, 12: .5625, 13: .5625, 17: .5625, 20: 1682 / 720 };
LESSONS.forEach(l => { l.r = R[l.n] || 16 / 9; });
export const FIRST = [1, 5, 6, 4, 7, 9];
export const lesson = n => LESSONS[n - 1];
let orig; export const originals = () => orig ??= fetch(new URL('../data/originals.json', import.meta.url)).then(r => r.json());
export const CATS = [['', 'Everything'], ['first', 'Start here'], ['camera', 'Camera'], ['people', 'Same face'], ['ads', 'Ads and sound'], ['handmade', 'Handmade'], ['action', 'Action'], ['story', 'Story']];
export const cat = k => CATS.find(c => c[0] === k)[1];
export const secs = l => l.still ? 'Still' : `${Math.round(l.len)} seconds`;
export const done = { all: () => store.get('done', []), has: n => done.all().includes(n), set(n, v) { const s = new Set(done.all()); v ? s.add(n) : s.delete(n); store.set('done', [...s]); } };
export const nextUp = () => LESSONS.find(l => !done.has(l.n)) || LESSONS[0];
export const FINISH = [['Trim the wobble', 'Cut about ten frames off the start and end of every clip.'], ['Make it bigger', 'Use something made for video. Picture upscalers do one frame at a time, so they flicker.'], ['Lay the room', 'One quiet sound under everything, start to end.'], ['Add the touches', 'Two or three dry sounds, each on the exact frame it happens.'], ['Match the colour', 'One grade over every shot, and a little film grain.']];
export const film = { get: () => store.get('film', []), set: s => store.set('film', s), add(l, words) { const s = film.get(); s.push({ id: Date.now().toString(36) + s.length, n: l?.n || 0, words, sec: 5, done: false }); film.set(s); } };
export const SHELF = [
  ['Look', 'ShotDeck', 'https://shotdeck.com', 'Film stills you can search by lens, light and colour.'],
  ['Look', 'Eyecannndy', 'https://eyecannndy.com', 'Every camera move, as a GIF, with its name.'],
  ['Look', 'FilmGrab', 'https://film-grab.com', 'Free stills from films. Good for colour and framing.'],
  ['Look', 'Flim', 'https://flim.ai', 'Search film stills by describing them.'],
  ['Look', 'FrameSet', 'https://frameset.app', 'Frames from ads and music videos, with who shot them.'],
  ['Look', 'Higgsfield Community', 'https://higgsfield.ai/community', 'New AI films with their full prompts. The films here were found there.'],
  ['Finish', 'DaVinci Resolve', 'https://www.blackmagicdesign.com/products/davinciresolve', 'Free editor. Trimming, colour and grain in one place.'],
  ['Finish', 'FFmpeg', 'https://github.com/FFmpeg/FFmpeg', 'Trim to the frame, add sound and export, from the command line.'],
  ['Finish', 'Upscayl', 'https://github.com/upscayl/upscayl', 'Makes stills bigger, free, on your own computer. Stills only.'],
  ['Finish', 'Blender', 'https://www.blender.org', 'Free 3D. Block out a camera move before you generate it.'],
  ['Listen', 'Freesound', 'https://freesound.org', 'Free footsteps, rooms and weather. Check each licence.'],
  ['Listen', 'ElevenLabs sound effects', 'https://elevenlabs.io/sound-effects', 'Describe a sound and get it. Voices too.'],
  ['Run it yourself', 'ComfyUI', 'https://github.com/Comfy-Org/ComfyUI', 'Wire picture and film models together on your own machine.'],
  ['Run it yourself', 'WanVideoWrapper', 'https://github.com/kijai/ComfyUI-WanVideoWrapper', 'Wan inside ComfyUI, with first and last frame control.'],
  ['Run it yourself', 'VideoHelperSuite', 'https://github.com/Kosinkadink/ComfyUI-VideoHelperSuite', 'Gets video in and out of ComfyUI, with sound.'],
  ['Run it yourself', 'Wan 2.2', 'https://github.com/Wan-Video/Wan2.2', 'Open film model. Words or a picture in, film out.'],
  ['Run it yourself', 'LTX-Video', 'https://github.com/Lightricks/LTX-Video', 'Open film model, made for speed. Takes keyframes.'],
  ['Run it yourself', 'HunyuanVideo', 'https://github.com/Tencent-Hunyuan/HunyuanVideo', 'Open film model, good with big movement.'],
  ['Run it yourself', 'FramePack', 'https://github.com/lllyasviel/FramePack', 'Long clips from one picture, on a home graphics card.'],
  ['Run it yourself', 'FLUX.1', 'https://github.com/black-forest-labs/flux', 'Open picture model for photographic stills.'],
  ['Run it yourself', 'SAM 2', 'https://github.com/facebookresearch/sam2', 'Click a thing in a film and it cuts it out, all the way through.'],
  ['Run it yourself', 'AI Toolkit', 'https://github.com/ostris/ai-toolkit', 'Train your own character or style.'],
  ['Run it yourself', 'Hugging Face', 'https://huggingface.co', 'Where most open models live.'],
  ['Run it yourself', 'Civitai', 'https://civitai.com', 'Styles and characters other people trained. Not all of it is safe for work.']
];
