/** Shared pure formatting helpers. */

/** 1234567 → "1,234,567" */
export function formatNumber(value) {
  return Math.round(value).toLocaleString('en-US')
}

/** 1234567 → "$1,234,567" */
export function formatMoney(value) {
  return `$${formatNumber(value)}`
}

/** Seconds → "hh:mm:ss" countdown string. */
export function formatCountdown(totalSeconds) {
  const seconds = Math.max(0, Math.floor(totalSeconds))
  const h = String(Math.floor(seconds / 3600)).padStart(2, '0')
  const m = String(Math.floor((seconds % 3600) / 60)).padStart(2, '0')
  const s = String(seconds % 60).padStart(2, '0')
  return `${h}:${m}:${s}`
}

/** Seconds → "3h 24m" playtime string. */
export function formatPlaytime(totalSeconds) {
  const h = Math.floor(totalSeconds / 3600)
  const m = Math.floor((totalSeconds % 3600) / 60)
  return h > 0 ? `${h}h ${m}m` : `${m}m`
}
