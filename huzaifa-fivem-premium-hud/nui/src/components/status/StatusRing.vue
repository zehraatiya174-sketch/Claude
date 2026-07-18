<script setup>
/**
 * One circular vital: SVG progress ring + centered icon. The arc
 * animates via stroke-dashoffset transition; critical values pulse.
 */
import { computed } from 'vue'

const props = defineProps({
  value: { type: Number, required: true },
  color: { type: String, required: true },
  icon: { type: [Object, Function], required: true },
  label: { type: String, required: true },
  critical: { type: Number, default: 20 },
})

const RADIUS = 15.5
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

const clamped = computed(() => Math.max(0, Math.min(100, props.value)))
const offset = computed(() => CIRCUMFERENCE * (1 - clamped.value / 100))
const isCritical = computed(() => clamped.value <= props.critical)
</script>

<template>
  <div
    class="ring glass"
    :class="{ 'ring--critical': isCritical }"
    :style="{ '--ring-color': isCritical ? 'var(--danger)' : color }"
    :title="`${label}: ${Math.round(clamped)}%`"
  >
    <svg viewBox="0 0 38 38">
      <circle class="ring__track" cx="19" cy="19" :r="RADIUS" />
      <circle
        class="ring__arc"
        cx="19"
        cy="19"
        :r="RADIUS"
        :stroke-dasharray="CIRCUMFERENCE"
        :stroke-dashoffset="offset"
      />
    </svg>
    <component :is="icon" class="ring__icon" />
  </div>
</template>

<style scoped>
.ring {
  position: relative;
  width: 2.7rem;
  height: 2.7rem;
  border-radius: 999px;
  display: grid;
  place-items: center;
}

.ring::before {
  border-radius: 999px;
}

.ring svg {
  position: absolute;
  inset: 0.18rem;
  transform: rotate(-90deg);
}

.ring__track {
  fill: none;
  stroke: var(--glass-light);
  stroke-width: 3;
}

.ring__arc {
  fill: none;
  stroke: var(--ring-color);
  stroke-width: 3;
  stroke-linecap: round;
  transition: stroke-dashoffset 0.6s cubic-bezier(0.22, 1, 0.36, 1), stroke 0.3s ease;
  filter: drop-shadow(0 0 4px color-mix(in srgb, var(--ring-color) 70%, transparent));
}

.ring__icon {
  width: 1rem;
  height: 1rem;
  color: var(--ring-color);
  transition: color 0.3s ease;
}

.ring--critical {
  animation: pulse-soft 1.1s ease-in-out infinite;
}
</style>
