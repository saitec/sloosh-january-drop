# What the backend still owes

| Need | Why | Today |
|---|---|---|
| `wallet.monthlyResetsAt` | "Refills 12 Jan" | Not in `get_account`. The card leaves the line out. |
| `wallet.freeCreditsTotal` | A bar for free credits | Only what's left is sent. The card shows a number, no bar. |
| `firstRun: "ready" / "used"` | First run on us, in chat | The pass is not offered over MCP. |
| `role`, `wallet.allocation {total, left}` | The capped teammate card | `allocation` came back null for the account I read, so its shape is a guess. |
| Approve card for every run over the ask limit | One way to spend big | A yes in chat can also start one. |
| Spend order | The demo spends free credits first | Please confirm. |
| Price per Home tile | Tiles never guess | Prices in `core/wallet.js` were read by hand on 22 Dec 2026. |
| What credits went on | "Where did they go?" | Not in the payload. |

## Look first

`find_taste` must run before `create`; `create` refuses without the taste it returns. The demo finds are fixed samples in `core/taste.js`. Real ones need:

| Place | Source to wire | Status |
|---|---|---|
| Your Warehouse | Warehouse memory search and asset search | Exists |
| Sloosh library | Templates and top results | Exists, needs ranking by what did well |
| Pinterest | An approved Pinterest source | Not chosen. Check their terms |
| The internet | Web search, live ads of rivals | `research_brand` covers part |
| Great work | A licensed reference library | Not chosen |

Return at least one find to leave out, with the reason. If nothing is good, return the `thin` card and make nothing.

## Ask above the prompt box

`settle()` in `server/index.js` sends the question as an MCP form when the app says it can show one, on every call. If not, the card asks, then words. Newer apps (protocol 2026-07-28) send their abilities with each call; older ones send them once.

The ad breakdown price (5) is a placeholder. Research steps and caps are from a real plan read on 23 Dec 2026.

## Wiring

To go live, swap three methods in `core/harness.js` (they are marked "real backend") for the gateway calls, using `server/live.js` to shape the answers.

Also seen: `remainingMonthlyCredits` can be higher than `totalMonthlyCredits`. The bar is clamped, but the numbers deserve a look.
