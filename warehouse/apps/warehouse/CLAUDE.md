# apps/warehouse

The Warehouse site (`memory.sloosh.ai`; stg `memory.stg.sloosh.ai`, dev `memory.dev.sloosh.ai`): a brand's folders, references, docs and rules, kept in
memory-service and read by the Sloosh MCP. A brand is a Sloosh Clerk org, and every Sloosh
workspace has Warehouse: there is no switch. Staff can also set a brand up; until they finish, its
org carries `publicMetadata.warehouse.setupDone: false`. An org with no record is ready. Members
sign in to see and edit what the AI reads.

## Rules

- The look is the Sloosh Design System v6. `app/styles/sloosh.css` is the system itself (tokens,
  buttons, fields, badges): change it only when the system changes. `app/styles/warehouse.css` is
  this app's layout. The old prototype CSS is gone.
- Every button leads with an icon and its label never wraps. One yellow (primary) button in view.
  No gradients, glows, blurred shadows, small uppercase labels or third colour. At most 8 words a line.
- Once a brand's kit has colours, the Warehouse wears them: page, buttons and heading font
  (`lib/brand-theme.ts`, `html[data-brand]`). It is only new values for Sloosh's tokens, so style with
  tokens (`--brand-accent`, never `--sloosh-yellow-500`) and it follows. Every text colour is moved
  until it reads at 4.5:1. The CSS is kept in localStorage `wh-brand` and worn before the first paint
  on the next visit; sign-out forgets it. With no kit, and at sign-in and
  set-up, the page is dark with Sloosh yellow for the button.
- Motion is small and only transforms, opacity and colour (warehouse.css, "Small motion"). Hover
  motion sits in the `(hover: hover)` block; the reduced-motion block at the end turns it all off.
- The mark is "Sloosh" with "Warehouse" under it in the same letters (`components/ui/Logo.tsx`,
  `app/styles/logo/`). Do not set it in a font.
- Objects (`components/ui/Toy.tsx`) keep people company in a wait, an empty state, an error or the
  drop zone: one at a time, doing one thing. They are SVG: `lib/toys/objects.js` is a copy of
  `objects.js` from Sloosh Spaces: change it there. On paper the gold parts turn black by themselves;
  on the stage pass `ground="ink"`. No canvas or 3D engine.
- Yellow is an accent: the button, a tick, the payoff of a headline. Never a whole page, panel or
  overlay. A brand's own colours (`lib/brand-theme.ts`) are the one exception.
- A page fades into the next (`components/ui/Screen.tsx`). Pass `transitionTypes: THROUGH` between the
  stage and the app: out to black, then the next screen eases in. No wipes.
- A folder is drawn with `FolderArt`: up to three real pictures behind a pocket, sheets for
  documents, blank prints while loading, one dashed outline when empty. An emoji stands next to its
  name (`lib/folders.ts`). No objects on folders.
- Content is at most 1100px wide, centred, and a grid is never more than three columns.
- There is no side column. A page is one top bar and its content; do not add one back.
- The Warehouse is a stop on the way, not the end: every screen with something to use has
  `Continue` (`components/ui/Continue.tsx`), "Continue with Claude". Its prompt goes in the chat's
  address, so it never names a brand, person or file (`askFor` in `shell-logic.ts`).
- No `@repo/*` package at runtime, and no import from `apps/sloosh`. The only `@repo/*`
  dependencies are the oxlint and TypeScript configs.
- No Tailwind, no Zustand. UI state is `lib/store.ts` (a small `useSyncExternalStore` store).
  Server data is React Query (`lib/hooks.ts`).
- Clerk Core 3 only (no `/legacy` imports). Pass `treatPendingAsSignedOut: false` to
  `clerkMiddleware`'s `auth()`, every server `auth()` and every client `useAuth()`.
- The browser calls only same-origin `/api/*`. Server code reads origins with
  `serverOrigin()` (`lib/server/env.ts`), which returns null for an unset or bad value; a route
  then answers 503 `site_disabled`. There are no fallback origins in code.
- Never show "ENT" or "enterprise" in copy. Errors reach the user only through `userError()`
  (`lib/errors.ts`), which never shows a raw error code.
- Tests use only fictional names: Northwind Apparel, Harbor Home, Juniper Kids, Mira Shah, Dev Rao,
  Lena Park, Omar Ali.

