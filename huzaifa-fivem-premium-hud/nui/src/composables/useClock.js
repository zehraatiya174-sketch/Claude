import { ref, onMounted, onBeforeUnmount } from 'vue'

/**
 * Real-world 24h clock + date, ticking on the minute boundary so the
 * component re-renders exactly once per minute instead of every second.
 */
export function useClock() {
  const time = ref('')
  const date = ref('')
  let timer = null

  const update = () => {
    const now = new Date()
    time.value = now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
    date.value = now.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
    timer = setTimeout(update, 60000 - (now.getSeconds() * 1000 + now.getMilliseconds()))
  }

  onMounted(update)
  onBeforeUnmount(() => clearTimeout(timer))
  return { time, date }
}
