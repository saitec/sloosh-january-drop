# Features

One folder for each thing we are building. Pick one with no owner, put your name on it, and finish what is left.

This page is written from [`pieces.json`](../pieces.json). Change that file, then run `node tools/map.mjs`.

| | What | Where it stands | Owner |
|---|---|---|---|
| 1 | [**A simpler way in**](sign-up/)<br>One door for everyone, in one or two steps. | Works as a demo | **Nobody yet** |
| 2 | [**Spaces Remix**](spaces-remix/)<br>Start from work you like, not an empty box. | Works as a demo | **Nobody yet** |
| 3 | [**Sloosh in any chat**](mcp/)<br>Good references first, a price next, then it makes. | Works with pretend credits | **Nobody yet** |
| 4 | [**105 skills**](skills/)<br>Taste for any agent, in plain text files. | Real | **Nobody yet** |
| 5 | [**The new Warehouse**](warehouse/)<br>A brand’s files and rules, in the brand’s own look. | Real code, made-up data | **Nobody yet** |
| 6 | [**Creator coins**](creator-coins/)<br>One coin for each new person who remixes your Space. | Works as a demo | **Nobody yet** |
| 7 | [**Shell**](shell/)<br>One screen for a brand and the team working for it. | Internal pilot, sample data | **Nobody yet** |
| 8 | [**The film course**](film-course/)<br>Never made an AI film? Leave with your first shot. | Works | **Nobody yet** |
| 9 | [**Creator earnings**](creator-earnings/)<br>Makers set a price on any Space and get paid. | Prototype, made-up sales | **Nobody yet** |

## A simpler way in

One door for everyone, in one or two steps.

- **See it:** run `node start.mjs` at the top of the repo, then press **A simpler way in**
- **Change it in:** [`features/sign-up`](sign-up/)
- **Owner:** nobody yet

What is left:

- [ ] Real accounts, and codes that are really emailed
- [ ] A real link for “Book a quick call”: `BOOK` in `site/words.js`
- [ ] The server gives the extra credits and checks for throwaway emails

## Spaces Remix

Start from work you like, not an empty box.

- **See it:** run `node start.mjs` at the top of the repo, then press **Spaces Remix**
- **Change it in:** [`features/spaces-remix`](spaces-remix/)
- **Owner:** nobody yet

What is left:

- [ ] Sign-in and payments
- [ ] Permission for some pictures and films
- [ ] Connect one-click runs: `site/run.js`

## Sloosh in any chat

Good references first, a price next, then it makes.

- **See it:** in `features/mcp`, run `bun install && node build.js && npm start`
- **Change it in:** [`features/mcp`](mcp/)
- **Owner:** nobody yet

What is left:

- [ ] The real backend. The list is in `docs/BACKEND.md`
- [ ] Pick where Pinterest and great work come from

## 105 skills

Taste for any agent, in plain text files.

- **See it:** read [its page](skills/)
- **Change it in:** [sloosh-plugin](https://github.com/saitec/sloosh-plugin). This folder is a copy of `ad92c2b`
- **Owner:** nobody yet

What is left:

- [ ] Nothing. Count them again before we print the number

## The new Warehouse

A brand’s files and rules, in the brand’s own look.

- **See it:** in `features/warehouse`, run `corepack enable && pnpm install && pnpm demo`
- **Change it in:** [Sloosh-Warehouse](https://github.com/saitec/Sloosh-Warehouse). This folder is a copy from 23 December 2026
- **Owner:** nobody yet

What is left:

- [ ] Check it on real data
- [ ] Merge it into shopos-ui. The steps are in its README

## Creator coins

One coin for each new person who remixes your Space.

- **See it:** run `node start.mjs` at the top of the repo, then press **Creator coins**
- **Change it in:** [`features/creator-coins`](creator-coins/)
- **Owner:** nobody yet

What is left:

- [ ] Decide what a coin buys
- [ ] Decide how we know a new person is a real person
- [ ] Decide what happens to coins when a Space comes down

## Shell

One screen for a brand and the team working for it.

- **See it:** run `node start.mjs` at the top of the repo, then press **Shell**
- **Change it in:** [`features/shell`](shell/)
- **Owner:** nobody yet

What is left:

- [ ] One real brand to try it with
- [ ] Swap the samples for real data: `site/app/samples.js`

## The film course

Never made an AI film? Leave with your first shot.

- **See it:** run `node start.mjs` at the top of the repo, then press **The film course**
- **Change it in:** [`features/film-course`](film-course/)
- **Owner:** nobody yet

What is left:

- [ ] Ask the course’s maker and the film makers. See `THIRD-PARTY.md`
- [ ] Look at it on real phones, in Safari and in Firefox

## Creator earnings

Makers set a price on any Space and get paid.

- **See it:** in `features/creator-earnings`, run `sh build.sh && python3 -m http.server 4730 -d site`
- **Change it in:** [`features/creator-earnings`](creator-earnings/)
- **Owner:** nobody yet

What is left:

- [ ] A yes from legal, finance and tax
- [ ] Real payouts
