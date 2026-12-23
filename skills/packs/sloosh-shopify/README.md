# Sloosh for Shopify stores

![New photos for the whole store.](assets/banner.png)

Sloosh for Shopify stores audits the images in your Shopify store and turns your products into catalog images, launch ads with copy and short product page videos. It reads your products and your brand, saves a brand kit once, and reuses that brand kit in every request. The pack adds five skills to the core Sloosh plugin: start, brand-kit, catalog-shoot, pdp-video and launch-ads. The store audit and the brand kit cost nothing. Your agent shows you the quoted credits for each round of paid work and asks for your approval before it spends.

The pack reads products, basic shop information and the public pages of your store only. It never changes your store and never posts to your ad accounts. It does not cover SEO, site speed or checkout.

## What you need

- The core Sloosh plugin, installed and connected to your Sloosh workspace. This pack uses the Sloosh tools from the core plugin.
- A Sloosh workspace with spending enabled. You set the daily allowance in Sloosh settings.
- Optional: a Shopify connector for your store, such as the official Shopify connector at https://setup.shopify.com/mcp. You sign in to your own store to use it. The pack uses only its tools that read products and shop information.
- A store that you own, or the right to use its product images and brand. Your agent asks you to confirm this before it imports any images.

Without a Shopify connector, the pack can read the public product pages of your store, or you can paste product page URLs or image URLs.

## Install in Claude Code

Run this in Claude Code:

```
/plugin marketplace add Shop-OS/sloosh-plugin
/plugin install sloosh@sloosh
/plugin install sloosh-shopify@sloosh
```

Then run `/mcp`, select sloosh and sign in to Sloosh to authorize the workspace you want to use. Run `/sloosh-shopify:start` to begin.

## Install in the Claude app

1. In Claude, open Customize, then Plugins. Add the marketplace Shop-OS/sloosh-plugin and install Sloosh for Shopify stores. You can also select Add and Upload plugin, and choose a ZIP of the packs/sloosh-shopify folder.
2. Install the core Sloosh plugin too, if it is not installed yet.
3. Open the plugin's Connectors tab. Select Add if Sloosh is not added yet, then select Connect.
4. Sign in to Sloosh and authorize the workspace you want to use.

On a Team or Enterprise plan, an Owner must add the Sloosh connector for the organization before members can connect.

## Install in Codex

```
codex plugin marketplace add Shop-OS/sloosh-plugin
codex plugin add sloosh@sloosh
codex plugin add sloosh-shopify@sloosh
codex mcp login sloosh
```

## Install in any other agent

Cursor, Gemini CLI and other agents read the same skills. [Connect the Sloosh server](../../README.md#quickstart) first, then copy the skills in:

```
npx skills@1.7.2 add Shop-OS/sloosh-plugin --skill brand-kit catalog-shoot launch-ads pdp-video start -a cursor gemini-cli -g -y
```

## Skills

| Skill | What it makes | Cost |
|---|---|---|
| start | The place to begin. It checks your connections, finds or makes your brand kit and audits your store's images. The audit scores your homepage, a collection and product pages, and gives a fix list that names the skill for each fix. Then it offers catalog images, launch ads, product page videos or a full launch set of all three. The audit is free. | Paid |
| brand-kit | A brand kit with your voice, colours, type, logo, photo style and hero products, saved to your workspace's brand memory. An on-brand test image is optional and paid. | Free |
| catalog-shoot | Catalog and lifestyle images for several products, in the aspect ratios your channels use. | Paid |
| pdp-video | Short product page videos, made from a start frame for each product. | Paid |
| launch-ads | Ad images and ad copy for a launch, sized for each channel. The pack does not post the ads. | Paid |

Every skill runs in Claude Code, Cowork and the Claude app.

## Where the brand kit lives

Every skill reads your workspace's brand memory first: its brand kit and rules. If it is missing or empty, a sloosh-brand.md file, Project knowledge or pasted text works too. If no brand kit is found, the skill runs the brand-kit flow.

The brand-kit skill saves the kit to your workspace's brand memory: the kit as a doc and its do and don't list as a rule. Later chats read it from there, with no Project. When a workspace admin runs it, the kit doc is marked read first, so every chat opens it. If the connection has no memory tools, the kit is one file named sloosh-brand.md:

- Claude Code and Cowork: your agent writes sloosh-brand.md at the root of the project folder. Your agent suggests a one-line pointer to it in CLAUDE.md, so later sessions find it.
- Claude app: your agent gives you the file. Add it to the Project's knowledge. Your agent does not say the brand kit is saved until you add it.

You can also paste the text of a brand kit into a conversation. To change the brand kit, ask your agent to update it. The Updated section records the date and the change.

## Getting products

The pack tries these sources in order and stops at the first one that works:

1. A Shopify connector in the conversation. Your agent uses only its tools that read products and shop information.
2. In a coding agent, the Shopify CLI, if it is already set up for your store. Your agent uses only a read-only query. Your agent does not install the CLI without asking you.
3. In a coding agent that can fetch any URL, the public product data of your storefront. This fails for a store with a password or a headless storefront.
4. Product page URLs or image URLs that you paste. In the Claude app, your agent asks you for these URLs and does not build them itself.

Your agent then imports each product image into your Sloosh workspace from its public URL.

## What the pack sends and reads

The pack runs no code on its own. Your agent calls the Sloosh server at https://mcp.sloosh.ai/mcp with the prompts, images and choices you give it, using the access you grant when you connect. Sloosh stores the images and videos it makes in your workspace.

When you give a store, your agent fetches public pages of that store's domain and product images from cdn.shopify.com. For a store audit, your agent reads the homepage, one collection and two or three product pages. If your agent cannot read a page, it asks you for screenshots instead. Through a Shopify connector, your agent reads products and shop information only. The pack never reads orders, customers, discounts or analytics. It never creates, changes or deletes anything in your store, and it does not upload images to your store. It does not post or upload to ad accounts, even when an ads connector is present.

## Spending

The store audit and the brand kit file cost nothing. The skills that make images and videos use the credits and the daily spending allowance of the workspace you connect. Your agent gets a quote for each item before it makes anything. Your agent groups the work into rounds of up to eight items. For each round, your agent shows each item with its quoted credits and the round total, and asks for one approval. If the round total is more than the allowance left today, your agent gives you the Sloosh settings link and does not run the round. A video needs a start frame first. If no image fits, your agent makes one in an earlier round, so that video takes two rounds. You set the daily allowance in Sloosh settings. Your agent cannot raise it, buy credits or change your plan.

## Example prompts

- "Set up Sloosh for my Shopify store."
- "Audit my store's images. What is my store missing?"
- "Make catalog images, launch ads and product page videos for my three new candles."
- "Make a brand kit for my store from my storefront and my logo."
- "Shoot lifestyle images in 4:5 for the five mugs in my Ceramics collection."
- "Make a short product page video for each product in my new summer collection."
- "Create launch ads with copy for Instagram and TikTok for our new sneaker."

## Support

- Documentation: https://sloosh.ai/docs/mcp
- Support: https://sloosh.ai/docs/support
- Privacy policy: https://sloosh.ai/privacy-policy
- Terms of use: https://sloosh.ai/terms-of-use
