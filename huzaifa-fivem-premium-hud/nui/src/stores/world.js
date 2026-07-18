import { defineStore } from 'pinia'
import { onNui } from '../composables/useNui'

/**
 * World-facing state: location (street/zone/heading/postal/weather)
 * and the voice system (talking, range, radio, call).
 */
export const useWorldStore = defineStore('world', {
  state: () => ({
    location: {
      street: '',
      crossing: null,
      zone: '',
      heading: 'N',
      degrees: 0,
      postal: null,
      weather: 'Clear',
    },
    voice: {
      available: true,
      talking: false,
      muted: false,
      range: 2, // 1 whisper · 2 normal · 3 shout
      radio: false,
      radioTalking: false,
      call: false,
    },
    keybinds: [],
  }),

  actions: {
    init() {
      onNui('hud:location', (data) => Object.assign(this.location, data))
      onNui('hud:voice', (data) => Object.assign(this.voice, data))
      onNui('hud:voice:range', (range) => (this.voice.range = range))
      onNui('hud:keybinds', (binds) => (this.keybinds = binds || []))
      onNui('hud:config', (data) => {
        if (data.keybinds) this.keybinds = data.keybinds
      })
    },
  },
})
