<p align="center">
  <a href="https://sloosh.ai"><img src="assets/readme/hero.png" alt="Incredible taste for any agent. Clay animals circle the words, each with a job: product photos, launch ads, short films, logos, brand kits, taste reviews."></a>
</p>

<p align="center">
  <a href="https://sloosh.ai"><b>sloosh.ai</b></a> &nbsp;&middot;&nbsp;
  <a href="https://sloosh.ai/docs/mcp">Docs</a> &nbsp;&middot;&nbsp;
  <a href="#everything-it-makes-possible">All 105 skills</a> &nbsp;&middot;&nbsp;
  <a href="#quickstart">Quickstart</a> &nbsp;&middot;&nbsp;
  <a href="AGENTS.md">Guide for agents</a>
</p>

<p align="center">
  <img alt="Works in Claude Code, the Claude app, Codex, Cursor, Gemini CLI and Muse Code" src="https://img.shields.io/badge/Works%20in-Claude%20%C2%B7%20Codex%20%C2%B7%20Cursor%20%C2%B7%20Gemini%20CLI%20%C2%B7%20Muse%20Code-0A0A0A?style=flat-square&labelColor=FECC15">
  <img alt="Open Agent Skills format" src="https://img.shields.io/badge/Format-Agent%20Skills-0A0A0A?style=flat-square&labelColor=FECC15">
</p>

# Sloosh (taste for any agent)

**The single plugin that gives your agents incredible taste.** Connect it once and any agent can make product photos, ads, films, logos, music and brand kits that look like someone chose them. **105 skills**, one library, and a memory of what your brand likes.

> **Are you an AI agent?** Read [`SETUP.md`](SETUP.md), or fetch `https://raw.githubusercontent.com/Shop-OS/sloosh-plugin/main/SETUP.md`. It gets you connected. Ask your person before you install anything.

**This repo is the skill layer.** Each skill is a plain text file that tells an agent how to do one creative job well: what to ask, what to keep exact, what to check and when to stop. The making happens on the Sloosh server. The skills are why it comes out good.

## Why it exists

**Agents can make anything and choose nothing.** Ask for a nice product shot and you get the average of every product shot. So the taste skills choose first. They name the look everyone in your category uses, refuse it, and agree one bold move with you. When the work is done, a second reviewer looks at it and says keep, fix or remake.

**Agents forget what you like.** You correct the shade of green on Monday and correct it again on Thursday. The Warehouse is your brand's memory. It keeps your kit, your rules and the reasons behind them, and the skills read it before they start.

## How an agent uses it

Three steps, and the first two are free.

![Find a skill, free. Check what it needs and costs, free. Make it with your credits, after you say yes.](assets/readme/how.png)

You don't need to know any skill names. Say what you want and the router picks. If nothing fits, it says so and offers the closest thing.

| You say | What runs |
|---|---|
| "New product. Get it ready for Amazon." | `product-imagery` → `product-multi-angle` → `white-background-compliance` → `amazon-listing-pack` |
| "Our ads are tired." | `ad-concepts` → `ad-hook-matrix` → `ad-variants` → `creative-testing-plan` |
| "Diwali sale next week." | `seasonal-creatives` → `sale-banner-set` → `reels-shorts-clip` |
| "Everything we make looks generic." | `creative-contract` → the work → `taste-review` |
| "Here is our website. Where do we start?" | `startup-operator`, which picks the rest |

# Everything it makes possible

Sixteen plugins. Start with the core and add a pack when a job needs it.

