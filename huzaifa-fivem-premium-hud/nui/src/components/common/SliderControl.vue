<script setup>
/** Themed range slider with live value readout. */
const props = defineProps({
  modelValue: { type: Number, required: true },
  label: { type: String, required: true },
  min: { type: Number, required: true },
  max: { type: Number, required: true },
  step: { type: Number, default: 1 },
  suffix: { type: String, default: '' },
})
const emit = defineEmits(['update:modelValue'])

const onInput = (event) => emit('update:modelValue', Number(event.target.value))
</script>

<template>
  <label class="slider">
    <span class="slider__head">
      <span class="slider__label">{{ label }}</span>
      <span class="slider__value">{{ modelValue }}{{ suffix }}</span>
    </span>
    <input
      type="range"
      :min="min"
      :max="max"
      :step="step"
      :value="props.modelValue"
      @input="onInput"
    />
  </label>
</template>

<style scoped>
.slider {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.slider__head {
  display: flex;
  justify-content: space-between;
}

.slider__label {
  font-size: 0.76rem;
  font-weight: 600;
  color: var(--text-secondary);
}

.slider__value {
  font-size: 0.72rem;
  font-weight: 800;
  color: var(--primary);
}

input[type='range'] {
  appearance: none;
  -webkit-appearance: none;
  height: 4px;
  border-radius: 999px;
  background: var(--glass-light);
  outline: none;
  cursor: pointer;
}

input[type='range']::-webkit-slider-thumb {
  appearance: none;
  -webkit-appearance: none;
  width: 0.9rem;
  height: 0.9rem;
  border-radius: 999px;
  background: var(--primary);
  box-shadow: 0 0 10px rgba(var(--primary-rgb), 0.7);
  transition: transform 0.15s ease;
}

input[type='range']::-webkit-slider-thumb:hover {
  transform: scale(1.15);
}
</style>
