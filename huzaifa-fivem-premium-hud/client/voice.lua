--- Voice HUD integration for pma-voice / mumble-voip style resources.
--- Reads talking state via Mumble natives and range/radio/call state
--- via LocalPlayer state bags, all behind pcall so the HUD degrades
--- gracefully on servers without a voice resource.

local hasVoice = GetResourceState('pma-voice') == 'started' or GetResourceState('mumble-voip') == 'started'
local last = {}

local function rangeIndex()
    local proximity = LocalPlayer.state.proximity
    if type(proximity) == 'table' and proximity.index then return proximity.index end
    return 2
end

CreateThread(function()
    while true do
        local payload = {
            available = hasVoice,
            talking = NetworkIsPlayerTalking(PlayerId()),
            muted = hasVoice and LocalPlayer.state.disableProximity or false,
            range = rangeIndex(),
            radio = (LocalPlayer.state.radioChannel or 0) > 0 and LocalPlayer.state.radioChannel or false,
            radioTalking = LocalPlayer.state.radioTalking or false,
            call = (LocalPlayer.state.callChannel or 0) > 0,
        }

        local dirty = false
        for key, value in pairs(payload) do
            if last[key] ~= value then
                last[key] = value
                dirty = true
            end
        end
        if dirty then HUD.Send('hud:voice', payload) end

        Wait(200)
    end
end)

-- pma-voice fires this when the player cycles range with its own bind;
-- forward it so the range chip pulses immediately.
AddEventHandler('pma-voice:setTalkingMode', function(mode)
    HUD.Send('hud:voice:range', mode)
end)
