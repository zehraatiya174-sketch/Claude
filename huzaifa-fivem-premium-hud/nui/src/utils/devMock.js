/**
 * Browser-only data simulator. Feeds the same `{ action, data }`
 * messages the Lua client sends, so every module can be developed,
 * reviewed and screenshotted without a FiveM server. Never bundled
 * into the in-game build path (main.js only imports it in a browser).
 */
import { emitNui } from '../composables/useNui'

export function startDevMock() {
  emitNui('hud:config', {
    server: {
      name: 'Huzaifa Roleplay',
      logo: 'logo.svg',
      discord: 'discord.gg/huzaifa',
      website: 'huzaifarp.com',
      maxPlayers: 128,
    },
    playerId: 314,
  })

  emitNui('hud:players', 87)
  emitNui('hud:ping', 42)
  emitNui('hud:restart', Math.floor(Date.now() / 1000) + 3 * 3600)

  const money = { cash: 50688, bank: 2850000, crypto: 778 }
  emitNui('hud:money', { ...money })

  // Simulate income/expenses so the flash + rolling animation shows
  setInterval(() => {
    const swing = Math.random()
    if (swing < 0.4) money.cash += Math.floor(Math.random() * 2500)
    else if (swing < 0.7) money.cash = Math.max(0, money.cash - Math.floor(Math.random() * 1800))
    else money.bank += Math.floor(Math.random() * 20000) - 8000
    emitNui('hud:money', { ...money })
  }, 4000)

  setInterval(() => {
    emitNui('hud:ping', 30 + Math.floor(Math.random() * 40))
  }, 5000)
}
