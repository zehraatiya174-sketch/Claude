--- RP chat client. Replaces the default FiveM chat UI: opens the
--- premium input on T, forwards submitted lines to the server, and
--- renders any 'chat:addMessage' traffic other resources emit.

SetTextChatEnabled(false)

local open = false

local function openChat()
    if open then return end
    open = true
    HUD.Focus(true)
    HUD.Send('hud:chat:open', true)
end

RegisterCommand('+hudchat', function()
    if Config.Modules.chat then openChat() end
end, false)
RegisterCommand('-hudchat', function() end, false)
RegisterKeyMapping('+hudchat', 'HUD: Open Chat', 'keyboard', Config.Chat.key)

RegisterNUICallback('chatSubmit', function(data, cb)
    open = false
    HUD.Focus(false)
    local text = data and data.message or ''
    if text ~= '' then
        if text:sub(1, 1) == '/' then
            ExecuteCommand(text:sub(2))
        else
            TriggerServerEvent('huzaifa-hud:server:chat', text)
        end
    end
    cb({ ok = true })
end)

RegisterNUICallback('chatClose', function(_, cb)
    open = false
    HUD.Focus(false)
    cb({ ok = true })
end)

--- Normalizes a chat payload and hands it to the NUI.
--- @param data table { role?, author?, message, color? }
function AddChatMessage(data)
    HUD.Send('hud:chat:message', {
        role = data.role or 'local',
        author = data.author,
        message = data.message,
        color = data.color,
    })
end

RegisterNetEvent('huzaifa-hud:client:chat', function(data)
    AddChatMessage(data)
end)

-- Compatibility with resources that use the stock chat event.
-- args = { author, message }; templateId/multiline are ignored.
AddEventHandler('chat:addMessage', function(message)
    if type(message) == 'string' then
        AddChatMessage({ message = message, role = 'system' })
        return
    end
    local args = message.args or {}
    AddChatMessage({
        author = #args > 1 and args[1] or nil,
        message = #args > 1 and args[2] or args[1] or '',
        role = message.role or 'local',
    })
end)
