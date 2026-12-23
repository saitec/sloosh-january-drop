# Working in this repo

A short brief for a coding agent that wants to change the Sloosh plugin. To use Sloosh instead, read [SETUP.md](SETUP.md).

## What this repo is

The published copy of the Sloosh plugins: a core and fifteen packs, all plain Markdown skills plus small manifests. There is no app to run and nothing to compile.

**It is generated.** The source is a private repo. `.sloosh-build.json`, and one in most packs, lists a hash for every file, and CI fails when a file differs. That failure is expected on a pull request that edits files here. A maintainer moves the change into the source.

## Structure

```
.claude-plugin/marketplace.json    every plugin, with its description
plugins/sloosh/                    the core
packs/sloosh-<name>/
  .claude-plugin/plugin.json       name, version, description
  .mcp.json                        the Sloosh server
  skills/<skill>/SKILL.md          one job
  skills/<skill>/references/       longer notes, read only when needed
  evals/                           test prompts, where a pack has them
  README.md                        needs, skills, costs, what it sends
```

## Commands

```bash
claude plugin validate .                      # the marketplace
claude plugin validate packs/sloosh-taste     # one pack
npx skills@1.7.2 add . --list                 # every skill an agent will see
```

## Rules that hold

1. **Never edit a `.sloosh-build.json` to make CI pass.** It exists to catch hand edits.
2. **Free first.** Finding, planning and quoting cost nothing. Paid work comes after a quote and a yes.
3. **Any agent.** Say "the user" and "your agent". Name an app only for a step that is different there.
4. **Never invent.** No made-up reviews, prices, results or claims, in a skill or in an example.
5. **Say what leaves the computer.** If a skill sends, reads or runs something new, its pack README says so.
6. **One skill, one job.** If two skills fit the same request, sharpen both descriptions until one does.

## Writing a description

It is the only part an agent sees before it chooses. Keep it to three or four short sentences:

1. What you get, the way you'd say it to a friend.
2. "Use for", with words people really type.
3. What it is not for, and the skill to use instead.

> Fix one thing, leave the rest alone. Remove an object or price tag, cut out the subject, correct a label. Use for edits to a photo you already have.

## Adding a skill

1. Check no skill already does it.
2. Write `skills/<name>/SKILL.md`. The folder name and `name:` must match.
3. Add it to the pack README, and to the router's list in `plugins/sloosh/skills/sloosh-router/references/pack-skills.md`.
4. Validate, then try three real requests: one it should take, one it should leave alone, and one that is close.
5. Open a pull request that says what someone can do now that they couldn't before.
