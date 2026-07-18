<script setup>
/**
 * Admin developer overlay (/devhud, ace-gated server-side):
 * coordinates, heading, FPS, ping and entity pools at a glance.
 */
import { computed } from 'vue'
import { Bug, Compass, Car, PersonStanding, Package, Wifi, Gauge } from 'lucide-vue-next'
import { useUiStore } from '../../stores/ui'
import { usePlayerStore } from '../../stores/player'
import { useFps } from '../../composables/useFps'

const ui = useUiStore()
const player = usePlayerStore()
const fps = useFps()

const data = computed(() => ui.adminData)
const coords = computed(
  () => `${data.value.x.toFixed(2)}, ${data.value.y.toFixed(2)}, ${data.value.z.toFixed(2)}`,
)
</script>

<template>
  <Transition name="slide-right">
    <aside v-if="ui.adminOpen" class="dev glass">
      <header class="dev__head"><Bug />DEV HUD</header>
      <dl class="dev__list">
        <div class="dev__row">
          <dt>Coords</dt>
          <dd class="dev__mono">{{ coords }}</dd>
        </div>
        <div class="dev__row">
          <dt><Compass />Heading</dt>
          <dd>{{ data.heading }}°</dd>
        </div>
        <div class="dev__row">
          <dt><Gauge />FPS</dt>
          <dd>{{ fps }}</dd>
        </div>
        <div class="dev__row">
          <dt><Wifi />Ping</dt>
          <dd>{{ player.ping }} ms</dd>
        </div>
        <div class="dev__row">
          <dt><Car />Vehicles</dt>
          <dd>{{ data.vehicles }}</dd>
        </div>
        <div class="dev__row">
          <dt><PersonStanding />Peds</dt>
          <dd>{{ data.peds }}</dd>
        </div>
        <div class="dev__row">
          <dt><Package />Objects</dt>
          <dd>{{ data.objects }}</dd>
        </div>
      </dl>
    </aside>
  </Transition>
</template>

<style scoped>
.dev {
  width: 14rem;
  padding: 0.6rem 0.75rem;
  font-size: 0.7rem;
}

.dev__head {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  padding-bottom: 0.4rem;
  margin-bottom: 0.4rem;
  border-bottom: 1px solid var(--border);
  font-size: 0.62rem;
  font-weight: 900;
  letter-spacing: 0.14em;
  color: var(--primary);
}

.dev__head svg {
  width: 0.8rem;
  height: 0.8rem;
}

.dev__list {
  display: flex;
  flex-direction: column;
  gap: 0.28rem;
}

.dev__row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
}

.dev__row dt {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  color: var(--text-muted);
  font-weight: 600;
}

.dev__row dt svg {
  width: 0.7rem;
  height: 0.7rem;
}

.dev__row dd {
  font-weight: 700;
  color: var(--text-secondary);
}

.dev__mono {
  font-size: 0.62rem;
  letter-spacing: -0.01em;
}
</style>
