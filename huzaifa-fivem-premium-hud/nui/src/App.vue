<script setup>
/**
 * Application root: initializes settings (theme + persistence) and
 * renders the screen-anchored HUD layout.
 */
import { onMounted } from 'vue'
import { useSettingsStore } from './stores/settings'
import { usePlayerStore } from './stores/player'
import { useChatStore } from './stores/chat'
import { useWorldStore } from './stores/world'
import { useVehicleStore } from './stores/vehicle'
import { useStatusStore } from './stores/status'
import { useNotifyStore } from './stores/notify'
import { useUiStore } from './stores/ui'
import HudRoot from './layouts/HudRoot.vue'

const settings = useSettingsStore()
const player = usePlayerStore()
const chat = useChatStore()
const world = useWorldStore()
const vehicle = useVehicleStore()
const status = useStatusStore()
const notify = useNotifyStore()
const ui = useUiStore()
onMounted(() => {
  notify.init()
  ui.init()
  settings.init()
  player.init()
  chat.init()
  world.init()
  vehicle.init()
  status.init()
})
</script>

<template>
  <HudRoot />
</template>
