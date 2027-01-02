# Sloosh features and drops

Everything new we are building for Sloosh, in one place. **Features** are the things. **Drops** are when they go out together. The first drop is January 2027.

**Hosted version:** https://saitec.github.io/sloosh-january-drop/

![Find an idea, press the button, open the result](drops/2027-01-january/pictures/great-ideas.gif)

**On a team? [Find your part of the January drop](drops/2027-01-january/teams.md).** Ten teams, each with a list and dates.

## New here? Start with this

**1. See everything.** You need [Node](https://nodejs.org) 22 or newer. There is nothing to install.

```bash
git clone --depth 1 https://github.com/saitec/sloosh-january-drop.git
```

```bash
cd sloosh-january-drop && node start.mjs
```

Open the address it prints. Every piece is on that page with a button. Press them all. It is the fastest way to understand what we are making.

![One page that opens every piece](drops/2027-01-january/pictures/start-here.webp)

**2. Pick one.** Open [features](features/). Each piece says where it stands, who has it, and what is left. Take one with no owner.

**3. Put your name on it.** Add yourself as `owner` in [`pieces.json`](pieces.json), run `node tools/map.mjs`, and open a pull request. Now everybody knows.

**4. Finish what is left.** Work in that one folder. When something on its list is done, take it off the list.

**Before you start something new,** look at the [open pull requests](../../pulls). Some pieces already have work waiting there. Finishing one of those counts. If one is from before 29 December 2026, [catch it up first](CONTRIBUTING.md#your-branch-is-older-than-29-december-2026).

## Where things are

| Folder | What is in it | When you go there |
|---|---|---|
| [`features/`](features/) | One folder for each thing we build | Most days |
| [`drops/`](drops/) | What goes out together, in what order, and why | Planning a drop, or telling people about one |
| [`website/`](website/) | The new sloosh.ai, with every piece inside it | To see how it all fits |
| [`lab/`](lab/) | Experiments. Not in any drop | When you are curious |
| [`pieces.json`](pieces.json) | Who has what, where it stands, and what is left | When any of that changes |
| [`start.mjs`](start.mjs) | Opens everything on your computer | First thing |

## What is in here now

| | Piece | In one line |
|---|---|---|
| 1 | [A simpler way in](features/sign-up/) | One door for everyone, in one or two steps |
| 2 | [Spaces Remix](features/spaces-remix/) | Start from work you like, not an empty box |
| 3 | [Sloosh in any chat](features/mcp/) | Good references first, a price next, then it makes |
| 4 | [105 skills](features/skills/) | Taste for any agent, in plain text files |
| 5 | [The new Warehouse](features/warehouse/) | A brand's files and rules, in the brand's own look |
| 6 | [Creator coins](features/creator-coins/) | One coin for each new person who remixes your Space |
| 7 | [Shell](features/shell/) | One screen for a brand and the team working for it |
| 8 | [The film course](features/film-course/) | Never made an AI film? Leave with your first shot |
| 9 | [Creator earnings](features/creator-earnings/) | Makers set a price on any Space and get paid |

[The January drop](drops/2027-01-january/) has the pictures, the order, and why a brand would care.

![Writing a first shot in the film course](features/film-course/pictures/first-shot.gif)

## Change these in their own repo

Three folders are copies. Change the original first, or your work gets copied over.

| Folder | The original |
|---|---|
| `features/skills` | [saitec/sloosh-plugin](https://github.com/saitec/sloosh-plugin), copied from `ad92c2b` on `main` |
| `features/warehouse` | [saitec/Sloosh-Warehouse](https://github.com/saitec/Sloosh-Warehouse), copied from `main` on 23 December 2026 |
| `website` | [saitec/Sloosh-Warehouse](https://github.com/saitec/Sloosh-Warehouse/tree/main/design-system), in `design-system` |

Most of the front of `website` is only here so far: the home page, Explore, the header, the door, the idea pages and the film course on the January page. Add them to the original before the next copy, or they will be lost.

## How it goes live

Every change to `website` or the film course that lands on `main` is checked by a robot that uses the site like a visitor, then put on GitHub Pages. Nobody has to do anything.

- Check it yourself: `node tools/visit.mjs` (needs [Playwright](https://playwright.dev))
- Put it live by hand: `bash tools/live.sh`
- Undo: open the pull request that did it and press **Revert**

## Good to know

- The hosted version is a preview. It asks search engines to leave it alone, and a small switch lets you compare the two home pages.
- Most of it is a demo. It looks real and you can press everything, but no accounts are made and no money moves.
- Northwind Apparel, Harbor Home and Juniper Kids are made up.
- This repo is public. No keys, no real customer data, no private names.
- Some films and pictures belong to other people and we have not asked all of them yet. Each folder says which.
- The Claude, ChatGPT, Codex, Cursor and Google marks belong to their owners.

How to make a change, step by step: [CONTRIBUTING.md](CONTRIBUTING.md). For agents: [AGENTS.md](AGENTS.md).
