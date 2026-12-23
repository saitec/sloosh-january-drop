# `@repo/oxlint-config`

Shared [oxlint](https://oxc.rs/docs/guide/usage/linter) configs. Each linted
package has a `.oxlintrc.json` that extends one of them with a relative path
(oxlint's `extends` takes a file path, not a package name).

| Config | Used by | Rules |
| --- | --- | --- |
| `base.json` | analytics, core, kudos, logger, themes | `@eslint/js` and `typescript-eslint` recommended, `turbo/no-undeclared-env-vars` |
| `react.json` | ui, shopos-internal-dashboard | base, plus `eslint-plugin-react` and `react-hooks` recommended |
| `package-boundary.json` | app-kit, canvas, enterprise-api, library, nub, spaces, studio | react, plus no imports from an app or `server/`, and no `process.env` |
| `next.json` | kudos-bot | react, plus the Next.js rules |
| `next-vitals.json` | sloosh, shopos-pro, shopos-enterprise, pro-admin | `eslint-config-next/core-web-vitals`, with the React Compiler rules |

The rule lists are the rules each package's ESLint config turned on before the
move (ENG-5015). Every rule in `base`, `react`, `package-boundary` and `next` is
a warning, as `eslint-plugin-only-warn` made them; each package's
`--max-warnings` keeps the gate.

Not carried over from ESLint:

- `react/prop-types` (TypeScript checks props), `react/no-deprecated`,
  `react-hooks/config` and `react-hooks/gating`.
- `no-octal`: oxlint's parser rejects an octal literal.
- `react/jsx-uses-react` and `react/jsx-uses-vars`: oxlint's
  `no-unused-vars` already counts JSX use.

oxlint's `react/purity` also flags `new Date()` in render, which the ESLint
plugin did not. The 25 places in sloosh, shopos-pro and shopos-enterprise
have a disable comment that names ENG-5034.

`no-restricted-syntax` became `no-restricted-properties` (the `process.env`
ban). It also flags a bare `process.env`.

`ignorePatterns` do not pass through `extends`: put them in the package's own
`.oxlintrc.json`. oxlint also skips what `.gitignore` lists.

## JS plugins

`jsPlugins` load ESLint plugins in oxlint (alpha). A config that sets
`jsPlugins` replaces the list it extends, so list `eslint-plugin-turbo` again
next to your own plugin (see `apps/shopos-internal-dashboard/.oxlintrc.json`).

- `eslint-plugin-turbo`: `turbo/no-undeclared-env-vars`.
- `plugins/effect-body.js`: `effect/block-body`, an effect callback must have
  a block body (shopos-internal-dashboard).
