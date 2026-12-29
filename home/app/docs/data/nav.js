/* The shape of the docs. [path, name, one line, the group file it lives in, words people search with] */
export const NAV = [
  ['Start', [
    ['first-generation', 'Your first picture', 'From an empty box to a finished picture.', 'start', 'begin new generate make image first generation'],
    ['studio', 'The studio', 'Pictures and films from one box.', 'start', 'image video edit upscale resize remove background enhance'],
    ['audio-studio', 'Voices and sound', 'Turn a script into someone talking.', 'start', 'speech clone voice music tags takes audio'],
    ['templates', 'Templates', 'Open a finished look. Change one thing.', 'start', 'recreate publish community'],
    ['library', 'Your library', 'Everything you made, and how to find it.', 'start', 'assets uploads elements tag status download'],
    ['projects', 'Projects', 'Keep one job in one place.', 'start', 'folder brief team private share archive'],
    ['support', 'Help', 'Fix it here, or write to a person.', 'account', 'broken failed contact email problem status refund stuck']]],
  ['Learn by doing', [['learn', 'All the tutorials', 'Small jobs, start to finish.', 'lessons', 'lessons course tutorial practice']]],
  ['Write better', [
    ['prompt-guide', 'How to ask', 'Say it like you would to a photographer.', 'prompts', 'prompt words brief describe'],
    ['video-prompts', 'Asking for a film', 'One shot, in the order it happens.', 'prompts', 'camera motion pace shot video prompt'],
    ['references', 'Show, don’t tell', 'Give every picture you add a job.', 'prompts', 'reference references product person scene style start frame end frame'],
    ['tagging', 'Tag with @', 'Point at a thing by its name.', 'prompts', 'at sign element mention tag'],
    ['prompting-gpt-image', 'GPT Image', 'Write it like a spec.', 'prompts', 'openai text label exact'],
    ['prompting-nano-banana', 'Nano Banana', 'Full sentences, one change at a time.', 'prompts', 'google edit'],
    ['prompting-gemini-omni', 'Gemini Omni', 'One steady shot, with sound.', 'prompts', 'google video chat edit'],
    ['prompting-muse-video-2', 'Muse Video 2', 'How to talk to it.', 'prompts', 'meta video'],
    ['prompting-seedance-2-6', 'Seedance 2.6', 'References by number, shots by second.', 'prompts', 'bytedance video references'],
    ['prompting-magi-2', 'MAGI-2', 'Fill in the fields.', 'prompts', 'sand video realistic']]],
  ['Pick a model', [
    ['models', 'Every model', 'What each one is good at.', 'models', 'compare length resolution 4k 8k sound best which'],
    ['ai-image-generator', 'Making pictures', 'Three ways to make one.', 'models', 'image generator'],
    ['ai-video-generator', 'Making films', 'Three ways to make one.', 'models', 'video generator']]],
  ['Spaces', [
    ['spaces', 'Run a Space', 'Someone did the hard part.', 'canvas', 'form remix batch share run'],
    ['new-space', 'New space', 'Wire up your own.', 'canvas', 'spacelab canvas build publish node'],
    ['new-space/how', 'How the canvas thinks', 'Pieces, wires, and what runs when.', 'canvas', 'spacelab wire port iterator run till here how it works'],
    ['new-space/inputs', 'Pieces that take things in', 'What people will fill in.', 'canvas', 'input node text image prompt list'],
    ['new-space/makers', 'Pieces that make things', 'The ones that cost credits.', 'canvas', 'generate node model llm video music'],
    ['new-space/editors', 'Pieces that change things', 'Crop, join, caption. Many are free.', 'canvas', 'edit node resize concat subtitles'],
    ['new-space/outputs', 'Pieces that finish things', 'Download, repeat, sort, note.', 'canvas', 'output tool download bundle iterator'],
    ['new-space/starters', 'Three to copy', 'Small canvases that already work.', 'canvas', 'spacelab recipes example starter'],
    ['new-space/3d', '3D', 'Turn a thing round, then shoot it.', 'canvas', '3d model angle render']]],
  ['People and films', [
    ['ai-influencer', 'Influencer', 'Someone made up, the same every time.', 'people', 'character consistent face shadow clone sheet'],
    ['ai-avatar', 'Avatar', 'A face that says your script.', 'people', 'synora lip sync talking presenter'],
    ['calypso', 'Calypso', 'An edit you love, with your people.', 'people', 'remake edit claude motion']]],
  ['Agents and code', [
    ['mcp', 'Your agent', 'One address. Any agent.', 'agents', 'mcp claude chatgpt cursor codex vs code connect limit'],
    ['mcp-api', 'The API', 'Call it from your own code.', 'agents', 'api json rpc oauth token quote generate error developer'],
    ['adobe', 'Premiere and After Effects', 'A panel inside your timeline.', 'agents', 'adobe plugin extension install']]],
  ['Money and people', [
    ['plans-and-credits', 'Credits', 'What things cost, and when they refill.', 'account', 'price plan top up billing expire rollover invoice'],
    ['workspace', 'Your team', 'Seats, roles and who can do what.', 'account', 'member admin owner invite seat']]]
];
/* tutorials: [path, name, what you end up with, minutes, level 1-3, picture] */
export const LESSONS = [
  ['Learn the canvas', [
    ['first-build', 'Build your first Space', 'New backdrop, same product.', 4, 1, 'c-shot-2'],
    ['read-space', 'Look behind a Space', 'See which piece is which field.', 3, 1, 'app-spacelab'],
    ['wire-types', 'Good wires, bad wires', 'Know what fits before you drag.', 3, 1, 'w-pack'],
    ['paste-drop', 'Drop photos on the canvas', 'Three photos, three cutouts.', 3, 1, 'tool-hat-0']]],
  ['Pictures that sell things', [
    ['day-to-dusk', 'Day to dusk', 'The same house at blue hour.', 4, 1, 'w-tent-lake'],
    ['clean-room', 'Tidy a room', 'Less mess. Same lamps.', 4, 1, 'w-harbor-sofa'],
    ['backdrops', 'Four backdrops', 'One product, four colours.', 5, 2, 'tool-hat-0'],
    ['shade-range', 'Every shade', 'A whole colour range from one photo.', 5, 2, 'w-kidtees'],
    ['catalog-shots', 'Front, back, side, close', 'A full set from one photo.', 5, 2, 'alpine'],
    ['lookbook-grade', 'A lookbook that matches', 'One light across every shot.', 5, 2, 'w-coast-walk']]],
  ['Pictures that move', [
    ['still-to-motion', 'Make a still move', 'A slow push in. Product stays sharp.', 4, 2, 'serum'],
    ['splash-loop', 'Splash', 'Slow water for a drink ad.', 4, 2, 'w-bottle'],
    ['writer-film', 'One line to a clip', 'A sentence in, a film out.', 4, 2, 'horse'],
    ['before-after', 'Before and after', 'Bare room to finished room.', 5, 2, 'tool-light'],
    ['checkpoint-video', 'Look before you pay', 'Say yes to the still first.', 5, 3, 'c-shot-3'],
    ['run-till', 'Redo one shot', 'Leave the rest of the film alone.', 5, 3, 'moto']]],
  ['Whole jobs', [
    ['presenter', 'Someone who explains it', 'A captioned person with your product.', 8, 3, 'vlog'],
    ['neighbourhood', 'Round the corner', 'A street film with music and captions.', 10, 3, 'noodle'],
    ['ad-matrix', 'Twelve ads at once', 'Four looks in three sizes.', 8, 3, 'w-ad-hat'],
    ['agent-build', 'Let your agent build it', 'You talk. It wires.', 6, 3, 'app-explainer']]]
];
export const lesson = p => { for (const [g, l] of LESSONS) { const x = l.find(y => y[0] === p); if (x) return { group: g, path: 'learn/tutorials/' + x[0], k: x[0], name: x[1], line: x[2], min: x[3], level: x[4], pic: x[5] }; } };
export const lessons = LESSONS.flatMap(([, l]) => l.map(x => lesson(x[0])));
/* addresses that used to mean something else */
export const MOVED = { spacelab: 'new-space', 'how-spacelab-works': 'new-space/how', 'nodes-input': 'new-space/inputs', 'nodes-generate': 'new-space/makers', 'nodes-edit': 'new-space/editors', 'nodes-tools': 'new-space/outputs', 'spacelab-recipes': 'new-space/starters', 'spacelab-3d': 'new-space/3d', synora: 'ai-avatar', api: 'mcp-api', build: 'mcp-api', 'learn/tutorials': 'learn', 'getting-started': 'first-generation' };
/* every page in reading order */
export const PAGES = NAV.flatMap(([g, l]) => l.flatMap(([path, name, line, file, words]) => [{ path, name, line, file, words, group: g }, ...(path === 'learn' ? lessons.map(x => ({ path: x.path, name: x.name, line: x.line, file: 'lessons', words: 'tutorial ' + x.k.replace(/-/g, ' '), group: g, lesson: x })) : [])]));
export const pageAt = p => PAGES.find(x => x.path === p);
export const file = f => import(`./${f}.js`).then(m => m.default);
