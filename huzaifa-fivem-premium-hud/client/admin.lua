--- Admin developer overlay. Access is verified server-side against the
--- ace permission in Config.Admin.ace; the client only starts its
--- metrics loop after the server confirms.

local isAdmin = false
local enabled = false

RegisterNetEvent('huzaifa-hud:client:adminState', function(state)
    isAdmin = state
    if not state then
        enabled = false
        HUD.Send('hud:admin', false)
    end
end)

RegisterCommand('devhud', function()
    if not isAdmin then
        TriggerServerEvent('huzaifa-hud:server:checkAdmin')
        return
    end
    enabled = not enabled
    HUD.Send('hud:admin', enabled)
end, false)

RegisterNetEvent('huzaifa-hud:client:adminGranted', function()
    isAdmin = true
    enabled = true
    HUD.Send('hud:admin', true)
end)

CreateThread(function()
    while true do
        if enabled then
            local ped = PlayerPedId()
            local coords = GetEntityCoords(ped)
            HUD.Send('hud:admin:data', {
                x = math.floor(coords.x * 100) / 100,
                y = math.floor(coords.y * 100) / 100,
                z = math.floor(coords.z * 100) / 100,
                heading = math.floor(GetEntityHeading(ped) * 10) / 10,
                vehicles = #GetGamePool('CVehicle'),
                peds = #GetGamePool('CPed'),
                objects = #GetGamePool('CObject'),
            })
            Wait(Config.Admin.updateMs)
        else
            Wait(1000)
        end
    end
end)
