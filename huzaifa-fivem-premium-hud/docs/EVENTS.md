# Events

## Client events (TriggerEvent / TriggerClientEvent)

| Event                              | Payload                          | Purpose                       |
| ---------------------------------- | -------------------------------- | ----------------------------- |
| `huzaifa-hud:notify`               | notification table (see EXPORTS) | Show a toast                  |
| `huzaifa-hud:progress`             | progress table                   | Start a progress bar          |
| `huzaifa-hud:client:chat`          | `{ role, author, message }`      | Add a chat line               |
| `huzaifa-hud:client:bleeding`      | `0 \| 1 \| 2`                    | Bleeding indicator            |
| `huzaifa-hud:client:temperature`   | number (°C)                      | Temperature chip              |
| `huzaifa-hud:radial:<id>`          | —                                | Fired on radial selection     |
| `huzaifa-hud:radialSelected`       | `id`                             | Catch-all radial selection    |
| `huzaifa-hud:seatbelt`             | boolean                          | Seatbelt state changed        |

## Server events the HUD listens to

| Event                              | Source | Purpose                          |
| ---------------------------------- | ------ | -------------------------------- |
| `huzaifa-hud:server:ready`         | client | Player HUD loaded; sends counts  |
| `huzaifa-hud:server:chat`          | client | Proximity chat line              |
| `huzaifa-hud:server:scoreboard`    | client | Request scoreboard payload       |
| `huzaifa-hud:server:checkAdmin`    | client | Verify `hud.admin` ace           |

## Commands

`/hud`, `/hudsettings`, `/devhud`, `/announce <text>` (admin),
`/ooc`, `/me`, `/do`, `/ad`.

## NUI messages (internal contract)

All Lua → interface traffic uses `{ action, data }`. Actions:
`hud:config`, `hud:visible`, `hud:status`, `hud:money`, `hud:players`,
`hud:ping`, `hud:restart`, `hud:location`, `hud:voice`, `hud:voice:range`,
`hud:vehicle:enter`, `hud:vehicle`, `hud:vehicle:exit`, `hud:seatbelt`,
`hud:cruise`, `hud:chat:message`, `hud:chat:open`, `hud:notify`,
`hud:progress:start`, `hud:progress:cancel`, `hud:radial`,
`hud:radial:release`, `hud:scoreboard`, `hud:scoreboard:data`,
`hud:settings`, `hud:admin`, `hud:admin:data`, `hud:keybinds`,
`hud:bleeding`, `hud:temperature`, `hud:stress`.

Interface → Lua callbacks: `hud:ready`, `chatSubmit`, `chatClose`,
`progressDone`, `radialSelect`, `radialClose`, `closeSettings`.
