fx_version 'cerulean'
game 'gta5'
lua54 'yes'

name 'huzaifa-fivem-premium-hud'
author 'Huzaifa'
description 'Premium AAA-quality HUD for FiveM — Vue 3, glassmorphism, fully themeable'
version '1.0.0'

ui_page 'html/index.html'

shared_scripts {
    'shared/config.lua',
}

client_scripts {
    'client/framework.lua',
    'client/main.lua',
    'client/hud.lua',
    'client/location.lua',
    'client/vehicle.lua',
    'client/voice.lua',
    'client/chat.lua',
    'client/notify.lua',
    'client/progress.lua',
    'client/radial.lua',
    'client/scoreboard.lua',
    'client/admin.lua',
    'client/exports.lua',
}

server_scripts {
    'server/main.lua',
    'server/scoreboard.lua',
}

files {
    'html/index.html',
    'html/assets/*',
}
