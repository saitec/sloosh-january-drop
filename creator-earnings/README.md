# Creator earnings

Anyone can publish a Space and get paid for it. A workflow, a skill, a 3D scene, a motion template, a game, a sound, a guide: any file.

It is Spaces Remix with one more script. Nothing in Spaces Remix knows about it, so it can be tried, changed or dropped on its own.

## Open it

```bash
sh build.sh
python3 -m http.server 4794 --directory site
```

Open http://localhost:4794. `#sell` is where you publish, `#earnings` is what you made, `#makers` is who is doing well.

## How the money works

| | |
|---|---|
| Price | The maker picks it: free, or $1 to $500. Each run, or once to keep |
| Buyer pays | 15 credits for each $1 |
| Maker gets | All of it. No fee at launch |
| Free credits | They can't pay a maker, so nobody can farm it |
| Held | 14 days after each sale |
| Cash out | From $50, checked by a person |
| Or turn it into credits | 10 for each $1. One way. They last 12 months |
| Changed your mind | Credits back within 14 days, if you haven't opened it |

These are proposals, not decisions.

## Where it shows up

- **Spaces:** the kind of file and its price on each card, a yellow tick for picked makers.
- **A Space:** who earns, and how much, before you pay. An agent is told to ask first.
- **A run:** the maker's part and the model's part, added up.
- **After a run:** "Publish this as a Space".
- **Discover, Plans, Apps and the menu:** one line or row each.

## Files

| File | What it does |
|---|---|
| `site/earn.js`, `site/earn.css` | All of it |
| `build.sh` | Links the shared files from `../spaces-remix/site` and adds the script to the page |
| `tools/earn.cjs` | Uses it as a maker, a buyer and someone new, on a laptop and a phone |

```bash
EXE=/path/to/chrome PW=/path/to/playwright-core node tools/earn.cjs http://localhost:4794/ http://localhost:4792/
```

The second address is plain Spaces Remix. The check fails if any of this leaks into it.

## Not real yet

- No money moves. Sales, makers and totals are samples, kept in your own browser.
- It needs the ledger, payouts and refunds on the server, and a yes from legal, finance and tax.
- To decide: is an earned coin worth one credit, or is it only a score?