## Routes

| Path                   | What                                                      |
| ---------------------- | --------------------------------------------------------- |
| `/signin`, `/sign-up`  | Email code and Google sign-in; invites land on `/sign-up` |
| `/setup/[step]`        | Brand set-up: `brand`, `read`, `import`, `connect`        |
| `/`                    | Home: the brand, its folders, what to make with them      |
| `/f/[folder]`          | A folder; wall folders use their slug, others their id    |
| `/f/[folder]/[file]`   | A file on a sheet over its folder (portals into `#panel`) |
| `/settings/[section]`  | `people`, `warehouse`, `apps`, `account`                  |
| `/trash`               | Refs, Docs and Folders tabs; restore                      |
| `/api/wh/[...path]`    | BFF to memory-service `/memory/site/v1/<path>`            |
| `/api/sync`            | Once after sign-in: pro-backend `/auth/sync?app=sloosh`   |
| `/api/me`, `/api/orgs` | Session and staff check; staff "Set up a brand"           |
| `/api/people[/...]`    | Members and invites (admin or owner)                      |
| `/api/mcp/[...path]`   | Connected apps, through the spacelab-mcp control origin   |
| `/api/health`          | `{ ok: true }`, public                                    |

`proxy.ts` makes every path private except `/signin(.*)`, `/sign-up(.*)` and `/api/health`.
A signed-out page request goes to `/signin` (keeping `__clerk_ticket` and `__clerk_status`); a
signed-out `/api/*` request gets 401 JSON.

## BFF (`lib/server/bff.ts`)

`proxyWh()` checks in this order: method, path segments (`/^[A-Za-z0-9._~-]{1,200}$/`, at most
12, no `.` or `..`), query values (allowlist `parentId, cursor, q, type, limit, folderId, app`), origin set, the
`Origin` header on writes, body size (80 KiB), the session (user and org),
`x-wh-workspace-id` = the token's org (else 409 `workspace_changed`), then the token. It forwards
only Authorization and content-type, with `redirect: "error"` and a 15 s timeout. It
returns only the upstream status, content-type and `cache-control: no-store`.
There is no path allowlist: a new memory-service route (such as `GET /imports` or `POST /links`)
passes once its segments and query fit.

The wire contract is `lib/contract.ts` (zod). memory-service has the same shapes in
`apps/memory-service/src/routes/site/dto.ts` (shopos-backend-ts). Change both together.

## Lib map

- `lib/api.ts`: typed calls, one per route; throws `ApiError`. `lib/hooks.ts`: React Query hooks;
  every key starts `["wh", workspaceId]`.
- `lib/imports.ts`: imports (Paste a link, the AI apps): one line of copy per reason code, the
  Paste a link answer, and Skip (a localStorage list per brand). `useImports` polls every 4 s
  while an import is on its way, and once a minute while every open import has stalled.
- `lib/helpers.ts`: pure helpers ported from the prototype. `lib/theme.ts`, `lib/keyboard.ts`,
  `lib/live.ts` (screen-reader announcements), `lib/dom.ts`.
- `lib/icons.ts` + `lib/icon-data.ts`: the icons. `icon-data.ts` is generated; do not hand-edit it.
- `components/ui/`: the shared components (Btn, Field, Menu, ModalFrame, ToastHost, Toy,
  FolderArt, Screen, Thumb, ConnectBody, ...). Screens build on these.

## Screens map

- `components/shell/`: `Shell` is the top bar: home, Search, `ThemeSwitch` (light and dark, two
  buttons), Continue and the account menu, which also holds the brands to switch to (`BrandItems`).
  No tabs: the Warehouse is the only place. It mounts `DropOverlay` and `DialogHost` once.
