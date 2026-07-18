--- Scoreboard (TAB). Requests fresh data from the server on open,
--- releases NUI focus on close.

local open = false

RegisterCommand('+scoreboard', function()
    if open or not Config.Modules.scoreboard then return end
    open = true
    TriggerServerEvent('huzaifa-hud:server:scoreboard')
    HUD.Focus(true, true)
    HUD.Send('hud:scoreboard', true)
end, false)
RegisterCommand('-scoreboard', function()
    if not open then return end
    open = false
    HUD.Focus(false)
    HUD.Send('hud:scoreboard', false)
end, false)
RegisterKeyMapping('+scoreboard', 'HUD: Scoreboard', 'keyboard', 'TAB')

RegisterNetEvent('huzaifa-hud:client:scoreboard', function(players)
    HUD.Send('hud:scoreboard:data', players)
end)
