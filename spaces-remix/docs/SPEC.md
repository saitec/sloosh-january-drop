# Sloosh Spaces Remix: build spec

Written 23 December 2026, from the 4:37 PM call. For Claude Code and any engineer picking this up.
Updated the same evening after Sai's second pass: the drop is one tab, credits are coins, buttons are stacked, pictures instead of text.
Code lives in `site/`. No build step, no framework. Open `site/index.html` from any static server.

## 0. Intent

Sloosh is a creative harness that brands trust. It gives your agents taste, remembers that taste, and gets better.
The web app has one job: **get a person from "I like that" to their first made thing, fast.**
People who have an agent continue there. People who don't press one button and get a result here.

Everything in this spec is judged by that one number (section 7).

## 1. What the call decided, as steps

| # | Decision | What we build | Done when |
|---|---|---|---|
| 1 | Home is a simple feed, the front page of taste | Spaces stays the first tab | A visitor sees work, not words, in the first screen |
| 2 | Discussions goes, Apps comes in | `Apps` in the nav: a menu and a page. Warehouse first, then features, then tools | No link, route or text says Discussions |
| 3 | Run on Sloosh and Continue with your agent are equal | Two buttons, one above the other, same width and height, bottom right | Measured sizes differ by 0 px |
| 4 | Some things can't run on Sloosh | 3D shows only the agent button, set to ChatGPT | No Run button on any 3D Space |
| 5 | One click gives the first result, refining happens in the agent | Run flow that ends in "Want to refine it?" | No chat box anywhere in the web app |
| 6 | Spaces arrive as monthly drops | 3D and Animation are the first two tabs in Spaces, in yellow | Adding a drop is one object in `drops.js` |
| 7 | Warehouse set-up is never forced | Offered while the first thing is being made, for more free credits | It never blocks a step |
| 8 | Get Pro is one flow | Credits, sale, "short of credits", Get Pro and Plans all open the same screen | One function draws every price |
| 9 | Keep the web features | Apps holds all of them, and each says how to start | Every app in the live menu is in ours |
| 10 | More room | Page content is about 14% narrower and centred | Side space is 7% each side on a laptop, 12 px on a phone |
| 11 | Test A, B and C | Three home pages on one code base | Section 7 |
| 12 | Coin shows the sparkle first | `REST` moves by half a turn in all three copies | First frame is the sparkle |
| 13 | Spaces icon is a disco ball | Icon in the nav and on the drop's tab, a live one beside its two themes | Reads as a disco ball at 20 px |
| 14 | Credits are the coin | Run button, price, plans, header. Never a bolt | The bolt icon never stands for credits |
| 15 | No walls of text | Warehouse and Your agent: one line, one picture, one button | No step lists on Apps |

Left out on purpose: the overnight post collector, the MCP research step and the Warehouse link after an update. Those are backend work and belong to Tapan and Adarsh.

## 2. Design stories

Each one names the person, the moment, and what proves it works.

**S1. First look.** Someone from a brand lands from a post. In three seconds they see work they want.
Proof: first screen is pictures and films, one sign-up card in the first three, no headline needed.

**S2. No agent, one click.** She likes a clay film. She presses Run on Sloosh. She sees what it costs, then watches it being made.
Proof: two clicks from the feed to a running job. Her free credits cover the first short run.

**S3. Has Claude.** He presses Continue with Claude. A new chat opens with the request already in it.
Proof: one click. The arrow changes the agent and it is remembered.

**S4. 3D.** She opens a 3D Space. It says Continue with ChatGPT, and nothing else competes.
Proof: no Run button, agent already set to ChatGPT, her usual agent unchanged elsewhere.

**S5. While it's making.** The film takes a minute. She is offered more free credits for setting up her Warehouse.
Proof: the offer sits beside the progress, never over it. Ignoring it costs nothing.

**S6. Refine.** The result arrives. It's close. One button takes it to her agent with the request and the result.
Proof: the agent text includes what was made and asks what to change.

**S7. Runs out.** The next run costs more than she has. The run button says so and opens plans, with her run already counted.
Proof: the right plan is already picked, and coming back lands on the same Space.

**S8. Just looking at prices.** He opens Get Pro. He says how many films and pictures he makes in a month. Coins pile up as he drags, and one plan answers.
Proof: one plan is picked at a time, one main button, every number comes from `plans.js`.

**S9. What can I do here?** She opens Apps. She sees Warehouse, then the features, and how to start each.
Proof: every app has a first step written as something she does.

**S10. This month.** A returning person sees a new drop with a new look.
Proof: 3D and Animation come first in the row. `#drop-3d` and `#drop-animation` link straight to them.

**S11. Phone.** All of the above with one thumb.
Proof: both buttons are full width, one above the other, on a solid bar. Nothing overflows at 320.

