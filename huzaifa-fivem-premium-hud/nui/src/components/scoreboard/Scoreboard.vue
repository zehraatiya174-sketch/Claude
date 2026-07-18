<script setup>
/**
 * TAB scoreboard: animated glass sheet with server header, restart
 * countdown, live search and the player table. Avatars fall back to
 * initials when no avatar URL is provided by the server.
 */
import { ref, computed, watch, onBeforeUnmount } from 'vue'
import {
  Users, Search, Timer, Globe, MessageCircle, Crown, Wifi,
} from 'lucide-vue-next'
import { useUiStore } from '../../stores/ui'
import { usePlayerStore } from '../../stores/player'
import { useSettingsStore } from '../../stores/settings'
import { formatCountdown, formatPlaytime } from '../../utils/format'

const ui = useUiStore()
const player = usePlayerStore()
const settings = useSettingsStore()

const search = ref('')
const now = ref(Math.floor(Date.now() / 1000))
let ticker = null

// Restart countdown ticks only while the board is open
watch(
  () => ui.scoreboardOpen,
  (open) => {
    clearInterval(ticker)
    if (open) {
      search.value = ''
      now.value = Math.floor(Date.now() / 1000)
      ticker = setInterval(() => (now.value += 1), 1000)
    }
  },
)
onBeforeUnmount(() => clearInterval(ticker))

const restartIn = computed(() => Math.max(0, player.restartAt - now.value))

const filtered = computed(() => {
  const query = search.value.trim().toLowerCase()
  if (!query) return ui.scoreboardPlayers
  return ui.scoreboardPlayers.filter(
    (entry) =>
      String(entry.id).includes(query) ||
      entry.name?.toLowerCase().includes(query) ||
      entry.job?.toLowerCase().includes(query) ||
      entry.gang?.toLowerCase().includes(query),
  )
})

const initials = (name = '?') =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('')

const pingTone = (ping) =>
  ping > 120 ? 'var(--danger)' : ping > 60 ? 'var(--warning)' : 'var(--success)'
</script>

<template>
  <Transition name="pop">
    <section v-if="ui.scoreboardOpen" class="board glass glass--accent">
      <header class="board__head">
        <div class="board__title">
          <span class="board__name gradient-text">{{ settings.config.server.name }}</span>
          <div class="board__meta">
            <span><Users />{{ ui.scoreboardPlayers.length }}/{{ settings.config.server.maxPlayers }}</span>
            <span><Timer />Restart {{ formatCountdown(restartIn) }}</span>
            <span><MessageCircle />{{ settings.config.server.discord }}</span>
            <span><Globe />{{ settings.config.server.website }}</span>
          </div>
        </div>
        <label class="board__search">
          <Search />
          <input v-model="search" placeholder="Search id, name, job…" />
        </label>
      </header>

      <div class="board__grid board__grid--legend">
        <span>Player</span><span>ID</span><span>Job</span><span>Gang</span>
        <span>Playtime</span><span>Ping</span>
      </div>

      <div class="board__rows">
        <div
          v-for="entry in filtered"
          :key="entry.id"
          class="board__grid board__row"
          :class="{ 'board__row--self': entry.id === player.playerId }"
        >
          <span class="board__player">
            <img v-if="entry.avatar" class="board__avatar" :src="entry.avatar" alt="" />
            <span v-else class="board__avatar board__avatar--initials">{{ initials(entry.name) }}</span>
            <span class="board__pname">{{ entry.name }}</span>
            <Crown v-if="entry.role === 'admin'" class="board__crown" />
            <span v-if="entry.priority" class="board__prio">P{{ entry.priority }}</span>
          </span>
          <span class="board__dim">#{{ entry.id }}</span>
          <span>{{ entry.job || '—' }}</span>
          <span>{{ entry.gang || '—' }}</span>
          <span class="board__dim">{{ formatPlaytime(entry.playtime || 0) }}</span>
          <span :style="{ color: pingTone(entry.ping) }"><Wifi class="board__wifi" />{{ entry.ping }}</span>
        </div>
        <p v-if="!filtered.length" class="board__empty">No players match "{{ search }}"</p>
      </div>
    </section>
  </Transition>
</template>

<style scoped>
.board {
  width: 46rem;
  max-width: 90vw;
  max-height: 72vh;
  display: flex;
  flex-direction: column;
  padding: 1rem 1.1rem;
  pointer-events: auto;
}

.board__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
  padding-bottom: 0.8rem;
  border-bottom: 1px solid var(--border);
}

.board__name {
  font-size: 1.15rem;
  font-weight: 900;
}

.board__meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.9rem;
  margin-top: 0.3rem;
  font-size: 0.68rem;
  font-weight: 600;
  color: var(--text-secondary);
}

.board__meta span {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
}

.board__meta svg {
  width: 0.8rem;
  height: 0.8rem;
  color: var(--primary);
}

.board__search {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.4rem 0.7rem;
  border-radius: 10px;
  background: var(--glass-light);
  border: 1px solid var(--border);
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.board__search:focus-within {
  border-color: rgba(var(--primary-rgb), 0.6);
  box-shadow: 0 0 12px rgba(var(--primary-rgb), 0.25);
}

.board__search svg {
  width: 0.85rem;
  height: 0.85rem;
  color: var(--text-muted);
}

.board__search input {
  width: 11rem;
  background: transparent;
  border: none;
  outline: none;
  color: var(--text);
  font: inherit;
  font-size: 0.75rem;
}

.board__grid {
  display: grid;
  grid-template-columns: 2.2fr 0.55fr 1fr 1fr 0.8fr 0.6fr;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.76rem;
}

.board__grid--legend {
  padding: 0.6rem 0.65rem 0.35rem;
  font-size: 0.6rem;
  font-weight: 800;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--text-muted);
}

.board__rows {
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  padding-right: 0.2rem;
}

.board__row {
  padding: 0.45rem 0.65rem;
  border-radius: 10px;
  background: var(--glass-light);
  border: 1px solid transparent;
  transition: border-color 0.15s ease, transform 0.15s ease;
}

.board__row:hover {
  border-color: rgba(var(--primary-rgb), 0.35);
  transform: translateX(2px);
}

.board__row--self {
  border-color: rgba(var(--primary-rgb), 0.5);
  background: rgba(var(--primary-rgb), 0.08);
}

.board__player {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  min-width: 0;
}

.board__avatar {
  width: 1.6rem;
  height: 1.6rem;
  border-radius: 999px;
  flex-shrink: 0;
  object-fit: cover;
}

.board__avatar--initials {
  display: grid;
  place-items: center;
  background: rgba(var(--primary-rgb), 0.18);
  border: 1px solid rgba(var(--primary-rgb), 0.4);
  color: var(--primary);
  font-size: 0.58rem;
  font-weight: 800;
}

.board__pname {
  font-weight: 700;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.board__crown {
  width: 0.8rem;
  height: 0.8rem;
  color: var(--warning);
  flex-shrink: 0;
}

.board__prio {
  padding: 0.05rem 0.35rem;
  border-radius: 6px;
  background: rgba(var(--primary-rgb), 0.16);
  color: var(--primary);
  font-size: 0.58rem;
  font-weight: 800;
}

.board__dim {
  color: var(--text-secondary);
}

.board__wifi {
  width: 0.72rem;
  height: 0.72rem;
  margin-right: 0.2rem;
  vertical-align: -1px;
}

.board__empty {
  padding: 1.5rem 0;
  text-align: center;
  font-size: 0.75rem;
  color: var(--text-muted);
}
</style>
