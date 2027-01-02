# Product plan

What we are building for January, screen by screen, and what has to be true before each part goes out.

[The drop](README.md) · **Product plan** · [Content plan](content-plan.md) · [What each team does](teams.md) · [How to show it](showcase.md)

## The idea

**Great ideas done for you.** You open Sloosh and see a good idea somebody already made. You press **Make it for me**. Sloosh makes your version, with your products.

Most tools open on an empty box. This one opens on work you already like.

**Who it is for first:** somebody who sells something and has no time to learn a creative tool.

**The one thing that must work:** a new person sees an idea, presses one button, and opens a finished result.

## Two dates, both to confirm

| Date | What happens |
|---|---|
| Friday 15 January | Go or no-go. We open the real product and try the ten checks at the end of this page |
| Tuesday 19 January | Drop day |
| Thursday 28 January | The day we use if the 15th says no |

Why not sooner: the New Year sale runs to 10 January and the first creation challenge closes that week. One big message at a time.

## What goes out, and when

A piece is only announced once a stranger can use it.

| | Piece | Goes out | Because |
|---|---|---|---|
| 1 | The new home page | Drop day | It is the story. Everything else hangs off it |
| 2 | [A simpler way in](../../features/sign-up/) | Drop day | The home page needs a real door |
| 3 | [Sloosh in any chat](../../features/mcp/) | Drop day | Make it for me sends the idea to the chat you already use |
| 4 | [Spaces Remix](../../features/spaces-remix/) | Drop day, if real runs are connected | Every idea on the home page is a Space |
| 5 | [105 skills](../../features/skills/) | The week before | Real today. Count them again first |
| 6 | [The film course](../../features/film-course/) | The week before | It works today. It waits for a yes from its maker and the film makers |
| 7 | [The new Warehouse](../../features/warehouse/) | After drop day | Needs a check on real data, then a merge |
| 8 | [Creator coins](../../features/creator-coins/) | After drop day | Nobody has decided what a coin buys |
| 9 | [Creator earnings](../../features/creator-earnings/) | Not in January's posts | Needs a yes from legal, finance and tax |
| 10 | [Shell](../../features/shell/) | Not announced | It is an internal pilot |

If only one thing ships, it is rows 1 to 3 together.

## The home page, section by section

Open it: `node start.mjs`, then **The new sloosh.ai**. "Built" means you can press it in this repo. It does not mean it is connected.

### 1. Header

- **What people see:** the logo, Discover, Plans, a wide search box, Sign in. Once in: Discover, Create, Library, search, credits, and their picture. On a phone the same places sit at the bottom.
- **Built:** yes, light and dark, phone and computer.
- **Left:** search that finds real work, and real credits in the chip.
- **Team:** Engineering.

### 2. First screen

- **What people see:** the headline, one idea in one frame, and one yellow button with a spinning coin. Five of the eight ideas start as the real X post they came from, with its own film and **View on X**. Three are our own free posters.
- **Built:** yes.
- **Left:** a yes from each person whose post we show. Three more posts have no finished example yet, so they are not on the first screen or in the feed: `x-482393`, `x-565862`, `x-140325`. Search still finds them, so ask their authors too, or take them out.
- **Team:** Creators asks. Workflows makes the three examples.

### 3. See it done

- **What people see:** the five X posts turn over and show a finished example. Three are made for Northwind, our made-up shop, and say so.
- **Built:** three of five. `x-333553` and `x-626022` turn over to other films of ours, not to the idea made for a shop.
- **Left:** make those two.
- **Team:** Workflows.

### 4. Scroll down

- **What people see:** the idea turns into a three-across feed with words to filter by. One quiet tile says **Three posters are free.** At the end, one line asks them to come in.
- **Built:** yes.
- **Left:** decide the free offer. It is in five places (under the headline, in the feed, at the end of the feed, on Explore, on the sign-in sheet), so a no means five changes. One picture in the feed shows a real brand, Summer Fridays (`#space/balm`): get a yes or swap it. Agree who adds ideas, and how often.
- **Team:** Product decides. Engineering changes the words. Workflows adds ideas.

### 5. One idea, on its own page

- **What people see:** the same card, bigger, with how it was made and more like it.
- **Built:** yes.
- **Left:** nothing until real results arrive.
- **Team:** Design checks it again then.

### 6. The door

- **What people see:** a small sheet over the page. Claude or another chat first, then Google, then email. It remembers the idea they pressed.
- **Built:** the screens. No account is made, no email is sent, any six digits work.
- **Left:** real accounts, real codes, real "added to Claude".
- **Team:** Engineering.

### 7. Where do you sell?

- **What people see:** one question, once, and they can skip it. We use their site for products and look.
- **Built:** the screen. We do not read the site yet.
- **Left:** read it, and say plainly what we took from it.
- **Team:** Engineering.

### 8. Making it

- **What people see:** it goes to their chat, or it is made here. They can leave. They can stop it and the credits come back.
- **Built:** every state: sent, waiting, making, done, stopped, failed.
- **Left:** connect it to real making. Every state has to come from the server, not from this page.
- **Team:** Engineering, with Workflows for the steps behind each idea.

### 9. The result

- **What people see:** Download, or Change it. It is saved in their Library.
- **Built:** yes, with a sample result.
- **Left:** the person's own result.
- **Team:** Engineering.

### 10. Plans

- **What people see:** what each plan gives, in plain words.
- **Built:** yes, with prices checked on 23 December 2026.
- **Left:** check every price again on 11 January, the day after the sale ends. The page knows the end date.
- **Team:** Product and Finance.

## The test: two home pages

Half of new visitors get **One idea**. Half get **Explore**, which opens on a big moving card and shelves. Everything after the button is the same.

| To see | Open |
|---|---|
| One idea | `website/index.html?v=a` |
| Explore | `website/index.html?v=b` |

- **We count:** of the people who saw each page, how many made a first thing. Then how many opened it.
- **We do not count:** us. Anything opened with `?v=` is left out.
- **Left:** send the events somewhere. Nothing leaves the browser until `window.SLOOSH_CONFIG = { send }` is set.
- **Before it starts:** Data writes down how many visitors we need and how long it runs. Nobody calls a winner early.

## Decisions we need

| Decision | Who decides | Needed by | If nobody decides |
|---|---|---|---|
| Drop day is Tuesday 19 January | Product | Tue 5 Jan | We plan for it |
| Are the first three posters really free? | Product and Finance | Fri 8 Jan | The offer comes off the page and out of the posts |
| Which example replaces Summer Fridays | Workflows | Fri 8 Jan | That example is hidden |
| What to do with an X post whose author has not said yes | Legal | Tue 12 Jan | We take it down and use our own work |
| What a creator coin buys | Creators | Before coins are announced | Coins wait |

## Go or no-go, Friday 15 January

Do these on the real product, on a phone and on a computer. All ten, or we move to the 28th.

- [ ] A new person signs in with a chat, with Google and with email
- [ ] Make it for me makes a real result with their product in it
- [ ] The result is in their Library after they close the page and come back
- [ ] When something breaks, they see it and their credits come back
- [ ] The price on the button is the price they are charged
- [ ] Every post, film and brand on the page has a yes
- [ ] The A/B events arrive, and our own visits are not in them
- [ ] Support knows what to say when it goes wrong
- [ ] No public link leads to coins, earnings, Shell or the January drop page
- [ ] The link shows its picture on X, LinkedIn and WhatsApp
