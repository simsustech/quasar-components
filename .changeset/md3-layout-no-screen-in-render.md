---
'@simsustech/quasar-components': patch
'@simsustech/quasar-components-preset': patch
---

`Md3Layout` renders the same tree on the server and at hydration: the header's menu button and the
drawer's scrim are placed by breakpoint classes (`lt-sm`, `gt-sm`) instead of `v-if="$q.screen…"`,
and the drawer's width is a constant rather than `$q.screen.lt.sm ? 300 : 360` — a prop the server
resolved with a placeholder screen and the client with a measured one.
