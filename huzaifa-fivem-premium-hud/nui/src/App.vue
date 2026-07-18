<script setup>
/**
 * Application root: initializes settings (theme + persistence) and
 * renders the screen-anchored HUD layout.
 */
import { onMounted } from 'vue'
import { useSettingsStore } from './stores/settings'
import HudRoot from './layouts/HudRoot.vue'

const settings = useSettingsStore()
onMounted(() => settings.init())
</script>

<template>
  <HudRoot />
</template>
