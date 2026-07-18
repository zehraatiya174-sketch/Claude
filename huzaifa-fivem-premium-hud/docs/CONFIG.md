# Configuration

Everything lives in `shared/config.lua` and is pushed to the interface at
runtime — no JavaScript edits are ever required.

## Config.Framework

`'auto'` (default) detects `qb-core` / `es_extended` at startup. Force
`'qb'`, `'esx'` or `'standalone'` to skip detection.

## Config.Server

| Key            | Purpose                                             |
| -------------- | --------------------------------------------------- |
| `name`         | Shown in the player info panel and scoreboard       |
| `logo`         | File in `html/` (drop your own) or a full URL       |
| `discord`      | Display string in the scoreboard header             |
| `website`      | Display string in the scoreboard header             |
| `maxPlayers`   | Denominator for the online counter                  |
| `restartHours` | 24h server times used for the restart countdown     |

## Config.Theme

| Key          | Range                | Notes                                  |
| ------------ | -------------------- | -------------------------------------- |
| `preset`     | orange, blue, purple, red, green, white, pink | server default |
| `primary`    | any hex              | used when players pick "custom"        |
| `opacity`    | 0.5 – 1.0            | global surface opacity                 |
| `blur`       | 0 – 24 px            | glass backdrop blur                    |
| `scale`      | 0.8 – 1.2            | whole-HUD scale                        |
| `animations` | boolean              | global animation kill switch           |

Players can override all of this live in `/hudsettings`; their choices
persist locally. The server theme applies until a player customizes.

## Config.Modules

Boolean per module: `playerInfo`, `chat`, `minimapOverlay`, `compass`,
`vehicle`, `status`, `voice`, `notifications`, `keybinds`, `scoreboard`,
`settings`.

## Config.Chat

`history` (messages kept), `visible` (tail shown when closed),
`fadeAfter` (ms before idle messages fade), `key`.

## Config.Status

`order` — display order of the rings; `hideWhenFull` — rings that
disappear at 100%; `showBleeding` / `showTemperature` toggles.

## Config.Vehicle

`unit` (`'kmh'`/`'mph'`), `maxSpeed`, `seatbeltKey`, `cruiseKey`,
`seatbeltDamageEject`.

## Config.Voice / Config.Keybinds / Config.Radial

Voice range labels, the default hint chips, and the radial wheel items
(`{ id, label, icon }` — icons: user, car, backpack, smile, phone,
briefcase, wrench, shield, heart, map-pin, radio, hand).

## Config.Admin

`ace` — ace permission for `/devhud` and `/announce`; `updateMs` —
admin metrics refresh rate.

## Config.Intervals

`fast` (vehicle telemetry), `status` (needs/money), `location`,
`slow` (ping/count). Raise these to trade freshness for CPU.
