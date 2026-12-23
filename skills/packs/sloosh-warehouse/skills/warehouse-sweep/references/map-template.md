# The Warehouse map

One Markdown document that an agent reads before anything else. It answers "where is it?" and "which one is right?". It repeats no facts, because a fact in two places goes stale in one of them.

```
# Warehouse map

Updated 14 March 2026 after a sweep. 46 documents, 118 files, 23 rules.

## Read these first
| When you need | Open | Id |
|---|---|---|
| How the brand looks and sounds | Brand kit | mdoc_… |
| What we may claim, and the proof | Claims and proof | mdoc_… |
| Who buys and why | Customer | mdoc_… |
| Current prices and offers | Price list | mdoc_… |

## Folders
| Folder | Holds | Read by |
|---|---|---|
| Brand truth | Product, customer, claims, prices | Every chat |
| Decision traces | One record a session, newest last | Search only |

## Which one wins
1. What the user says now.
2. A rule.
3. The brand kit.
4. Brand truth.
5. Learnings.
6. A trace. It says what happened, not what to do.

## Searches that work
- Results of past ads: `kind:ads` with decision-trace
- Real customer words: search the Customer reviews folder

## Known gaps
- No approved photo of the 500 ml bottle.
- No German price list.

## Rules for agents
- Save with the warehouse-save skill. Search before you create.
- Do not add to this map by hand. The next sweep rewrites it.
```

Rules for writing it:

- List at most twelve documents under "Read these first". If everything is first, nothing is.
- Take each id from the tool result. Never write one from memory.
- Count only what you listed. If you could not list everything, say so on the Updated line.
- "Known gaps" is for things you looked for and did not find.
- "Rules for agents" holds only how to use the Warehouse. It never grants permission to spend, send or publish.