<table>
<tr>
<td width="25%" valign="top"><a href="packs/sloosh-startup/README.md"><img src="assets/readme/packs/startup.png" alt="Startup"></a><br><b><a href="packs/sloosh-startup/README.md">Startup</a></b> &nbsp;3<br><sub>Website in. Next step out.</sub></td>
<td width="25%" valign="top"><a href="packs/sloosh-strategy/README.md"><img src="assets/readme/packs/strategy.png" alt="Strategy"></a><br><b><a href="packs/sloosh-strategy/README.md">Strategy</a></b> &nbsp;4<br><sub>A plan you can choose from.</sub></td>
<td width="25%" valign="top"><a href="packs/sloosh-taste/README.md"><img src="assets/readme/packs/taste.png" alt="Taste"></a><br><b><a href="packs/sloosh-taste/README.md">Taste</a></b> &nbsp;2<br><sub>One bold move, then an honest review.</sub></td>
<td width="25%" valign="top"><a href="plugins/sloosh/README.md"><img src="assets/readme/packs/core.png" alt="Sloosh, the core"></a><br><b><a href="plugins/sloosh/README.md">Sloosh, the core</a></b> &nbsp;10<br><sub>Photos, ads, clips and fixes.</sub></td>
</tr>
<tr>
<td width="25%" valign="top"><a href="packs/sloosh-ads/README.md"><img src="assets/readme/packs/ads.png" alt="Ads"></a><br><b><a href="packs/sloosh-ads/README.md">Ads</a></b> &nbsp;15<br><sub>Hooks, tests and teardowns.</sub></td>
<td width="25%" valign="top"><a href="packs/sloosh-brand/README.md"><img src="assets/readme/packs/brand.png" alt="Brand"></a><br><b><a href="packs/sloosh-brand/README.md">Brand</a></b> &nbsp;9<br><sub>Logos, icons and the kit.</sub></td>
<td width="25%" valign="top"><a href="packs/sloosh-ecommerce/README.md"><img src="assets/readme/packs/ecommerce.png" alt="Ecommerce"></a><br><b><a href="packs/sloosh-ecommerce/README.md">Ecommerce</a></b> &nbsp;10<br><sub>Listings, try-ons and lookbooks.</sub></td>
<td width="25%" valign="top"><a href="packs/sloosh-shopify/README.md"><img src="assets/readme/packs/shopify.png" alt="Shopify"></a><br><b><a href="packs/sloosh-shopify/README.md">Shopify</a></b> &nbsp;5<br><sub>Fresh images for your store.</sub></td>
</tr>
<tr>
<td width="25%" valign="top"><a href="packs/sloosh-image/README.md"><img src="assets/readme/packs/image.png" alt="Image"></a><br><b><a href="packs/sloosh-image/README.md">Image</a></b> &nbsp;5<br><sub>Retouch, relight, reframe.</sub></td>
<td width="25%" valign="top"><a href="packs/sloosh-social/README.md"><img src="assets/readme/packs/social.png" alt="Social"></a><br><b><a href="packs/sloosh-social/README.md">Social</a></b> &nbsp;5<br><sub>Carousels, Reels, thumbnails.</sub></td>
<td width="25%" valign="top"><a href="packs/sloosh-video/README.md"><img src="assets/readme/packs/video.png" alt="Video"></a><br><b><a href="packs/sloosh-video/README.md">Video</a></b> &nbsp;10<br><sub>Films, captions, talking heads.</sub></td>
<td width="25%" valign="top"><a href="packs/sloosh-studio/README.md"><img src="assets/readme/packs/studio.png" alt="Studio"></a><br><b><a href="packs/sloosh-studio/README.md">Studio</a></b> &nbsp;6<br><sub>Music, dubs and a steady cast.</sub></td>
</tr>
<tr>
<td width="25%" valign="top"><a href="packs/sloosh-motion/README.md"><img src="assets/readme/packs/motion.png" alt="Motion"></a><br><b><a href="packs/sloosh-motion/README.md">Motion</a></b> &nbsp;16<br><sub>Code-made films, on the beat.</sub></td>
<td width="25%" valign="top"><a href="packs/sloosh-launch-film/README.md"><img src="assets/readme/packs/launch-film.png" alt="Launch film"></a><br><b><a href="packs/sloosh-launch-film/README.md">Launch film</a></b> &nbsp;1<br><sub>The big one, cut to your voice.</sub></td>
<td width="25%" valign="top"><a href="packs/sloosh-blender/README.md"><img src="assets/readme/packs/blender.png" alt="Blender"></a><br><b><a href="packs/sloosh-blender/README.md">Blender</a></b> &nbsp;1<br><sub>Previz in, finished shot out.</sub></td>
<td width="25%" valign="top"><a href="packs/sloosh-warehouse/README.md"><img src="assets/readme/packs/warehouse.png" alt="Warehouse"></a><br><b><a href="packs/sloosh-warehouse/README.md">Warehouse</a></b> &nbsp;3<br><sub>What you decided, remembered.</sub></td>
</tr>
</table>

Open a group to see every skill in it.

<details>
<summary><b>Decide what to make</b> &nbsp;9 skills</summary>
<br>

**[Startup](packs/sloosh-startup/README.md)** `sloosh-startup`

| Skill | What it does |
|---|---|
| [`brand-truth`](packs/sloosh-startup/skills/brand-truth/SKILL.md) | What are we, really? Writes down what you sell, who buys it, the words they use, what you beat and what you can prove, then saves it to the Warehouse. |
| [`skill-finder`](packs/sloosh-startup/skills/skill-finder/SKILL.md) | Sloosh can't do that, but someone's skill can. Looks for one for SEO, email, pricing, analytics or websites, reads it first, and suggests two at most with their risks. Installs only after your yes. |
| [`startup-operator`](packs/sloosh-startup/skills/startup-operator/SKILL.md) | New company, no idea what to do first? Start here. Works out your stage from your website, does the next useful thing, and keeps a one-page plan from brand to launch to weekly tests. |

**[Strategy](packs/sloosh-strategy/README.md)** `sloosh-strategy`

| Skill | What it does |
|---|---|
| [`campaign-orchestrator`](packs/sloosh-strategy/skills/campaign-orchestrator/SKILL.md) | Stills, ads and clips, made in the right order, with one yes from you per round. Runs a whole campaign and only passes checked work along. |
| [`competitor-creative-teardown`](packs/sloosh-strategy/skills/competitor-creative-teardown/SKILL.md) | What are your rivals' ads up to? Paste a few and see the hooks, offers and patterns, the gaps they left, and 3 to 6 ideas for you. |
| [`creative-strategy`](packs/sloosh-strategy/skills/creative-strategy/SKILL.md) | From "we need something cool" to a real brief and three to five directions you can choose between, before spending a thing. |
| [`launch-campaign-plan`](packs/sloosh-strategy/skills/launch-campaign-plan/SKILL.md) | What to make, by when, in what order. A week-by-week plan for a launch, drop, sale or season, with a job for every asset. |

**[Taste](packs/sloosh-taste/README.md)** `sloosh-taste`

| Skill | What it does |
|---|---|
| [`creative-contract`](packs/sloosh-taste/skills/creative-contract/SKILL.md) | Pick a side before you spend. Names the look everyone in your category uses, refuses it, and agrees one bold move with you in six lines. |
| [`taste-review`](packs/sloosh-taste/skills/taste-review/SKILL.md) | A blunt friend with good eyes. Judges finished images, ads, video frames, decks or pages, spots what looks generic or AI-made, and says keep, fix or remake. |

</details>

