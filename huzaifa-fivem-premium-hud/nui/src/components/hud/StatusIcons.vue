<script setup>
/**
 * Icon rail beside the minimap: voice (mic + range + radio) always,
 * vehicle chips (seatbelt, engine, fuel, lock) while driving.
 * Each chip lights, pulses or shakes according to its state.
 */
import { computed } from 'vue'
import {
  Mic, MicOff, RadioTower, PhoneCall, Volume1, Volume2, Volume,
  Armchair, Wrench, Fuel, Lock, LockOpen,
} from 'lucide-vue-next'
import { useWorldStore } from '../../stores/world'
import { useVehicleStore } from '../../stores/vehicle'
import { useSettingsStore } from '../../stores/settings'

const world = useWorldStore()
const vehicle = useVehicleStore()
const settings = useSettingsStore()

const voice = computed(() => world.voice)
const rangeLabel = computed(
  () => settings.config.voice.labels[voice.value.range - 1] || 'Normal',
)
const rangeIcon = computed(() => [Volume, Volume1, Volume2][voice.value.range - 1] || Volume1)
</script>

<template>
  <div class="rail">
    <!-- Voice cluster -->
    <div
      v-if="voice.available && settings.moduleEnabled('voice')"
      class="rail__chip glass"
      :class="{ 'rail__chip--talking': voice.talking, 'rail__chip--off': voice.muted }"
      :title="rangeLabel"
    >
      <MicOff v-if="voice.muted" />
      <Mic v-else :class="{ 'anim-glow': voice.talking }" />
      <span class="rail__bars" :data-level="voice.range">
        <i /><i /><i />
      </span>
    </div>

    <div
      v-if="voice.radio"
      class="rail__chip glass"
      :class="{ 'rail__chip--talking': voice.radioTalking }"
      :title="`Radio ${voice.radio}`"
    >
      <RadioTower :class="{ 'anim-glow': voice.radioTalking }" />
      <span class="rail__label">{{ voice.radio }}</span>
    </div>

    <div v-if="voice.call" class="rail__chip glass rail__chip--talking" title="In call">
      <PhoneCall class="anim-pulse" />
    </div>

    <!-- Vehicle cluster -->
    <template v-if="vehicle.active">
      <div
        v-if="vehicle.seatbelt !== null"
        class="rail__chip glass"
        :class="vehicle.seatbelt ? 'rail__chip--ok' : 'rail__chip--alert'"
        title="Seatbelt"
      >
        <Armchair :class="{ 'anim-blink': !vehicle.seatbelt }" />
      </div>

      <div v-if="vehicle.damaged" class="rail__chip glass rail__chip--alert" title="Engine damaged">
        <Wrench class="anim-shake" />
      </div>

      <div v-if="vehicle.lowFuel" class="rail__chip glass rail__chip--warn" title="Low fuel">
        <Fuel class="anim-blink" />
      </div>

      <div class="rail__chip glass" :class="{ 'rail__chip--ok': vehicle.locked }" title="Vehicle lock">
        <Lock v-if="vehicle.locked" />
        <LockOpen v-else />
      </div>
    </template>
  </div>
</template>

<style scoped>
.rail {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.rail__chip {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.42rem 0.5rem;
  border-radius: 12px;
  color: var(--text-secondary);
  transition: color 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
}

.rail__chip svg {
  width: 0.95rem;
  height: 0.95rem;
}

.rail__chip--talking {
  color: var(--primary);
  border-color: rgba(var(--primary-rgb), 0.5);
  box-shadow: 0 0 16px rgba(var(--primary-rgb), 0.35);
}

.rail__chip--off {
  color: var(--danger);
}

.rail__chip--ok {
  color: var(--success);
}

.rail__chip--warn {
  color: var(--warning);
}

.rail__chip--alert {
  color: var(--danger);
  border-color: color-mix(in srgb, var(--danger) 45%, transparent);
}

.rail__label {
  font-size: 0.62rem;
  font-weight: 800;
}

/* Voice range: three ascending bars, lit up to the active range */
.rail__bars {
  display: inline-flex;
  align-items: flex-end;
  gap: 2px;
  height: 0.8rem;
}

.rail__bars i {
  width: 3px;
  border-radius: 999px;
  background: var(--text-muted);
  transition: background-color 0.2s ease;
}

.rail__bars i:nth-child(1) { height: 35%; }
.rail__bars i:nth-child(2) { height: 65%; }
.rail__bars i:nth-child(3) { height: 100%; }

.rail__bars[data-level='1'] i:nth-child(1),
.rail__bars[data-level='2'] i:nth-child(-n + 2),
.rail__bars[data-level='3'] i {
  background: var(--primary);
}
</style>