**S12. Calm.** Someone who asked for less motion gets stills and instant changes.
Proof: no spin, no fly-in, every state still readable.

## 3. State machines

### 3.1 Person
`new → free → paid`. Stored as `plan`. The menu's "Preview as" switch sets it, until real sign-in is wired.

### 3.2 Run (one per Space)
```
idle ──press──▶ ask ──yes──▶ queued ──▶ making ──▶ done ──▶ (refine in agent | again)
                 │                         │
                 ├─ new person ──▶ sign up │──▶ failed ──▶ (try again, credits returned)
                 └─ not enough ──▶ plans(need)
```
| State | Button says | In the dialog | Leaves when |
|---|---|---|---|
| idle | Run on Sloosh, coin 19 | | press |
| ask | Run on Sloosh, coin 19 | the coin, the price, **Make it** | yes, close, Escape |
| queued, making | Making it, 62% | the film clears out of its dots, a turning coin, a bar, the Warehouse offer | server says done or failed |
| done | See what you made | the film, **Refine with Claude**, Make another | press |
| failed | Run on Sloosh | "Something broke on our side. It cost you nothing." Try again | press |

A new person sees **Continue with free credits** instead of Make it. Their run is kept (`wait` in storage) and opens again after sign-up.

Rules: a run survives moving around the site. Pressing twice never makes two. A run is never started without the cost on screen.

**Honest limits.** This site has no backend. `run.js` has one adapter with three calls, `quote`, `start` and `watch`. The preview adapter plays the Space's own finished film, says so, and spends nothing. Swapping in the real one touches one file.

### 3.3 Agent button
`agent = space.agent || remembered || claude`. A drop can force one (3D is ChatGPT). A forced agent never overwrites the remembered one.

### 3.4 Plans screen
`{ need, yearly, pick }`. `need` starts from where they came from: a Space's cost, or a sensible month. `pick` follows `need` until a person taps a plan. After 10 January the sale prices stop by themselves, because the date is in the data.

### 3.5 Version
`version = ?v= || hash(test + visitor) % 3`. Set before first paint, so nothing flickers. It never changes for a visitor. A `?v=` visit is marked `forced` and never counts.

## 4. Data

```js
// drops.js: newest first
{ k:'december', name:'December', tabs:[
  { k:'3d', name:'3D', line, agent:'chatgpt', run:false, items:[ids] },
  { k:'animation', name:'Animation', line, run:{ model:'Kling 4.5 Preview', secs:5 }, items:[ids] } ] }

// apps.js
{ k:'warehouse', group:'start|make|tool', name, line, url, first, cta, isNew }

// plans.js: the only place a price is written. Copied from sloosh.ai/pricing on 23 December 2026
{ plans:[{ k, name, credits, month, first, year, yearSale, seats }], saleEnds, rate:{ kling, second, picture }, topUp, free }

// prompts.js: the long recipe texts, loaded when idle. data.js went from 69 KB to 21 KB zipped
```

Costs come from the live pricing page: Kling 4.5 is about 3.75 credits a second (24 s on 90 credits), Seedance 2.5 about 3.47, Nano Banana 3 about 0.76 a picture.
So **the free credits on sign-up cover one 5 second Kling run**. That is the first run we offer. We never print how many free credits there are.

## 5. Screens

- **Spaces.** A row of tabs, then the feed. 3D and Animation come first. Work leads, words are labels.
- **3D and Animation.** One line on how it's made, then the grid. Our own 3D objects come before posts from X, which are mostly text.
- **A Space.** Stage left, short rail right, timeline under it. Run on Sloosh above Continue with your agent. A maker's coins always say "earned", so nobody reads them as a price.
- **Discover.** One big film with a maker beside it, every model, templates by type, what people post, and the news. Templates are our own films in formats we saw elsewhere; each links to the original.
- **Yellow.** One small accent in a view: the main button, a tick, a coin. Never a whole panel. The main button gets slightly darker at its foot.
- **Apps.** Warehouse is a crate your logo, colours, type and photos drop into. Your agent is four keys. Then six features with pictures, nine quick jobs, and prompt sheets, which is where Lessons went.
- **Plans.** Two sliders, a pile of coins that grows, the plan that fits, one button. The four plans sit below.

Width: `--edge: max(12px, 7vw)` from 900 px up, capped so content never passes 1560 px. Film stages may go wider than text.

### Moving parts

| Piece | File | Made with | Runs when |
|---|---|---|---|
| Coin, coin pile | `coin.js`, `toy.js` | canvas, flat tones | on screen. It rests on the sparkle |
| Crate, letterbox, plug and the rest | `objects.js` | SVG | on screen, once each, then again when pressed |
| Disco ball | `ball.js` | canvas, flat tones | on screen. Drag to spin |
| Film clearing out of dots | `dots.js` | WebGL | only while a run is being made |
| Rolling digits | `odo()` in `app.js` | CSS | a slider moves |

