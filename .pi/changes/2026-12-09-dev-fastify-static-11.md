# Changes: dev app takes @fastify/static 11 (2026-12-09)

The dev playground still pinned `@fastify/static` `^10.1.12` from the dependency refresh, where it was
held back for the `vitrify@0.32.0` peer. Same decision as the modular-api packages: move to `^11.0.0`
(the line vitrify's own master declares) and accept the unmet-peer warning against the registry 0.32.0
until 0.33.0 is published.

## Modified files (all hunks accepted)
| File | Lines | Description |
|------|-------|-------------|
| `packages/dev/package.json` | 15 | `@fastify/static` `^10.1.12` → `^11.0.0` |
| `pnpm-lock.yaml` | — | regenerated |

Gates: `pnpm run build` 0, `pnpm run lint` 0, `pnpm run format:check` 0, `pnpm run knip` 0.
