--- Progress bar API. Supports linear and circular styles, optional
--- cancel (X), and busy-guarding so overlapping calls fail cleanly.

Progress = {
    active = false,
    onFinish = nil,
}

--- @param data table { label, duration, style? 'linear'|'circular', canCancel?, anim? {dict, clip} }
--- @param onFinish fun(cancelled: boolean)|nil
function StartProgress(data, onFinish)
    if Progress.active then return false end
    Progress.active = true
    Progress.onFinish = onFinish

    if data.anim and data.anim.dict then
        RequestAnimDict(data.anim.dict)
        local deadline = GetGameTimer() + 3000
        while not HasAnimDictLoaded(data.anim.dict) and GetGameTimer() < deadline do Wait(10) end
        TaskPlayAnim(PlayerPedId(), data.anim.dict, data.anim.clip, 3.0, 3.0, -1, 49, 0, false, false, false)
    end

    HUD.Send('hud:progress:start', {
        label = data.label or 'Working...',
        duration = data.duration or 5000,
        style = data.style or 'linear',
        canCancel = data.canCancel ~= false,
    })
    return true
end

function CancelProgress()
    if not Progress.active then return end
    HUD.Send('hud:progress:cancel')
end

local function finish(cancelled)
    if not Progress.active then return end
    Progress.active = false
    ClearPedTasks(PlayerPedId())
    local callback = Progress.onFinish
    Progress.onFinish = nil
    if callback then callback(cancelled) end
end

RegisterNUICallback('progressDone', function(data, cb)
    finish(data and data.cancelled or false)
    cb({ ok = true })
end)

RegisterCommand('+cancelprogress', function()
    if Progress.active then CancelProgress() end
end, false)
RegisterCommand('-cancelprogress', function() end, false)
RegisterKeyMapping('+cancelprogress', 'HUD: Cancel Progress', 'keyboard', 'X')

RegisterNetEvent('huzaifa-hud:progress', function(data)
    StartProgress(data)
end)
