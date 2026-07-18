import { defineStore } from 'pinia'
import { onNui } from '../composables/useNui'

/**
 * Player vitals. Values are 0-100 percentages; null means the stat
 * isn't tracked on this server (standalone without needs scripts)
 * and its ring simply never renders.
 */
export const useStatusStore = defineStore('status', {
  state: () => ({
    health: 100,
    armor: 0,
    food: null,
    water: null,
    stress: null,
    stamina: 100,
    oxygen: 100,
    dead: false,
    bleeding: 0, // 0 none · 1 light · 2 heavy
    temperature: null, // °C from a weather/survival script
  }),

  actions: {
    init() {
      onNui('hud:status', (data) => this.$patch(data))
      onNui('hud:bleeding', (level) => (this.bleeding = level || 0))
      onNui('hud:temperature', (celsius) => (this.temperature = celsius))
      onNui('hud:stress', (level) => (this.stress = level))
    },
  },
})
