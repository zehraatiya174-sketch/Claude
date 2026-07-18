<script setup>
/**
 * Sliding compass ribbon. A single tick track is translated by the
 * player heading (transform only — no repaint), with the active
 * cardinal glowing under the fixed center needle.
 */
import { computed } from 'vue'
import { useWorldStore } from '../../stores/world'

const world = useWorldStore()

// Ticks every 45° over three revolutions so the ribbon can wrap
// seamlessly around 0°/360° without ever running off the edge.
const cardinals = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']
const ticks = computed(() => {
  const list = []
  for (let revolution = -1; revolution <= 1; revolution += 1) {
    cardinals.forEach((label, index) => {
      list.push({ label, degrees: revolution * 360 + index * 45 })
    })
  }
  return list
})

// 1 degree = 0.055rem of ribbon travel
const REM_PER_DEG = 0.055
const offset = computed(() => `${-world.location.degrees * REM_PER_DEG}rem`)
</script>

<template>
  <div class="compass glass glass--pill">
    <div class="compass__window">
      <div class="compass__track" :style="{ transform: `translateX(${offset})` }">
        <span
          v-for="tick in ticks"
          :key="tick.degrees"
          class="compass__tick"
          :class="{ 'compass__tick--active': tick.label === world.location.heading }"
          :style="{ left: `calc(50% + ${tick.degrees * REM_PER_DEG}rem)` }"
        >
          {{ tick.label }}
        </span>
      </div>
      <span class="compass__needle" />
    </div>
    <span class="compass__degrees">{{ world.location.degrees }}°</span>
  </div>
</template>

<style scoped>
.compass {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.3rem 0.75rem;
  width: 100%;
}

.compass__window {
  position: relative;
  flex: 1;
  height: 1.3rem;
  overflow: hidden;
  mask-image: linear-gradient(to right, transparent, black 22%, black 78%, transparent);
}

.compass__track {
  position: absolute;
  inset: 0;
  transition: transform 0.25s linear;
  will-change: transform;
}

.compass__tick {
  position: absolute;
  top: 50%;
  transform: translate(-50%, -50%);
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: var(--text-muted);
  transition: color 0.2s ease;
}

.compass__tick--active {
  color: var(--primary);
  text-shadow: 0 0 8px rgba(var(--primary-rgb), 0.8);
}

.compass__needle {
  position: absolute;
  left: 50%;
  top: 0;
  width: 2px;
  height: 100%;
  transform: translateX(-50%);
  background: linear-gradient(to bottom, var(--primary), transparent);
  border-radius: 999px;
}

.compass__degrees {
  min-width: 2.2rem;
  text-align: right;
  font-size: 0.7rem;
  font-weight: 700;
  color: var(--text-secondary);
}
</style>
