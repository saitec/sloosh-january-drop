# Sign up and log in

One door for everyone, new or returning. One or two steps, next to a 26 second film of what Sloosh does: research, remix, make.

| Today | Next |
|---|---|
| ![Sign up today](site/today/old-signup.webp) | ![Sign up next](site/shots/door-wide.webp) |
| ![Log in today](site/today/old-login.webp) | ![The same door for someone who has been here](site/shots/last-wide.webp) |

## See it

```bash
python3 -m http.server 4703 --directory site
```

Open http://localhost:4703. [`screens.html`](site/screens.html) shows every screen at once.

| Way in | Steps |
|---|---|
| Google | 1. Press it |
| Email | 1. Type it. 2. Type the six digits |
| Claude | 1. Press it, and Claude opens with Sloosh filled in. 2. Press Add, then Connect |
| ChatGPT | 1. Press it. 2. Find Sloosh, press Connect |
| Claude Code, Codex | 1. Press it, and the command is copied. 2. Paste it |
| Cursor | 1. Press it. 2. Press Install |

There is no separate log in. Google, email and every agent work for both. Someone who has been here before sees "Good to see you again", with the way they used last on top and marked. Only the way in is saved, in their own browser. Never the email.

On a phone there is no film, and none of its files are fetched.

Jump to a screen with the end of the address: `#door`, `#code`, `#caught`, `#add-codex`, `#in`. `?last=google` shows the door to someone who used Google last time. `?still&at=14` holds the film at that second. Try `000000` for a wrong code.

## What is where

| File | What it does |
|---|---|
| `site/words.js` | Every word, number, link and agent |
| `site/app.js`, `site/app.css` | The screens and how they look |
| `site/film.js` | The film: every move, on one clock |
| `site/mascots` | Seventeen critters. A different one waits each visit |
| `tools/walk.cjs` | Clicks through every screen at ten sizes |
| `tools/door.cjs` | Writes the first screen into `index.html`, so it shows before any script runs. Run it after changing the words |
| `tools/shots.cjs` | Takes the pictures |

## Not real yet

- No account is made, no email is sent, and any six digits work except `000000`.
- "Done" is a button. The live page should notice the connection by itself.
- Work emails get 50% more credits. The server has to give it, not this page.
- Throwaway emails land on "Ah ah ah!". This page knows about thirty of them. The server should check a full, fresh list, and let private relays through.
- The "Book a quick call" button needs a real link. Paste it into `BOOK` in `site/words.js`.
- The server has to tell new people from returning ones. This page only guesses from the browser.
- We know no direct link to Sloosh inside ChatGPT, so people search for it.

An earlier version, built with React and Stageshow, is on the [`sign-up` branch](../../../../tree/sign-up/sign-up). This one keeps its flow and takes its look from [`spaces-remix`](../spaces-remix/).

Two ideas in the film come from Codrops, with our own code: the [leaning wall](https://tympanus.net/codrops/2024/10/16/staggered-3d-grid-animations-with-scroll-triggered-effects) and the [trailing pictures](https://tympanus.net/codrops/2025/04/28/animating-in-frames-repeating-image-transition/).

Claude, ChatGPT, Codex, Cursor and Google marks belong to their owners. Agent marks are from lobehub/lobe-icons (MIT). The coin uses Zdog (MIT). Clicks are by Josh Comeau (MIT).
