<script setup>
/**
 * Application root: initializes settings (theme + persistence) and
 * renders the screen-anchored HUD layout.
 */
import { onMounted } from 'vue'
import { useSettingsStore } from './stores/settings'
import { usePlayerStore } from './stores/player'
import { useChatStore } from './stores/chat'
import HudRoot from './layouts/HudRoot.vue'

const settings = useSettingsStore()
const player = usePlayerStore()
const chat = useChatStore()
onMounted(() => {
  settings.init()
  player.init()
  chat.init()
})
</script>

<template>
  <HudRoot />
</template>
