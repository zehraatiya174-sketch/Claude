--- Server core: player counts, restart countdown, ping relay,
--- admin verification and RP chat routing.

local playerCount = 0

local function nextRestartTimestamp()
    local now = os.time()
    local today = os.date('*t', now)
    local candidates = {}
    for _, hour in ipairs(Config.Server.restartHours) do
        local at = os.time({ year = today.year, month = today.month, day = today.day, hour = hour, min = 0, sec = 0 })
        if at <= now then at = at + 86400 end
        candidates[#candidates + 1] = at
    end
    table.sort(candidates)
    return candidates[1]
end

local function broadcastPlayers()
    playerCount = #GetPlayers()
    TriggerClientEvent('huzaifa-hud:client:players', -1, playerCount)
end

RegisterNetEvent('huzaifa-hud:server:ready', function()
    local src = source
    broadcastPlayers()
    TriggerClientEvent('huzaifa-hud:client:restart', src, nextRestartTimestamp())
    TriggerClientEvent('huzaifa-hud:client:ping', src, GetPlayerPing(src))
end)

AddEventHandler('playerDropped', function()
    SetTimeout(500, broadcastPlayers)
end)

-- Ping relay: clients can't read their own ping, so push it on the
-- slow tick alongside a player count refresh.
CreateThread(function()
    while true do
        Wait(Config.Intervals.slow)
        for _, id in ipairs(GetPlayers()) do
            TriggerClientEvent('huzaifa-hud:client:ping', tonumber(id), GetPlayerPing(id))
        end
    end
end)

-- Admin verification against the configured ace permission
RegisterNetEvent('huzaifa-hud:server:checkAdmin', function()
    local src = source
    if IsPlayerAceAllowed(src, Config.Admin.ace) then
        TriggerClientEvent('huzaifa-hud:client:adminGranted', src)
    else
        TriggerClientEvent('huzaifa-hud:client:adminState', src, false)
    end
end)

-- RP chat routing ----------------------------------------------------
-- Proximity text: broadcast to players within 20m of the sender.
local CHAT_RANGE = 20.0

RegisterNetEvent('huzaifa-hud:server:chat', function(text)
    local src = source
    if type(text) ~= 'string' or #text == 0 or #text > 256 then return end
    local senderPed = GetPlayerPed(src)
    local senderCoords = GetEntityCoords(senderPed)
    local author = ('%s [%d]'):format(GetPlayerName(src), src)

    for _, id in ipairs(GetPlayers()) do
        local target = tonumber(id)
        local coords = GetEntityCoords(GetPlayerPed(target))
        if #(coords - senderCoords) <= CHAT_RANGE then
            TriggerClientEvent('huzaifa-hud:client:chat', target, {
                role = 'local',
                author = author,
                message = text,
            })
        end
    end
end)

--- Broadcast helper for announcements and role messages; exported so
--- job/gang resources can post colored messages with one call.
--- @param data table { role, author?, message }
--- @param target number|nil server id, nil broadcasts to everyone
local function sendMessage(data, target)
    TriggerClientEvent('huzaifa-hud:client:chat', target or -1, data)
end

exports('SendChatMessage', sendMessage)

--- Server-side notification export: Notify({...}, playerId)
exports('Notify', function(data, target)
    TriggerClientEvent('huzaifa-hud:notify', target or -1, data)
end)

-- /announce for admins → styled system broadcast
RegisterCommand('announce', function(src, args)
    if src ~= 0 and not IsPlayerAceAllowed(src, Config.Admin.ace) then return end
    local text = table.concat(args, ' ')
    if #text == 0 then return end
    sendMessage({ role = 'system', author = 'Announcement', message = text })
end, false)

-- Role chat commands: /ooc, /me, /do, /ad
local roleCommands = {
    ooc = { role = 'ooc', broadcast = true },
    me = { role = 'me', broadcast = false },
    ['do'] = { role = 'do', broadcast = false },
    ad = { role = 'ad', broadcast = true },
}

for command, spec in pairs(roleCommands) do
    RegisterCommand(command, function(src, args)
        if src == 0 then return end
        local text = table.concat(args, ' ')
        if #text == 0 then return end
        local payload = {
            role = spec.role,
            author = ('%s [%d]'):format(GetPlayerName(src), src),
            message = text,
        }
        if spec.broadcast then
            sendMessage(payload)
        else
            -- /me and /do stay proximity-scoped
            local senderCoords = GetEntityCoords(GetPlayerPed(src))
            for _, id in ipairs(GetPlayers()) do
                local target = tonumber(id)
                if #(GetEntityCoords(GetPlayerPed(target)) - senderCoords) <= CHAT_RANGE then
                    sendMessage(payload, target)
                end
            end
        end
    end, false)
end
