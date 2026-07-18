--- Public API for other resources. Everything the HUD can display is
--- reachable through these exports (and mirrored client events), so
--- integrations never need to touch internal files.

-- Notifications ------------------------------------------------------
exports('Notify', Notify)

-- Progress -----------------------------------------------------------
exports('Progress', StartProgress)
exports('CancelProgress', CancelProgress)
exports('IsProgressActive', function() return Progress.active end)

-- Chat ---------------------------------------------------------------
exports('AddChatMessage', AddChatMessage)

-- Status pushes from medical / weather scripts -----------------------
exports('SetBleeding', function(level) HUD.Send('hud:bleeding', level) end)
exports('SetTemperature', function(celsius) HUD.Send('hud:temperature', celsius) end)
exports('SetNitro', function(level) Vehicle.nitro = level end)
exports('SetStress', function(level) HUD.Send('hud:stress', level) end)

-- Visibility ---------------------------------------------------------
exports('SetHudVisible', function(visible)
    HUD.visible = visible
    HUD.Send('hud:visible', visible)
end)

-- Keybind hint chips --------------------------------------------------
exports('ShowKeybinds', function(binds) HUD.Send('hud:keybinds', binds) end)
exports('HideKeybinds', function() HUD.Send('hud:keybinds', {}) end)

-- Settings panel -----------------------------------------------------
local function openSettings()
    HUD.Focus(true)
    HUD.Send('hud:settings', true)
end

RegisterCommand('hudsettings', openSettings, false)
exports('OpenSettings', openSettings)

RegisterNUICallback('closeSettings', function(_, cb)
    HUD.Focus(false)
    cb({ ok = true })
end)
