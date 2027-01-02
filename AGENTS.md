# For agents

- `pieces.json` says what every piece is, who has it, where it stands and what is left. Read it first.
- `features/<piece>/` is one piece. Read its README before you change it. `features/film-course` has its own AGENTS.md.
- `drops/` holds stories and pictures, never code. `lab/` is not part of any drop.
- The January plan is four pages in `drops/2027-01-january/`: `teams.md` (who does what by when), `product-plan.md`, `content-plan.md`, `showcase.md`. A date or a task that changes in one must change in the others.
- `website/README.md` has the state machine of the front end. Change the table when you change the behaviour.
- See it: `node start.mjs`, port 4700. Check the new site: `node tools/visit.mjs`. After any move, rename or new doc: `node tools/map.mjs`, then `node tools/map.mjs --check`.

## Never

- Edit `features/skills`, `features/warehouse` or `website` without saying the original also needs it. They are copies.
- Edit `features/README.md` by hand. It is written from `pieces.json`.
- Add a folder at the top of the repo.
- Put a person's name in `owner` unless they asked for the piece.
- Invent a price, a number, a quote or feedback.
- Commit keys, real customer data or private names. The repo is public.
- Put our sales, sign-up or visitor numbers in here. They live in the weekly report.
- Use em dashes in anything people read.

## Done means

`node tools/map.mjs --check` says the map is true, the piece was opened in a browser at laptop and phone size, and `left` in `pieces.json` matches what is really left.
