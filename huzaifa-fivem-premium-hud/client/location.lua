--- Location loop: street, district, compass heading, postal, weather.
--- Runs only while the HUD is visible; every value is diffed before
--- being sent so the NUI stays idle when the player stands still.

local headings = { 'N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW' }
local weatherNames = {
    [`CLEAR`] = 'Clear', [`EXTRASUNNY`] = 'Sunny', [`CLOUDS`] = 'Cloudy',
    [`OVERCAST`] = 'Overcast', [`RAIN`] = 'Rain', [`THUNDER`] = 'Thunder',
    [`CLEARING`] = 'Clearing', [`NEUTRAL`] = 'Neutral', [`SNOW`] = 'Snow',
    [`BLIZZARD`] = 'Blizzard', [`SNOWLIGHT`] = 'Light Snow', [`XMAS`] = 'Snow',
    [`HALLOWEEN`] = 'Fog', [`FOGGY`] = 'Foggy', [`SMOG`] = 'Smog',
}

local hasPostals = GetResourceState('nearest-postal') == 'started'
local last = {}

local function getPostal()
    if not hasPostals then return nil end
    local ok, postal = pcall(function()
        return exports['nearest-postal']:getPostal()
    end)
    return ok and postal or nil
end

CreateThread(function()
    while true do
        local ped = PlayerPedId()
        local coords = GetEntityCoords(ped)
        local streetHash, crossingHash = GetStreetNameAtCoord(coords.x, coords.y, coords.z)
        local heading = GetEntityHeading(ped)

        local payload = {
            street = GetStreetNameFromHashKey(streetHash),
            crossing = crossingHash ~= 0 and GetStreetNameFromHashKey(crossingHash) or nil,
            zone = GetLabelText(GetNameOfZone(coords.x, coords.y, coords.z)),
            heading = headings[(math.floor((360 - heading) / 45 + 0.5) % 8) + 1],
            degrees = math.floor(360 - heading + 0.5) % 360,
            postal = getPostal(),
            weather = weatherNames[GetPrevWeatherTypeHashName()] or 'Clear',
        }

        local dirty = false
        for key, value in pairs(payload) do
            if last[key] ~= value then
                last[key] = value
                dirty = true
            end
        end
        if dirty then HUD.Send('hud:location', payload) end

        Wait(Config.Intervals.location)
    end
end)
