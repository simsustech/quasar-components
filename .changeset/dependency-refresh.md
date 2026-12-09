---
'@simsustech/quasar-components': patch
'@simsustech/quasar-components-preset': patch
---

chore(deps): refresh every dependency to its current release

The kit's own dependencies moved, so the published build now sits on
`maplibre-gl@6.21.0`, `@vueuse/core@15.1.0`, `libphonenumber-js@1.13.18` and
`quasar@2.36.0` (dev dependency and peer range unchanged at `^2.34.0`); the
preset rebuilds against `unocss@66.14.0`. No exported name, prop or type
changed — the gates that decide that (`build`, `knip`, `lint`) are green on the
new tree.

Three majors were in the batch and each needed a decision rather than a pin:

- `vitrify@0.32.0` and `quasar@2.36.0` came in whole; the dev app builds and
  serves with them.
- `@fastify/static` stayed on 10.x (`^10.1.12`): `vitrify@0.32.0` declares
  `@fastify/static: ^10.1.8` as a *peer*, so 11.0.0 is not a version this
  workspace can hold while the dev server is a vitrify app.
- `typescript` stayed on 6.0.3: `vue-tsc@3.4.1` (its latest) resolves
  `typescript/lib/tsc`, a subpath `typescript@7.0.2` no longer exports, and
  `generate:types` is a build step here.