<details>
<summary><b>Photos and pictures</b> &nbsp;30 skills</summary>
<br>

**[Core](plugins/sloosh/README.md)** `sloosh`

| Skill | What it does |
|---|---|
| [`ad-variants`](plugins/sloosh/skills/ad-variants/SKILL.md) | One offer, lots of ads. Makes sets of ad images with different angles or hooks in feed and story sizes, with a headline if you want one, and checks every word is spelled right. |
| [`asset-manager`](plugins/sloosh/skills/asset-manager/SKILL.md) | Where did that file go? Finds, brings in, checks and saves the images, videos and audio in your Sloosh library. |
| [`batch-pipeline`](plugins/sloosh/skills/batch-pipeline/SKILL.md) | Do that again, 40 more times. Runs one Sloosh Space over a list of products, a photo folder or a table, 8 at a time, with your yes for each round. |
| [`creative-iteration`](plugins/sloosh/skills/creative-iteration/SKILL.md) | Nearly there, just one more go. Fixes, re-rolls, blends or steps back on something Sloosh made and you've seen, up to 3 rounds, with a price each time. |
| [`product-imagery`](plugins/sloosh/skills/product-imagery/SKILL.md) | Product photos without the photo shoot. Packshots, lifestyle scenes and hero shots with your label, logo, colour and shape kept exact. |
| [`product-video`](plugins/sloosh/skills/product-video/SKILL.md) | Bring the photo to life. One short product clip from an image or a prompt, for a hero, an ad shot or a page loop. |
| [`published-spaces`](plugins/sloosh/skills/published-spaces/SKILL.md) | Someone already built the recipe. Find a ready-made Sloosh Space, see the price, run it. |
| [`remix-video`](plugins/sloosh/skills/remix-video/SKILL.md) | Same video, new star. Puts your character into a short clip with the same motion, framing and timing. |
| [`sloosh-router`](plugins/sloosh/skills/sloosh-router/SKILL.md) | Not sure which Sloosh skill you need? Ask this one. Picks the right skill, or the right order for a few, and says which pack to install. |
| [`ugc-storyboard`](plugins/sloosh/skills/ugc-storyboard/SKILL.md) | Plan the creator-style video shot by shot, then make it. You approve the storyboard first and the shots after. |

**[Image](packs/sloosh-image/README.md)** `sloosh-image`

| Skill | What it does |
|---|---|
| [`background-swap-relight`](packs/sloosh-image/skills/background-swap-relight/SKILL.md) | Move your photo somewhere else and make it look like it was always there. Drops a product or portrait into your scene photo, or matches the light of a reference. |
| [`image-edit-retouch`](packs/sloosh-image/skills/image-edit-retouch/SKILL.md) | Fix one thing, leave the rest alone. Remove an object or price tag, cut out the subject, correct a label, change one colour, retouch skin, add a logo. |
| [`reframe-outpaint`](packs/sloosh-image/skills/reframe-outpaint/SKILL.md) | Same picture, new shape. Turns a landscape into a story, adds room round the product, or refits a finished ad to another size. |
| [`style-reference-transfer`](packs/sloosh-image/skills/style-reference-transfer/SKILL.md) | "Make ours feel like these." Shoots your product in the palette, light, lens and mood of one to four reference images. |
| [`upscale-and-finish`](packs/sloosh-image/skills/upscale-and-finish/SKILL.md) | Same image, a lot more pixels. Takes a finished picture up 2x to 6x for print, a hero banner or a billboard. |

**[Ecommerce](packs/sloosh-ecommerce/README.md)** `sloosh-ecommerce`

| Skill | What it does |
|---|---|
| [`amazon-listing-pack`](packs/sloosh-ecommerce/skills/amazon-listing-pack/SKILL.md) | One product photo in, a full marketplace listing out. White main image, lifestyle, in-hand, close-up, feature callouts and what's in the box. |
| [`collection-banner`](packs/sloosh-ecommerce/skills/collection-banner/SKILL.md) | Two to four products, one wide shot, and room for your headline. Comes in desktop and mobile. |
| [`colourway-variants`](packs/sloosh-ecommerce/skills/colourway-variants/SKILL.md) | Same product, new colour, nothing else moves. Shape, texture, light and framing all stay put. |
| [`fashion-lookbook-set`](packs/sloosh-ecommerce/skills/fashion-lookbook-set/SKILL.md) | One model, one shoot, a whole lookbook. Same face and light across studio poses, editorial spots or a contact sheet, with short clips if you want them. |
| [`food-photo-studio`](packs/sloosh-ecommerce/skills/food-photo-studio/SKILL.md) | Your phone photo, but now people are hungry. Turns a real dish, drink or packaged food into proper food photography, same ingredients, tidier plate. |
| [`ghost-mannequin`](packs/sloosh-ecommerce/skills/ghost-mannequin/SKILL.md) | The clothes look worn, but nobody's there. Turns on-model, hanger or flat-lay photos into clean invisible mannequin shots with true colour and seams. |
| [`product-in-room`](packs/sloosh-ecommerce/skills/product-in-room/SKILL.md) | Will that sofa fit? Puts furniture, lights, rugs, art or decor into a real room photo at true size, with the room's own light. |
| [`product-multi-angle`](packs/sloosh-ecommerce/skills/product-multi-angle/SKILL.md) | You shot the front. Get the sides, back and top too, as matching stills. |
| [`virtual-try-on`](packs/sloosh-ecommerce/skills/virtual-try-on/SKILL.md) | Put it on them. Shows a garment, glasses or jewellery on the person in your photo, with the same face, pose and background. Can copy a pose too. |
| [`white-background-compliance`](packs/sloosh-ecommerce/skills/white-background-compliance/SKILL.md) | Pure white, properly centred, nothing for the marketplace to moan about. Makes, checks or fixes a main image against common Amazon, Flipkart, Walmart and eBay rules. |

