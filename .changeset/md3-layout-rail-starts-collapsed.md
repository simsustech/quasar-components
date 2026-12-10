---
'@simsustech/quasar-components': patch
'@simsustech/quasar-components-preset': patch
---

`Md3Layout`'s rail opens collapsed on a desktop and closed on a phone, and one owner decides it.

The state used to be taken in `onMounted` from `$q.screen.gt.sm`, which is `0x0` until Quasar's
`onSSRHydrated` hand-over — a child's `onMounted` runs before it, so every desktop start opened
expanded. A single watcher on the first measured width initialises the rail and re-applies the rule
only when the breakpoint side changes; `@update:model-value` from the drawer now only mirrors
`leftDrawerOpen`, because routing it into `toggleLeftDrawer` let the drawer's own show cycle rewrite
`miniState` a tick after it was set.
