# Huzaifa FiveM Premium HUD

A premium, AAA-quality heads-up display for FiveM servers. Original design, glassmorphism styling, buttery-smooth animations, and a fully themeable architecture built on Vue 3 + Vite + TailwindCSS.

![Theme](https://img.shields.io/badge/theme-orange%20%23ff7b00-ff7b00)
![Framework](https://img.shields.io/badge/framework-QB--Core%20%7C%20ESX%20%7C%20Standalone-blue)
![Stack](https://img.shields.io/badge/stack-Vue%203%20%2B%20Vite%20%2B%20Tailwind-42b883)

## Preview

| | |
| --- | --- |
| ![HUD overview](screenshots/hud-overview.png) | ![Scoreboard](screenshots/scoreboard.png) |
| ![Radial menu](screenshots/radial-menu.png) | ![Purple theme](screenshots/settings-theme-purple.png) |

## Features

- **Player Info Panel** (top right) — server logo & name, player ID, online/max players, 24h clock, date, cash / bank / crypto with rolling numbers and green/red delta flashes, ping and FPS.
- **RP Chat** (top left) — scrollable, role-colored messages (Admin, System, EMS, Police, Gang, Family, Ad, OOC, Local, /me, /do), auto-scroll, old-message fading, configurable history.
- **Minimap Overlays** (bottom left) — street, zone, heading compass, postal, weather, mic status with talking animation, voice range, radio, seatbelt, engine, fuel, lock and damage indicators. The native GTA minimap is never replaced.
- **Vehicle HUD** (bottom center) — digital speed with rolling digits, RPM bar with redline glow, gear, fuel, engine health, nitro, cruise control, seatbelt and turn indicators.
- **Player Status** (bottom right) — animated SVG rings for health, armor, food, water, stress, stamina, oxygen, bleeding and temperature.
- **Voice System** — muted / whisper / normal / shout / radio / phone-call states, each with its own icon and color.
- **Notifications** — animated queue with blur, glow, progress bar, slide & dismiss animations; success / warning / error / info / EMS / police / admin variants.
- **Progress Bars** — linear and circular, cancelable, animated.
- **Radial Menu** — premium interaction wheel with icons, hover states and keyboard navigation.
- **Keybind Hints** — floating configurable key hints, e.g. `[E] Interact`.
- **Scoreboard** (TAB) — animated opening, search, avatars, ID, job, gang, playtime, priority, ping, role badges.
- **Admin Mode** — coordinates, heading, FPS, ping, entity counts and performance metrics, visible to admins only.
- **Settings Panel** — theme, primary color, opacity, blur, scale, animations and per-module toggles, saved locally.
- **Theme Customizer** — live switching between Orange, Blue, Purple, Red, Green, White and Pink. One CSS variable recolors the entire HUD.

## Tech Stack

| Layer     | Technology                                              |
| --------- | ------------------------------------------------------- |
| UI        | Vue 3 (Composition API), Pinia, @vueuse/motion           |
| Build     | Vite, TailwindCSS 4                                      |
| Styling   | CSS variables, glassmorphism, animated gradients         |
| Game      | FiveM NUI, QB-Core / ESX adapters, standalone fallback   |
| Icons     | Lucide (SVG)                                             |
| Font      | Inter (self-hosted), SF Pro Display / Poppins fallbacks  |

## Installation

1. Drop `huzaifa-fivem-premium-hud` into your server's `resources` folder.
2. Add `ensure huzaifa-fivem-premium-hud` to your `server.cfg`.
3. Pick your framework in `shared/config.lua` (`auto`, `qb`, `esx` or `standalone`).
4. Restart the server. Done — the `html/` folder ships pre-built.

See [docs/INSTALL.md](docs/INSTALL.md) for details, [docs/CONFIG.md](docs/CONFIG.md) for every option, [docs/EVENTS.md](docs/EVENTS.md) and [docs/EXPORTS.md](docs/EXPORTS.md) for the integration API, and [docs/THEMING.md](docs/THEMING.md) for theming.

## Development

```bash
cd nui
npm install
npm run dev      # browser dev server with mocked NUI data
npm run build    # outputs production bundle to ../html
```

## Project Structure

```
huzaifa-fivem-premium-hud/
├── client/          # Lua client (HUD loops, framework adapters, NUI bridge)
├── server/          # Lua server (player counts, restart timer, admin checks)
├── shared/          # Lua config shared by client & server
├── nui/             # Vue 3 + Vite + Tailwind source
│   └── src/
│       ├── components/   # One folder per HUD module
│       ├── composables/  # NUI bridge, animation & formatting helpers
│       ├── stores/       # Pinia stores (one per data domain)
│       ├── layouts/      # Screen-anchored layout regions
│       ├── config/       # theme.js + hud.js (single source of truth)
│       ├── styles/       # Tokens, glass surfaces, animations
│       └── utils/        # Pure helpers
├── html/            # Pre-built production bundle (Vite output)
├── docs/            # Installation, config, events, exports, theming
├── fxmanifest.lua
└── LICENSE
```

## License

MIT — see [LICENSE](LICENSE).
