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
      @update:model-value="toggleLeftDrawer"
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

    <div
      v-if="!miniState"
      class="fullscreen q-drawer__backdrop gt-sm"
      aria-hidden="true"
      style="position: fixed; inset: 0; background-color: rgba(0, 0, 0, 0.32)"
      @click="toggleLeftDrawer(false)"
    />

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
import { ref, onMounted, watch, computed } from 'vue'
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

// MD3: when the rail is expanded on desktop, the drawer is a modal overlay
// covering the content — show a scrim behind it (Quasar only renders its own
// backdrop below the breakpoint)
// Small screen: toggle leftDrawerOpen, large screen: toggle miniState
// Prevent unresponsiveness with screen changes and drawer opened
watch(
  () => $q.screen.height,
  () => {
    toggleLeftDrawer(false)
    if (!import.meta.env.SSR && $q.screen.gt.sm) {
      miniState.value = true
    } else {
      miniState.value = false
    }
  }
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

onMounted(() => {
  if ($q.screen.gt.sm) {
    toggleMiniState(true)
  }
})
</script>
