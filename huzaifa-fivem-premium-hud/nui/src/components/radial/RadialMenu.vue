<script setup>
/**
 * Premium interaction wheel. Slices are SVG arcs generated from the
 * configured items; selection works by mouse hover, arrow-key
 * rotation, number keys, Enter or click. Releasing the hold key in
 * game confirms the hovered slice (hud:radial:release from Lua).
 */
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import {
  User, Car, Backpack, Smile, Phone, Briefcase, Wrench, Shield, Heart,
  MapPin, Radio, Hand, CircleDot,
} from 'lucide-vue-next'
import { useUiStore } from '../../stores/ui'
import { useSettingsStore } from '../../stores/settings'
import { onNui } from '../../composables/useNui'

const ui = useUiStore()
const settings = useSettingsStore()

/** Icon names allowed in config → Lucide components. */
const iconRegistry = {
  user: User, car: Car, backpack: Backpack, smile: Smile, phone: Phone,
  briefcase: Briefcase, wrench: Wrench, shield: Shield, heart: Heart,
  'map-pin': MapPin, radio: Radio, hand: Hand,
}

const items = computed(() => settings.config.radial.items)
const hovered = ref(0)

const SIZE = 340
const CENTER = SIZE / 2
const OUTER = 160
const INNER = 74
const GAP_DEG = 2

const polar = (radius, angleDeg) => {
  const rad = ((angleDeg - 90) * Math.PI) / 180
  return `${CENTER + radius * Math.cos(rad)} ${CENTER + radius * Math.sin(rad)}`
}

/** Builds one donut-slice path for item `index` of `count`. */
const slicePath = (index, count) => {
  const span = 360 / count
  const start = index * span + GAP_DEG / 2
  const end = (index + 1) * span - GAP_DEG / 2
  const large = span > 180 ? 1 : 0
  return [
    `M ${polar(OUTER, start)}`,
    `A ${OUTER} ${OUTER} 0 ${large} 1 ${polar(OUTER, end)}`,
    `L ${polar(INNER, end)}`,
    `A ${INNER} ${INNER} 0 ${large} 0 ${polar(INNER, start)}`,
    'Z',
  ].join(' ')
}

const sliceCenter = (index, count) => {
  const span = 360 / count
  const mid = index * span + span / 2
  const radius = (OUTER + INNER) / 2
  const [x, y] = polar(radius, mid).split(' ')
  return { x: Number(x), y: Number(y) }
}

const hoveredItem = computed(() => items.value[hovered.value])

const onKey = (event) => {
  if (!ui.radialOpen) return
  const count = items.value.length
  switch (event.key) {
    case 'ArrowRight':
    case 'ArrowDown':
      hovered.value = (hovered.value + 1) % count
      break
    case 'ArrowLeft':
    case 'ArrowUp':
      hovered.value = (hovered.value - 1 + count) % count
      break
    case 'Enter':
      ui.selectRadial(items.value[hovered.value].id)
      break
    case 'Escape':
      ui.closeRadial()
      break
    default: {
      const number = Number(event.key)
      if (number >= 1 && number <= count) ui.selectRadial(items.value[number - 1].id)
    }
  }
}

// Lua fires this when the hold key is released: confirm hovered slice
let offRelease = null
onMounted(() => {
  window.addEventListener('keydown', onKey)
  offRelease = onNui('hud:radial:release', () => {
    if (ui.radialOpen) ui.selectRadial(items.value[hovered.value].id)
  })
})
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKey)
  offRelease?.()
})

watch(
  () => ui.radialOpen,
  (open) => open && (hovered.value = 0),
)
</script>

<template>
  <Transition name="pop">
    <div v-if="ui.radialOpen" class="radial">
      <svg :viewBox="`0 0 ${SIZE} ${SIZE}`" class="radial__wheel">
        <path
          v-for="(item, index) in items"
          :key="item.id"
          class="radial__slice"
          :class="{ 'radial__slice--hover': index === hovered }"
          :d="slicePath(index, items.length)"
          @mouseenter="hovered = index"
          @click="ui.selectRadial(item.id)"
        />
      </svg>

      <!-- Icons overlaid at each slice's centroid -->
      <div
        v-for="(item, index) in items"
        :key="`icon-${item.id}`"
        class="radial__item"
        :class="{ 'radial__item--hover': index === hovered }"
        :style="{
          left: `${(sliceCenter(index, items.length).x / SIZE) * 100}%`,
          top: `${(sliceCenter(index, items.length).y / SIZE) * 100}%`,
        }"
      >
        <component :is="iconRegistry[item.icon] || CircleDot" />
      </div>

      <!-- Hub: hovered label -->
      <div class="radial__hub glass">
        <span class="radial__hub-label">{{ hoveredItem?.label }}</span>
        <span class="radial__hub-hint">↵ select · esc close</span>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.radial {
  position: relative;
  width: 21rem;
  height: 21rem;
  pointer-events: auto;
}

.radial__wheel {
  width: 100%;
  height: 100%;
  filter: drop-shadow(0 12px 40px rgba(0, 0, 0, 0.5));
}

.radial__slice {
  fill: var(--glass);
  stroke: var(--border);
  stroke-width: 1;
  cursor: pointer;
  transition: fill 0.18s ease, transform 0.18s ease;
  transform-origin: center;
}

.radial__slice--hover {
  fill: rgba(var(--primary-rgb), 0.28);
  stroke: rgba(var(--primary-rgb), 0.6);
  transform: scale(1.035);
}

.radial__item {
  position: absolute;
  transform: translate(-50%, -50%);
  pointer-events: none;
  color: var(--text-secondary);
  transition: color 0.18s ease, transform 0.18s ease;
}

.radial__item svg {
  width: 1.35rem;
  height: 1.35rem;
}

.radial__item--hover {
  color: var(--primary);
  transform: translate(-50%, -50%) scale(1.2);
  filter: drop-shadow(0 0 8px rgba(var(--primary-rgb), 0.8));
}

.radial__hub {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  width: 7.6rem;
  height: 7.6rem;
  border-radius: 999px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.25rem;
  text-align: center;
}

.radial__hub::before {
  border-radius: 999px;
}

.radial__hub-label {
  font-size: 0.9rem;
  font-weight: 800;
  letter-spacing: 0.02em;
}

.radial__hub-hint {
  font-size: 0.55rem;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--text-muted);
}
</style>
