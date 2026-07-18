<script setup>
/**
 * Application root: initializes settings (theme + persistence) and
 * renders the screen-anchored HUD layout.
 */
import { onMounted } from 'vue'
import { useSettingsStore } from './stores/settings'
import { usePlayerStore } from './stores/player'
import HudRoot from './layouts/HudRoot.vue'

const settings = useSettingsStore()
const player = usePlayerStore()
onMounted(() => {
  settings.init()
  player.init()
})
</script>

<template>
  <HudRoot />
</template>
