--- Core status + money loops.
--- Polls health/armor/oxygen/stamina natives and framework needs on a
--- slow tick, diffing against the last payload so the NUI only ever
--- receives messages when something actually changed.

local lastStatus = {}
local lastMoney = {}

local function changed(cache, key, value)
    if cache[key] ~= value then
        cache[key] = value
        return true
    end
    return false
end

local function collectStatus()
    local ped = PlayerPedId()
    local player = PlayerId()
    local health = GetEntityHealth(ped)
    local maxHealth = GetEntityMaxHealth(ped)
    local needs = Framework.GetNeeds()

    local underwater = IsPedSwimmingUnderWater(ped)
    local oxygen = underwater and (GetPlayerUnderwaterTimeRemaining(player) * 10) or 100

    return {
        health = math.max(0, math.floor(((health - 100) / (maxHealth - 100)) * 100)),
        armor = GetPedArmour(ped),
        food = needs.food,
        water = needs.water,
        stress = needs.stress,
        stamina = math.floor(100 - GetPlayerSprintStaminaRemaining(player)),
        oxygen = math.floor(math.max(0, math.min(100, oxygen))),
        dead = IsEntityDead(ped),
    }
end

CreateThread(function()
    while true do
        local status = collectStatus()
        local dirty = false
        for key, value in pairs(status) do
            if changed(lastStatus, key, value) then dirty = true end
        end
        if dirty then HUD.Send('hud:status', status) end
        Wait(Config.Intervals.status)
    end
end)

-- Money: poll and diff. The NUI animates deltas itself (green/red
-- flash + rolling digits), the client just reports fresh totals.
CreateThread(function()
    while true do
        local money = Framework.GetMoney()
        if money and (money.cash ~= lastMoney.cash or money.bank ~= lastMoney.bank or money.crypto ~= lastMoney.crypto) then
            lastMoney = money
            HUD.Send('hud:money', money)
        end
        Wait(Config.Intervals.status)
    end
end)

-- External integrations (bleeding / temperature from medical or
-- weather scripts) push through these events.
RegisterNetEvent('huzaifa-hud:client:bleeding', function(level)
    HUD.Send('hud:bleeding', level)
end)

RegisterNetEvent('huzaifa-hud:client:temperature', function(celsius)
    HUD.Send('hud:temperature', celsius)
end)
