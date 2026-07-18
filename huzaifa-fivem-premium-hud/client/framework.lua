--- Framework abstraction layer.
--- Detects QB-Core / ESX at runtime (or honors a forced value from
--- Config.Framework) and exposes one uniform API to the rest of the
--- client, so no other file ever branches on the framework.
Framework = {
    type = 'standalone',
    core = nil,
}

local esxStatus = { hunger = nil, thirst = nil, stress = nil }

local function detect()
    if Config.Framework == 'qb' or (Config.Framework == 'auto' and GetResourceState('qb-core') == 'started') then
        Framework.type = 'qb'
        Framework.core = exports['qb-core']:GetCoreObject()
    elseif Config.Framework == 'esx' or (Config.Framework == 'auto' and GetResourceState('es_extended') == 'started') then
        Framework.type = 'esx'
        Framework.core = exports['es_extended']:getSharedObject()
    end
end

detect()

-- esx_status pushes hunger/thirst on its own tick; cache the latest values
AddEventHandler('esx_status:onTick', function(status)
    for _, entry in ipairs(status) do
        if entry.name == 'hunger' then esxStatus.hunger = entry.percent end
        if entry.name == 'thirst' then esxStatus.thirst = entry.percent end
        if entry.name == 'stress' then esxStatus.stress = entry.percent end
    end
end)

--- Returns { cash, bank, crypto } or nil values when unavailable.
function Framework.GetMoney()
    if Framework.type == 'qb' then
        local data = Framework.core.Functions.GetPlayerData()
        if data and data.money then
            return { cash = data.money.cash or 0, bank = data.money.bank or 0, crypto = data.money.crypto }
        end
    elseif Framework.type == 'esx' then
        local data = Framework.core.GetPlayerData()
        local money = { cash = 0, bank = 0 }
        for _, account in ipairs(data.accounts or {}) do
            if account.name == 'money' then money.cash = account.money end
            if account.name == 'bank' then money.bank = account.money end
            if account.name == 'crypto' or account.name == 'black_money' then money.crypto = money.crypto or account.money end
        end
        return money
    end
    return { cash = 0, bank = 0 }
end

--- Returns hunger/thirst/stress as 0-100 percentages, nil when the
--- framework doesn't track them (standalone hides those rings).
function Framework.GetNeeds()
    if Framework.type == 'qb' then
        local data = Framework.core.Functions.GetPlayerData()
        local meta = data and data.metadata or {}
        return { food = meta.hunger, water = meta.thirst, stress = meta.stress }
    elseif Framework.type == 'esx' then
        return { food = esxStatus.hunger, water = esxStatus.thirst, stress = esxStatus.stress }
    end
    return { food = nil, water = nil, stress = nil }
end

--- Returns { name, label, gang } identity info for the scoreboard/admin HUD.
function Framework.GetIdentity()
    if Framework.type == 'qb' then
        local data = Framework.core.Functions.GetPlayerData()
        if data and data.charinfo then
            return {
                name = ('%s %s'):format(data.charinfo.firstname or '', data.charinfo.lastname or ''),
                job = data.job and data.job.label or nil,
                gang = data.gang and data.gang.label or nil,
            }
        end
    elseif Framework.type == 'esx' then
        local data = Framework.core.GetPlayerData()
        return { name = data.name, job = data.job and data.job.label or nil, gang = nil }
    end
    return { name = GetPlayerName(PlayerId()), job = nil, gang = nil }
end
