<script setup>
/**
 * Action progress: linear bar or circular dial, driven by a single
 * rAF loop. Completion reports back to Lua via the store; cancel
 * (X keybind) flashes the danger state before closing.
 */
import { ref, computed, watch, onBeforeUnmount } from 'vue'
import { X } from 'lucide-vue-next'
import { useNotifyStore } from '../../stores/notify'

const notify = useNotifyStore()

const percent = ref(0)
let frame = null

const RADIUS = 26
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

const progress = computed(() => notify.progress)

const tick = () => {
  const state = notify.progress
  if (!state) return
  const elapsed = Date.now() - state.startedAt
  percent.value = Math.min(100, (elapsed / state.duration) * 100)
  if (percent.value >= 100) {
    notify.finishProgress(false)
    return
  }
  frame = requestAnimationFrame(tick)
}

watch(
  progress,
  (state) => {
    if (frame) cancelAnimationFrame(frame)
    if (state && !state.cancelled) {
      percent.value = 0
      frame = requestAnimationFrame(tick)
    }
  },
  { immediate: true },
)

onBeforeUnmount(() => frame && cancelAnimationFrame(frame))
</script>

<template>
  <Transition name="rise">
    <div v-if="progress" class="prog" :class="{ 'prog--cancelled': progress.cancelled }">
      <!-- Circular -->
      <div v-if="progress.style === 'circular'" class="prog__dial glass glass--accent">
        <svg viewBox="0 0 60 60">
          <circle class="prog__track" cx="30" cy="30" :r="RADIUS" />
          <circle
            class="prog__arc"
            cx="30"
            cy="30"
            :r="RADIUS"
            :stroke-dasharray="CIRCUMFERENCE"
            :stroke-dashoffset="CIRCUMFERENCE * (1 - percent / 100)"
          />
        </svg>
        <span class="prog__pct">{{ Math.floor(percent) }}<small>%</small></span>
        <span class="prog__label prog__label--under">{{ progress.label }}</span>
      </div>

      <!-- Linear -->
      <div v-else class="prog__bar glass glass--accent">
        <div class="prog__bar-head">
          <span class="prog__label">{{ progress.label }}</span>
          <span v-if="progress.canCancel" class="prog__cancel"><X />Cancel</span>
        </div>
        <div class="prog__bar-track">
          <div class="prog__bar-fill" :style="{ transform: `scaleX(${percent / 100})` }" />
        </div>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.prog {
  display: flex;
  justify-content: center;
  pointer-events: none;
}

.prog--cancelled {
  --primary: var(--danger);
  --primary-rgb: 255, 70, 85;
}

/* ── linear ── */
.prog__bar {
  width: 20rem;
  padding: 0.55rem 0.75rem 0.7rem;
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
}

.prog__bar-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.prog__label {
  font-size: 0.74rem;
  font-weight: 700;
  letter-spacing: 0.03em;
}

.prog__cancel {
  display: inline-flex;
  align-items: center;
  gap: 0.2rem;
  font-size: 0.62rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--text-muted);
}

.prog__cancel svg {
  width: 0.7rem;
  height: 0.7rem;
}

.prog__bar-track {
  height: 6px;
  border-radius: 999px;
  background: var(--glass-light);
  overflow: hidden;
}

.prog__bar-fill {
  height: 100%;
  border-radius: 999px;
  transform-origin: left;
  background: linear-gradient(90deg, var(--primary-dark), var(--primary));
  box-shadow: 0 0 12px rgba(var(--primary-rgb), 0.6);
  will-change: transform;
}

/* ── circular ── */
.prog__dial {
  position: relative;
  width: 5.4rem;
  height: 5.4rem;
  border-radius: 999px;
  display: grid;
  place-items: center;
}

.prog__dial::before {
  border-radius: 999px;
}

.prog__dial svg {
  position: absolute;
  inset: 0.3rem;
  transform: rotate(-90deg);
}

.prog__track {
  fill: none;
  stroke: var(--glass-light);
  stroke-width: 4;
}

.prog__arc {
  fill: none;
  stroke: var(--primary);
  stroke-width: 4;
  stroke-linecap: round;
  filter: drop-shadow(0 0 6px rgba(var(--primary-rgb), 0.7));
}

.prog__pct {
  font-size: 1.05rem;
  font-weight: 900;
}

.prog__pct small {
  font-size: 0.6rem;
  color: var(--text-secondary);
}

.prog__label--under {
  position: absolute;
  top: calc(100% + 0.4rem);
  white-space: nowrap;
  font-size: 0.68rem;
  color: var(--text-secondary);
}
</style>
