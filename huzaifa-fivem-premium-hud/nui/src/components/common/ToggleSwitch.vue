<script setup>
/** Themed on/off switch used across the settings panel. */
const props = defineProps({
  modelValue: { type: Boolean, required: true },
  label: { type: String, required: true },
})
const emit = defineEmits(['update:modelValue'])
</script>

<template>
  <label class="toggle">
    <span class="toggle__label">{{ label }}</span>
    <button
      type="button"
      role="switch"
      :aria-checked="modelValue"
      class="toggle__track"
      :class="{ 'toggle__track--on': modelValue }"
      @click="emit('update:modelValue', !props.modelValue)"
    >
      <span class="toggle__thumb" />
    </button>
  </label>
</template>

<style scoped>
.toggle {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.toggle__label {
  font-size: 0.76rem;
  font-weight: 600;
  color: var(--text-secondary);
}

.toggle__track {
  position: relative;
  width: 2.3rem;
  height: 1.25rem;
  border-radius: 999px;
  border: 1px solid var(--border);
  background: var(--glass-light);
  cursor: pointer;
  transition: background-color 0.25s ease, border-color 0.25s ease;
}

.toggle__track--on {
  background: rgba(var(--primary-rgb), 0.45);
  border-color: rgba(var(--primary-rgb), 0.7);
}

.toggle__thumb {
  position: absolute;
  top: 50%;
  left: 2px;
  width: 0.95rem;
  height: 0.95rem;
  border-radius: 999px;
  background: var(--text);
  transform: translateY(-50%);
  transition: transform 0.25s cubic-bezier(0.34, 1.4, 0.64, 1);
}

.toggle__track--on .toggle__thumb {
  transform: translate(1.05rem, -50%);
  background: var(--primary-light);
  box-shadow: 0 0 8px rgba(var(--primary-rgb), 0.8);
}
</style>
