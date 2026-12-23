# Sloosh warehouse

![Good decisions should outlive a chat.](assets/banner.png)

The Warehouse is your workspace's memory: brand kit, rules, facts and references. The other Sloosh skills read it. This pack looks after it. It saves what each session decided, keeps the folders in order and tells you every week how you ran your bets.

## Install

In Claude Code:

```
/plugin marketplace add Shop-OS/sloosh-plugin
/plugin install sloosh@sloosh
/plugin install sloosh-warehouse@sloosh
```

Then run `/mcp`, select sloosh and sign in.

In the Claude app, open Customize, then Plugins. Add the marketplace Shop-OS/sloosh-plugin and install Sloosh, then Sloosh warehouse. Connect Sloosh in the plugin's Connectors tab.

In Codex, run `codex plugin marketplace add Shop-OS/sloosh-plugin`, then `codex plugin add sloosh@sloosh` and `codex plugin add sloosh-warehouse@sloosh`.

## Install in any other agent

Cursor, Gemini CLI and other agents read the same skills. [Connect the Sloosh server](../../README.md#quickstart) first, then copy the skills in:

```
npx skills@1.7.2 add Shop-OS/sloosh-plugin --skill warehouse-save warehouse-sweep warehouse-week -a cursor gemini-cli -g -y
```

## Skills

| Skill | What you get | Cost |
|---|---|---|
| `warehouse-save` | A decision trace of the session, and new rules you approve one by one | Free |
| `warehouse-sweep` | A tidy Warehouse, and one map that agents read first | Free |
| `warehouse-week` | One page a week: your theses, where the effort went, what to do next | Free |

## What gets saved, and who says yes

| What | Who approves |
|---|---|
| A decision trace | You, once, for your own sessions. Choose always, ask or off |
| A rule, a fact or a file | You, each one |
| A tidy-up | You, row by row. Deleted items go to the trash and can be restored |
| A scheduled review | You, when you set it up. It never spends, sends or changes a rule |


## What you need

The core Sloosh plugin, connected to your workspace. The weekly review runs by itself only if your app has a scheduler, such as scheduled tasks. Otherwise, ask for it.

## What it sends and reads

Your agent calls the Sloosh server at https://mcp.sloosh.ai/mcp to read and save Warehouse documents. Everyone in your workspace can read what is saved.

**The pack has one hook.** In Claude Code, after a Sloosh tool makes, uploads or researches something, it runs `echo` on your computer. That prints one fixed reminder for your agent to offer a save when the work reaches a stop. It reads nothing, sends nothing and writes nothing. You can read it in [hooks/hooks.json](hooks/hooks.json). To stop it, remove the pack or turn hooks off in Claude Code. Without the hook the skills work the same, and you ask for them.

If your Sloosh connection comes from another app, or you use Codex, the hook may not run. Say "save what we decided" instead.

## Spending

Every skill in this pack is free. A skill it hands work to quotes its own price and asks before it spends.

## Try saying

- "Save what we decided today."
- "Turn on decision traces."
- "Clean up our Warehouse. Agents keep finding the old price list."
- "How did we run this week?"

## Support

[Documentation](https://sloosh.ai/docs/mcp) · [Support](https://sloosh.ai/docs/support) · [Privacy policy](https://sloosh.ai/privacy-policy) · [Terms of use](https://sloosh.ai/terms-of-use)
