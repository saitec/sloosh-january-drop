/* The blog, from the live list. [address, our name, the real title, kind, date, picture, one line, where it lives on sloosh.ai]. Bodies of the full ones are in bodies.js. */
const L = `bulk-ai-product-photos|One folder, two hundred products|Stop rebuilding the same shoot 50 times: batch mode in Sloosh Spaces|How to|2026-12-04|w-wool-stack|Fill in one form. Run it on the whole shelf.
magi-2-hyper-realistic-video|It looks generated. Here’s why.|How to make MAGI-2 video that reads as filmed, not generated|How to|2026-11-26|rainy|Seven things to fix, in this order.
colour-determinism-generated-product-media|That’s not our red|Colour determinism in generated product media|Thinking|2026-10-27|w-jug|Why the colour drifts, and how to catch it.
what-are-ugc-ads|Ads that look like a friend sent them|What are UGC ads? Examples and how to make them|Selling|2026-10-16|vlog|What works, and what gets you in trouble.
consistent-ai-character-elements|Same face, new day|How to keep a consistent AI character in every image|How to|2026-10-14|photog1|Save them once. Call them with @.
dead-ideas-society-showcase|Ten dead ideas, dug up|Welcome to the Digital Graveyard. We Brought Shovels.|Showing off|2026-10-28|pixelfood|People sent us the ones they gave up on.
magi-2-for-brands||How a brand team ships a product film with MAGI-2 this week|How to|2026-11-26||Five uses for a brand: launches, details, textures, ads and people using the thing.
magi-2-references||References, frames and previs: control every shot in MAGI-2|How to|2026-11-26||When to use a start picture, when to use references, and how a rough block-out steers the camera.
magi-2-for-creators||Skits, characters and micro-dramas with MAGI-2|How to|2026-11-26||Six kinds of short film one person can make, with the traps in each.
magi-2-prompt-guide||The MAGI-2 prompt guide, field by field|How to|2026-11-26||What goes in each part of the shot script, with four to copy.
minimax-h3-image-4k||MiniMax H3 Image in Sloosh: 4K images from up to 16 references|New|2026-11-11||A picture model that takes sixteen references and goes up to 4K.
gpt-image-2-6-gif-svg-4k||GPT Image 2.6 in Sloosh: one prompt, three file types (PNG, GIF, SVG)|New|2026-11-09||The same words can give you a picture, a loop, or a drawing that scales.
introducing-audio-studio||Introducing Audio Studio: give your character a consistent voice|New|2026-11-05||Speech from a script, free voice cloning, and one voice for each character.
introducing-calypso||Introducing Calypso: remake any video edit with your own characters|New|2026-11-05||Your people, someone’s edit. The cuts and music stay.
introducing-projects||Introducing Projects: one place for every AI image, video and file behind an idea|New|2026-11-02||Everything for one job, kept together and shared when you say so.
turning-taste-into-spaces||Turning taste into Spaces|Thinking|2026-10-22||Will this change creative work, or only make it faster? An honest look.
ai-product-photography||AI product photography: turn one phone photo into a full listing set|Selling|2026-10-21||From a photo on your phone to listing and ad pictures.
ai-ugc-video-ads||AI UGC video ads: make them from product photos, then multiply them|Selling|2026-10-21||Make one phone-style ad. Then change one thing a time.
generate-images-in-claude||Can Claude make images? How to generate images, video and product shoots in Claude|How to|2026-10-21||Connect Sloosh, ask in plain words, see the price first.
seedance-2-5-prompts||Seedance 2.5 prompts: a guide for product and brand video|How to|2026-10-21||Eight prompts to copy for product films.
sloosh-plugins-shopify-motion||Sloosh plugins for Claude: Shopify stores and motion films|New|2026-10-21||Two sets of skills: one shoots a shop, one makes moving titles.
sloosh-for-creators-and-filmmakers||AI video studio for creators and filmmakers: what Sloosh does|How to|2026-10-19||Pointing the camera, keeping a face, and copying a move.
instagram-reels-for-business||How to use Instagram Reels for business: a seller’s guide|Selling|2026-10-16||Sizes, openings, shop tags, and films without filming.
tiktok-shop-fees||TikTok Shop fees: what US sellers pay in 2026|Selling|2026-10-16||What gets taken from each sale, with sums. Check it against TikTok’s own page.
tiktok-shop-seller-requirements||TikTok Shop requirements for US sellers: what you need|Selling|2026-10-16||Papers, bank and steps, before you apply.
ai-tools-for-ecommerce||AI tools for ecommerce: images, video, and ads|Selling|2026-10-15||What each kind of tool is for, and a small safe first test.
amazon-product-photography||Amazon product photography: requirements and shot list|Selling|2026-10-15||The rules for the main picture, and seven shots to take.
product-photography||Product photography: the complete guide for online sellers|Selling|2026-10-15||Kinds of shot, sizes, a set-up at home, and where AI helps.
build-ai-image-space||How to build an AI image Space: your first Space|How to|2026-10-14||Four pieces, three wires, one Space other people can run.
sloosh-mcp-claude-chatgpt-cursor||Sloosh MCP: make images and video from Claude, ChatGPT or Cursor|How to|2026-10-14||One address for your agent, with a daily limit you set.
ai-image-video-generator-studio||Sloosh Studio: an AI image and video generator in one prompt box|New|2026-10-14||One box for pictures and films, with the price on the button.
meet-sloosh||Meet Sloosh: make images and video, then make them again|New|2026-10-08||Where it started: make one, then make it again.`;
export const POSTS = L.split('\n').map(l => { const [k, name, real, kind, date, pic, line] = l.split('|'); return { k, name: name || real, real, kind, date, pic, line, full: !!name }; });
/* a summary's way on, inside Sloosh */
export const ON = { 'introducing-audio-studio': 'audio-studio', 'introducing-calypso': 'calypso', 'introducing-projects': 'projects', 'magi-2-prompt-guide': 'prompting-magi-2', 'magi-2-for-brands': 'prompting-magi-2', 'magi-2-references': 'references', 'magi-2-for-creators': 'prompting-magi-2', 'generate-images-in-claude': 'mcp', 'sloosh-mcp-claude-chatgpt-cursor': 'mcp', 'sloosh-plugins-shopify-motion': 'mcp', 'seedance-2-5-prompts': 'video-prompts', 'build-ai-image-space': 'new-space', 'ai-image-video-generator-studio': 'studio', 'minimax-h3-image-4k': 'models', 'gpt-image-2-6-gif-svg-4k': 'prompting-gpt-image', 'sloosh-for-creators-and-filmmakers': 'video-prompts', 'meet-sloosh': 'first-generation', 'turning-taste-into-spaces': 'spaces', 'ai-ugc-video-ads': 'ai-avatar' };