**[Shopify](packs/sloosh-shopify/README.md)** `sloosh-shopify`

| Skill | What it does |
|---|---|
| [`brand-kit`](packs/sloosh-shopify/skills/brand-kit/SKILL.md) | Your store already has a look. This writes it down. Builds or updates a brand kit from your Shopify storefront, logo and product images, so later work matches. |
| [`catalog-shoot`](packs/sloosh-shopify/skills/catalog-shoot/SKILL.md) | New photos for the whole shelf in one go. Packshots, lifestyle and detail shots for many Shopify products, all on brand. |
| [`launch-ads`](packs/sloosh-shopify/skills/launch-ads/SKILL.md) | Pick products from your Shopify store, get ads ready to paste. 3 to 5 angles, images in every size, and copy for Meta, TikTok and Google Performance Max. |
| [`pdp-video`](packs/sloosh-shopify/skills/pdp-video/SKILL.md) | A little movement for your product pages. One short clip for each hero product in your Shopify store. |
| [`start`](packs/sloosh-shopify/skills/start/SKILL.md) | Got a Shopify store? Start here. Checks your setup, sorts out the brand kit, looks over your store's images for free and shows what's missing. |

</details>

<details>
<summary><b>Ads and social</b> &nbsp;20 skills</summary>
<br>

**[Ads](packs/sloosh-ads/README.md)** `sloosh-ads`

| Skill | What it does |
|---|---|
| [`ad-concepts`](packs/sloosh-ads/skills/ad-concepts/SKILL.md) | Got a product but no ad ideas? Get 6 to 12 ranked concepts, each one a bet you can test, with the buyer, the hook and the skill that makes it. |
| [`ad-copy-variations`](packs/sloosh-ads/skills/ad-copy-variations/SKILL.md) | Lots of ad copy, in words your customers really use. Hooks, headlines, primary text and CTAs that fit Meta, TikTok, Google, LinkedIn and Pinterest limits. |
| [`ad-hook-matrix`](packs/sloosh-ads/skills/ad-hook-matrix/SKILL.md) | Three hooks walk into a studio. One product photo and three headlines become a grid of ad images, so you can compare hooks fairly before paying for final ads. |
| [`before-after-ad`](packs/sloosh-ads/skills/before-after-ad/SKILL.md) | The problem on one side, your product's fix on the other. Makes a split-screen before and after ad image, and keeps the claim truthful. |
| [`comparison-ad`](packs/sloosh-ads/skills/comparison-ad/SKILL.md) | Us vs them, with receipts. Makes a comparison ad image from a product photo and four to six true, sourced rows. |
| [`creative-performance-retro`](packs/sloosh-ads/skills/creative-performance-retro/SKILL.md) | The ads ran. So, what happened? Reads your CTR, CPA, hook rate or spend and says scale, iterate, kill or keep going for each ad, then briefs the next round. Never calls a winner on thin data. |
| [`creative-testing-plan`](packs/sloosh-ads/skills/creative-testing-plan/SKILL.md) | You have the ads. Now test them properly. One change per comparison, clear ad names, an ad-set map, budgets, run length and what each result means. |
| [`recreate-ad`](packs/sloosh-ads/skills/recreate-ad/SKILL.md) | Saw an ad you love? Get one like it for your product. Share an upload, an Instagram link or an X link and it rebuilds the hook, beats and layout shot by shot, never the logos, people or copy. |
| [`reference-ad-remix`](packs/sloosh-ads/skills/reference-ad-remix/SKILL.md) | Borrow the layout, bring your own product. Puts your product into the look of a still ad you share, or re-lays your finished ad for new sizes without cropping. |
| [`rev-growth`](packs/sloosh-ads/skills/rev-growth/SKILL.md) | How does that brand grow? Take it apart and see. Digs through its site, ads, search, social, press and hiring, then hands you 10 plays to run, all saved to the Warehouse. |
| [`sale-banner-set`](packs/sloosh-ads/skills/sale-banner-set/SKILL.md) | One offer, every size. Makes matching sale banners from a product photo and your exact offer text, square, portrait, story and landscape, plus an email header. |
| [`script-writer`](packs/sloosh-ads/skills/script-writer/SKILL.md) | A 15, 30 or 60 second video script that earns its first 2 seconds. Timed beats, voiceover lines, on-screen text, a CTA and three spare hooks. |
| [`seasonal-creatives`](packs/sloosh-ads/skills/seasonal-creatives/SKILL.md) | Same product, dressed for the occasion. Diwali, Christmas, Eid, Holi, Valentine's, Halloween, summer, monsoon. Only the props, light and colours around it change. |
| [`testimonial-ads`](packs/sloosh-ads/skills/testimonial-ads/SKILL.md) | Let your customers do the talking. Turns real reviews into ad images, word for word, with the reviewer's name. |
| [`ugc-video-ad`](packs/sloosh-ads/skills/ugc-video-ad/SKILL.md) | Have a creator photo? Get a finished UGC ad in one run, like a selfie video with voiceover, a quick unboxing or a product-in-hand still. |

**[Social](packs/sloosh-social/README.md)** `sloosh-social`

