--- Huzaifa Premium HUD — master configuration.
--- Every value here is pushed to the NUI on load, so tweaking this file
--- reconfigures the entire interface without touching any JavaScript.
Config = {}

-- ─────────────────────────────────────────────────────────────
-- Framework: 'auto' detects qb-core / es_extended at runtime,
-- or force 'qb' | 'esx' | 'standalone'.
-- ─────────────────────────────────────────────────────────────
Config.Framework = 'auto'

-- ─────────────────────────────────────────────────────────────
-- Server identity (top-right panel + scoreboard header)
-- ─────────────────────────────────────────────────────────────
Config.Server = {
    name = 'Huzaifa Roleplay',
    logo = 'logo.svg',           -- file inside html/assets, or a full URL
    discord = 'discord.gg/huzaifa',
    website = 'huzaifarp.com',
    maxPlayers = 128,
    restartHours = { 4, 16 },     -- 24h server times used for the restart countdown
}

-- ─────────────────────────────────────────────────────────────
-- Theme pushed to the NUI. `primary` recolors the whole HUD.
-- Presets selectable live in the in-game settings panel.
-- ─────────────────────────────────────────────────────────────
Config.Theme = {
    preset = 'orange',            -- orange | blue | purple | red | green | white | pink
    primary = '#ff7b00',          -- used when preset is 'custom'
    opacity = 1.0,                -- 0.5 .. 1.0 global surface opacity
    blur = 16,                    -- px of backdrop blur on glass surfaces
    scale = 1.0,                  -- 0.8 .. 1.2 global HUD scale
    animations = true,
}

-- ─────────────────────────────────────────────────────────────
-- Per-module toggles (players can still override in settings)
-- ─────────────────────────────────────────────────────────────
Config.Modules = {
    playerInfo = true,
    chat = true,
    minimapOverlay = true,
    compass = true,
    vehicle = true,
    status = true,
    voice = true,
    notifications = true,
    keybinds = true,
    scoreboard = true,
    settings = true,
}

-- ─────────────────────────────────────────────────────────────
-- Chat
-- ─────────────────────────────────────────────────────────────
Config.Chat = {
    history = 100,                -- messages kept in memory
    visible = 8,                  -- messages shown before scrolling
    fadeAfter = 20000,            -- ms before an idle message fades out
    key = 'T',
}

-- ─────────────────────────────────────────────────────────────
-- Status: which rings render; order is display order
-- ─────────────────────────────────────────────────────────────
Config.Status = {
    order = { 'health', 'armor', 'food', 'water', 'stress', 'stamina', 'oxygen' },
    hideWhenFull = { 'stamina', 'oxygen' },   -- rings that auto-hide at 100%
    showBleeding = true,
    showTemperature = true,
}

-- ─────────────────────────────────────────────────────────────
-- Vehicle HUD
-- ─────────────────────────────────────────────────────────────
Config.Vehicle = {
    unit = 'kmh',                 -- 'kmh' | 'mph'
    maxSpeed = 300,               -- gauge ceiling in the configured unit
    seatbeltKey = 'B',
    cruiseKey = 'CAPITAL',        -- CapsLock
    seatbeltDamageEject = true,
}

-- ─────────────────────────────────────────────────────────────
-- Voice: range steps in meters, matched to pma-voice / mumble
-- ─────────────────────────────────────────────────────────────
Config.Voice = {
    ranges = { 1.5, 3.0, 8.0 },   -- whisper, normal, shout
    labels = { 'Whisper', 'Normal', 'Shout' },
    cycleKey = 'Z',
}

-- ─────────────────────────────────────────────────────────────
-- Keybind hint chips shown above the minimap cluster
-- ─────────────────────────────────────────────────────────────
Config.Keybinds = {
    { key = 'E', label = 'Interact' },
    { key = 'G', label = 'Hands Up' },
    { key = 'X', label = 'Cancel' },
}

-- ─────────────────────────────────────────────────────────────
-- Radial menu (F1). Actions fire client events with the id.
-- ─────────────────────────────────────────────────────────────
Config.Radial = {
    key = 'F1',
    items = {
        { id = 'citizen',   label = 'Citizen',   icon = 'user' },
        { id = 'vehicle',   label = 'Vehicle',   icon = 'car' },
        { id = 'inventory', label = 'Inventory', icon = 'backpack' },
        { id = 'emotes',    label = 'Emotes',    icon = 'smile' },
        { id = 'phone',     label = 'Phone',     icon = 'phone' },
        { id = 'job',       label = 'Job',       icon = 'briefcase' },
    },
}

-- ─────────────────────────────────────────────────────────────
-- Admin HUD: ace permission required to see the developer panel
-- ─────────────────────────────────────────────────────────────
Config.Admin = {
    ace = 'hud.admin',
    updateMs = 500,
}

-- ─────────────────────────────────────────────────────────────
-- Update intervals (ms). Raise these on low-end servers.
-- ─────────────────────────────────────────────────────────────
Config.Intervals = {
    fast = 100,                   -- vehicle speed / rpm while driving
    status = 1000,                -- hunger, thirst, stress polling
    location = 500,               -- street / zone / heading
    slow = 5000,                  -- time, date, ping, player count
}
