---
'@simsustech/quasar-components': patch
---

Md3Layout: no second `q-drawer__backdrop` at desktop widths.

The layout mounted its own fixed scrim to close an expanded rail, and it borrowed Quasar's reserved
class name. Two consequences: `.q-drawer__backdrop` resolved to two elements, so an app asserting
"the scrim is hidden while the drawer is closed" failed with a strict-mode violation; and the scrim
had no z-index, so on desktop it covered the app bar and swallowed its clicks — the opposite of what
ADR 0007 as amended asks for, where the dimming scrim belongs to the overlay drawer (z-index 2999
against the header's 2000) and the desktop rail leaves the header reachable. The rail still closes
with its own controls.
