import { defineStore } from 'pinia'
import { onNui, fetchNui } from '../composables/useNui'
import { useSettingsStore } from './settings'

let nextId = 0
let sweepTimer = null

/**
 * Chat state: capped message history, input open state, and the
 * staleness sweep that fades idle messages. The sweep only runs
 * while at least one message is still fresh — an idle chat costs
 * zero timers.
 */
export const useChatStore = defineStore('chat', {
  state: () => ({
    messages: [],
    open: false,
  }),

  actions: {
    init() {
      onNui('hud:chat:message', (data) => this.push(data))
      onNui('hud:chat:open', () => {
        this.open = true
        this.messages.forEach((message) => (message.stale = false))
      })
    },

    push(data) {
      const settings = useSettingsStore()
      this.messages.push({
        id: nextId++,
        role: data.role || 'local',
        author: data.author,
        message: data.message,
        at: Date.now(),
        stale: false,
      })
      const excess = this.messages.length - settings.config.chat.history
      if (excess > 0) this.messages.splice(0, excess)
      this.ensureSweep()
    },

    /** Marks messages stale once they outlive chat.fadeAfter. */
    ensureSweep() {
      if (sweepTimer) return
      const settings = useSettingsStore()
      sweepTimer = setInterval(() => {
        const cutoff = Date.now() - settings.config.chat.fadeAfter
        let fresh = 0
        for (const message of this.messages) {
          if (message.at < cutoff) message.stale = true
          else fresh += 1
        }
        if (fresh === 0) {
          clearInterval(sweepTimer)
          sweepTimer = null
        }
      }, 1000)
    },

    submit(text) {
      this.open = false
      fetchNui('chatSubmit', { message: text })
    },

    close() {
      this.open = false
      fetchNui('chatClose')
    },
  },
})
