# The front door

New sign up and login screens for Sloosh, in three versions. Everything here is a working sketch. No account is made and nothing is sent.

## Before

| Sign up today | Login today |
|---|---|
| ![Sign up on sloosh.ai](site/shots/old-signup.webp) | ![Login on sloosh.ai](site/shots/old-login.webp) |

Captured from sloosh.ai on 23 December 2026.

## After

| Eyes | One line | Taste test |
|---|---|---|
| ![Eyes](site/shots/eyes-door-direct.webp) | ![One line](site/shots/line-door-direct.webp) | ![Taste test](site/shots/game-door-direct.webp) |
| Fully immersive. The eyes follow you, then you fall in. | Fully minimal. One question on an empty page. | Fully gamified. Four picks, then a pass that fills up. |

| | Invite code | First make | Credits |
|---|---|---|---|
| Eyes | ![](site/shots/eyes-key-direct.webp) | ![](site/shots/eyes-make-direct.webp) | ![](site/shots/eyes-earned-direct.webp) |
| One line | ![](site/shots/line-key-direct.webp) | ![](site/shots/line-make-direct.webp) | ![](site/shots/line-earned-direct.webp) |
| Taste test | ![](site/shots/game-key-direct.webp) | ![](site/shots/game-make-direct.webp) | ![](site/shots/game-earned-direct.webp) |

## See it move

```
cd front-door/site
python3 -m http.server 8000
```

Open `http://localhost:8000/#compare`. That page has every screen, where people stop today, and the numbers to approve. The bar at the bottom changes the version, the way someone arrived and the step. It is for reviewing and is not part of the product.

Any six digits sign you in, and `000000` fails. Any invite code works, and `NOPE` fails.

## Where things are

| File | What it holds |
|---|---|
| `words.js` | Every word, credit amount, way in, step and PostHog event |
| `parts.js` | Pieces all three share, with the eyes drawn from the logo |
| `eyes.js`, `line.js`, `game.js` | One version each |
| `compare.js` | Before and after |
| `ds/` | Tokens, buttons and sounds from the Sloosh design system |

## Before any of this goes live

1. Sign in and email codes need the real account service.
2. Invite codes must be checked on the server. The [January edition](../2027-january/) locks Discussions the same way and says so too.
3. Friend credits (20) and post credits (10) are suggestions. Only the 20 for signing up is live.
4. PostHog calls are written but silent until PostHog is on the page.
