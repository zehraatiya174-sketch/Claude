import { ref, watch, onBeforeUnmount } from 'vue'

/**
 * Tweens a numeric ref toward a source value with requestAnimationFrame,
 * giving every counter in the HUD (money, speed, players) the same
 * smooth "rolling" feel. Cancels cleanly on unmount and re-targets
 * mid-flight when the source changes again.
 *
 * @param {import('vue').Ref<number>|() => number} source reactive number
 * @param {number} duration tween length in ms
 * @returns {import('vue').Ref<number>} animated display value
 */
export function useTween(source, duration = 600) {
  const display = ref(typeof source === 'function' ? source() : source.value)
  let frame = null

  const animate = (target) => {
    if (frame) cancelAnimationFrame(frame)
    const from = display.value
    const delta = target - from
    if (delta === 0) return
    const start = performance.now()

    const step = (now) => {
      const t = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - t, 3) // ease-out cubic
      display.value = from + delta * eased
      if (t < 1) {
        frame = requestAnimationFrame(step)
      } else {
        display.value = target
        frame = null
      }
    }
    frame = requestAnimationFrame(step)
  }

  watch(source, (value) => animate(value))
  onBeforeUnmount(() => frame && cancelAnimationFrame(frame))
  return display
}