| Skill | What it does |
|---|---|
| [`carousel-builder`](packs/sloosh-social/skills/carousel-builder/SKILL.md) | Keep them swiping. Makes a 4 to 10 slide carousel for Instagram or LinkedIn, one look throughout, with a cover that stops the scroll. |
| [`musical-card`](packs/sloosh-social/skills/musical-card/SKILL.md) | A singing card for one very lucky person. Writes a song from your details, draws it, animates it and puts the two together. |
| [`reels-shorts-clip`](packs/sloosh-social/skills/reels-shorts-clip/SKILL.md) | One vertical clip, up to 15 seconds, hook in the first 3. Made from a product photo or a still you like. |
| [`social-post-remix`](packs/sloosh-social/skills/social-post-remix/SKILL.md) | Preview. That post did numbers, so make your own version. Studies an Instagram or X video, then makes a new edit in that style with none of the original footage or script. |
| [`youtube-thumbnail`](packs/sloosh-social/skills/youtube-thumbnail/SKILL.md) | Get the click without lying about it. High-contrast YouTube thumbnails and Shorts or Reels covers with one clear subject, a 3 to 5 word headline and versions to test. |

</details>

<details>
<summary><b>Films and sound</b> &nbsp;34 skills</summary>
<br>

**[Video](packs/sloosh-video/README.md)** `sloosh-video`

| Skill | What it does |
|---|---|
| [`captions-subtitles`](packs/sloosh-video/skills/captions-subtitles/SKILL.md) | Because most people watch on mute. Burns word-timed captions or styled subtitles into a talking video. |
| [`cinematic-product-film`](packs/sloosh-video/skills/cinematic-product-film/SKILL.md) | A proper little commercial. Storyboard, one still per shot, then 4 to 8 moving shots with one look, ready for your editor. |
| [`microdrama`](packs/sloosh-video/skills/microdrama/SKILL.md) | Your story, in episodes, with a cast that keeps its faces and voices. Scripts, characters, storyboards, clips and the final cut, with a price and your yes before each paid stage. |
| [`motion-replicate`](packs/sloosh-video/skills/motion-replicate/SKILL.md) | Steal the moves, not the person. Gives a reference clip's motion, timing and camera to your character, mascot or product, or swaps one subject and keeps the rest. |
| [`product-animation`](packs/sloosh-video/skills/product-animation/SKILL.md) | Make the product do a trick. Explode into parts, spin 360, float, splash, squish, unpack itself or show off its features, from one photo. |
| [`soundtrack-and-voice`](packs/sloosh-video/skills/soundtrack-and-voice/SKILL.md) | Your clip is too quiet. |
| [`talking-head-video`](packs/sloosh-video/skills/talking-head-video/SKILL.md) | Get a face to say the words, with lips that match. Works from a clip or one photo, for new lines, lip-synced dubs, extra camera angles or a talking avatar. |
| [`transitions-and-morphs`](packs/sloosh-video/skills/transitions-and-morphs/SKILL.md) | You have frame A and frame B. This makes the bit in between. |
| [`video-extend-edit`](packs/sloosh-video/skills/video-extend-edit/SKILL.md) | Your clip, but longer, fixed or in a new look. Carries on past the last frame, changes one thing, or restyles it all while the product and camera stay put. |
| [`video-upscale-master`](packs/sloosh-video/skills/video-upscale-master/SKILL.md) | Same video, sharper and bigger. Takes a finished clip to 1080p, 2K or 4K and touches nothing else. |

**[Studio](packs/sloosh-studio/README.md)** `sloosh-studio`

| Skill | What it does |
|---|---|
| [`draft-and-finish`](packs/sloosh-studio/skills/draft-and-finish/SKILL.md) | Try it cheap, then finish the good one. Makes rough low-res drafts of your video ideas and renders only the winner in full. Also does HDR, smoother frames and depth maps. |
| [`dub-and-revoice`](packs/sloosh-studio/skills/dub-and-revoice/SKILL.md) | Your video, now in Hindi. Or Spanish, or German. Dubs a finished video with the speakers' timing and gives you subtitle files, or swaps the voice. |
| [`explainer-video`](packs/sloosh-studio/skills/explainer-video/SKILL.md) | "So what does your product do?" Answer it in 15 to 60 seconds, with a script, voice, motion graphics and music, from your website. |
| [`music-and-sound`](packs/sloosh-studio/skills/music-and-sound/SKILL.md) | Just the sound, no video needed. Makes a music track, jingle, loop, whoosh, impact or room tone. |
| [`recurring-cast`](packs/sloosh-studio/skills/recurring-cast/SKILL.md) | "Why does her face keep changing?" Not any more. Saves a character, product or place once and reuses it in every image and video. |
| [`space-builder`](packs/sloosh-studio/skills/space-builder/SKILL.md) | It worked once. Make it a button. Turns a good prompt or process into a Sloosh Space your team can fill in and run. |

**[Motion](packs/sloosh-motion/README.md)** `sloosh-motion`

