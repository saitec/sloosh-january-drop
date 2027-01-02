# The January 2027 drop

**Great ideas done for you.** You see a good idea, press one button, and get yours. That is the story. Nine features sit behind it.

Proposed day: **Tuesday 19 January 2027**, with a go or no-go on Friday 15. Both are still to confirm.

![The new home page: find an idea, press the button, open the result](pictures/great-ideas.gif)

## Start with your part

| You want | Open |
|---|---|
| To know what your team does, and by when | [**What each team does**](teams.md) |
| What we are building, screen by screen | [Product plan](product-plan.md) |
| What we post, where, and the words | [Content plan](content-plan.md) |
| The demo, the film, the pictures and the answers | [How to show it](showcase.md) |

To press it yourself, run `node start.mjs` at the top of the repo and open **The new sloosh.ai**. Every piece of the drop is on one page at `website/index.html#drop`.

![The January drop, on one page](pictures/january.webp)

## What is in this one, ranked

First at the top. The order is my first pass, by how much a brand would feel it and how soon it could be live. Argue with it. What goes out on which day is in the [product plan](product-plan.md#what-goes-out-and-when).

| | What | Why a brand would care | Where it stands | What it needs to go live |
|---|---|---|---|---|
| | [**The new home page**](../../website/) | They see a finished idea first, and one button makes theirs | Works as a demo | Real accounts, real making, and a yes from the people whose posts we show |
| 1 | [**A simpler way in**](../../features/sign-up/) | They start in one or two steps, with the agent they already use | Works as a demo | Real accounts, and a link for booking a call |
| 2 | [**Spaces Remix**](../../features/spaces-remix/) | They start from work they like, not an empty box | Works as a demo | Sign-in, and permission for some pictures and films |
| 3 | [**Sloosh in any chat**](../../features/mcp/) | They see good references before they spend a credit | Works with pretend credits | The real backend |
| 4 | [**105 skills**](../../features/skills/) | Their agent gets taste, and says what it costs first | Real | Nothing. This is a copy |
| 5 | [**The new Warehouse**](../../features/warehouse/) | Their files and rules live in one place that looks like them | Real code, made-up data | A check on real data, then a merge |
| 6 | [**Creator coins**](../../features/creator-coins/) | Makers earn when a new person remixes their work | Works as a demo | A decision on what coins buy |
| 7 | [**Shell**](../../features/shell/) | One screen for a brand and the team working for it | Internal pilot, sample data | One real brand to try it with |
| 8 | [**The film course**](../../features/film-course/) | Someone who has never made a film leaves with their first shot | Works | A yes from the course's maker and the film makers |
| 9 | [**Creator earnings**](../../features/creator-earnings/) | Makers set a price on any Space and get paid | Prototype, made-up sales | A yes from legal, finance and tax, then real payouts |

## A closer look

### The new home page

One idea at a time, shown as the real post it came from. Turn it over and it is made for a shop. Press **Make it for me** and it is yours. Scroll, and it becomes a feed.

![One idea at a time](pictures/home-light.webp)

There is a second version to test against it, called Explore: a big moving card, then shelves. Open `website/index.html?v=b`.

![Explore, the other version](pictures/home-explore.webp)

### 1. A simpler way in

One door for everyone, new or returning. Pick Claude or another agent, Google, or email. It remembers which one you used last. Work emails get 50% more credits. On a phone it is just the door, with nothing to wait for.

Press the object and it plays again. Try to farm credits with a throwaway email and you meet a fake nose and glasses.

![Ah ah ah! No farming credits](../../features/sign-up/site/shots/caught-wide.webp)

### 2. Spaces Remix

A Space is finished work you can use again: the result, the steps and the request behind it. Find one, press **Run on Sloosh** for one click, or **Continue with Claude** to make it your own. 3D and Animation come first, and Discover has 44 templates to start from. Read [what we believe](../../features/spaces-remix/THESIS.md) and [how it's built](../../features/spaces-remix/docs/SPEC.md).

**Three front doors to test:** add `?v=a`, `?v=b` or `?v=c` to the address.

**One idea to decide on:** the coin on the sign-up card turns as you scroll, with the sparkle on the front and the S on the back. Add `?card=cat` to the address to see the first version, with the cat.

![Spaces Remix](pictures/spaces-remix.webp)

### 3. Sloosh in any chat

Ask for an ad inside Claude or ChatGPT. Sloosh looks at good work first, shows what it found, asks before spending, then makes it.

### 4. 105 skills

Plain text files that teach an agent how to do one creative job well: what to ask, what to keep exact, and when to stop.

![Incredible taste for any agent](../../features/skills/assets/readme/hero.png)

### 5. The new Warehouse

Everything a brand gives its agents, in the brand's own colours and type.

![The Warehouse in a brand's own look](../../features/warehouse/media/wall-1280.jpg)

### 6. Creator coins

Share a Space. Earn one coin for each new person who remixes it. The same person twice is still one coin.

![Creator coins](pictures/creator-coins.webp)

### 7. Shell

A shared screen where a brand and the company working for it see the same work, and whose turn it is. This one is an internal pilot, so expect it to change.

![Shell](pictures/shell.webp)

### 8. The film course

A whole course for beginners. The sentence writes itself while you pick, the camera really moves, and one button sends the shot to your agent with the price asked first. There is a word book in plain English, and a page for when something looks wrong. The course is by [@unicodef1wn](https://x.com/unicodef1wn) and the films are by Higgsfield community makers. [Whose work is whose](../../features/film-course/THIRD-PARTY.md).

![Open a film, take it apart, go back](../../features/film-course/pictures/open-a-lesson.gif)

### 9. Creator earnings

Publish any file as a Space, pick a price, keep all of it. It sits on top of Spaces Remix, so it can be tried or dropped on its own.

![Creator earnings](pictures/creator-earnings.webp)

### Also: the critters lab

[An experiment](../../lab/critters/), not part of the drop. It is where the two-sided coin came from. The characters drawn in code did not make the cut, so we are trying three simple pets in Blender.

## Before it goes out

- [ ] **The feedback behind each piece.** Add who asked and what they said. If nobody did, move it down the list.
- [ ] **One lead per team.** [Take your section](teams.md).
- [ ] **One team per piece.** Put the team in [`pieces.json`](../../pieces.json). [What is left on each one](../../features/).
- [ ] **A date.** Tuesday 19 January is proposed.
- [ ] **All ten checks.** [Go or no-go](product-plan.md#go-or-no-go-friday-15-january).
