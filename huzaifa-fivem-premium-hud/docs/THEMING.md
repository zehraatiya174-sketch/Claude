# Theming

The entire interface is painted from CSS variables written by one
function — `applyTheme()` in `nui/src/config/theme.js`. No component
hardcodes a color.

## Variables

| Variable            | Role                                   |
| ------------------- | -------------------------------------- |
| `--primary`         | Accent: glows, rings, active states    |
| `--primary-dark`    | Gradient tail of the accent            |
| `--primary-light`   | Gradient head / highlights             |
| `--primary-rgb`     | `r, g, b` triplet for rgba() mixes     |
| `--background`      | Base canvas tone (dev preview)         |
| `--surface`         | Opaque panel surfaces                  |
| `--glass`           | Translucent glass panels               |
| `--glass-light`     | Inner chips / tracks on glass          |
| `--success` / `--danger` / `--warning` / `--info` | feedback colors |
| `--text` / `--text-secondary` / `--text-muted`    | type hierarchy  |
| `--border`          | 1px hairlines on glass                 |
| `--shadow`          | Panel drop shadow                      |
| `--hud-opacity`     | Global surface opacity (0.5–1)         |
| `--hud-blur`        | Glass backdrop blur                    |
| `--hud-scale`       | Root font-size multiplier (whole HUD)  |

## Changing the server default

```lua
-- shared/config.lua
Config.Theme.preset = 'blue'      -- or:
Config.Theme.preset = 'custom'
Config.Theme.primary = '#00e5a0'
```

## Adding a preset

Add one line to `presets` in `nui/src/config/theme.js`:

```js
teal: { primary: '#14b8a6', primaryDark: '#0f8f82', primaryLight: '#5eead4' },
```

Rebuild (`npm run build`) — the new swatch appears in the settings
panel automatically, since the customizer iterates the preset map.

## Role & vital colors

Chat role accents live in `nui/src/config/roles.js`; status ring
colors in the registry at the top of
`nui/src/components/status/StatusCluster.vue`. Semantic colors
(police blue, EMS pink…) are intentionally fixed so RP conventions
survive theme switches; anything tied to the theme uses `var(--…)`.
