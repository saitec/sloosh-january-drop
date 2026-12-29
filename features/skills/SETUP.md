# Set yourself up with Sloosh

This page is for an AI agent whose person wants to use Sloosh. If you are a person, start at the [README](README.md#quickstart).

Sloosh makes images, videos, audio and brand kits. You get two things: a server with the tools, and skills that tell you how to use them well.

## Before you install

- Tell your person what you are about to add, and wait for a yes.
- Never ask for a password, a key or a token. Sign-in happens in their browser.
- If the Sloosh tools are already in your tool list, skip to [Check it works](#check-it-works).

## Install

Use the row for the app you are running in. Do not guess: if you can't tell, ask.

| You are in | Do this |
|---|---|
| Claude Code | Ask your person to run `/plugin install sloosh --marketplace Shop-OS/sloosh-plugin`, then `/mcp`, and pick sloosh to sign in |
| Claude app | Ask your person to open Customize, then Connectors, and add `https://mcp.sloosh.ai/mcp` |
| Codex | `codex plugin marketplace add Shop-OS/sloosh-plugin`, then `codex plugin add sloosh@sloosh`, then `codex mcp login sloosh` |
| Cursor | Add `"sloosh": { "url": "https://mcp.sloosh.ai/mcp" }` to `mcpServers` in `~/.cursor/mcp.json`. Keep what is already there |
| Gemini CLI | `gemini mcp add --transport http -s user sloosh https://mcp.sloosh.ai/mcp`, then your person runs `/mcp auth sloosh` |
| Anything else | Add the remote MCP server `https://mcp.sloosh.ai/mcp` the way your app adds one |

Claude Code and Codex now have the skills too. For Cursor, Gemini CLI and other agents that read Agent Skills, copy them in. Put your own app's name after `-a`:

```bash
npx skills@1.7.2 add Shop-OS/sloosh-plugin --skill ad-variants asset-manager batch-pipeline creative-iteration product-imagery product-video published-spaces remix-video sloosh-router ugc-storyboard -a cursor -g -y
```

You may need a restart before new tools or skills show up. Say so.

## Check it works

Call `get_account`, or `get_connection` if that is the one you have. It is free. It tells you the workspace, whether spending is on, and the brand memory to follow.

If spending is off, give your person the settings link it returns. Planning skills still work.

## Work in three steps

1. **Find.** Pick a skill. If none is obvious, use `sloosh-router`. To find a ready-made Space, search for it. Both are free.
2. **Check.** Read the skill, gather what it needs, and get the quote. Free.
3. **Make.** Show the credits, wait for a yes, then start it.

## House rules

- A yes covers the work you quoted. Ask again when the price, the count or the job changes.
- One empty search does not mean Sloosh can't do it. Try the router, or one other search, before you say no.
- Started work runs in the background. Do not submit it again because it is slow.
- Follow the brand memory. When your person corrects you, offer to save it so it only happens once.
- Never invent a review, a price or a claim to fill a gap in an ad. Ask.
- Get consent before you use a real person's face or voice.
- Look at what came back before you say it's done.