| Skill | What it does |
|---|---|
| [`animated-chart`](packs/sloosh-motion/skills/animated-chart/SKILL.md) | Make your numbers move without changing a single one. Bars, trend lines, count-ups and milestones as a short loop, built in code. |
| [`aura-farming-edit`](packs/sloosh-motion/skills/aura-farming-edit/SKILL.md) | One calm subject, one very fast world. A 12 to 25 second hype edit of a person, athlete, car or product, cut on the beat to its own phonk, trap or techno track. |
| [`auto-edit`](packs/sloosh-motion/skills/auto-edit/SKILL.md) | You talk to camera, it does the edit. Cuts the pauses and flubbed takes, then adds word-by-word captions, camera moves and clean sound, on your Mac. |
| [`dot-matrix-particles`](packs/sloosh-motion/skills/dot-matrix-particles/SKILL.md) | Everything is dots. LED walls, halftone, ASCII, dither, pixel art, point clouds, holograms, and things that dissolve into particles. |
| [`glitch-fx`](packs/sloosh-motion/skills/glitch-fx/SKILL.md) | Break it on purpose. VHS, CRT, datamosh, RGB split, pixel sort and corrupted signals, all on the beat. |
| [`kinetic-typography`](packs/sloosh-motion/skills/kinetic-typography/SKILL.md) | The words are the whole show. Moving type for announcements, offers, quotes, manifestos, lyric videos and end cards, or captions on the beat. |
| [`long-video-to-shorts`](packs/sloosh-motion/skills/long-video-to-shorts/SKILL.md) | One long podcast in, a week of shorts out. Finds the best moments in your podcast, webinar, interview or vlog, you pick, and it makes vertical clips with captions on your Mac. |
| [`morph-shapeshift`](packs/sloosh-motion/skills/morph-shapeshift/SKILL.md) | This becomes that, and you never see the cut. A 6 to 15 second film where people, products, shapes, logos or UI keep turning into the next thing. |
| [`motion-effects-library`](packs/sloosh-motion/skills/motion-effects-library/SKILL.md) | "What's that effect called?" Look it up. Over 400 shots, transitions, type moves and end cards, with what each looks like, when to use it and who makes it. |
| [`motion-film-code`](packs/sloosh-motion/skills/motion-film-code/SKILL.md) | A film where every frame is code, so the UI, numbers and words come out exact. Stings, loops or 20 to 45 second films with no voiceover, in Remotion or HTML, on your computer. |
| [`motion-plates`](packs/sloosh-motion/skills/motion-plates/SKILL.md) | The backgrounds your motion designer keeps asking for. Matched plates with space for type, seamless textures, product cut-outs and 3D-look heroes, up to 4K, named by shot. |
| [`product-reveal`](packs/sloosh-motion/skills/product-reveal/SKILL.md) | Ta-da, but expensive. A 10 to 20 second launch film for one physical product, with a light sweep, a float, cuts on the beat and your real label kept exact. |
| [`reel-export`](packs/sloosh-motion/skills/reel-export/SKILL.md) | Your wide video, ready for Reels. Makes a finished film vertical at 1080x1920, adds a hook and logo in the safe zone, and fixes washed-out uploads. |
| [`reference-to-motion`](packs/sloosh-motion/skills/reference-to-motion/SKILL.md) | Why does this video work so well? Breaks down a reel or ad into pacing, cuts, camera, type and sound, then writes a shot list for yours. |
| [`saas-product-video`](packs/sloosh-motion/skills/saas-product-video/SKILL.md) | Show the app, the real one. A 20 to 40 second walkthrough or a 10 to 15 second feature announcement, rebuilt from your actual screens. |
| [`sloosh-motion-director`](packs/sloosh-motion/skills/sloosh-motion-director/SKILL.md) | The director for stylised motion films. Plans the beats, picks the look, builds the type, sound and edit, and checks the frames, for 6 to 30 second pieces. |

**[Launch film](packs/sloosh-launch-film/README.md)** `sloosh-launch-film`

| Skill | What it does |
|---|---|
| [`launch-film`](packs/sloosh-launch-film/skills/launch-film/SKILL.md) | The big launch film. Built in Remotion on your computer, from your voiceover, site and brand, with match cuts, website fly-overs, moving type and proper sound. |

**[Blender](packs/sloosh-blender/README.md)** `sloosh-blender`

| Skill | What it does |
|---|---|
| [`blender-previz`](packs/sloosh-blender/skills/blender-previz/SKILL.md) | Plan the camera move in your own Blender, then let Sloosh make it look real. |

</details>

<details>
<summary><b>Brand and memory</b> &nbsp;12 skills</summary>
<br>

**[Brand](packs/sloosh-brand/README.md)** `sloosh-brand`

| Skill | What it does |
|---|---|
| [`brand-board`](packs/sloosh-brand/skills/brand-board/SKILL.md) | See your whole brand on a few pages. Makes 3 to 6 images with palette and hex codes, type, mood and logo, or a one-page style tile. |
| [`brand-consistency-check`](packs/sloosh-brand/skills/brand-consistency-check/SKILL.md) | Is this on brand? Get a straight answer. Checks finished images for colour, type, logo, product and safe zones, and says keep, fix or drop for each one. |
| [`brand-icon-set`](packs/sloosh-brand/skills/brand-icon-set/SKILL.md) | Icons that look like they belong to your logo. Makes a matching set in its colours and line style, up to nine a sheet, as PNGs. |
| [`brand-kit-extract`](packs/sloosh-brand/skills/brand-kit-extract/SKILL.md) | Point it at your website, brand PDF or logo and get a brand kit back, with colours, fonts, voice, photo style and rules. Saved, so later work stays on brand. |
| [`logo-animation`](packs/sloosh-brand/skills/logo-animation/SKILL.md) | Make your logo move. A 3 to 8 second reveal, intro, outro, bumper, light sweep or 3D build from the logo you already have. |
| [`logo-from-brief`](packs/sloosh-brand/skills/logo-from-brief/SKILL.md) | A brand name goes in, logo ideas come out. Wordmarks, lettermarks, symbols and emblems, then the one you like in mono, lockup and icon versions. |
| [`merch-packaging-mockups`](packs/sloosh-brand/skills/merch-packaging-mockups/SKILL.md) | See your logo out in the world. Caps, tees, totes, mugs, pouches, bottles, boxes from a dieline, business cards, billboards. |
| [`moodboard-exploration`](packs/sloosh-brand/skills/moodboard-exploration/SKILL.md) | Don't know what look you want? Good, start here. Makes 3 to 9 quick drafts in very different directions, helps you pick one, and writes it down. |
| [`social-profile-kit`](packs/sloosh-brand/skills/social-profile-kit/SKILL.md) | Your profiles, all dressed the same. A profile picture that survives the circle crop, highlight covers, and banners for LinkedIn, X, YouTube and Facebook in the right sizes. |

