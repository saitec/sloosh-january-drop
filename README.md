# Sloosh January drop

Hey guys. Moving forward, let's do drops.

**Every two weeks, Sloosh gets something new that a brand or a marketer would notice.** Not a list of tickets. One small, finished set of things, each one started by something a real person told us.

This is the first. It is for January 2027, and we should be in great shape for it. Here is what it looks like.

![The new way into Sloosh](sign-up/site/shots/door-wide.webp)

## How a drop works

1. **Start from feedback.** Every piece begins with something a brand or a marketer told us. No feedback, no place in the drop.
2. **Pick a few.** Rank them. The top one ships even if nothing else does.
3. **Build it so people can press it.** A working screen, not a slide.
4. **Show it to the people who asked.** Fix what trips them up.
5. **Ship it, tell people, and write down what we heard.** That is where the next drop starts.

## What is in this one, ranked

First at the top. The order is my first pass, by how much a brand would feel it and how soon it could be live. Argue with it.

| | What | Why a brand would care | Where it stands | What it needs to go live |
|---|---|---|---|---|
| 1 | [**A simpler way in**](sign-up/) | They start in one or two steps, with the agent they already use | Works as a demo | Real accounts, and a link for booking a call |
| 2 | [**Spaces Remix**](spaces-remix/) | They start from work they like, not an empty box | Works as a demo | Sign-in, and permission for some pictures and films |
| 3 | [**Sloosh in any chat**](mcp/) | They see good references before they spend a credit | Works with pretend credits | The real backend |
| 4 | [**105 skills**](skills/) | Their agent gets taste, and says what it costs first | Real | Nothing. This is a copy |
| 5 | [**The new Warehouse**](warehouse/) | Their files and rules live in one place that looks like them | Real code, made-up data | A check on real data, then a merge |
| 6 | [**Creator coins**](creator-coins/) | Makers earn when a new person remixes their work | Works as a demo | A decision on what coins buy |
| 7 | [**Shell**](shell/) | One screen for a brand and the team working for it | Internal pilot, sample data | One real brand to try it with |
| 8 | [**Creator earnings**](creator-earnings/) | Makers set a price on any Space and get paid | Prototype, made-up sales | A yes from legal, finance and tax, then real payouts |

## A closer look

### 1. A simpler way in

One door for everyone, new or returning. Pick Claude or another agent, Google, or email. It remembers which one you used last. Work emails get 50% more credits. On a phone it is just the door, with nothing to wait for.

Press the object and it plays again. Try to farm credits with a throwaway email and you meet a fake nose and glasses.

![Ah ah ah! No farming credits](sign-up/site/shots/caught-wide.webp)

### 2. Spaces Remix

A Space is finished work you can use again: the result, the steps and the request behind it. Find one, press **Run on Sloosh** for one click, or **Continue with Claude** to make it your own. 3D and Animation come first, and Discover has 44 templates to start from. Read [what we believe](spaces-remix/THESIS.md) and [how it's built](spaces-remix/docs/SPEC.md).

**Three front doors to test:** add `?v=a`, `?v=b` or `?v=c` to the address.

**One idea to decide on:** the coin on the sign-up card turns as you scroll, with the sparkle on the front and the S on the back. Add `?card=cat` to the address to see the first version, with the cat.

![Spaces Remix](pictures/spaces-remix.webp)

### 3. Sloosh in any chat

Ask for an ad inside Claude or ChatGPT. Sloosh looks at good work first, shows what it found, asks before spending, then makes it.

### 4. 105 skills

Plain text files that teach an agent how to do one creative job well: what to ask, what to keep exact, and when to stop.

![Incredible taste for any agent](skills/assets/readme/hero.png)

### 5. The new Warehouse

Everything a brand gives its agents, in the brand's own colours and type.

![The Warehouse in a brand's own look](warehouse/media/wall-1280.jpg)

### 6. Creator coins

Share a Space. Earn one coin for each new person who remixes it. The same person twice is still one coin.

![Creator coins](pictures/creator-coins.webp)

### 7. Shell

A shared screen where a brand and the company working for it see the same work, and whose turn it is. This one is an internal pilot, so expect it to change.

![Shell](pictures/shell.webp)

### 8. Creator earnings

Publish any file as a Space, pick a price, keep all of it. It sits on top of Spaces Remix, so it can be tried or dropped on its own.

![Creator earnings](pictures/creator-earnings.webp)

### Also in here: the critters lab

[An experiment](critters-lab/), not part of the drop. It is where the two-sided coin came from. The characters drawn in code did not make the cut, so Madhur is trying three simple pets in Blender.

## What we still need

- **The feedback behind each piece.** It is not written down yet. Before January, add who asked and what they said. If nobody did, move it down the list.
- **One owner per piece.**
- **A date.** Then the next drop is two weeks later.

## The next drop

Copy this into an issue for anything you want in it:

```text
What we heard:
Who said it (brand or marketer):
What we would add:
How we will know it helped:
Owner:
```

## Opening things

This repo is private. Ask Sai if you need to be added.

Most folders open as a plain page. For example:

```bash
python3 -m http.server 4703 --directory sign-up/site
```

Then go to http://localhost:4703. Each folder's README says how to run it. Two of them are copies, so change them in their own repo first:

| Folder | Its own repo | Copied from |
|---|---|---|
| `skills` | [saitec/sloosh-plugin](https://github.com/saitec/sloosh-plugin) | `ad92c2b` on `main`, without its GitHub workflow |
| `warehouse` | [saitec/Sloosh-Warehouse](https://github.com/saitec/Sloosh-Warehouse) | `main` on 23 December 2026. The merge patches stayed there |

Names such as Northwind Apparel, Harbor Home and Juniper Kids are made up. The Claude, ChatGPT, Codex, Cursor and Google marks belong to their owners.
