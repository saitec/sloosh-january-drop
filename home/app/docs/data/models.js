/* Choosing who does the work. The list itself is in list.js. */
export default {
  models: [
    ['p', 'Press what you need. The ones that can’t do it leave.'], ['d', 'model'],
    ['h', 'Don’t want to choose?'], ['l', [['Pictures', 'Nano Banana 2.1. Quick, real, good with words.'], ['Films', 'Seedance 2.5. Up to 30 seconds, takes 30 pictures.'], ['Sketching', 'Nano Banana Lite and Seedance 2.5 Draft. Cheap, so be messy.']]],
    ['h', 'See them side by side'], ['p', 'Same words, every model. [Open the models page](#models).']],
  'ai-image-generator': [
    ['p', 'Three ways to a picture. Pick by how often you’ll do it.'],
    ['l', [['Once', 'Type it in [the studio](#docs/studio).'], ['The same job, often', '[Run a Space](#docs/spaces). Someone already worked it out.'], ['Your own way, often', '[Wire a new space](#docs/new-space).']]],
    ['h', 'What people make'], ['d', 'backdrop'],
    ['l', [['Shop pictures', 'White wall, front, side, close.'], ['Ads', 'One look, every size.'], ['Posters', 'With the words spelt right.']]],
    ['go', 'pic', 'Make a picture', '#studio/image']],
  'ai-video-generator': [
    ['p', 'Start from words, from a picture, or from a film you have.'],
    ['l', [['Words', 'Say [one shot, in order](#docs/video-prompts).'], ['A picture', 'It becomes the first frame. Say what moves.'], ['A film', 'Change it, make it longer, or make it bigger.']]],
    ['h', 'Look before you pay'], ['p', 'Film costs far more than a picture. Get the still right first.'], ['d', 'hold'],
    ['h', 'How long'], ['p', '2 to 45 seconds, depending on the model. [Find one](#docs/models).'],
    ['go', 'film', 'Make a film', '#studio/video']]
};
