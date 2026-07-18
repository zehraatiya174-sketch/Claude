/**
 * HUD behavior defaults for browser development.
 *
 * In-game, shared/config.lua is pushed over the NUI bridge on load and
 * deep-merged over these values, so Lua remains the single source of
 * truth for server operators while the browser dev server stays usable.
 */
export const hudDefaults = {
  server: {
    name: 'Huzaifa Roleplay',
    logo: 'logo.svg',
    discord: 'discord.gg/huzaifa',
    website: 'huzaifarp.com',
    maxPlayers: 128,
  },
  modules: {
    playerInfo: true,
    chat: true,
    minimapOverlay: true,
    compass: true,
    vehicle: true,
    status: true,
    voice: true,
    notifications: true,
    keybinds: true,
    scoreboard: true,
    settings: true,
  },
  chat: {
    history: 100,
    visible: 8,
    fadeAfter: 20000,
  },
  status: {
    order: ['health', 'armor', 'food', 'water', 'stress', 'stamina', 'oxygen'],
    hideWhenFull: ['stamina', 'oxygen'],
    showBleeding: true,
    showTemperature: true,
  },
  vehicle: {
    unit: 'kmh',
    maxSpeed: 300,
  },
  voice: {
    labels: ['Whisper', 'Normal', 'Shout'],
  },
  keybinds: [
    { key: 'E', label: 'Interact' },
    { key: 'G', label: 'Hands Up' },
    { key: 'X', label: 'Cancel' },
  ],
  radial: {
    items: [
      { id: 'citizen', label: 'Citizen', icon: 'user' },
      { id: 'vehicle', label: 'Vehicle', icon: 'car' },
      { id: 'inventory', label: 'Inventory', icon: 'backpack' },
      { id: 'emotes', label: 'Emotes', icon: 'smile' },
      { id: 'phone', label: 'Phone', icon: 'phone' },
      { id: 'job', label: 'Job', icon: 'briefcase' },
    ],
  },
}

/** Deep-merges the Lua config payload over the defaults above. */
export function mergeConfig(target, source) {
  const output = { ...target }
  for (const [key, value] of Object.entries(source || {})) {
    output[key] =
      value && typeof value === 'object' && !Array.isArray(value) && typeof target[key] === 'object'
        ? mergeConfig(target[key], value)
        : value
  }
  return output
}
