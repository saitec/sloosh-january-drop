# Sloosh Spaces Remix, January 2027

A working design of the new Sloosh web app. Read [the thesis](THESIS.md) first.

## Open it

```bash
node tools/range.cjs
```

Then go to http://localhost:4703. No build and nothing to install.

## Where things are

| File | What it holds |
|---|---|
| `site/data.js` | The Spaces |
| `site/brand.js` | Ads and techniques |
| `site/posts.js` | Posts from X, each with its lesson |
| `site/discover.js` | What the models can do |
| `site/config.js` | What sits behind an invite, and the picture on the sign-up card (`coin` or `cat`) |
| `site/app.js`, `site/site.css` | The pages and how they look |
| `site/coin.js` | The 3D coin, drawn with [Zdog](https://zzz.dog) |
| `tools/use.cjs`, `tools/new.cjs` | Checks that use the site like a person would |

## What is real and what is not

- **Real:** the Spaces, their pictures and films, the model names, plans and prices, the sign-up link, the posts on X.
- **Estimates:** credits per remake, and coins, which are worked out from remake counts.
- **Drafts by Sloosh:** the lessons beside X posts. We worked them out from the post, not from its maker.
- **Only in your browser:** saves, shared Spaces, added posts, replies, and the New, Free and Pro preview.
- **Not wired:** sign-in, payments, coins. The invite gate runs in the browser, so check codes on a server before launch.

## Posts from X

Each post is one screenshot in `site/media/posts`, with a link to the real thing. To add one, put it in `site/posts.js`, then:

```bash
EXE=/path/to/chrome node tools/posts.cjs POST_ID
```

## Before it goes public

Some pictures and films come from other places, such as model makers' own demos and the X screenshots. Get permission or replace them first. The agent and Google marks belong to their owners.

Icons: [Lobe Icons](https://github.com/lobehub/lobe-icons), MIT. Zdog: MIT. Outfit and JetBrains Mono: Open Font Licence, in `site/fonts`.
