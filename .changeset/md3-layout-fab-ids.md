---
'@simsustech/quasar-components': patch
---

Md3Layout: both FAB placements render, and each button is addressable by its own id.

`showSticky` chose the placement at render time, so a consumer that always asked for the sticky one
rendered only the `lt-md` button and had no FAB at all on a desktop. Both placements render now,
each hidden outside its own breakpoint, and the prop stays accepted for compatibility.

The phone buttons carried no ids of their own, and once both render a shared `fabAdd` matches two
elements in every consumer that addresses the FAB by id. `fabAddSticky` and `fabEditSticky` are new;
`fabAddSticky` carries the same `addLabel` as the plain button. `#fabAdd`/`#fabEdit` are the plain
(desktop) buttons — a consumer on a phone addresses the sticky ids.
