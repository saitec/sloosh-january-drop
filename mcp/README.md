# Sloosh in any chat

How Sloosh works inside Claude, ChatGPT and other chat apps. Pretend credits, sample pictures.

**The rule:** look at five places, show what was found, ask above the prompt box, then make.

| Folder | What |
|---|---|
| `core/` | The rules: states, cards, look-first, asks, wallet. Everything else reads these |
| `card/` | The card the chat app shows |
| `server/` | The MCP server |
| `web/` | The page |
| `docs/BACKEND.md` | What the real backend needs |

```bash
bun install
node build.js      # the card and the page. Do this first
node --test        # 34 tests
npm start          # run the server
node pack.js       # dist/sloosh-demo.zip, to hand to someone
```

Packing needs `bunx`. The live backend goes in where `docs/BACKEND.md` says.
