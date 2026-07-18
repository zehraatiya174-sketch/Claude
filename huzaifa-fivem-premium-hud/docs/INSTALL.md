# Installation

## Requirements

- FiveM server (artifact 6683 or newer recommended)
- Optional: QB-Core or ESX (the HUD auto-detects both; standalone works out of the box)
- Optional: `pma-voice` (or a mumble-based voice resource) for the voice HUD
- Optional: `nearest-postal` for postal codes in the location bar

## Steps

1. Copy `huzaifa-fivem-premium-hud` into your server's `resources/` folder.
2. Add to `server.cfg`:

   ```cfg
   ensure huzaifa-fivem-premium-hud
   ```

3. (Optional) Pick your framework explicitly in `shared/config.lua`:

   ```lua
   Config.Framework = 'auto'   -- 'qb' | 'esx' | 'standalone'
   ```

4. Grant staff access to the admin overlay and `/announce`:

   ```cfg
   add_ace group.admin hud.admin allow
   ```

5. Restart the server. The `html/` folder ships pre-built — no npm needed on the server.

## Default controls

| Key       | Action                          |
| --------- | ------------------------------- |
| `T`       | Open chat                       |
| `TAB`     | Scoreboard (hold)               |
| `F1`      | Radial menu (hold)              |
| `B`       | Toggle seatbelt                 |
| `CapsLock`| Toggle cruise control           |
| `X`       | Cancel progress action          |
| `/hud`    | Toggle the whole HUD            |
| `/hudsettings` | Open the settings panel    |
| `/devhud` | Toggle admin overlay (ace-gated)|

All keys are FiveM key mappings — players can rebind them under
Settings → Key Bindings → FiveM.

## Rebuilding the interface (developers only)

```bash
cd nui
npm install
npm run dev     # live dev server with simulated game data
npm run build   # writes the production bundle to ../html
```
