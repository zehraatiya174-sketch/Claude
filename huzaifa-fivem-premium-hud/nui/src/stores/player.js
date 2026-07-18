import { defineStore } from 'pinia'
import { onNui, fetchNui } from '../composables/useNui'

/**
 * Player-scoped live data: identity, money (with delta direction for
 * the flash animation), player count, ping and restart countdown.
 */
export const usePlayerStore = defineStore('player', {
  state: () => ({
    playerId: 0,
    players: 0,
    ping: 0,
    restartAt: 0,
    money: { cash: 0, bank: 0, crypto: null },
    // per-account flash: { dir: 'up'|'down', stamp } — stamp retriggers CSS
    flashes: { cash: null, bank: null, crypto: null },
    hudVisible: true,
  }),

  actions: {
    init() {
      onNui('hud:config', (data) => {
        if (data.playerId) this.playerId = data.playerId
      })
      onNui('hud:money', (money) => this.setMoney(money))
      onNui('hud:players', (count) => (this.players = count))
      onNui('hud:ping', (ping) => (this.ping = ping))
      onNui('hud:restart', (timestamp) => (this.restartAt = timestamp))
      onNui('hud:visible', (visible) => (this.hudVisible = visible))
      fetchNui('hud:ready')
    },

    setMoney(money) {
      for (const key of ['cash', 'bank', 'crypto']) {
        const next = money[key]
        if (next == null) continue
        const prev = this.money[key]
        if (prev !== null && next !== prev) {
          this.flashes[key] = { dir: next > prev ? 'up' : 'down', stamp: Date.now() }
        }
        this.money[key] = next
      }
    },
  },
})
