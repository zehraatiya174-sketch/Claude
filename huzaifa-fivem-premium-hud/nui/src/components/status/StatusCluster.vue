<script setup>
/**
 * Bottom-right vitals row. Ring order comes from config, untracked
 * stats never render, and full stamina/oxygen rings auto-hide per
 * config so the row stays minimal while everything is fine.
 */
import { computed } from 'vue'
import {
  Heart, Shield, Drumstick, Droplet, BrainCircuit, Zap, Wind, Droplets, Thermometer,
} from 'lucide-vue-next'
import { useStatusStore } from '../../stores/status'
import { useSettingsStore } from '../../stores/settings'
import StatusRing from './StatusRing.vue'

const status = useStatusStore()
const settings = useSettingsStore()

/** Visual identity of every supported vital. */
const registry = {
  health:  { icon: Heart, color: 'var(--success)', label: 'Health' },
  armor:   { icon: Shield, color: 'var(--info)', label: 'Armor', critical: -1 },
  food:    { icon: Drumstick, color: '#ffa347', label: 'Hunger' },
  water:   { icon: Droplet, color: '#38bdf8', label: 'Thirst' },
  stress:  { icon: BrainCircuit, color: '#b06bff', label: 'Stress', critical: -1 },
  stamina: { icon: Zap, color: '#fde047', label: 'Stamina', critical: -1 },
  oxygen:  { icon: Wind, color: '#7dd3fc', label: 'Oxygen' },
}

const rings = computed(() => {
  const { order, hideWhenFull } = settings.config.status
  return order
    .filter((id) => registry[id])
    .map((id) => ({ id, value: status[id], ...registry[id] }))
    .filter((ring) => {
      if (ring.value == null) return false
      if (ring.id === 'armor' && ring.value <= 0) return false
      // stress ring appears once there is stress to show
      if (ring.id === 'stress' && ring.value <= 0) return false
      if (hideWhenFull.includes(ring.id) && ring.value >= 100) return false
      return true
    })
})

// Stress inverts: a fuller arc means MORE stress, so tint escalates
const temperature = computed(() =>
  settings.config.status.showTemperature ? status.temperature : null,
)
const bleeding = computed(() =>
  settings.config.status.showBleeding ? status.bleeding : 0,
)
</script>

<template>
  <div class="vitals">
    <Transition name="fade">
      <span v-if="bleeding > 0" class="vitals__flag glass glass--pill" :class="{ 'anim-pulse': bleeding > 1 }">
        <Droplets />{{ bleeding > 1 ? 'Heavy Bleeding' : 'Bleeding' }}
      </span>
    </Transition>
    <div class="vitals__row">
      <span v-if="temperature != null" class="vitals__temp glass glass--pill">
        <Thermometer />{{ Math.round(temperature) }}°
      </span>
      <TransitionGroup name="pop">
        <StatusRing
          v-for="ring in rings"
          :key="ring.id"
          :value="ring.value"
          :color="ring.color"
          :icon="ring.icon"
          :label="ring.label"
          :critical="ring.critical ?? 20"
        />
      </TransitionGroup>
    </div>
  </div>
</template>

<style scoped>
.vitals {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.45rem;
}

.vitals__row {
  display: flex;
  align-items: center;
  gap: 0.4rem;
}

.vitals__flag {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.25rem 0.7rem;
  font-size: 0.66rem;
  font-weight: 800;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: var(--danger);
  border-color: color-mix(in srgb, var(--danger) 45%, transparent);
}

.vitals__flag svg {
  width: 0.8rem;
  height: 0.8rem;
}

.vitals__temp {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.3rem 0.6rem;
  font-size: 0.7rem;
  font-weight: 700;
  color: var(--text-secondary);
}

.vitals__temp svg {
  width: 0.8rem;
  height: 0.8rem;
  color: var(--primary);
}
</style>
