# Sloosh sign up / log in

One screen. Pick how you want in, and a live demo beside it shows how that works.

| Today | New |
|---|---|
| ![Sign up today](public/before/old-signup.webp) | ![New sign up](shots/sign-up.webp) |
| ![Log in today](public/before/old-login.webp) | ![Adding Sloosh to Claude](shots/add-to-claude.webp) |

## Ways in, in order

| Way in | Steps | What happens |
|---|---|---|
| Claude | 2 | Opens Claude with Sloosh filled in. Press Add, then Connect |
| ChatGPT | 2 | Opens the app list. Find Sloosh, press Connect |
| Claude Code, Codex | 2 | The command is copied. Paste it, then sign in |
| Cursor | 2 | Opens Cursor's install window |
| Google | 1 | |
| Email | 2 | Six digit code. Work emails get 25 credits, not 20 |

After that, one button opens Claude or ChatGPT with the first message already written.

## Run it

`npm install`, then `npm run dev`. `npm run build` writes `site/`.

- `src/words.ts`: every word, number and link, plus where people come from
- `src/main.tsx`: the panel
- `src/demo.tsx`: the live demo
- `kit/`: [Stageshow](https://github.com/benjitaylor/skills) by Benji Taylor, MIT

## Before it goes live

- It is a prototype. No account is made, no email is sent, no code is checked.
- "I added it" is a button here. The real page should notice the connection by itself.
- The server must decide what counts as a work email. The list in `words.ts` is only a first guess.
- ChatGPT opens the full app list. It needs the direct link to Sloosh.
- Credits for friends (20) and posts (10) are suggestions.
- PostHog events are named in `main.tsx`. They never carry an email or a code.
