<script setup>
/**
 * Top-right player information panel: server identity, player ID,
 * online count, clock, date, animated money accounts, ping and FPS.
 */
import { computed } from 'vue'
import {
  Users, Clock3, CalendarDays, Wallet, Landmark, Bitcoin, Wifi, Gauge, Hash,
} from 'lucide-vue-next'
import { useSettingsStore } from '../../stores/settings'
import { usePlayerStore } from '../../stores/player'
import { useClock } from '../../composables/useClock'
import { useFps } from '../../composables/useFps'
import MoneyRow from './MoneyRow.vue'

const settings = useSettingsStore()
const player = usePlayerStore()
const { time, date } = useClock()
const fps = useFps()

const server = computed(() => settings.config.server)
const logoSrc = computed(() =>
  /^https?:/.test(server.value.logo) ? server.value.logo : `./${server.value.logo}`,
)
const pingTone = computed(() =>
  player.ping > 120 ? 'var(--danger)' : player.ping > 60 ? 'var(--warning)' : 'var(--success)',
)
</script>

<template>
  <aside class="info glass glass--accent">
    <header class="info__head">
      <img class="info__logo anim-float" :src="logoSrc" alt="" />
      <div class="info__identity">
        <span class="info__name gradient-text">{{ server.name }}</span>
        <span class="info__meta">
          <Hash class="info__meta-icon" />{{ player.playerId }}
          <span class="info__dot" />
          <Users class="info__meta-icon" />{{ player.players }}/{{ server.maxPlayers }}
        </span>
      </div>
    </header>

    <div class="info__row info__row--clock">
      <span class="info__chip"><Clock3 />{{ time }}</span>
      <span class="info__chip"><CalendarDays />{{ date }}</span>
    </div>

    <div class="info__money">
      <MoneyRow label="Cash" :amount="player.money.cash" :flash="player.flashes.cash">
        <template #icon><Wallet /></template>
      </MoneyRow>
      <MoneyRow label="Bank" :amount="player.money.bank" :flash="player.flashes.bank">
        <template #icon><Landmark /></template>
      </MoneyRow>
      <MoneyRow
        v-if="player.money.crypto != null"
        label="Crypto"
        :amount="player.money.crypto"
        :flash="player.flashes.crypto"
      >
        <template #icon><Bitcoin /></template>
      </MoneyRow>
    </div>

    <footer class="info__foot">
      <span class="info__chip"><Wifi :style="{ color: pingTone }" />{{ player.ping }} ms</span>
      <span class="info__chip"><Gauge />{{ fps }} fps</span>
    </footer>
  </aside>
</template>

<style scoped>
.info {
  width: 15.5rem;
  padding: 0.85rem 0.9rem;
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  pointer-events: none;
}

.info__head {
  display: flex;
  align-items: center;
  gap: 0.65rem;
}

.info__logo {
  width: 2.4rem;
  height: 2.4rem;
  filter: drop-shadow(0 0 10px rgba(var(--primary-rgb), 0.45));
}

.info__identity {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  min-width: 0;
}

.info__name {
  font-size: 0.95rem;
  font-weight: 800;
  letter-spacing: 0.02em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.info__meta {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  font-size: 0.7rem;
  font-weight: 600;
  color: var(--text-secondary);
}

.info__meta-icon {
  width: 0.7rem;
  height: 0.7rem;
  color: var(--primary);
}

.info__dot {
  width: 3px;
  height: 3px;
  border-radius: 999px;
  background: var(--text-muted);
  margin: 0 0.15rem;
}

.info__row,
.info__foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

.info__chip {
  flex: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.35rem;
  padding: 0.3rem 0.5rem;
  border-radius: 8px;
  background: var(--glass-light);
  border: 1px solid var(--border);
  font-size: 0.72rem;
  font-weight: 600;
  color: var(--text-secondary);
  white-space: nowrap;
}

.info__chip svg {
  width: 0.8rem;
  height: 0.8rem;
  color: var(--primary);
}

.info__money {
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
  padding: 0.25rem 0;
  border-top: 1px solid var(--border);
  border-bottom: 1px solid var(--border);
}
</style>
