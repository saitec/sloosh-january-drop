# Sloosh startup

![Start with your website. We’ll take it from there.](assets/banner.png)

Give your agent your website and a goal. This pack works out where your company is, does the next useful thing and keeps the plan. When the job is one Sloosh does not do, it finds a good outside skill, reads it, and tells you the risks before you install it.

## Install

In Claude Code:

```
/plugin marketplace add Shop-OS/sloosh-plugin
/plugin install sloosh@sloosh
/plugin install sloosh-startup@sloosh
```

Then run `/mcp`, select sloosh and sign in.

In the Claude app, open Customize, then Plugins. Add the marketplace Shop-OS/sloosh-plugin and install Sloosh, then Sloosh startup. Connect Sloosh in the plugin's Connectors tab.

In Codex, run `codex plugin marketplace add Shop-OS/sloosh-plugin`, then `codex plugin add sloosh@sloosh` and `codex plugin add sloosh-startup@sloosh`.

## Install in any other agent

Cursor, Gemini CLI and other agents read the same skills. [Connect the Sloosh server](../../README.md#quickstart) first, then copy the skills in:

```
npx skills@1.7.2 add Shop-OS/sloosh-plugin --skill brand-truth skill-finder startup-operator -a cursor gemini-cli -g -y
```

## Skills

| Skill | What you get | Cost |
|---|---|---|
| `startup-operator` | The next best step, from first link to weekly rhythm, and a one-page operating plan | Free |
| `brand-truth` | Who buys, their words, what you can claim and the proof, in one place | Free |
| `skill-finder` | One or two outside skills that fit, read and checked, installed only on your yes | Free |

## The seven stages

Know, read, position, kit, launch, run, learn. Each has a door that has to open before the next one is worth your time. [See what happens in each](skills/startup-operator/references/stages.md).


## What you need

The core Sloosh plugin, connected. The other Sloosh packs make the operator far more useful. It tells you which one a step needs.

## What it sends and reads

The pack ships no code. Your agent reads your public website and the files you share, and saves the documents you approve to your Warehouse on the Sloosh server at https://mcp.sloosh.ai/mcp. The skill finder searches the web with plain words for the job. It never searches with your brand, customers or files. If you agree to install a skill, it can use the skills CLI, a third-party tool that sends the repository and skill names to skills.sh.

## Spending

Every skill in this pack is free. A skill it hands work to quotes its own price and asks before it spends.

## Try saying

- "Here is our website. Where do we start?"
- "We launch in two weeks. What matters?"
- "Write down who we are for and what we can prove."
- "Is there a good skill for welcome emails?"

## Support

[Documentation](https://sloosh.ai/docs/mcp) · [Support](https://sloosh.ai/docs/support) · [Privacy policy](https://sloosh.ai/privacy-policy) · [Terms of use](https://sloosh.ai/terms-of-use)
