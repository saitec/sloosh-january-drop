# Sloosh Spaces Remix, January 2027

A working design of the new Sloosh web app. Read [the thesis](THESIS.md) first, then [the build spec](docs/SPEC.md): stories, states, speed and the test.

## Open it

```bash
node tools/range.cjs
```

Then go to http://localhost:4703. No build and nothing to install.

## Three front doors

Add `?v=a` for Spaces, `?v=b` for Discover first, or `?v=c` for Spaces with the apps on top. The menu can switch them too. Everything behind the door is the same.

## Where things are

| File | What it holds |
|---|---|
| `site/data.js` | The Spaces |
| `site/brand.js` | Ads and techniques |
| `site/posts.js` | Posts from X, each with its lesson |
| `site/discover.js` | What the models can do |
| `site/templates.js` | 44 templates in groups. Each has our own film or drawing, and a link to where we saw the format |
| `site/draws.js` | The motion we draw in code |
| `site/drops.js` | The monthly drop. Add one object for the next one |
| `site/apps.js` | What's in Apps |
| `site/plans.js` | Every price and credit rate, copied from sloosh.ai on 23 December 2026. The Plans page (`plansPage` in `app.js`) reads all of it from here: the offer, the plans, the plan finder, the table |
| `site/run.js` | One-click runs. Three functions to connect to the real thing |
| `site/ab.js`, `tools/ab.cjs` | Who sees which front door, and the maths to read the result |
| `site/config.js` | The sign-up card's picture (`coin` or `cat`), and where test events go |
| `site/app.js`, `site/site.css` | The pages and how they look |
| `site/coin.js` | The coin you can spin |
| `site/objects.js` | The crate, letterbox, plug and the rest: plain SVG, one small story each. Sign up and the Warehouse use the same file |
| `site/ball.js` | The disco ball |
| `tools/journeys.cjs` | A new creator, agency and brand: their first visit, and the day they come back, on a laptop and a phone |
| `tools/stories.cjs` | 316 short stories, each pressed through from a clean start. 107 of them repeat one story over every Space, app, agent or filter |
| `tools/rules.cjs` | 16 pages held against the checkable rules in the UI UX Pro Max skill: names, headings, touch areas, focus, widths, stillness, load |
| `tools/audit.cjs` | 56 states on a laptop and a phone, measured against the Sloosh Design System |
| `site/grounds.js`, `tools/ground.py` | The colour behind each picture |
| `site/tint.js` | Changes the colours of a picture or a playing film, live, and leaves skin alone. Loaded only when used |
| `site/tints.js`, `tools/tints.py` | The main colours in each piece, so we know what can be changed |
| `tools/use.cjs`, `tools/new.cjs` | Every button, at every size |

Another feature can join without touching these files: it pushes a function to `window.SLOOSH_ADD`.

## What is real and what is not

- **Real:** the Spaces, their pictures and films, the model names, plans and prices, the sign-up link, the posts on X.
- **Estimates:** credits per remake, and coins, which are worked out from remake counts.
- **Drafts by Sloosh:** the lessons beside X posts. We worked them out from the post, not from its maker.
- **Only in your browser:** saves, shared Spaces, added posts, test events, and the New, Free and Pro preview.
- **Preview only:** Run on Sloosh shows every step but makes nothing and spends nothing. It plays the original film.
- **Not wired:** sign-in, payments, coins, and the extra credits for setting up a Warehouse.

## Posts from X

Each post is one screenshot in `site/media/posts`, with a link to the real thing. To add one, put it in `site/posts.js`, then:

```bash
EXE=/path/to/chrome node tools/posts.cjs POST_ID
```

## Before it goes public

Some pictures and films come from other places, such as model makers' own demos and the X screenshots. Get permission or replace them first. The agent and Google marks belong to their owners.

Icons: [Lobe Icons](https://github.com/lobehub/lobe-icons), MIT.  Outfit and JetBrains Mono: Open Font Licence, in `site/fonts`.
