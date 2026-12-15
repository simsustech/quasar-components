<template>
  <!-- Raster's frame: a persistent grouped rail, a second column that always has something to say,
       and a hairline between them — not MD3's chrome. It renders from the first frame: a shell held
       back until `onMounted` is a shell the server never sends, so the page arrives with an empty
       body and the client hydrates a markup it has to invent.
       Slots carry the app's knowledge (destinations, the role switch, the context items); the
       layout states only the measure and the behaviour every Raster app shares. -->
  <q-layout view="lHh Lpr lFf">
    <q-header>
      <q-toolbar>
        <!-- The bar's toggle exists at every width: above the rail's breakpoint it expands the
             mini rail, below it the drawer becomes Quasar's own overlay. Its box is 44px because
             the hit-area rule is a target, never the painted box.
             The layout is decided in CSS, not in `$q.screen`: a render that branches on the screen
             renders differently on the server (which has no viewport) than on the client, and every
             route then hydrates a markup the server never sent. -->
        <q-btn
          class="raster-layout__menu"
          flat
          dense
          round
          :aria-label="lang.menu"
          icon="i-mdi-menu"
          @click="toggleRail()"
        />
        <!-- The account, the overflow menu, the route's title: the app's bar content. -->
        <slot name="header-toolbar" />
      </q-toolbar>
    </q-header>

    <!-- The rail rests expanded on a desktop (≥1024px): the grouped rows are the navigation, and an
         icon-only rail that must be opened to recall what a glyph meant is a rail of guesses. 600–1023
         offers the same rail as an overlay; below its breakpoint the drawer is Quasar's own overlay. -->
    <q-drawer
      ref="railRef"
      v-model="railOpen"
      :width="railWidth"
      :mini-width="railMiniWidth"
      :mini="railMini"
      :mini-to-overlay="false"
      show-if-above
      :breakpoint="1023"
      class="raster-layout__rail"
    >
      <template #mini>
        <div class="column fit no-wrap">
          <div class="raster-layout__head">
            <q-btn
              flat
              dense
              round
              size="sm"
              :aria-label="lang.menu"
              icon="i-mdi-menu"
              @click="toggleRail()"
            />
          </div>
          <div class="col overflow-hidden min-h-0">
            <!-- The icon-only projection of the same destinations; a caller that supplies none
                 keeps the toggle alone, which still opens the rail. -->
            <slot name="drawer-mini" />
          </div>
        </div>
      </template>
      <div class="column fit no-wrap">
        <div class="raster-layout__head">
          <q-btn
            flat
            dense
            round
            size="sm"
            :aria-label="lang.close"
            icon="i-mdi-menu-close"
            @click="toggleRail(false)"
          />
          <!-- A brand mark, the account's name, a role switch: whatever sits above the rows. -->
          <slot name="drawer-header" />
        </div>
        <div class="col overflow-hidden min-h-0">
          <!-- The rail body: groups and destinations, 30px rows, the active row marked. -->
          <slot name="drawer" />
        </div>
      </div>
    </q-drawer>

    <!-- The frame's second column: what the person is being asked to decide. It is a column at
         every width — a column that disappears is one nobody learns to read — and below its
         breakpoint Quasar keeps it off-screen until a page opens it as an overlay. The server
         renders it closed and `onMounted` opens it from the real screen, so the two renders agree.
         Raster styles `q-drawer--right`, so the markup stays Quasar's. -->
    <q-drawer
      v-model="contextOpen"
      side="right"
      :width="contextWidth"
      :breakpoint="1024"
      show-if-above
      :aria-label="contextTitle ?? lang.context"
      class="raster-layout__context"
    >
      <div class="column full-height">
        <q-item-label header tag="div" class="q-px-md q-pt-sm q-pb-xs">
          {{ contextTitle ?? lang.context }}
        </q-item-label>
        <!-- The column's body: the back-office queues for staff, the account's own items for a
             customer, or a line saying that nothing needs a decision. -->
        <slot name="context" />
      </div>
    </q-drawer>

    <!-- Declared before the page container, which is the order Quasar's own layouts document.
         `QLayout` counts a footer into its height and `QPage` reads that height for its inline
         `min-height`: a footer after the container registers its height only once the page has
         hydrated, and every route then hydrates to a different height than the server sent. -->
    <q-footer v-if="$slots.footer" class="raster-layout__footer">
      <!-- The phone projection of the rail: the active role's destinations plus More. -->
      <slot name="footer" />
    </q-footer>

    <q-page-container>
      <!-- The page's head band, or the shell's one `h1` where the page has none of its own. -->
      <slot name="heading" />
      <!-- The page itself. The kit does not render `router-view` on the caller's behalf: a layout
           that does binds this package to vue-router and takes the routing decision away from the
           app that owns the routes. -->
      <slot />
    </q-page-container>
  </q-layout>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useQuasar } from 'quasar'
