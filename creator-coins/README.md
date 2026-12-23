# Creator coins

Share a Space. Earn one coin for each new person who remixes it.

```bash
python3 -m http.server 4704 --directory site
```

Open http://localhost:4704 and press the characters.

## The rule

- A new person remixes your Space: one coin.
- The same person again: no coin.
- Coins are not credits. Coins count people. Credits pay for making, and each remake costs a different amount.

In code, a Space keeps a list of who remixed it. Its coins are the length of that list.

| File | What it does |
|---|---|
| `site/coin.js` | The 3D coin, S on one side and the sparkle on the other, drawn with [Zdog](https://zzz.dog) (MIT). Drag it, press it, or call `spin()` |
| `site/critter.js` | How a critter moves when you press it. No library |
| `site/index.html` | The demo |
| `site/img/coin.svg` | One still coin, for small sizes |

To see coins on makers, Spaces and the top creators list, open [`spaces-remix`](../spaces-remix/).

## Still to decide

1. What a coin can be spent on.
2. How we check that a new person is a real person.
3. What happens to coins when a Space is taken down.

No coins are saved anywhere yet.
