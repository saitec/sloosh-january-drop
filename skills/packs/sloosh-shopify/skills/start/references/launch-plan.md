# Launch set plan

Planning costs nothing. Write the plan in the chat and get the user's approval before any quote.

## Image rounds

- Plan catalog images and ad images for the chosen products.
- Use the photo style, channels and aspect ratios from the brand kit.
- If a store audit ran, fill its first sprint gaps first.
- For each clip, plan one image in the clip's aspect ratio, unless a planned image already has that aspect ratio. It becomes the start frame.
- Keep the copy out of the images.
- For 9:16 placements, keep the product and any text out of the top 14%, the bottom 35% and 6% at each side of the frame.

## Ad copy

- Write the ad angles and the copy for each placement in the chat.
- Use the copy limits for each placement from the launch-ads skill.
- Use only claims the user gives or the store shows. Do not invent reviews, ratings, quotes or offers.
- Before you quote copy that uses a customer review, ask the user to confirm they may use it. If they decline, do not use it.

## Clip rounds

- Plan one clip per chosen product.
- Set each clip's motion preset, aspect ratio and length with the presets from the pdp-video skill.
- A clip cannot be quoted before its start frame exists.

## Round size

- Put at most 8 generations in a round.
- Run every image round before the first clip round.

## Update the brand kit

- Add imported product image ids to Hero products only for products already listed there.
- Add the best new images to Sloosh assets, with a one-line note each.
- If the kit is in the brand memory, change the saved kit doc, not the Project. Find it with `memory_search`, with query set to the exact title "<Store> brand kit" and kinds [doc]. Use only a result whose title matches exactly. Read it with `memory_get_doc` and save the new body with `memory_save_doc_version`, with expectedVersion set to the currentVersion you read. Add a line under Updated.
- If the search finds no kit doc, do not create one. Offer the brand-kit flow (/sloosh-shopify:brand-kit) instead.
- If the save result says it waits for an admin's review, tell the user. Do not say the change is live.
- Without the brand memory, in Claude Code or Cowork, edit sloosh-brand.md and add a line under Updated.
- Without the brand memory, in the Claude app, give the user the updated file. Tell them to replace the file in the Project's knowledge.
- Do not say the kit is saved unless you saved it.