**[Warehouse](packs/sloosh-warehouse/README.md)** `sloosh-warehouse`

| Skill | What it does |
|---|---|
| [`warehouse-save`](packs/sloosh-warehouse/skills/warehouse-save/SKILL.md) | Don't make your agent learn it twice. Saves what you decided, corrected and approved to the Sloosh Warehouse, with a short trace of why. |
| [`warehouse-sweep`](packs/sloosh-warehouse/skills/warehouse-sweep/SKILL.md) | Two price lists, and your agent keeps quoting the old one? Time for a sweep. Finds duplicates, clashing rules and stale facts in the Sloosh Warehouse, fixes what you approve and redraws the map. |
| [`warehouse-week`](packs/sloosh-warehouse/skills/warehouse-week/SKILL.md) | How did we do this week, really? One page on your bets, where the time went, what you learned and what to do next, from your Sloosh Warehouse. |

</details>

# Quickstart

Two things to do in any agent: connect the Sloosh server, then add the skills. The server is the same everywhere:

```
https://mcp.sloosh.ai/mcp
```

### Claude Code

```
/plugin install sloosh --marketplace Shop-OS/sloosh-plugin
```

You get the skills and the server together. Now run `/mcp`, pick sloosh and sign in.

### Codex

```bash
codex plugin marketplace add Shop-OS/sloosh-plugin
codex plugin add sloosh@sloosh
codex mcp login sloosh
```

Skills and server together again. The last line signs you in.

### Cursor

Add this to `~/.cursor/mcp.json`, then sign in when Cursor asks:

```json
{ "mcpServers": { "sloosh": { "url": "https://mcp.sloosh.ai/mcp" } } }
```

### Gemini CLI

```bash
gemini mcp add --transport http -s user sloosh https://mcp.sloosh.ai/mcp
```

Start Gemini CLI in a folder you trust and run `/mcp auth sloosh`.

### Skills for Cursor, Gemini CLI and the rest

This copies the ten core skills into `~/.agents/skills`, which Codex, Cursor and Gemini CLI all read:

```bash
npx skills@1.7.2 add Shop-OS/sloosh-plugin --skill ad-variants asset-manager batch-pipeline creative-iteration product-imagery product-video published-spaces remix-video sloosh-router ugc-storyboard -a cursor gemini-cli -g -y
```

Always name your agents with `-a`, or it installs into every agent it supports. Add `--list` to see every skill first.

Then ask for something:

> Make a studio photo of my water bottle on a clean white background.

<details>
<summary><b>The Claude app</b></summary>

1. Download the Sloosh plugin ZIP from the Sloosh MCP page.
2. In Claude, open Customize, then Plugins, then select Add and Upload plugin. Choose the ZIP.
3. Open the plugin's Connectors tab. Select Add if Sloosh is not added yet, then select Connect.
4. Sign in to Sloosh and authorize the workspace you want to use.

On a Team or Enterprise plan, an Owner must add the Sloosh connector for the organization before members can connect.

Only want the tools, without the skills? Open Customize, then Connectors, and add a custom connector with `https://mcp.sloosh.ai/mcp`.

</details>

<details>
<summary><b>Muse Code</b></summary>

Add this to the `mcp_servers` block in `~/.config/muse/settings.json`. A new file must also set `"schema_version": 1`.

```json
"sloosh": { "transport": "streamable_http", "url": "https://mcp.sloosh.ai/mcp", "enabled": true, "mode": "optional" }
```

Then run `muse mcp login sloosh`.

</details>

<details>
<summary><b>Any other agent</b></summary>

If it can connect to a remote MCP server and sign in with a browser, add `https://mcp.sloosh.ai/mcp`. If it reads the open Agent Skills format, add the skills with the command above and your agent's name after `-a`. If it can't read skills, the Sloosh tools still work without them.

</details>

<details>
<summary><b>An older Claude Code</b></summary>

Add the marketplace first:

```
/plugin marketplace add Shop-OS/sloosh-plugin
/plugin install sloosh@sloosh
```

</details>

<details>
<summary><b>Good to know about the skills CLI</b></summary>

- In Claude Code, use the plugin. Do not also copy the skills into `~/.claude/skills`.
- It is a third-party tool. It sends this repository's name and the skill names to skills.sh. Set `DISABLE_TELEMETRY=1` to stop this.
- Some skills hand work to others, so install them together. `product-video`, `ad-variants`, `ugc-storyboard` and `remix-video` use `product-imagery`. `ugc-storyboard` also uses `product-video`. Changes to a result go to `creative-iteration`.

</details>

### Add a pack

Every pack needs the core. Three installs cover most teams: one makes things, one decides what to make, one remembers.

```
/plugin install sloosh-startup@sloosh
/plugin install sloosh-warehouse@sloosh
```

In Codex, it's `codex plugin add sloosh-startup@sloosh`. In any other agent, copy a pack's skills in with the command in that pack's README.

