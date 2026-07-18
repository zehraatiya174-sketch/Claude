<script setup>
/**
 * In-game settings sheet (/hudsettings): live theme customizer,
 * display sliders and per-module toggles. Every change applies
 * instantly through the theme system and persists to localStorage.
 */
import { computed } from 'vue'
import { X, Palette, SunMedium, ToggleRight, RotateCcw, Pipette } from 'lucide-vue-next'
import { useSettingsStore } from '../../stores/settings'
import { presets } from '../../config/theme'
import ToggleSwitch from '../common/ToggleSwitch.vue'
import SliderControl from '../common/SliderControl.vue'

const settings = useSettingsStore()

const moduleList = [
  { id: 'playerInfo', label: 'Player Info Panel' },
  { id: 'chat', label: 'Chat' },
  { id: 'minimapOverlay', label: 'Minimap Overlays' },
  { id: 'compass', label: 'Compass' },
  { id: 'vehicle', label: 'Vehicle HUD' },
  { id: 'status', label: 'Status Rings' },
  { id: 'voice', label: 'Voice HUD' },
  { id: 'notifications', label: 'Notifications' },
  { id: 'keybinds', label: 'Keybind Hints' },
  { id: 'scoreboard', label: 'Scoreboard' },
]

const opacityPct = computed({
  get: () => Math.round(settings.theme.opacity * 100),
  set: (value) => settings.updateTheme({ opacity: value / 100 }),
})
const blurPx = computed({
  get: () => settings.theme.blur,
  set: (value) => settings.updateTheme({ blur: value }),
})
const scalePct = computed({
  get: () => Math.round(settings.theme.scale * 100),
  set: (value) => settings.updateTheme({ scale: value / 100 }),
})
const animations = computed({
  get: () => settings.theme.animations,
  set: (value) => settings.updateTheme({ animations: value }),
})
const customColor = computed({
  get: () => settings.theme.custom || presets[settings.theme.preset]?.primary || '#ff7b00',
  set: (value) => settings.updateTheme({ custom: value }),
})

const pickPreset = (name) => settings.updateTheme({ preset: name, custom: null })

const moduleModel = (id) =>
  computed({
    get: () => settings.moduleEnabled(id),
    set: (value) => settings.toggleModule(id, value),
  })

const models = Object.fromEntries(moduleList.map(({ id }) => [id, moduleModel(id)]))
</script>

<template>
  <Transition name="pop">
    <section v-if="settings.panelOpen" class="panel glass glass--accent">
      <header class="panel__head">
        <h2 class="gradient-text">HUD Settings</h2>
        <button class="panel__close" aria-label="Close" @click="settings.closePanel()">
          <X />
        </button>
      </header>

      <div class="panel__body">
        <!-- Theme -->
        <section class="panel__group">
          <h3><Palette />Theme</h3>
          <div class="panel__swatches">
            <button
              v-for="(accent, name) in presets"
              :key="name"
              class="panel__swatch"
              :class="{ 'panel__swatch--active': !settings.theme.custom && settings.theme.preset === name }"
              :style="{ '--swatch': accent.primary }"
              :title="name"
              @click="pickPreset(name)"
            />
            <label class="panel__swatch panel__swatch--custom" :class="{ 'panel__swatch--active': settings.theme.custom }" title="Custom color">
              <Pipette />
              <input v-model="customColor" type="color" />
            </label>
          </div>
        </section>

        <!-- Display -->
        <section class="panel__group">
          <h3><SunMedium />Display</h3>
          <SliderControl v-model="opacityPct" label="Opacity" :min="50" :max="100" suffix="%" />
          <SliderControl v-model="blurPx" label="Blur" :min="0" :max="24" suffix="px" />
          <SliderControl v-model="scalePct" label="Scale" :min="80" :max="120" suffix="%" />
          <ToggleSwitch v-model="animations" label="Animations" />
        </section>

        <!-- Modules -->
        <section class="panel__group">
          <h3><ToggleRight />Modules</h3>
          <ToggleSwitch
            v-for="entry in moduleList"
            :key="entry.id"
            v-model="models[entry.id].value"
            :label="entry.label"
          />
        </section>
      </div>

      <footer class="panel__foot">
        <button class="panel__reset" @click="settings.resetToDefaults()">
          <RotateCcw />Reset to defaults
        </button>
      </footer>
    </section>
  </Transition>
</template>

<style scoped>
.panel {
  width: 21rem;
  max-height: 78vh;
  display: flex;
  flex-direction: column;
  pointer-events: auto;
}

.panel__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.9rem 1rem 0.7rem;
  border-bottom: 1px solid var(--border);
}

.panel__head h2 {
  font-size: 0.95rem;
  font-weight: 900;
  letter-spacing: 0.03em;
}

.panel__close {
  display: grid;
  place-items: center;
  width: 1.7rem;
  height: 1.7rem;
  border: none;
  border-radius: 8px;
  background: var(--glass-light);
  color: var(--text-secondary);
  cursor: pointer;
  transition: color 0.2s ease, background-color 0.2s ease;
}

.panel__close:hover {
  color: var(--danger);
  background: color-mix(in srgb, var(--danger) 15%, transparent);
}

.panel__close svg {
  width: 0.9rem;
  height: 0.9rem;
}

.panel__body {
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: 0.9rem 1rem;
}

.panel__group {
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
}

.panel__group h3 {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.64rem;
  font-weight: 800;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--text-muted);
}

.panel__group h3 svg {
  width: 0.8rem;
  height: 0.8rem;
  color: var(--primary);
}

.panel__swatches {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
}

.panel__swatch {
  position: relative;
  width: 1.9rem;
  height: 1.9rem;
  border-radius: 10px;
  border: 2px solid transparent;
  background: var(--swatch);
  cursor: pointer;
  transition: transform 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease;
}

.panel__swatch:hover {
  transform: translateY(-2px);
}

.panel__swatch--active {
  border-color: var(--text);
  box-shadow: 0 0 12px var(--swatch, rgba(var(--primary-rgb), 0.7));
}

.panel__swatch--custom {
  display: grid;
  place-items: center;
  background:
    conic-gradient(#ff4655, #ffc247, #2fd575, #2f8bff, #9d5cff, #ff5ca8, #ff4655);
  color: #fff;
}

.panel__swatch--custom svg {
  width: 0.85rem;
  height: 0.85rem;
  filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.7));
}

.panel__swatch--custom input {
  position: absolute;
  inset: 0;
  opacity: 0;
  cursor: pointer;
}

.panel__foot {
  padding: 0.7rem 1rem 0.9rem;
  border-top: 1px solid var(--border);
}

.panel__reset {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.4rem 0.75rem;
  border: 1px solid var(--border);
  border-radius: 10px;
  background: var(--glass-light);
  color: var(--text-secondary);
  font-size: 0.72rem;
  font-weight: 700;
  cursor: pointer;
  transition: color 0.2s ease, border-color 0.2s ease;
}

.panel__reset:hover {
  color: var(--text);
  border-color: rgba(var(--primary-rgb), 0.5);
}

.panel__reset svg {
  width: 0.8rem;
  height: 0.8rem;
}
</style>
