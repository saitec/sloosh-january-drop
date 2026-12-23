# Structure and checks

## A structure that holds

Use the folders the workspace already has. Suggest a new one only when three or more documents have no home. A new workspace can start with these. The first group loads into chats. Set the second group to search only, so the brief stays short.

| Folder | Its one job | Read by |
|---|---|---|
| Brand kit | How the brand looks and sounds | Chats |
| Rules | What to always and never do | Chats |
| Brand truth | Product, customer, claims, prices, proof | Chats |
| Learnings | What tests showed, with numbers | Chats |
| Growth research | Teardowns and market reports | Search |
| Competitors | What rivals do | Search |
| Customer reviews | Real words from real buyers | Search |
| Ads | Ads that ran, with results | Search |
| Decision traces | One record for each session | Search |
| Weekly reviews | One page for each week | Search |

Only an admin can change what an existing folder is read by.

## The checks, worst first

1. **Conflicts.** Two rules on the same subject that cannot both be followed. Two documents that state a different price, date or claim.
2. **Stale facts.** An offer whose end date has passed. A launch that has happened. A price older than the one on the user's site. A document that names a person who has left.
3. **Duplicates.** The same subject in two documents. Compare the bodies, not the titles. The one that newer work used is usually the one to keep. `memory_list_uses` with a snapshotId shows which work used it.
4. **Wrong place.** A rule written as a note, a fact inside a trace, a review in the Brand kit folder.
5. **Hard to find.** No description. A title such as "Doc 4", "final" or "new new". A reference nobody described.
6. **Clutter.** Empty folders, test documents, a folder with one file, more than fifty rules.

## Titles and descriptions

- A title says the subject, then the kind: "Delivery claims", "Spring price list".
- No dates in a title unless the date is the point, as in a trace. Versions already record the date.
- A description finishes the sentence "Open this when…" in under 200 characters.
- Tags are lower case with a prefix: `brand:`, `market:`, `kind:`, `week:`. Do not invent a new prefix when one fits.

## Keep the brief light

Everything in a chats folder competes for room in the brief. If `memory_preflight` returns budget.omitted, the brief is already full. Move reports, transcripts and old campaigns to a search folder before you shorten any rule.
