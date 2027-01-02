/* Models as listed in the live docs, December 2026. name | good at | pictures it takes | size | length | sound */
const P = `Nano Banana 3|Big, see-through, or as SVG|14|8K
GPT Image 2.6 Sunburst|The most detail|16|4K
GPT Image 2.6 Flare|The same family, faster|16|4K
Nano Banana 2.1|Quick, real, sharp words|14|4K
GPT Image 2.5 Sunburst|Careful work|16|4K
GPT Image 2.5 Flare|Quick drafts|16|4K
GPT Image 2|Exact edits, strong words|16|4K
FLUX 3 Image|Pictures and edits|10|4K
FLUX 3 Image Klein|Fast FLUX 3|10|1K
FLUX 2 Pro|Edits with many pictures|8|1K
Grok Imagine Image 2.0|Quick ideas|5|2K
Ideogram 4.6|Pictures from words|0|4K
Ideogram 4.5|Lettering, repeatable edits|5|2K
Kling Image 4.0|Looks like a photo|10|8K
Kling Image O3|Pictures and edits|10|4K
Kling Image 3.0|Pictures and edits|1|2K
Krea 3|Looks like a photo|8|2K
Meta Muse|Knows the world, listens well|10|1K
MiniMax H3 Image|Lots of pictures in|16|4K
MiniMax H3 Image Highspeed|The same, faster|16|4K
Nano Banana 2|Good and quick|14|4K
Nano Banana Lite|Fastest and cheapest|14|1K
Nano Banana Pro|Product photos, slower|14|4K
Qwen Image 3|Pictures from words|3|2K
Recraft V4.1 Flash|Design first|0|1K
Seedream 5 Pro|Many pictures in|10|2K
Seedream 5.5|See-through PNG|10|2K
SenseNova U1 Infographic|Infographics|0|1K
Uni-1|Quick pictures|9|2K
Uni-1 Max|The better Uni-1|9|2K`;
const V = `Seedance 2.5|Long stories, any reference|30|4K|4 to 30 seconds|1
Seedance 2.5 Draft|Quick and rough|30|480p|4 to 30 seconds|1
Seedance 2.5 Flash|Fast, low cost|10||4 to 30 seconds|1
Seedance 2.0|High quality|9|4K|4 to 15 seconds|1
Seedance 2.0 Fast|Quicker, cheaper|9||4 to 15 seconds|1
Kling 4.0|Long, sharp takes|10|4K|3 to 30 seconds|1
Kling 4.0 Flash|Fast Kling|10||3 to 20 seconds|1
Kling V3 Omni|Make and edit in one|7||3 to 15 seconds|1
Kling O3|Steady people and things|7||3 to 15 seconds|1
Kling 3.0|Makes a still move|0||3 to 15 seconds|1
Kling 2.5|Makes one still move|0||5 or 10 seconds|0
HappyWan|The longest there is|50||2 to 45 seconds|1
HappyWan Prime|Longest, better|50||2 to 45 seconds|1
Happy Horse 1.1|Short films with sound|9||3 to 15 seconds|1
Wan 3|Long takes|10||2 to 30 seconds|1
Wan 3 Prime|Long takes, better|10||2 to 30 seconds|1
MAGI-2|Reads a shot script|10|1080p|4 to 30 seconds|1
Cinema Studio 4.0|Looks like cinema|30||5 to 30 seconds|1
Gemini Omni 1.2 Flash|Change it by talking|6|4K|3 to 15 seconds|1
Gemini Omni 1.1 Flash|Change it by talking|6|4K|3 to 10 seconds|1
FLUX 3.1|Words or a picture to film|0|4K|5 to 20 seconds|1
FLUX 3.1 Reference|Film from your files|8|4K|5 to 20 seconds|1
FLUX 3|Films with your pictures|8||5 to 20 seconds|1
Grok Imagine 1.5|Up to 14 pictures in|14||4 to 15 seconds|1
Grok Imagine|Up to 7 pictures in|7||4 to 10 seconds|1
LTX 2.3|Open source|0|4K|6 to 10 seconds|1
LTX 2.5 Fast|Quick|0|4K|6 to 20 seconds|1
MiniMax H3|Words or a picture to film|0|4K|5 to 15 seconds|1
MiniMax H3 Reference|Led by your pictures|9|4K|5 to 15 seconds|1
MiniMax H3 Max|Faster H3|0||5 to 15 seconds|1
Pruna P-Video 2 Pro|First and last picture|0||5 to 15 seconds|1
Ray 3.2|Words or a picture to film|0||5 or 10 seconds|0`;
const A = `ElevenLabs v4|Speech with feeling
ElevenLabs v4 Turbo|The same, faster
ElevenLabs Multilingual v2|Speech in 29 languages
Fish Audio S2.1 Pro|Speech in 83 languages
Fish Audio Drama 3|Speech like an actor
MiniMax Speech 2.8 HD|Studio narration, 300+ voices
Gemini 3.8 Flash TTS|30 voices you can direct
Seed Audio 1.5|A whole scene from one script
Lyria 3.5|Full songs
Lyria 3 Clip|30 second loops
MiniMax Music 3|Songs up to 5 minutes
ElevenLabs Sound Effects v2|Any noise, up to 22 seconds
Mirelo SFX 2.0|Noises that match a film
ElevenLabs Voice Changer|A new voice, same delivery
Sync Lipsync 3|Lips that match new words
ElevenLabs Dubbing|Another language, same voice
ElevenLabs Scribe v2|Speech into text`;
const big = r => /^(4|8)K$/.test(r || '');
export const MODELS = [
  ...P.split('\n').map(l => { const [name, good, refs, res] = l.split('|'); return { kind: 'picture', name, good, refs: +refs, res, big: big(res) }; }),
  ...V.split('\n').map(l => { const [name, good, refs, res, len, sound] = l.split('|'); return { kind: 'film', name, good, refs: +refs, res, big: big(res), len, max: Math.max(...len.match(/\d+/g).map(Number)), sound: +sound }; }),
  ...A.split('\n').map(l => { const [name, good] = l.split('|'); return { kind: 'sound', name, good }; })];
