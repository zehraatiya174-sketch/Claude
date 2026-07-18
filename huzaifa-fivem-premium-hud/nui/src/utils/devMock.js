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
  })
}
