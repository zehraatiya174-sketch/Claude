/**
 * NUI bridge — the only file that talks to the FiveM runtime.
 *
 * Incoming: the Lua client posts `{ action, data }` messages; stores
 * register handlers with onNui(action, handler).
 * Outgoing: components call fetchNui(callback, payload) which POSTs to
 * the resource's registered NUI callback.
 *
 * In a plain browser (vite dev / preview) everything degrades safely:
 * fetchNui resolves with the provided mock and the message listener
 * still works, which lets utils/devMock.js drive the full interface.
 */

const handlers = new Map()

/** True when running outside the FiveM CEF host (vite dev server). */
export function isEnvBrowser() {
  return !window.invokeNative
}

/** Registers a handler for a Lua → NUI action. Returns an unsubscribe fn. */
export function onNui(action, handler) {
  if (!handlers.has(action)) handlers.set(action, new Set())
  handlers.get(action).add(handler)
  return () => handlers.get(action)?.delete(handler)
}

/** Dispatches a message as if it came from Lua (used by the dev mocks). */
export function emitNui(action, data) {
  handlers.get(action)?.forEach((handler) => handler(data))
}

window.addEventListener('message', ({ data }) => {
  if (data && typeof data.action === 'string') emitNui(data.action, data.data)
})

/** Calls a registered NUI callback on the Lua side. */
export async function fetchNui(callback, payload = {}, mock = null) {
  if (isEnvBrowser()) return mock
  const resource = window.GetParentResourceName ? window.GetParentResourceName() : 'huzaifa-fivem-premium-hud'
  const response = await fetch(`https://${resource}/${callback}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=UTF-8' },
    body: JSON.stringify(payload),
  })
  return response.json()
}
