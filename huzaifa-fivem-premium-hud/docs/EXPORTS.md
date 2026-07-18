# Exports

## Client

```lua
-- Notifications
exports['huzaifa-fivem-premium-hud']:Notify({
    title = 'Payment received',           -- optional
    message = 'You received $2,500.',
    type = 'success',                     -- success|warning|error|info|ems|police|admin
    duration = 5000,                      -- ms, optional
})

-- Progress (returns false if one is already running)
exports['huzaifa-fivem-premium-hud']:Progress({
    label = 'Repairing engine…',
    duration = 8000,
    style = 'linear',                     -- 'linear' | 'circular'
    canCancel = true,
    anim = { dict = 'mini@repair', clip = 'fixing_a_ped' },  -- optional
}, function(cancelled)
    if not cancelled then print('done!') end
end)

exports['huzaifa-fivem-premium-hud']:CancelProgress()
exports['huzaifa-fivem-premium-hud']:IsProgressActive()

-- Chat
exports['huzaifa-fivem-premium-hud']:AddChatMessage({
    role = 'police',                      -- see docs/CONFIG.md role list
    author = 'Dispatch',
    message = '10-90 in progress.',
})

-- Status pushes from other scripts
exports['huzaifa-fivem-premium-hud']:SetBleeding(1)        -- 0 none · 1 light · 2 heavy
exports['huzaifa-fivem-premium-hud']:SetTemperature(31.5)  -- °C
exports['huzaifa-fivem-premium-hud']:SetStress(45)         -- 0-100
exports['huzaifa-fivem-premium-hud']:SetNitro(80)          -- 0-100, nil hides the gauge

-- Visibility & hints
exports['huzaifa-fivem-premium-hud']:SetHudVisible(false)
exports['huzaifa-fivem-premium-hud']:ShowKeybinds({ { key = 'E', label = 'Open Trunk' } })
exports['huzaifa-fivem-premium-hud']:HideKeybinds()
exports['huzaifa-fivem-premium-hud']:OpenSettings()
```

## Server

```lua
-- Notify one player (or everyone with nil)
exports['huzaifa-fivem-premium-hud']:Notify({ message = 'Hello', type = 'info' }, playerId)

-- Post a role-colored chat message (nil target broadcasts)
exports['huzaifa-fivem-premium-hud']:SendChatMessage({
    role = 'ems', author = 'Dispatch', message = 'Unit 12 responding.'
}, playerId)
```

## Radial menu actions

Selecting a slice fires two client events:

```lua
AddEventHandler('huzaifa-hud:radial:vehicle', function() ... end)  -- per item id
AddEventHandler('huzaifa-hud:radialSelected', function(id) ... end) -- catch-all
```

## Seatbelt hook

```lua
AddEventHandler('huzaifa-hud:seatbelt', function(buckled) ... end)
```
