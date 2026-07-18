<script setup>
/**
 * Bottom-left composition around the untouched native GTA minimap.
 * The minimap footprint is reserved with CSS variables
 * (--minimap-w / --minimap-h) so overlays hug it without covering it:
 *
 *   keybind hints
 *   compass strip
 *   location bar
 *   [ native minimap void ]  [ status icon rail ]
 */
import KeybindHints from './KeybindHints.vue'
import CompassStrip from './CompassStrip.vue'
import LocationBar from './LocationBar.vue'
import StatusIcons from './StatusIcons.vue'
import { useSettingsStore } from '../../stores/settings'

const settings = useSettingsStore()
</script>

<template>
  <div class="cluster">
    <KeybindHints v-if="settings.moduleEnabled('keybinds')" class="cluster__binds" />
    <CompassStrip v-if="settings.moduleEnabled('compass')" />
    <LocationBar />
    <div class="cluster__floor">
      <div class="cluster__void" />
      <StatusIcons />
    </div>
  </div>
</template>

<style scoped>
.cluster {
  --minimap-w: 18rem;
  --minimap-h: 11rem;
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  width: var(--minimap-w);
}

.cluster__binds {
  margin-bottom: 0.15rem;
}

.cluster__floor {
  display: flex;
  align-items: flex-start;
  gap: 0.5rem;
}

/* Transparent placeholder exactly where the native minimap draws */
.cluster__void {
  width: var(--minimap-w);
  height: var(--minimap-h);
  flex-shrink: 0;
}
</style>