- `components/wall/` is `/`: `BrandHero` (the brand's name, opens the brand page), What goes in
  (every folder, Paste a link, Add files) and `Ghosts`, two quiet cards that open How it works and
  What's new (both in `components/dialogs/ReadmeDialog.tsx`, drawn as small mock screens). What's new
  presents the `/synthesized` skill. The skill is one file,
  `public/skills/synthesized/SKILL.md`: it reads the Warehouse through the Sloosh MCP and proposes
  new skills, workflows and options. It runs in the person's own chat, never here.
- `components/folder/` is `/f/[folder]`. The brand page is `/f/brand-kit`: `KitPanel` beside
  `CodePanel`, the design files made from the kit on every visit (`lib/design-md.ts`: DESIGN.md,
  tokens.css, Tailwind theme.css, tokens.json), then the brand's own files. DESIGN.md is always the
  full one: the brand's own saved copy when it has one, else the generated one.
- `components/drawer/` is `/f/[folder]/[file]`, a sheet over the folder. Links to a file carry
  `?type=ref|doc`.
- The opening fade is `.opener` in `app/layout.tsx`, CSS only, once per full page load.
- `components/dialogs/`: every wall and folder dialog. Open one with `openFor(name, subject)`.
  `openConnect(app)` opens the connect dialog on one of 13 agents, "Any app" last;
  `components/ui/connect-steps.ts` holds each one's steps and `AppMark` its mark. The dialogs and
  the search palette load after the page (`components/shell/Later.tsx`).
- `components/upload/`: the drop overlay, the `input#file` picker, the S3 uploads and the import
  rows (`import-rows.ts`) under Settings > Warehouse and set-up's import step.
- There is no Brain page: `/now` redirects home (`next.config.ts`). The drawer's AI row still reads
  memory-service's `GET /now` (`components/drawer/ai-text.ts`).
- `components/palette/`, `trash/`, `settings/`, `setup/` and `auth/` hold the other screens.
- `components/settings/apps-logic.ts`: `appOf` names the app of a connection for Settings > Apps
  (a row for each of five apps, then "Other app" rows and "Any other agent") and the connect check. It ports spacelab-mcp
  `clientNameFor` and `analyticsClientName` (shopos-backend-ts). A new fixed client id there must
  be added here too. A `clientName` alone picks only Cursor or Codex.
  Connect on a disconnected app first reauthorizes its newest revoked connection
  (`POST /api/mcp/connections/:id/reauthorize`), then opens the connect dialog on its tab.
- Protected docs (DESIGN.md and others memory-service marks `protected`): a member sees no Move,
  Delete or Edit (`lockedFor` in `components/folder/files.ts`); memory-service answers 403
  owner_only. Marks follow memory-service `lib/marks.ts`: Winner = role good + tag `winner`.

## States

`docs/states.html` (and `docs/states-*.svg`) draws every state: the app, set-up, one source being
read, and what any page shows while it loads, is empty or fails. Keep it in step with the code.

## Demo

`pnpm --filter warehouse demo` opens every screen on localhost:4310 with made-up data: no keys, no
network, nothing saved. `?demo=` picks a scene: `full`, `empty`, `member`, `reading`, `loading`,
`error`, `worst`, `notready`, `none`, `setup`, `signedout`. It lives in `demo/` and `public/demo/`, is
switched in `next.config.ts`, and never runs on Vercel.

## Env

See `.env.example` and `docs/context/CODEBASE_GRAPH.md` (warehouse). Server-only:
`CLERK_SECRET_KEY`, `MEMORY_API_ORIGIN`, `PRO_BACKEND_URL`, `SPACELAB_MCP_SLOOSH_CONTROL_ORIGIN`.
Public: `NEXT_PUBLIC_CLERK_*`, `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_MCP_URL`. Dev only:
`NEXT_DEV_ORIGINS`. Vercel (`shopos-warehouse`, one project like `shopos-sloosh`) builds only
`dev`, `stg` and `main` (`vercel.json`; `"**": false`, because `"*"` misses branch names with a
`/`): `main` is production (memory.sloosh.ai), `stg` the `staging` custom environment
(memory.stg.sloosh.ai) and `dev` a preview branch (memory.dev.sloosh.ai). Each has its own env
values in the project.

## Commands

```bash
pnpm --filter warehouse demo          # every screen, made-up data
pnpm --filter warehouse lint          # oxlint, no warnings allowed
pnpm --filter warehouse check-types   # tsrs
pnpm --filter warehouse test          # bun test --parallel=2 (happy-dom preload: test-dom.ts)
bun test --isolate <file>             # one file, from apps/warehouse
```

Route tests mock `@clerk/nextjs/server` with `mock.module`, then `await import("./route")`. A
fetch stub that returns a stored `Response` must return `r.clone()`.
