# Warehouse: new UI in the Sloosh look

Rebuilds every screen in `apps/warehouse` on the Sloosh Design System v6. `lib/contract.ts`, the API routes and `proxy.ts` are untouched. What changed: see the changelog in the Sloosh Warehouse repo.

`pnpm --filter warehouse demo` opens every screen on localhost:4310 with made-up data.

## Please check

- `lib/csp.ts`: `font-src` now allows `https:`, so a brand's own heading font can load.
- The connect steps for Muse, Grok Bot and Instinct have not been tried for real.

## Review checklist, on real data

- [ ] Sign in with an email code and with Google.
- [ ] Images show in folder covers, in tiles and in the file sheet.
- [ ] Video and audio play in the file sheet.
- [ ] Documents and rules open and can be read.
- [ ] Upload with Add files, by dropping on the page, and with Paste a link. Each new file shows a preview.
- [ ] Download works.
- [ ] The brand page shows the logo, colours and type, and all four design files copy and download.
- [ ] The Warehouse wears the brand's colours, in light and in dark, and still does after a reload.
- [ ] Connect Claude, then Continue with Claude.
- [ ] The same on Safari and on a phone.

## Tested

767 tests, types and lint pass. 52 click-through checks of the state diagram pass in the demo. Not tested: real sign-in, real data, a real brand read, Safari, a real phone.

## Still needs the backend

1. Set-up a client can run alone. Today only staff can.
2. Links to a folder or file that open without a sign-in, and that the MCP returns.
3. The plugin download.
4. Drive and Pinterest as sources.
5. `memory_preflight` in index mode missed six documents in three folders on 22 December 2026.

## Pre and post deployment steps

Before the deploy
- [ ] dev, stg, prod: no new env vars, flags or migrations.
- [ ] prod: the critter loops load from `sloosh-design-system.tech-9ce.workers.dev`. Move them to a Sloosh address first.
- [ ] Optional: delete `demo/`, `public/demo/` (9.1 MB), the `demo` script and the `isDemo` block in `next.config.ts`.

After the deploy
- [ ] dev, stg, prod: sign in, open a folder, open a file.
- [ ] dev only: run one set-up read. It spends credits.

OPEN QUESTION: should `/synthesized` ship inside the Sloosh plugin, so nobody has to download a file?

Rollback: revert the merge.
