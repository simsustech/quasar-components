---
'@simsustech/quasar-components': patch
'@simsustech/quasar-components-preset': patch
---

`Md3Layout` renders from the first frame. The layout sat behind `v-if="ready"`, a flag an app sets
from `onMounted`, so the server sent a document with an empty body and the client hydrated a
markup it had to invent — every component that reads `$q.screen` reported a hydration mismatch, and
`QLayout` kept the server's `min-height` for the life of the page. `ready` stays declared and is
ignored.
