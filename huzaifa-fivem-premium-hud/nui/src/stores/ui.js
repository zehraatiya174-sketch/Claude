import { defineStore } from 'pinia'
import { onNui, fetchNui } from '../composables/useNui'

/**
 * Modal interface layers: radial menu, scoreboard and admin overlay.
 * Only one of these carries pointer focus at a time in-game; the Lua
 * side owns SetNuiFocus, this store just mirrors the open states.
 */
export const useUiStore = defineStore('ui', {
  state: () => ({
    radialOpen: false,
    scoreboardOpen: false,
    scoreboardPlayers: [],
    adminOpen: false,
    adminData: {
      x: 0, y: 0, z: 0, heading: 0,
      vehicles: 0, peds: 0, objects: 0,
    },
  }),

  actions: {
    init() {
      onNui('hud:radial', (open) => (this.radialOpen = open))
      onNui('hud:scoreboard', (open) => (this.scoreboardOpen = open))
      onNui('hud:scoreboard:data', (players) => (this.scoreboardPlayers = players || []))
      onNui('hud:admin', (open) => (this.adminOpen = open))
      onNui('hud:admin:data', (data) => Object.assign(this.adminData, data))
    },

    selectRadial(id) {
      this.radialOpen = false
      fetchNui('radialSelect', { id })
    },

    closeRadial() {
      this.radialOpen = false
      fetchNui('radialClose')
    },
  },
})
