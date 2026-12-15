---
'@simsustech/quasar-components': minor
---

RasterLayout: the shell the Raster style was missing, exported as `./raster`.

`Md3Layout` is MD3 chrome by name and by measure — rail width, row height and active marker are all
MD3 decisions — so an app on the Raster style had no shell it could inherit. `RasterLayout` is that
shell: rail, header and page frame at Raster's measure, style-neutral props, and the same
render-from-the-first-frame contract as the rest of the kit (a shell held back until `onMounted` is a
shell the server never sends, which hydrates as a markup mismatch).

A new public export is a minor bump: `@simsustech/quasar-components@0.13.x` consumers keep working,
and a consumer opting into Raster imports `RasterLayout` from `@simsustech/quasar-components/raster`.
