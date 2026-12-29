# Sloosh Shell

One shared screen between a brand and the ShopOS company working for it. Sample work and numbers; nothing is connected yet.

Run it: `npm start`, then http://localhost:4720

## What happens
1. **Setup**: pick a brand, its skills, and one outcome. The outcome decides the company.
2. **Opening**: four short screens the first time.
3. **The shell**: the same frame for all five companies. Their own screens are on the left, one job is on the right. Press the brand name to change company.

| Company | Its screens |
| --- | --- |
| Crafeed (Bridge) | Overview, Best ads, Videos (scenes and days), Pictures, Catalog, Next ads, Launch |
| KTLG | Overview, Last night, Batches, Tests |
| Content Factory | Overview, Best posts, This week, Ideas, Pages |
| Herd Unherd | Overview, The herd, The idea, Campaign, Film, Weekly drop |
| 4Lunches | Overview, Surveys, Answers, Insights, Customers, Questions |
| Everyone | Review, Rules, People, Edit in Claude |

Owners are a draft in `OWNERS` (`site/app/data.js`). Anyone can type over a name on the People screen or in setup.

## Where things are
- `site/app/samples.js`: every sample. Totals are added up from daily numbers. Replace this file's output with real data to connect a company.
- `site/app/data.js`: brands, companies, outcomes and the reasons for sending work back.
- `site/shell/shell.js`: the rules (whose turn, approve, send back, learn). No page, no network.
- `site/shell/draw.js`: the frame. `parts.js`: the shared pieces. `screens/`: one file per company, plus `shared.js`.
- `site/shell/shell.css`: everything on an 8px grid. 4px is the only half step.
- `site/app/app.js`: setup, addresses (`#ads/videos/v3`), dragging, playing, the Claude box.
- `opening/`: source of the opening (`npm install`, then `npx vite build`).

## Checks
`npm test` checks the rules. `CHROME=/path/to/chrome uvx --with playwright python test/walk.py` uses the page in a real browser at six sizes and measures every element against the grid.

`old-v1` to `old-v5` are earlier versions.
