/* Everything else Sloosh does, and the first thing to do in each. Links checked on 23 December 2026. */
const at = p => 'https://sloosh.ai/' + p;
export const FEATURES = [
  { k: 'microdrama', name: 'Microdrama', line: 'A story idea in. A vertical series out.', first: 'Type your story', url: at('microdrama'), r: 1.7787 },
  { k: 'retake', name: 'Retake', line: 'Edit the take you already have.', first: 'Upload a clip', url: at('retake'), r: .8 },
  { k: 'calypso', name: 'Calypso', line: 'Any edit you love, with your characters.', first: 'Add the edit', url: at('calypso'), r: 1.7787 },
  { k: 'explainer', name: 'Product explainer', line: 'Your product, explained and animated.', first: 'Paste your link', url: at('explainer'), r: 1.7787 },
  { k: 'avatar', name: 'AI avatar', line: 'Your character, saying anything.', first: 'Pick a face', url: at('ai-avatar'), r: 1.7787 },
  { k: 'spacelab', name: 'Spacelab', line: 'Wire up a Space of your own.', first: 'Start one', url: at('spacelab/new'), r: 1.9565 }
];
export const TOOLS = [
  { k: 'relight', name: 'Relight', line: 'Move the sun.', before: 'tool-light-0', after: 'tool-light', url: at('spaces/relight-from-reference-photo') },
  { k: 'white', name: 'White background', line: 'Ready for the shop.', before: 'tool-white-0', after: 'tool-white', url: at('spaces/white-background-product-studio') },
  { k: 'change', name: 'Change background', line: 'Pick a colour. Any colour.', before: 'tool-hat-0', after: 'tool-hat', url: at('spaces/change-background'), colours: ['#2F6FE0', '#D8402B', '#1F8A5B', '#F3E9DC', '#0A0A0A'] }
];
export const QUICK = [
  ['Shadow Clone', 'spaces/shadow-clone'], ['Remove a background', 'spaces/background-remover-3'], ['Make it sharper', 'spaces/image-upscaler'], ['Virtual try-on', 'spaces/virtual-try-on-2'], ['Product in hand', 'spaces/product-in-hand-ugc'], ['Headshots', 'spaces/headshot-generator']
].map(([name, p]) => ({ name, url: at(p) }));
export const WAREHOUSE = 'https://memory.sloosh.ai/';
