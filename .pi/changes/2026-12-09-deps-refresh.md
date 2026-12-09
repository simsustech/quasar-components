# Changes: dependency refresh to current releases (2026-12-09)

`npx npm-check-updates@latest -u --root --workspaces --target latest` across the root manifest and
all three workspace packages, one `pnpm install`, three majors held back for a stated reason.

## New files

| File | Description |
|------|-------------|
| `.changeset/dependency-refresh.md` | patch changeset for `@simsustech/quasar-components` and `-preset`, with the reason each held-back major was held back |
| `.pi/changes/2026-12-09-deps-refresh.md` | this recap |

## Modified files (all hunks accepted)

| File | Lines | Description |
|------|-------|-------------|
| `package.json` | 12 | `@commitlint/*` 21.3.0, `@playwright/test` 1.65.2, `knip` 6.53.0, `oxfmt` 0.82.0, `oxlint` 1.97.0 |
| `packages/components/package.json` | 26 | `maplibre-gl` 6.21.0, `@vueuse/core` 15.1.0, `libphonenumber-js` 1.13.18, `quasar` 2.36.0, `vite` 8.4.2, `vue-router` 5.6.1, `vue` 3.5.47, `vue-tsc` 3.4.1, `@vitejs/plugin-vue` 6.1.1, `@types/*`, `rimraf`; `typescript` pinned at 6.0.3 (see below) |
| `packages/dev/package.json` | 24 | `vitrify` 0.32.0, `quasar` 2.36.0, `@quasar/extras` 2.1.0, `fastify` 5.12.8, `unocss` 66.14.0, `vite` 8.4.2, `vue-router` 5.6.1; `@fastify/static` held at `^10.1.12`; `typescript` at `^6.0.3` |
| `packages/preset/package.json` | 2 | `unocss` 66.14.0; `typescript` kept at 6.0.3 |
| `pnpm-lock.yaml` | 2927 | regenerated; `typescript` resolves 6.0.3 and `@fastify/static` 10.1.12. `pnpm peers check` reports one remaining item: the preset is missing the `vite` peer of `@unocss/vite@66.14.0`, and the preset declares no `vite` dependency in either version |

## Held-back majors

| Package | Held at | Evidence |
|---------|---------|----------|
| `@fastify/static` | `^10.1.12` (from `^11.0.0`) | `vitrify@0.32.0` peer `@fastify/static: ^10.1.8` — `pnpm peers check` reported `unmet peer @fastify/static Installed: 11.0.0` |
| `typescript` | `6.0.3` | `vue-tsc@3.4.1` (latest) `ERR_PACKAGE_PATH_NOT_EXPORTED: './lib/tsc' is not defined by "exports" in typescript@7.0.2/package.json`; TS 7's `tsc` is a native binary that cannot be exec'd from the workspace mount in this sandbox |
| `knip` | `6.53.0` (from `6.54.0`) | 6.54.0 published 970 min before the install, inside `minimumReleaseAge` (1440); pnpm offered to add it to `minimumReleaseAgeExclude`, the exclusion was removed and the version pinned back instead |

## Gate results (repo root)

| Gate | Exit |
|------|------|
| `pnpm run lint` | 0 |
| `pnpm run format:check` | 0 |
| `pnpm run build` | 0 |
| `pnpm run knip` | 0 |
| `pnpm run test` | 0 (components' `test` is still the `echo "Error: no test specified"` placeholder) |
| `pnpm run test:e2e` | 1 — 8 passed / 5 failed on `e2e/location-map.spec.ts`; at `HEAD` with the previous lockfile the same spec is 7 passed / 6 failed (`/tmp/qc-logs/e2e-baseline2.log`), and the failing test set differs between runs, so the spec is flaky in this sandbox rather than broken by the refresh |

`pnpm run knip` needed `sudo sysctl -w vm.overcommit_memory=1` in the guest: `oxc-parser` allocates a
6 GiB `ArrayBuffer` for raw transfer, and the 2 GiB guest with heuristic overcommit refused it
(`RangeError: Array buffer allocation failed`). This is a guest setting, not a repository change.
