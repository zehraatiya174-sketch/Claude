import { ref, onMounted, onBeforeUnmount } from 'vue'

/**
 * Frame-rate meter. Counts rAF ticks and publishes once per second —
 * the counting itself allocates nothing, so the meter never affects
 * the number it reports.
 */
export function useFps() {
  const fps = ref(60)
  let frames = 0
  let last = 0
  let handle = null

  const loop = (now) => {
    frames += 1
    if (now - last >= 1000) {
      fps.value = frames
      frames = 0
      last = now
    }
    handle = requestAnimationFrame(loop)
  }

  onMounted(() => {
    last = performance.now()
    handle = requestAnimationFrame(loop)
  })
  onBeforeUnmount(() => cancelAnimationFrame(handle))
  return fps
}
