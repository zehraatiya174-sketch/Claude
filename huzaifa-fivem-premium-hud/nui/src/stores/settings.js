import { defineStore } from 'pinia'
import { applyTheme, defaultTheme, presets } from '../config/theme'
import { hudDefaults, mergeConfig } from '../config/hud'
import { fetchNui, onNui } from '../composables/useNui'

const STORAGE_KEY = 'huzaifa-hud-settings'

/**
 * Player-facing settings + server config. Theme changes are applied to
 * the DOM immediately and persisted to localStorage; the server's Lua
 * config arrives once over the bridge and fills `config`.
 */
export const useSettingsStore = defineStore('settings', {
  state: () => ({
    theme: { ...defaultTheme },
    modules: { ...hudDefaults.modules },
    config: hudDefaults,
    panelOpen: false,
  }),

  getters: {
    presetNames: () => Object.keys(presets),
    moduleEnabled: (state) => (name) => state.modules[name] !== false,
  },

  actions: {
    /** Restores saved settings, applies theme, and wires bridge events. */
    init() {
      try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null')
        if (saved) {
          this.theme = { ...this.theme, ...saved.theme }
          this.modules = { ...this.modules, ...saved.modules }
        }
      } catch {
        localStorage.removeItem(STORAGE_KEY)
      }
      applyTheme(this.theme)

      onNui('hud:config', (data) => this.setConfig(data))
      onNui('hud:settings', (visible) => (this.panelOpen = visible))
    },

    /** Merges the Lua config payload; server theme applies unless the player customized. */
    setConfig(data) {
      this.config = mergeConfig(hudDefaults, data)
      const saved = localStorage.getItem(STORAGE_KEY)
      if (!saved && data.theme) {
        this.theme = { ...this.theme, ...data.theme }
        applyTheme(this.theme)
      }
      if (data.modules && !saved) this.modules = { ...this.modules, ...data.modules }
    },

    updateTheme(patch) {
      this.theme = { ...this.theme, ...patch }
      applyTheme(this.theme)
      this.persist()
    },

    toggleModule(name, value) {
      this.modules = { ...this.modules, [name]: value ?? !this.modules[name] }
      this.persist()
    },

    resetToDefaults() {
      this.theme = { ...defaultTheme }
      this.modules = { ...hudDefaults.modules }
      localStorage.removeItem(STORAGE_KEY)
      applyTheme(this.theme)
    },

    closePanel() {
      this.panelOpen = false
      fetchNui('closeSettings')
    },

    persist() {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ theme: this.theme, modules: this.modules }))
    },
  },
})
