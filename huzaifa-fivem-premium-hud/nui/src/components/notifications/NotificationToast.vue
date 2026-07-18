<script setup>
/**
 * Single toast: variant icon + accent, optional title, message and a
 * draining progress bar matched to the toast lifetime.
 */
import { computed } from 'vue'
import {
  CircleCheck, TriangleAlert, CircleX, Info, Ambulance, ShieldHalf, Crown,
} from 'lucide-vue-next'

const props = defineProps({
  toast: { type: Object, required: true },
})

const emit = defineEmits(['dismiss'])

/** Variant registry: icon + accent per notification type. */
const variants = {
  success: { icon: CircleCheck, color: 'var(--success)' },
  warning: { icon: TriangleAlert, color: 'var(--warning)' },
  error:   { icon: CircleX, color: 'var(--danger)' },
  info:    { icon: Info, color: 'var(--info)' },
  ems:     { icon: Ambulance, color: '#ff6b81' },
  police:  { icon: ShieldHalf, color: '#4da3ff' },
  admin:   { icon: Crown, color: 'var(--primary)' },
}

const variant = computed(() => variants[props.toast.type] || variants.info)
</script>

<template>
  <div
    class="toast glass accent-edge"
    :style="{ '--edge-color': variant.color, '--toast-life': `${toast.duration || 5000}ms` }"
    @click="emit('dismiss', toast.id)"
  >
    <component :is="variant.icon" class="toast__icon" :style="{ color: variant.color }" />
    <div class="toast__body">
      <span v-if="toast.title" class="toast__title">{{ toast.title }}</span>
      <span class="toast__message">{{ toast.message }}</span>
    </div>
    <div class="toast__life" :style="{ background: variant.color }" />
  </div>
</template>

<style scoped>
.toast {
  position: relative;
  display: flex;
  align-items: flex-start;
  gap: 0.55rem;
  width: 17rem;
  padding: 0.6rem 0.75rem 0.7rem 0.95rem;
  cursor: pointer;
  overflow: hidden;
  transition: transform 0.2s ease;
}

.toast:hover {
  transform: translateX(-3px);
}

.toast__icon {
  width: 1.05rem;
  height: 1.05rem;
  flex-shrink: 0;
  margin-top: 0.1rem;
  filter: drop-shadow(0 0 6px currentColor);
}

.toast__body {
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
  min-width: 0;
}

.toast__title {
  font-size: 0.74rem;
  font-weight: 800;
  letter-spacing: 0.03em;
}

.toast__message {
  font-size: 0.74rem;
  line-height: 1.35;
  color: var(--text-secondary);
  overflow-wrap: anywhere;
}

/* Lifetime bar drains linearly over the toast duration */
.toast__life {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 2px;
  transform-origin: left;
  animation: toast-drain var(--toast-life) linear forwards;
}

@keyframes toast-drain {
  from { transform: scaleX(1); }
  to   { transform: scaleX(0); }
}
</style>