They load when a page needs them, never before the first picture. Without canvas or WebGL the pages still work.

## 6. Speed budget

| Thing | Budget | How |
|---|---|---|
| Script before first picture | 60 KB zipped | Load only what home needs. The rest arrives when idle or on hover |
| First screen, phone, slow 4G | under 2.5 s | Preload first three stills, size every picture |
| Scroll on home | 60 fps, no long task over 50 ms | Films pause while the page moves. After 140 ms the nearest 3 play, 1 on a phone. Films far away give their memory back |
| Layout shift | 0 | Every tile has its size before its picture |
| Click to next page | under 100 ms | Fetch on hover, keep Spaces and Discover alive |
| Animation | transform and opacity only | |

## 7. The test

**Question.** Which home gets more new people to a first made thing in their first visit?

| | Version | Bet |
|---|---|---|
| A | **Feed.** Work and one sign-up card, nothing else | Taste sells itself |
| B | **Discover first.** The front door opens on what the models can do. Spaces is one tap away | People need to be amazed before they pick |
| C | **Apps.** The feed with every feature on cards at the top | People need to know what Sloosh does first |

Everything past the front door is the same in all three. That is on purpose: one difference per version, so we know what caused a change.

**Main number.** New visitors who start a run or continue in an agent within the first visit, divided by new visitors who arrived at the front door.
**Read beside it.** Sign-up clicks and first finished runs, counted on the server. A click is a promise, a finished run is the truth.
**Also watched.** Sign-ups, second visit within 7 days, runs per person.
**Must not get worse.** Load time, input delay, errors, credits given away per sign-up.

**Method.**
- One visitor, one version, decided by a hash of a random id. Refreshing never changes it.
- A person counts only once they have seen the version for real (`exposure` event), not on assignment. It fires only when someone arrives at the front door, so a link straight to a Space never counts.
- Equal thirds. Check the split first with a chi-square test. If p is under 0.001, stop and fix the split before reading anything.
- Compare B to A and C to A with a two-proportion z test. Correct for two comparisons (Holm).
- Fix the sample size first. No reading early, no stopping because it looks good.
- Run whole weeks, at least two, and not across the holidays or the sale. **Start on Monday 11 January**, after the New Year sale ends on the 10th.
- Safari can forget a visitor after 7 days. Once someone signs up, use their account id.

| Today's rate | Lift worth finding | People per version |
|---|---|---|
| 5% | to 6% | 9,880 |
| 5% | to 7% | 2,680 |
| 10% | to 12% | 4,652 |
| 10% | to 13% | 2,149 |
| 20% | to 23% | 3,564 |

These come from `node tools/ab.cjs size`, with 80% power and the two-comparison correction. `node tools/ab.cjs check` tests the maths itself: on made-up traffic with no real difference it calls a false winner 2.5% of the time, it finds a real lift 82.4% of the time, and it catches an uneven split.

We don't know today's rate, so week one measures A alone. If traffic can't reach the number in four weeks, test bigger differences, not longer.

**Decide.** Ship the winner if it beats A after correction and nothing in "must not get worse" did. If nothing wins, keep A, the simplest.

Events: `exposure, open_space, run_ask, run_start, run_done, handoff, signup_click, plans_open, plan_pick, checkout_click, app_open`. Each carries `test, version, forced, visitor, visit, t`. No names, no email.
They stay in the visitor's browser until `send` in `config.js` is set to a function. Read them with `node tools/ab.cjs read events.json`.

## 8. Checks

```bash
EXE=/path/to/chrome node tools/use.cjs /tmp/shots http://localhost:4703/
```

329 checks in eleven groups that run at the same time, in about a minute. Every page is opened at 320, 360, 390, 440, 768, 900, 1024, 1180, 1200, 1280, 1440 and 1920 px. Add a group name, such as `flow`, to run one.

Not checked yet: a real phone, and Safari.

## 9. Before it goes live

| What | Who |
|---|---|
| Connect `quote`, `start` and `watch` in `run.js` to real generation | Tapan, Adarsh |
| Extra free credits for setting up a Warehouse. The page offers it, so it has to be true | Tapan |
| Sign-in, checkout, and a place to send events | Tapan, Adarsh |
| One offer. The live site has a New Year sale to 10 January, and the design system site says 40% off for Christmas. This uses the live one | Sai, Vedant |
| Decide if an earned coin is worth one credit. They now share a picture | Sai |
| Permission for the X screenshots and model demos | Sai |

Not built: a "For you" tab, which should appear once someone has a Warehouse.
