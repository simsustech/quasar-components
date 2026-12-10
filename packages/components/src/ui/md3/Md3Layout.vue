<template>
  <!-- Rendered unconditionally. A layout behind `v-if="ready"` (a flag an app sets from
       `onMounted`) is a layout the server never sends: the document arrives with an empty body and
       the client hydrates a markup it has to invent, which every component reading `$q.screen`
       reports as a mismatch. `ready` stays declared for callers and is ignored. -->
  <q-layout view="lHh Lpr lFf">
    <q-header>
      <q-toolbar>
        <!-- The breakpoint is CSS, not `$q.screen`: a render that reads the screen renders
             differently on the server (which has no viewport) than at hydration. -->
        <q-btn
          v-if="!miniState"
          class="lt-sm"
          flat
          dense
          round
          aria-label="Menu"
          icon="i-mdi-menu"
          @click="toggleLeftDrawer()"
        >
        </q-btn>
        <slot name="header-toolbar" />
      </q-toolbar>
    </q-header>

    <q-drawer
      ref="drawerRef"
      class="!pt-0"
      :model-value="leftDrawerOpen"
      :width="360"
      :mini-width="80"
      :mini="miniState"
      mini-to-overlay
      show-if-above
      :bordered="miniState"
      @hide="onDrawerHide"
      @update:model-value="onDrawerModel"
    >
      <template #mini>
        <div
          :class="{
            column: true,
            'items-center': miniState,
            'pr-0': true
          }"
        >
          <div class="h-50px flex items-center justify-center">
            <q-btn
              flat
              dense
              round
              aria-label="Menu"
              icon="i-mdi-menu"
              @click="toggleLeftDrawer()"
            />
          </div>
          <div id="fabs" class="q-mb-md min-h-56px">
            <slot name="fabs" :show-sticky="false" />
          </div>

          <slot name="drawer-mini-navigation" />
        </div>
      </template>
      <div class="column fit no-wrap">
        <div
          class="row items-center no-wrap flex-none overflow-hidden min-w-0 q-px-sm min-h-48px"
        >
          <q-btn
            flat
            dense
            round
            size="sm"
            aria-label="Close"
            icon="i-mdi-menu-close"
            @click="toggleLeftDrawer(false)"
          />
          <slot name="drawer-header" />
        </div>
        <div class="col overflow-hidden min-h-0">
          <slot name="drawer" />
        </div>
      </div>
    </q-drawer>

    <!--
      The desktop rail closes with its own controls; there is no scrim here on purpose. A
      hand-written `q-drawer__backdrop` was mounted at >=sm whenever the rail was expanded: it
      borrowed Quasar's reserved class, so `.q-drawer__backdrop` resolved to two elements (the
      strict-mode failure at 375px), and being a fixed overlay with no z-index it covered the app
      bar on desktop — the opposite of ADR 0007 as amended, where the dimming scrim belongs to the
      *overlay* drawer, whose z-index is 2999 against the header's 2000.
    -->

    <q-footer class="h-80px lt-md">
      <slot name="footer" />
    </q-footer>

    <q-page-container>
      <slot name="heading" />
      <router-view />
      <slot name="fabs" :show-sticky="true" />
    </q-page-container>
  </q-layout>
</template>

<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import { useQuasar } from 'quasar'

import { QDrawer } from 'quasar'
import { onClickOutside } from '@vueuse/core'

interface Props {
  /** Deprecated and ignored: the layout renders from the first frame so SSR and the client agree. */
  ready?: boolean
}

withDefaults(defineProps<Props>(), {
  ready: true
})

const $q = useQuasar()
// QDrawer forwards `class` to `.q-drawer__content` (QDrawer.js:765), which is
// the element Quasar pads down by the header height. It is always on top here
// (`mini-to-overlay` plus this component's own `<q-header>`), so the pad is
// never wanted: it is what pushed the close button down the drawer.
const drawerRef = ref<QDrawer>()
const leftDrawerOpen = ref(false)
const miniState = ref(false)

// The rail's *default* is a desktop decision, and it cannot be taken at `setup` or `onMounted`:
// Quasar's `Screen` holds `0x0` until `$q.onSSRHydrated()`, which the root wrapper fires after its
// own mount — a child's `onMounted` always runs first (measured in a stock Quasar CLI SSR app:
// setup 0 0, onMounted 0 0 gt.sm false, one second later 1440 true). Reading it there is how the
// rail ended up expanded on every desktop start.
//
// This is the single owner of `leftDrawerOpen`/`miniState` across a screen change: the first
// measured width initialises the rail (docked and collapsed on a desktop, closed overlay on a
// phone) and a later breakpoint crossing re-applies the same rule. A click that expands the rail
// survives a resize within the same side of the breakpoint, which the old `$q.screen.height`
// watcher did not.
let railInitialised = false
let railMobile = true
watch(
  () => $q.screen.width,
  () => {
    const width = $q.screen.width
    if (width === 0) return // not measured yet: Quasar's SSR placeholder
    const mobile = $q.screen.lt.sm
    if (railInitialised && mobile === railMobile) return
    railInitialised = true
    railMobile = mobile
    if (mobile) {
      leftDrawerOpen.value = false
      miniState.value = false
      return
    }
    leftDrawerOpen.value = true
    miniState.value = true
  },
  { immediate: true }
)

const toggleLeftDrawer = (val?: boolean) => {
  if (!$q.screen.gt.sm) {
    // Mobile: the drawer is a modal overlay; toggle it open/closed
    leftDrawerOpen.value = val ?? !leftDrawerOpen.value
    miniState.value = false
    return
  }
  // Desktop: the rail is always shown; the menu/close button toggles
  // between the collapsed rail and the expanded modal drawer
  leftDrawerOpen.value = true
  if (val === true) {
    miniState.value = false
  } else if (val === false) {
    miniState.value = true
  } else {
    miniState.value = !miniState.value
  }
}

// QDrawer emits `update:model-value` on its own show/hide cycle (and when `show-if-above` forces
// showing). Routing that into `toggleLeftDrawer` let the drawer's own event rewrite `miniState`
// — the rail collapsed by the default watcher was expanded again a tick later.
const onDrawerModel = (val: boolean) => {
  leftDrawerOpen.value = val
}

const toggleMiniState = (val?: boolean) => {
  if ($q.screen.gt.sm) {
    leftDrawerOpen.value = true
    miniState.value = val ?? !miniState.value
  }
}

const onDrawerHide = () => {
  if (!import.meta.env.SSR && $q.screen.gt.sm) {
    miniState.value = true
    leftDrawerOpen.value = true
  }
}
onClickOutside(drawerRef, () => toggleMiniState(true))
</script>
