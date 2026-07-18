--- Radial interaction wheel. Hold the key to open, release or click
--- to select. Selection fires 'huzaifa-hud:radial:<id>' client events
--- so servers can wire actions without touching this resource.

local open = false

local function setOpen(state)
    if open == state then return end
    open = state
    HUD.Focus(state, true) -- keep game input so releasing the key closes it
    HUD.Send('hud:radial', state)
end

RegisterCommand('+radial', function()
    if not Config.Modules.settings then return end
    setOpen(true)
end, false)
RegisterCommand('-radial', function()
    -- NUI confirms the hovered slice via the callback below before closing
    HUD.Send('hud:radial:release')
end, false)
RegisterKeyMapping('+radial', 'HUD: Radial Menu', 'keyboard', Config.Radial.key)

RegisterNUICallback('radialSelect', function(data, cb)
    setOpen(false)
    if data and data.id then
        TriggerEvent('huzaifa-hud:radial:' .. data.id)
        TriggerEvent('huzaifa-hud:radialSelected', data.id)
    end
    cb({ ok = true })
end)

RegisterNUICallback('radialClose', function(_, cb)
    setOpen(false)
    cb({ ok = true })
end)
