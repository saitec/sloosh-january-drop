# Sloosh studio

![You bring the idea. We’ll bring the crew.](assets/banner.png)

Sloosh can do more than pictures. This pack adds the sound, the languages, the cheap first drafts, the faces that come back and the tools your team can reuse.

## Install

In Claude Code:

```
/plugin marketplace add Shop-OS/sloosh-plugin
/plugin install sloosh@sloosh
/plugin install sloosh-studio@sloosh
```

Then run `/mcp`, select sloosh and sign in.

In the Claude app, open Customize, then Plugins. Add the marketplace Shop-OS/sloosh-plugin and install Sloosh, then Sloosh studio. Connect Sloosh in the plugin's Connectors tab.

In Codex, run `codex plugin marketplace add Shop-OS/sloosh-plugin`, then `codex plugin add sloosh@sloosh` and `codex plugin add sloosh-studio@sloosh`.

## Install in any other agent

Cursor, Gemini CLI and other agents read the same skills. [Connect the Sloosh server](../../README.md#quickstart) first, then copy the skills in:

```
npx skills@1.7.2 add Shop-OS/sloosh-plugin --skill draft-and-finish dub-and-revoice explainer-video music-and-sound recurring-cast space-builder -a cursor gemini-cli -g -y
```

## Skills

| Skill | What you get | Cost |
|---|---|---|
| `music-and-sound` | A music track or a sound effect on its own | Paid |
| `dub-and-revoice` | Your video in another language with subtitle files, or with new voices | Paid |
| `draft-and-finish` | Rough video drafts, then one final in full quality. Also HDR, frame rate and depth | Paid |
| `recurring-cast` | A character, product or place that stays the same everywhere | Paid |
| `space-builder` | A reusable Space with a short form, built from something that worked | Paid tests |
| `explainer-video` | A 15 to 60 second explainer with voice, motion and music | Paid |

## What you need

The core Sloosh plugin, connected, with spending turned on. Building Spaces also needs a connection that allows authoring. Publishing to everyone needs a workspace owner or admin to press the button.

## What it sends and reads

The pack runs no code on your computer. Your agent calls the Sloosh server at https://mcp.sloosh.ai/mcp with the prompts and files you give it. Explainer videos render on Sloosh servers. Your agent asks for consent before it uses a real person's face or voice.

## Spending

Planning and quotes are free. Making something uses the credits and daily limit of the workspace you connect. Your agent shows the price and asks before each piece of paid work. You set the daily limit in Sloosh settings. Your agent cannot raise it.

## Try saying

- "Make a 30 second track that stops dead at 28."
- "Dub our launch film into Spanish and Hindi."
- "Show me three rough versions first."
- "Turn this into something the whole team can use."
- "Make a 30 second explainer for our app."

## Support

[Documentation](https://sloosh.ai/docs/mcp) · [Support](https://sloosh.ai/docs/support) · [Privacy policy](https://sloosh.ai/privacy-policy) · [Terms of use](https://sloosh.ai/terms-of-use)
