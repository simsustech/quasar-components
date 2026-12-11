<template>
  <div>
    <q-btn
      v-if="busEmits.add && type === 'add'"
      id="fabAdd"
      :aria-label="addLabel"
      :class="{
        'gt-sm': true,
        animated: !!seekAttention,
        'animated-tada': !!seekAttention,
        'animated-infinite': !!seekAttention,
        '!bg-$light-primary-container': true,
        'dark:!bg-$dark-primary-container': true,
        'text-$light-on-primary-container': true,
        'dark:text-$dark-on-primary-container': true
      }"
      fab
      :icon="addIcon"
      :disable="disable"
      @click="bus.emit(busEmits.add)"
    />
    <q-btn
      v-if="busEmits.edit && type === 'edit'"
      id="fabEdit"
      :class="{
        'gt-sm': true,
        animated: !!seekAttention,
        'animated-tada': !!seekAttention,
        'animated-infinite': !!seekAttention,
        '!bg-$light-primary-container': true,
        'dark:!bg-$dark-primary-container': true,
        'text-$light-on-primary-container': true,
        'dark:text-$dark-on-primary-container': true
      }"
      fab
      :icon="editIcon"
      :disable="disable"
      :rounded="rounded"
      @click="bus.emit(busEmits.edit)"
    />
  </div>
  <q-page-sticky position="bottom-right" :offset="[18, 18]">
    <!-- Both placements render and a breakpoint class hides one of them, so the phone pair carries
         its own ids and the add button its label: a consumer's locator and its assistive name both
         hang off them. -->
    <q-btn
      v-if="busEmits.add && type === 'add'"
      id="fabAddSticky"
      :aria-label="addLabel"
      :class="{
        'lt-md': true,
        animated: !!seekAttention,
        'animated-tada': !!seekAttention,
        'animated-infinite': !!seekAttention
      }"
      fab
      :icon="addIcon"
      :disable="disable"
      :rounded="rounded"
      @click="bus.emit(busEmits.add)"
    />
    <q-btn
      v-if="busEmits.edit && type === 'edit'"
      id="fabEditSticky"
      :class="{
        'lt-md': true,
        animated: !!seekAttention,
        'animated-tada': !!seekAttention,
        'animated-infinite': !!seekAttention
      }"
      fab
      :icon="editIcon"
      :disable="disable"
      @click="bus.emit(busEmits.edit)"
    />
  </q-page-sticky>
</template>

<script lang="ts" setup>
import { EventBus } from 'quasar'
import { inject, toRefs } from 'vue'

interface Props {
  addLabel?: string
  type?: 'add' | 'edit'
  /** Accepted for compatibility; both placements render and the breakpoint classes choose. */
  showSticky?: boolean
  seekAttention?: boolean
  disable?: boolean
  rounded?: boolean
  busEmits: {
    add?: string
    edit?: string
  }
  icons?: {
    add: string
    edit: string
  }
}
const props = defineProps<Props>()

const { type, icons, rounded = false } = toRefs(props)

if (!type.value) type.value = 'add'

const bus = inject<EventBus>('bus')
if (!bus)
  throw new Error(
    'Event bus not initialized (https://quasar.dev/quasar-utils/event-bus-util)'
  )

const addIcon = icons.value?.add ?? 'add'
const editIcon = icons.value?.edit ?? 'edit'
</script>