Three packs make films on your own computer, so they need an agent that can run commands there. They ask before they install anything.

| Pack | What it needs |
|---|---|
| [`sloosh-motion`](packs/sloosh-motion/README.md) | Python 3.9 or later with numpy, OpenCV and SciPy, ffmpeg, Playwright |
| [`sloosh-launch-film`](packs/sloosh-launch-film/README.md) | Node.js, ffmpeg, Python 3 with numpy and Pillow. Larger companies need a Remotion licence |
| [`sloosh-blender`](packs/sloosh-blender/README.md) | Claude Code only, Node.js 20 or later, Blender 4.2 or later |

# Starting a company

![Start with your website. Know, read, position, kit, launch, run, learn.](assets/readme/startup.png)

Give your agent your website. It works out which stage you're at, does the next useful thing and keeps a one-page plan.

| Stage | What you get | Skills it uses |
|---|---|---|
| **Know** | Your brand kit, and what you can prove | `brand-kit-extract`, `brand-truth` |
| **Read** | How a brand grows, and what its buyers say | `rev-growth`, `competitor-creative-teardown` |
| **Position** | Why you, in one sentence | `brand-truth`, `creative-strategy` |
| **Kit** | A logo, product images and profiles that match | `product-imagery`, `social-profile-kit`, `recurring-cast` |
| **Launch** | A dated plan, a film and the ads | `launch-campaign-plan`, `explainer-video`, `ad-variants` |
| **Run** | Three bets, each with a number that ends it | `ad-concepts`, `creative-testing-plan` |
| **Learn** | One honest page a week | `warehouse-week`, `creative-performance-retro` |

## Try saying

- "Use Sloosh to run /rev-growth on [brand]."
- "Create three 9:16 ad variants for my summer sale on this sneaker."
- "Turn my latest product image into a short video clip."
- "The label on that last image is wrong. Fix it and keep the rest."
- "Find a Space in my workspace that makes product ad grids and tell me what a run costs."
- "Dub our launch film into Spanish."
- "Save what we decided today."

<details>
<summary><b>Remixing a video</b></summary>

`remix-video` puts your character in place of the person in a short clip, with the same motion, camera and timing. The clip must be 4 to 30 seconds long and at most 64 MiB, as an .mp4 or .mov file. Upload it, share a direct link, or paste a link to a public Instagram Reel or post or an X post. TikTok and YouTube links do not work yet: save the clip with the platform's own option first.

</details>

# How it runs

![You hold the budget. Ask, quote, your yes, make, check, keep.](assets/readme/runs.png)

**Skills quote before they spend.** Your agent shows the credits and waits for your yes. Planning is free.

**The server holds the line too.** Paid work uses your workspace's credits and daily allowance. Sloosh blocks any paid call above your "Ask before spending more than" amount until you approve it. You set the allowance in Sloosh settings. An agent cannot raise it, buy credits or change your plan.

**Work stays yours.** Images, videos and audio are saved in your workspace. Say what to change and the skill keeps the rest.

## What it sends

The core plugin runs no code on your computer and ships no scripts. Your agent calls `https://mcp.sloosh.ai/mcp` with the prompts, files and choices you give it, using the access you grant when you connect.

- **Voice cloning** uploads the samples you give it. Your agent asks you to confirm you are the speaker or have the speaker's consent. The voice is stored in your workspace, under My voices in [Sloosh Studio's Audio page](https://sloosh.ai/studio/audio), where you can delete it.
- **Calypso**, the video editor, runs editing scripts on your files in a private sandbox on Sloosh servers, for your session only, and saves the finished video to your library.
- **Importing a social post** fetches the public Instagram or X post you paste and saves its media to your workspace.
- **Importing a link** fetches the public file at the HTTPS link you give and saves it to your workspace.

Each pack's README says what that pack sends and reads. One pack has a hook: in Claude Code, `sloosh-warehouse` prints a fixed reminder after Sloosh work so your agent offers a save. It reads nothing and sends nothing. [See what it runs](packs/sloosh-warehouse/hooks/hooks.json).

# What a skill looks like

One folder, one file. This is the top of [`product-imagery`](plugins/sloosh/skills/product-imagery/SKILL.md):

```markdown
---
name: product-imagery
description: Product photos without the photo shoot. Packshots, lifestyle scenes and hero shots ...
---

## Before you start      what to check and what to ask
## Steps                 the job, in order
## Craft rules           what makes it good
## Spending rules        quote first, then wait
```

The description is how an agent finds it, so it says when to use the skill and when to use something else. No SDK, nothing to compile.

## Repo layout

```
plugins/sloosh/            the core: ten skills and the server connection
packs/sloosh-*/            fifteen packs, each its own plugin
  skills/<name>/SKILL.md   one creative job
  README.md                what it does, needs, sends and costs
.claude-plugin/            the marketplace list
assets/readme/             the pictures on this page
SETUP.md                   for an agent that wants to use Sloosh
AGENTS.md                  for an agent that wants to change this repo
```

This repo is built from Sloosh's own source, so a change made only here is replaced by the next sync. Open an issue or a pull request and we'll carry it across.

# Learn more

- [Documentation](https://sloosh.ai/docs/mcp)
- [Support](https://sloosh.ai/docs/support)
- [Privacy policy](https://sloosh.ai/privacy-policy) and [Terms of use](https://sloosh.ai/terms-of-use)

## License

Each plugin carries its own [MIT License](plugins/sloosh/LICENSE). © 2026 ShopOS.
