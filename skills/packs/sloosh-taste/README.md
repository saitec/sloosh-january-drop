# Sloosh taste

![Pick a side before you pay.](assets/banner.png)

Ask a model for a nice product shot and you get the average of all of them. This pack makes the creative choice first, in six lines you can agree or change. After the work is made, a reviewer that did not make it tells you to keep it, fix it or start again.

## Install

In Claude Code:

```
/plugin marketplace add Shop-OS/sloosh-plugin
/plugin install sloosh@sloosh
/plugin install sloosh-taste@sloosh
```

Then run `/mcp`, select sloosh and sign in.

In the Claude app, open Customize, then Plugins. Add the marketplace Shop-OS/sloosh-plugin and install Sloosh, then Sloosh taste. Connect Sloosh in the plugin's Connectors tab.

In Codex, run `codex plugin marketplace add Shop-OS/sloosh-plugin`, then `codex plugin add sloosh@sloosh` and `codex plugin add sloosh-taste@sloosh`.

## Install in any other agent

Cursor, Gemini CLI and other agents read the same skills. [Connect the Sloosh server](../../README.md#quickstart) first, then copy the skills in:

```
npx skills@1.7.2 add Shop-OS/sloosh-plugin --skill creative-contract taste-review -a cursor gemini-cli -g -y
```

## Skills

| Skill | What you get | Cost |
|---|---|---|
| `creative-contract` | Six lines before you spend: claim, proof, the rut to avoid, one bold move, colour, what stays exact | Free |
| `taste-review` | A verdict of keep, fix or remake, with at most five fixes and one thing to protect | Free |

## Where the ideas come from

The words here are our own. These public projects shaped our thinking, and are worth reading: [Impeccable](https://github.com/pbakaus/impeccable), [Taste Skill](https://github.com/Leonxlnx/taste-skill), [Emil Kowalski's skills](https://github.com/emilkowalski/skills), Vercel's [Web Interface Guidelines](https://github.com/vercel-labs/web-interface-guidelines) and [Details that make interfaces feel better](https://jakub.kr/writing/details-that-make-interfaces-feel-better). None of them is connected with Sloosh.


## What you need

The core Sloosh plugin, connected. The pack also has a read-only agent, taste-reviewer. In an app without agents, the skill does the review itself.

## What it sends and reads

The pack runs no code. Your agent reads your brand rules and looks at your images through the Sloosh server at https://mcp.sloosh.ai/mcp. The reviewer agent has no file editing and no shell. Its instructions tell it never to call a tool that makes, spends or saves. That is an instruction, not a lock, so the usual Sloosh approvals and limits still apply.

## Spending

Every skill in this pack is free. A skill it hands work to quotes its own price and asks before it spends.

## Try saying

- "Everything we make looks generic. Fix that before we make the hero."
- "Which of these four ads is best, and why?"
- "Is this ready to ship?"
- "Why does this look like AI?"

## Support

[Documentation](https://sloosh.ai/docs/mcp) · [Support](https://sloosh.ai/docs/support) · [Privacy policy](https://sloosh.ai/privacy-policy) · [Terms of use](https://sloosh.ai/terms-of-use)
