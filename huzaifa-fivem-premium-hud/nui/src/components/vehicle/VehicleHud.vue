<script setup>
/**
 * Bottom-center vehicle cluster, visible only in a vehicle:
 * rolling digital speed, RPM bar with redline glow, gear badge,
 * fuel / engine / nitro micro-gauges, cruise + turn indicators.
 */
import { computed } from 'vue'
import {
  ArrowLeft, ArrowRight, Fuel, Wrench, Flame, GaugeCircle, Power,
} from 'lucide-vue-next'
import { useVehicleStore } from '../../stores/vehicle'
import { useSettingsStore } from '../../stores/settings'
import { useTween } from '../../composables/useTween'

const vehicle = useVehicleStore()
const settings = useSettingsStore()

const speed = useTween(() => vehicle.speed, 250)
const digits = computed(() => String(Math.round(speed.value)).padStart(3, '0'))
const unit = computed(() => (settings.config.vehicle.unit === 'mph' ? 'MPH' : 'KM/H'))
const redline = computed(() => vehicle.rpm >= 88)
const accelerating = computed(() => vehicle.rpm >= 55 && !redline.value)

const gauges = computed(() => {
  const list = [
    { id: 'fuel', icon: Fuel, value: vehicle.fuel, tone: vehicle.lowFuel ? 'var(--danger)' : 'var(--primary)' },
    { id: 'engine', icon: Wrench, value: vehicle.engine, tone: vehicle.damaged ? 'var(--danger)' : 'var(--success)' },
  ]
  if (vehicle.nitro != null) {
    list.push({ id: 'nitro', icon: Flame, value: vehicle.nitro, tone: 'var(--info)' })
  }
  return list
})
</script>

<template>
  <div class="veh" :class="{ 'veh--redline': redline, 'veh--accel': accelerating }">
    <!-- Turn indicators + cruise row -->
    <div class="veh__top">
      <ArrowLeft class="veh__blinker" :class="{ 'veh__blinker--on': vehicle.indicatorLeft }" />
      <Transition name="fade">
        <span v-if="vehicle.cruise !== false" class="veh__cruise glass glass--pill">
          <GaugeCircle />CRUISE {{ vehicle.cruise }}
        </span>
      </Transition>
      <ArrowRight class="veh__blinker" :class="{ 'veh__blinker--on': vehicle.indicatorRight }" />
    </div>

    <div class="veh__panel glass glass--accent">
      <!-- Gear -->
      <div class="veh__gear">
        <span class="veh__gear-value">{{ vehicle.gear }}</span>
        <span class="veh__gear-label">GEAR</span>
      </div>

      <!-- Speed -->
      <div class="veh__speed">
        <div class="veh__digits">
          <span
            v-for="(digit, index) in digits"
            :key="index"
            class="veh__digit"
            :class="{ 'veh__digit--dim': digit === '0' && index < digits.length - String(Math.round(speed)).length }"
          >{{ digit }}</span>
        </div>
        <span class="veh__unit">{{ unit }}</span>
      </div>

      <!-- Micro gauges -->
      <div class="veh__gauges">
        <div v-for="gauge in gauges" :key="gauge.id" class="veh__gauge" :title="gauge.id">
          <component :is="gauge.icon" :style="{ color: gauge.tone }" />
          <div class="veh__gauge-track">
            <div
              class="veh__gauge-fill"
              :style="{ width: `${Math.max(0, Math.min(100, gauge.value))}%`, background: gauge.tone }"
            />
          </div>
        </div>
        <Power
          class="veh__engine-dot"
          :style="{ color: vehicle.engineOn ? 'var(--success)' : 'var(--danger)' }"
        />
      </div>

      <!-- RPM strip along the bottom edge -->
      <div class="veh__rpm">
        <div class="veh__rpm-fill" :style="{ transform: `scaleX(${vehicle.rpm / 100})` }" />
        <div class="veh__rpm-redline" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.veh {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.35rem;
  pointer-events: none;
}

.veh__top {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  min-height: 1.5rem;
}

.veh__blinker {
  width: 1.15rem;
  height: 1.15rem;
  color: var(--text-muted);
  opacity: 0.35;
}

.veh__blinker--on {
  color: var(--success);
  opacity: 1;
  animation: blink 0.8s steps(1) infinite;
  filter: drop-shadow(0 0 6px var(--success));
}

.veh__cruise {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.2rem 0.65rem;
  font-size: 0.64rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  color: var(--info);
}

.veh__cruise svg {
  width: 0.8rem;
  height: 0.8rem;
}

.veh__panel {
  position: relative;
  display: flex;
  align-items: center;
  gap: 1.1rem;
  padding: 0.7rem 1.2rem 0.95rem;
  overflow: hidden;
  transition: box-shadow 0.3s ease;
}

.veh--accel .veh__panel {
  box-shadow: var(--shadow), 0 0 32px rgba(var(--primary-rgb), 0.22);
}

.veh--redline .veh__panel {
  box-shadow: var(--shadow), 0 0 36px color-mix(in srgb, var(--danger) 40%, transparent);
}

.veh__gear {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.1rem;
  min-width: 2.6rem;
  padding: 0.3rem 0;
  border-radius: 12px;
  background: rgba(var(--primary-rgb), 0.12);
  border: 1px solid rgba(var(--primary-rgb), 0.35);
}

.veh__gear-value {
  font-size: 1.35rem;
  font-weight: 900;
  line-height: 1;
  color: var(--primary);
}

.veh__gear-label {
  font-size: 0.52rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  color: var(--text-muted);
}

.veh__speed {
  display: flex;
  align-items: baseline;
  gap: 0.4rem;
}

.veh__digits {
  display: flex;
}

.veh__digit {
  width: 1.6rem;
  text-align: center;
  font-size: 2.4rem;
  font-weight: 900;
  line-height: 1;
  letter-spacing: 0.02em;
  text-shadow: 0 0 18px rgba(var(--primary-rgb), 0.35);
}

.veh__digit--dim {
  color: var(--text-muted);
  text-shadow: none;
}

.veh__unit {
  font-size: 0.68rem;
  font-weight: 800;
  letter-spacing: 0.12em;
  color: var(--text-secondary);
}

.veh__gauges {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  min-width: 5.2rem;
}

.veh__gauge {
  display: flex;
  align-items: center;
  gap: 0.4rem;
}

.veh__gauge svg {
  width: 0.8rem;
  height: 0.8rem;
  flex-shrink: 0;
}

.veh__gauge-track {
  flex: 1;
  height: 4px;
  border-radius: 999px;
  background: var(--glass-light);
  overflow: hidden;
}

.veh__gauge-fill {
  height: 100%;
  border-radius: 999px;
  transition: width 0.5s ease, background-color 0.3s ease;
}

.veh__engine-dot {
  position: absolute;
  top: 0.55rem;
  right: 0.65rem;
  width: 0.75rem;
  height: 0.75rem;
}

.veh__rpm {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 5px;
  background: var(--glass-light);
}

.veh__rpm-fill {
  height: 100%;
  transform-origin: left;
  background: linear-gradient(90deg, var(--primary-dark), var(--primary) 70%, var(--danger) 95%);
  transition: transform 0.12s linear;
  will-change: transform;
}

.veh--redline .veh__rpm-fill {
  animation: pulse-soft 0.5s ease-in-out infinite;
}

/* Fixed redline marker at 88% */
.veh__rpm-redline {
  position: absolute;
  left: 88%;
  top: 0;
  bottom: 0;
  width: 2px;
  background: var(--danger);
  box-shadow: 0 0 6px var(--danger);
}
</style>