import { onClickOutside } from '@vueuse/core'

import { QDrawer } from 'quasar'
import { useLang } from './lang/index.js'

interface Props {
  /** Expanded rail width; the design's only literal for it (DESIGN.md, Navigation). */
  railWidth?: number
  /** Collapsed rail width: the icon column the bar's toggle leaves behind. */
  railMiniWidth?: number
  /** The right column's width, wide enough for a label and a count on one 30px row. */
  contextWidth?: number
  /** What the second column is called in this app; defaults to the layout's own name for it. */
  contextTitle?: string
}

withDefaults(defineProps<Props>(), {
  railWidth: 232,
  railMiniWidth: 64,
  contextWidth: 320,
  contextTitle: undefined
})

const $q = useQuasar()
const lang = useLang()

const railRef = ref<QDrawer>()
const railOpen = ref(false)
// The rail's resting state is expanded, so the value the server renders is also the value a
// desktop settles on: only `railOpen` changes after mount, and `q-drawer`'s content slot is not
// swapped (a mini switch swaps it, which a hydration pass cannot diff).
const railMini = ref(false)
const contextOpen = ref(false)

const toggleRail = (value?: boolean) => {
  if (!$q.screen.gt.sm) {
    // Below the breakpoint the drawer is a modal overlay: it toggles open and closed.
    railOpen.value = value ?? !railOpen.value
    railMini.value = false
    return
  }
  // At >=sm the rail is always shown; the bar's toggle moves it between the icon column and the
  // expanded modal drawer.
  railOpen.value = true
  if (value === true) railMini.value = false
  else if (value === false) railMini.value = true
  else railMini.value = !railMini.value
}

onClickOutside(railRef, () => {
  // A collapse on any outside click is a trap: the rail collapses only when asked. Below the
  // breakpoint the outside click is Quasar's own overlay dismissal.
  if (!$q.screen.gt.sm) railOpen.value = false
})

onMounted(() => {
  // The rail is present on a desktop from the first frame — collapsed is an overlay rail drawn
  // over a page that reserved nothing, so `mini-to-overlay` stays off — and the second column
  // opens here, from the real screen, because `$q.screen` has no viewport on the server.
  if ($q.screen.gt.sm) {
    railOpen.value = true
    contextOpen.value = true
  }
})
</script>

<style>
/* Geometry, not layering: unocss-preset-quasar orders marginals 2000 < overlay drawer 3000
   (scrim 2999) < menus and dialogs 6000, so an open drawer dims the app bar rather than sitting
   under it. No z-index belongs in this file.

   Every number below is a role from the style rather than a value of its own: the rail's edge and
   the footer's rule are the 1px hairline (`--q-outline-variant`), the rail's ground is one step
   down the surface ramp, the head row is the toolbar's 40px, and the bar's toggle is the 44px
   target. The two widths are props, stated by the caller. */
.raster-layout__rail {
  background: var(--q-surface-container-low, transparent);
  border-right: 1px solid var(--q-outline-variant, transparent);
}
.raster-layout__context {
  background: var(--q-surface-container-low, transparent);
  border-left: 1px solid var(--q-outline-variant, transparent);
}
.raster-layout__head {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 40px;
  padding: 0 8px;
  border-bottom: 1px solid var(--q-outline-variant, transparent);
}
.raster-layout__menu,
.raster-layout__head .q-btn {
  min-width: 44px;
  min-height: 44px;
}
.raster-layout__footer {
  border-top: 1px solid var(--q-outline-variant, transparent);
}

/* A touch screen reaches a control with a thumb: every header control is a 44px target there,
   whatever its visual box. */
@media (max-width: 599.98px) {
  .q-header .q-btn {
    min-height: 44px;
    min-width: 44px;
  }
}
</style>
