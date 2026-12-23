# Sloosh Warehouse

The new Warehouse UI, in the Sloosh look. It is `apps/warehouse` from `Shop-OS/shopos-ui`, rebuilt on `dev` at `079660b955`.

![Home, in the brand's own colours](media/wall-1280.jpg)

[Watch the 49 second film](media/tour.mp4) · [Changelog](CHANGELOG.md) · [Every state, drawn](apps/warehouse/docs/states.html)

## See it

Needs Node 24. No keys, made-up data, nothing saved.

```bash
corepack enable
pnpm install
pnpm demo
```

Open http://localhost:4310. Add `?demo=` and one of `setup`, `empty`, `reading`, `loading`, `error`, `member`, `worst` or `signedout` to see the other scenes.

## Merge it into shopos-ui

Clone this repo next to `shopos-ui`, then run this inside `shopos-ui`. The patches apply cleanly on that commit.

```bash
git fetch origin
git switch -c warehouse-sloosh-ui 079660b955
git apply --index --binary ../Sloosh-Warehouse/patches/*.patch
git commit -m "Warehouse: new UI in the Sloosh look"
git merge origin/dev
pnpm install
git push -u origin warehouse-sloosh-ui
```

Then open a pull request into `dev`. The description is written: [PULL_REQUEST.md](PULL_REQUEST.md).

The root files here (`package.json`, `pnpm-workspace.yaml`, `pnpm-lock.yaml`) only make this repo run by itself. Do not copy them over.

## Pictures

| | |
| --- | --- |
| ![Light mode](media/light-1280.jpg) | ![A new brand starts in Sloosh yellow](media/empty-home-1280.jpg) |
| ![The brand page with DESIGN.md, CSS, Tailwind and tokens](media/kit-1280.jpg) | ![A folder, three across](media/media-1280.jpg) |
| ![A file opens over its folder](media/file-1280.jpg) | ![How does it work](media/how-1280.jpg) |
| ![Connect any agent](media/agents-1280.jpg) | ![Set-up](media/connect-1280.jpg) |
