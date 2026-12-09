---
'@simsustech/quasar-components': patch
'@simsustech/quasar-components-preset': patch
---

fix(form): the date field keeps its value inside its control

`dense outlined` drew the border around a box the value had already left: the segmented inputs
inherited a single-input line-height, and `stack-label`/`bottom-slots` reserved bands the 32px
control could not spare. The control now centres the row, the append glyphs sit on its line, and the
field has an `11.75rem` floor so a caller cannot ask for a width that clips `YYYY`.
