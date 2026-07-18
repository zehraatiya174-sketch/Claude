import { defineStore } from 'pinia'
import { onNui } from '../composables/useNui'

/**
 * Vehicle telemetry. `active` flips on the enter/exit events from
 * Lua; while inactive nothing in the vehicle tree renders or updates.
 */
export const useVehicleStore = defineStore('vehicle', {
  state: () => ({
    active: false,
    name: '',
    speed: 0,
    rpm: 0,
    gear: 'N',
    fuel: 100,
    engine: 100, // engine health 0-100
    engineOn: true,
    locked: false,
    seatbelt: null, // null = no seatbelt (bikes)
    cruise: false, // false or the locked speed
    nitro: null, // null = no nitro system installed
    indicatorLeft: false,
    indicatorRight: false,
    lights: false,
  }),

  getters: {
    lowFuel: (state) => state.active && state.fuel <= 15,
    damaged: (state) => state.active && state.engine <= 40,
  },

  actions: {
    init() {
      onNui('hud:vehicle:enter', (data) => {
        this.$patch({ active: true, ...data })
      })
      onNui('hud:vehicle:exit', () => {
        this.active = false
      })
      onNui('hud:vehicle', (data) => this.$patch(data))
      onNui('hud:seatbelt', (state) => (this.seatbelt = state))
      onNui('hud:cruise', (state) => (this.cruise = state))
    },
  },
})
