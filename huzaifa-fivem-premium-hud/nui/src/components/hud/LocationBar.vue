<script setup>
/**
 * Street / district / postal / weather readout that sits directly
 * above the native minimap.
 */
import { computed } from 'vue'
import { MapPin, Milestone, CloudSun } from 'lucide-vue-next'
import { useWorldStore } from '../../stores/world'

const world = useWorldStore()
const location = computed(() => world.location)
</script>

<template>
  <div class="loc glass">
    <div class="loc__main">
      <MapPin class="loc__pin glow-primary" />
      <div class="loc__streets">
        <span class="loc__street">{{ location.street }}</span>
        <span class="loc__zone">
          {{ location.zone }}<template v-if="location.crossing"> · {{ location.crossing }}</template>
        </span>
      </div>
    </div>
    <div class="loc__side">
      <span v-if="location.postal" class="loc__chip"><Milestone />{{ location.postal }}</span>
      <span class="loc__chip"><CloudSun />{{ location.weather }}</span>
    </div>
  </div>
</template>

<style scoped>
.loc {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  width: 100%;
  padding: 0.45rem 0.7rem;
}

.loc__main {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  min-width: 0;
}

.loc__pin {
  width: 1.05rem;
  height: 1.05rem;
  flex-shrink: 0;
}

.loc__streets {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.loc__street {
  font-size: 0.82rem;
  font-weight: 800;
  letter-spacing: 0.01em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.loc__zone {
  font-size: 0.66rem;
  font-weight: 600;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: var(--text-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.loc__side {
  display: flex;
  gap: 0.35rem;
  flex-shrink: 0;
}

.loc__chip {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  padding: 0.22rem 0.5rem;
  border-radius: 999px;
  background: var(--glass-light);
  border: 1px solid var(--border);
  font-size: 0.66rem;
  font-weight: 700;
  color: var(--text-secondary);
}

.loc__chip svg {
  width: 0.75rem;
  height: 0.75rem;
  color: var(--primary);
}
</style>
