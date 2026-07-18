--- Scoreboard data provider. Builds the player list on demand
--- (TAB press) rather than on a timer, so idle servers do zero work.

local QBCore = GetResourceState('qb-core') == 'started' and exports['qb-core']:GetCoreObject() or nil
local ESX = GetResourceState('es_extended') == 'started' and exports['es_extended']:getSharedObject() or nil

local joinTimes = {}

AddEventHandler('playerJoining', function()
    joinTimes[tostring(source)] = os.time()
end)

AddEventHandler('playerDropped', function()
    joinTimes[tostring(source)] = nil
end)

local function playerEntry(id)
    local numeric = tonumber(id)
    local entry = {
        id = numeric,
        name = GetPlayerName(numeric),
        ping = GetPlayerPing(numeric),
        playtime = os.time() - (joinTimes[id] or os.time()),
        job = nil,
        gang = nil,
        role = IsPlayerAceAllowed(numeric, Config.Admin.ace) and 'admin' or nil,
    }

    if QBCore then
        local player = QBCore.Functions.GetPlayer(numeric)
        if player then
            entry.job = player.PlayerData.job and player.PlayerData.job.label or nil
            entry.gang = player.PlayerData.gang and player.PlayerData.gang.label ~= 'No Gang' and player.PlayerData.gang.label or nil
        end
    elseif ESX then
        local player = ESX.GetPlayerFromId(numeric)
        if player then
            entry.job = player.getJob() and player.getJob().label or nil
        end
    end

    return entry
end

RegisterNetEvent('huzaifa-hud:server:scoreboard', function()
    local src = source
    local players = {}
    for _, id in ipairs(GetPlayers()) do
        players[#players + 1] = playerEntry(id)
    end
    table.sort(players, function(a, b) return a.id < b.id end)
    TriggerClientEvent('huzaifa-hud:client:scoreboard', src, players)
end)
