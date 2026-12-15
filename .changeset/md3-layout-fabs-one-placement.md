---
'@simsustech/quasar-components': patch
---

NavigationRailFabs: one placement when the caller names one

A layout's `fabs` slot renders twice — `show-sticky: false` inside the mini rail, `show-sticky: true`
in the page — and the component ignored the prop and rendered both placements every time. With two
slot instances the page carried two `#fabAdd` buttons: duplicate ids, and a strict-mode violation for
every spec that clicks one. `false` now renders the rail placement only, `true` the sticky one only,
and an absent value still renders both (breakpoint classes choose), which is what a standalone
consumer needs.
