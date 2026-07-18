--- NUI bootstrap and shared helpers.
--- Owns the single SendNUIMessage entry point, pushes the Lua config
--- to the interface on load, and tracks HUD-wide visibility (pause
--- menu, cinematic mode, manual /hud toggle).

HUD = {
    visible = true,
    focus = 0, -- reference count of modules holding NUI focus
}

--- Every Lua → NUI message flows through here.
function HUD.Send(action, data)
    SendNUIMessage({ action = action, data = data })
end

--- Focus is reference-counted so overlapping panels (settings opened
--- from scoreboard, etc.) never fight over SetNuiFocus.
function HUD.Focus(take, keepInput)
    HUD.focus = math.max(0, HUD.focus + (take and 1 or -1))
    SetNuiFocus(HUD.focus > 0, HUD.focus > 0)
    SetNuiFocusKeepInput(keepInput or false)
end

local function pushConfig()
    HUD.Send('hud:config', {
        server = Config.Server,
        theme = Config.Theme,
        modules = Config.Modules,
        chat = Config.Chat,
        status = Config.Status,
        vehicle = { unit = Config.Vehicle.unit, maxSpeed = Config.Vehicle.maxSpeed },
        voice = { labels = Config.Voice.labels },
        keybinds = Config.Keybinds,
        radial = { items = Config.Radial.items },
        framework = Framework.type,
        playerId = GetPlayerServerId(PlayerId()),
    })
end

RegisterNUICallback('hud:ready', function(_, cb)
    pushConfig()
    TriggerServerEvent('huzaifa-hud:server:ready')
    cb({ ok = true })
end)

-- Hide the custom HUD while the pause menu is open so it never
-- overlaps the map screen.
CreateThread(function()
    local paused = false
    while true do
        local nowPaused = IsPauseMenuActive()
        if nowPaused ~= paused then
            paused = nowPaused
            HUD.Send('hud:visible', HUD.visible and not paused)
        end
        Wait(250)
    end
end)

RegisterCommand('hud', function()
    HUD.visible = not HUD.visible
    HUD.Send('hud:visible', HUD.visible)
end, false)

-- Server → NUI passthroughs
RegisterNetEvent('huzaifa-hud:client:players', function(count)
    HUD.Send('hud:players', count)
end)

RegisterNetEvent('huzaifa-hud:client:restart', function(timestamp)
    HUD.Send('hud:restart', timestamp)
end)

RegisterNetEvent('huzaifa-hud:client:ping', function(ping)
    HUD.Send('hud:ping', ping)
end)
