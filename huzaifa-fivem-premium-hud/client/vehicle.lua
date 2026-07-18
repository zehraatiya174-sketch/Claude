--- Vehicle HUD loop. Fast tick (speed/RPM) only runs while driving;
--- outside a vehicle the thread sleeps on a cheap 500ms check.

Vehicle = {
    seatbelt = false,
    cruise = false,
    cruiseSpeed = 0,
    nitro = nil, -- external nitro scripts push 0-100 via the export/event
}

local inVehicle = false
local last = {}

local function unitFactor()
    return Config.Vehicle.unit == 'mph' and 2.236936 or 3.6
end

local function sendVehicleState(entering)
    local ped = PlayerPedId()
    local vehicle = GetVehiclePedIsIn(ped, false)

    if vehicle == 0 or not IsPedInAnyVehicle(ped, false) then
        if inVehicle then
            inVehicle = false
            Vehicle.cruise = false
            HUD.Send('hud:vehicle:exit')
        end
        return
    end

    local class = GetVehicleClass(vehicle)
    if class == 8 and entering then -- motorcycles have no seatbelt
        Vehicle.seatbelt = nil
    elseif entering then
        Vehicle.seatbelt = false
    end

    if not inVehicle then
        inVehicle = true
        last = {}
        HUD.Send('hud:vehicle:enter', {
            name = GetLabelText(GetDisplayNameFromVehicleModel(GetEntityModel(vehicle))),
            class = class,
            seatbelt = Vehicle.seatbelt,
        })
    end

    local speed = math.floor(GetEntitySpeed(vehicle) * unitFactor() + 0.5)
    local rpm = math.floor(GetVehicleCurrentRpm(vehicle) * 100 + 0.5)
    local gear = GetVehicleCurrentGear(vehicle)
    local fuel = math.floor(GetVehicleFuelLevel(vehicle) + 0.5)
    local engine = math.floor(GetVehicleEngineHealth(vehicle) / 10 + 0.5)
    local lightsOn, highBeams = GetVehicleLightsState(vehicle)
    local indicators = GetVehicleIndicatorLights(vehicle) -- 1 left, 2 right, 3 both
    local engineOn = GetIsVehicleEngineRunning(vehicle)
    local locked = GetVehicleDoorLockStatus(vehicle) > 1

    local payload = {
        speed = speed,
        rpm = rpm,
        gear = speed < 1 and engineOn and 'N' or (IsVehicleInBurnout(vehicle) and 'B' or gear),
        fuel = fuel,
        engine = engine,
        engineOn = engineOn,
        locked = locked,
        seatbelt = Vehicle.seatbelt,
        cruise = Vehicle.cruise and Vehicle.cruiseSpeed or false,
        nitro = Vehicle.nitro,
        indicatorLeft = indicators == 1 or indicators == 3,
        indicatorRight = indicators == 2 or indicators == 3,
        lights = lightsOn == 1 or highBeams == 1,
    }

    local dirty = false
    for key, value in pairs(payload) do
        if last[key] ~= value then
            last[key] = value
            dirty = true
        end
    end
    if dirty then HUD.Send('hud:vehicle', payload) end
end

CreateThread(function()
    while true do
        sendVehicleState(not inVehicle)
        Wait(inVehicle and Config.Intervals.fast or 500)
    end
end)

-- Seatbelt: hold the player in place on toggle, eject on hard impact
-- when unbuckled (classic seatbelt behavior, configurable).
RegisterCommand('+seatbelt', function()
    if not inVehicle or Vehicle.seatbelt == nil then return end
    Vehicle.seatbelt = not Vehicle.seatbelt
    SetPedConfigFlag(PlayerPedId(), 32, not Vehicle.seatbelt)
    HUD.Send('hud:seatbelt', Vehicle.seatbelt)
    TriggerEvent('huzaifa-hud:seatbelt', Vehicle.seatbelt)
end, false)
RegisterCommand('-seatbelt', function() end, false)
RegisterKeyMapping('+seatbelt', 'HUD: Toggle Seatbelt', 'keyboard', Config.Vehicle.seatbeltKey)

RegisterCommand('+cruise', function()
    if not inVehicle then return end
    local vehicle = GetVehiclePedIsIn(PlayerPedId(), false)
    Vehicle.cruise = not Vehicle.cruise
    if Vehicle.cruise then
        Vehicle.cruiseSpeed = math.floor(GetEntitySpeed(vehicle) * unitFactor() + 0.5)
        SetCruiseControlActive and SetCruiseControlActive(vehicle, true)
    end
    HUD.Send('hud:cruise', Vehicle.cruise and Vehicle.cruiseSpeed or false)
end, false)
RegisterCommand('-cruise', function() end, false)
RegisterKeyMapping('+cruise', 'HUD: Toggle Cruise Control', 'keyboard', Config.Vehicle.cruiseKey)

-- Unbuckled crash ejection
CreateThread(function()
    local lastFrameSpeed = 0
    while true do
        if inVehicle and Vehicle.seatbelt == false and Config.Vehicle.seatbeltDamageEject then
            local vehicle = GetVehiclePedIsIn(PlayerPedId(), false)
            local speed = GetEntitySpeed(vehicle)
            if lastFrameSpeed - speed > 15 and lastFrameSpeed * 3.6 > 100 then
                local ped = PlayerPedId()
                SetEntityCoords(ped, GetOffsetFromEntityInWorldCoords(vehicle, 0.0, 1.0, 1.0))
                SetPedToRagdoll(ped, 4000, 4000, 0, true, true, false)
            end
            lastFrameSpeed = speed
            Wait(50)
        else
            lastFrameSpeed = 0
            Wait(500)
        end
    end
end)
