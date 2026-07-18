import { defineStore } from 'pinia'
import { onNui, fetchNui } from '../composables/useNui'

const MAX_VISIBLE = 5

/**
 * Notification queue + progress bar state. Toasts auto-dismiss on
 * their own duration; when the visible stack is full, new toasts
 * wait in the backlog and slide in as slots free up.
 */
export const useNotifyStore = defineStore('notify', {
  state: () => ({
    toasts: [],
    backlog: [],
    progress: null, // { label, duration, style, canCancel, startedAt, cancelled }
  }),

  actions: {
    init() {
      onNui('hud:notify', (data) => this.enqueue(data))
      onNui('hud:progress:start', (data) => this.startProgress(data))
      onNui('hud:progress:cancel', () => this.cancelProgress())
    },

    enqueue(data) {
      if (this.toasts.length >= MAX_VISIBLE) {
        this.backlog.push(data)
        return
      }
      const toast = { ...data, dismissing: false }
      this.toasts.push(toast)
      toast.timer = setTimeout(() => this.dismiss(toast.id), toast.duration || 5000)
    },

    dismiss(id) {
      const index = this.toasts.findIndex((toast) => toast.id === id)
      if (index === -1) return
      clearTimeout(this.toasts[index].timer)
      this.toasts.splice(index, 1)
      if (this.backlog.length) this.enqueue(this.backlog.shift())
    },

    startProgress(data) {
      this.progress = { ...data, startedAt: Date.now(), cancelled: false }
    },

    /** Fired by the X keybind (Lua) or the progress finishing naturally. */
    finishProgress(cancelled) {
      if (!this.progress) return
      this.progress = null
      fetchNui('progressDone', { cancelled })
    },

    cancelProgress() {
      if (!this.progress || !this.progress.canCancel) return
      this.progress.cancelled = true
      // small delay so the bar can flash its cancel state
      setTimeout(() => this.finishProgress(true), 180)
    },
  },
})
