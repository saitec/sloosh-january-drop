# For agents

Static site. Plain HTML, CSS and ES modules. No build step, no packages.

- Look: `node tools/serve.mjs`, port 4710. Check: `node tools/check.mjs`. Pictures: `node tools/shots.mjs`.
- Words live in `site/data/`. Pages live in `site/js/`, one file each. `site/js/main.js` picks the page from the hash.
- `site/kit`, `site/ui`, `site/people` and `site/site.css` come from the Sloosh design system. Put course changes in `site/course.css`.

## Never

- Put anything on top of a film, or let an animal cover a word.
- Use em dashes, small labels above headings, glow, shadows or gradients.
- Invent a price, a number, a quote or how long something takes.
- Change `site/data/originals.json` or `READ`. They are other people's words.
- Load anything from another website.
- Publish the rest of the January drop from the workflow.

## Tricky parts

- Hashes are letters, digits and hyphens only. Outside links are real links with `target="_blank"`.
- `#start` handles its own steps (`start.to`), so Back moves between questions without drawing the page again.
- `tv.js` changes the page like a TV changing channel: two torn pictures, a hard cut, two more. It is a filter on the root element for a quarter of a second, held pictures only. Never fade one page over another.
- `SEEN` in `lesson.js` is the second each wall preview starts at. Keep it right when you change a preview.
- Some hosts can't send part of a file. `player.js` then loads the film whole before it jumps.
- The front page's first screen is in `index.html` and in `home.js`. Change both or it jumps.
- Saved things go through `store` in `lib.js`, which still works when the browser blocks storage.
- Everything else moves only `transform` and `opacity`. All of it stops with reduced motion.

## Done means

Seen at 390, 900 and 1440 wide, dark and light. `node tools/check.mjs` says "All good". Every caption you touched was compared with the film.
