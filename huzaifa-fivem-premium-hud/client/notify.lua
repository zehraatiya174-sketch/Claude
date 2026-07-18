--- Notification bridge. Other resources call the export or event;
--- QB/ESX default notifications are transparently rerouted so every
--- toast on the server renders through the premium queue.

local counter = 0

--- @param data table|string { title?, message, type?, duration?, icon? }
function Notify(data)
    if type(data) == 'string' then data = { message = data } end
    counter = counter + 1
    HUD.Send('hud:notify', {
        id = counter,
        title = data.title,
        message = data.message or '',
        type = data.type or 'info',        -- success|warning|error|info|ems|police|admin
        duration = data.duration or 5000,
        icon = data.icon,
    })
end

RegisterNetEvent('huzaifa-hud:notify', function(data)
    Notify(data)
end)

-- Reroute framework notifications into the premium queue
if Framework.type == 'qb' then
    local map = { primary = 'info', error = 'error', success = 'success', police = 'police', ambulance = 'ems' }
    RegisterNetEvent('QBCore:Notify', function(text, kind, duration)
        local message = type(text) == 'table' and text.text or text
        local caption = type(text) == 'table' and text.caption or nil
        Notify({ title = caption, message = message, type = map[kind] or 'info', duration = duration })
    end)
elseif Framework.type == 'esx' then
    RegisterNetEvent('esx:showNotification', function(message, kind, duration)
        local map = { info = 'info', success = 'success', error = 'error' }
        Notify({ message = message, type = map[kind] or 'info', duration = duration })
    end)
end
