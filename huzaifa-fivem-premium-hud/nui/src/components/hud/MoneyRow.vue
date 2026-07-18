<script setup>
/**
 * One account line in the player info panel: icon, label, rolling
 * amount, and a green/red flash pulse when the balance moves.
 */
import { computed, ref, watch } from 'vue'
import { useTween } from '../../composables/useTween'
import { formatMoney } from '../../utils/format'

const props = defineProps({
  label: { type: String, required: true },
  amount: { type: Number, required: true },
  flash: { type: Object, default: null }, // { dir, stamp }
  prefix: { type: String, default: '$' },
})

const display = useTween(() => props.amount, 700)
const text = computed(() =>
  props.prefix === '$' ? formatMoney(display.value) : `${formatMoney(display.value).slice(1)}`,
)

// Re-trigger the flash class every time the stamp changes
const flashClass = ref('')
let timer = null
watch(
  () => props.flash?.stamp,
  () => {
    if (!props.flash) return
    flashClass.value = ''
    requestAnimationFrame(() => {
      flashClass.value = props.flash.dir === 'up' ? 'money-row--up' : 'money-row--down'
      clearTimeout(timer)
      timer = setTimeout(() => (flashClass.value = ''), 900)
    })
  },
)
</script>

<template>
  <div class="money-row" :class="flashClass">
    <span class="money-row__label">
      <slot name="icon" />
      {{ label }}
    </span>
    <span class="money-row__amount">{{ text }}</span>
  </div>
</template>

<style scoped>
.money-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.5rem;
  padding: 0.3rem 0.65rem;
  border-radius: 8px;
  transition: background-color 0.4s ease, box-shadow 0.4s ease;
}

.money-row__label {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.72rem;
  font-weight: 500;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--text-secondary);
}

.money-row__label :deep(svg) {
  width: 0.85rem;
  height: 0.85rem;
  color: var(--primary);
}

.money-row__amount {
  font-size: 0.88rem;
  font-weight: 700;
  color: var(--text);
}

.money-row--up {
  background: color-mix(in srgb, var(--success) 16%, transparent);
  box-shadow: inset 0 0 12px color-mix(in srgb, var(--success) 22%, transparent);
}
.money-row--up .money-row__amount {
  color: var(--success);
}

.money-row--down {
  background: color-mix(in srgb, var(--danger) 16%, transparent);
  box-shadow: inset 0 0 12px color-mix(in srgb, var(--danger) 22%, transparent);
}
.money-row--down .money-row__amount {
  color: var(--danger);
}
</style>
