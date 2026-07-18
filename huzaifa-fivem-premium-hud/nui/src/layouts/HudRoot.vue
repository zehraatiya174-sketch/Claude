<script setup>
/**
 * Screen-anchored layout. Each region is an absolutely positioned,
 * click-through container; modules mount into their region and manage
 * their own visibility, so an empty region costs nothing at runtime.
 */
import { useSettingsStore } from '../stores/settings'
import { usePlayerStore } from '../stores/player'
import PlayerInfoPanel from '../components/hud/PlayerInfoPanel.vue'
import ChatPanel from '../components/chat/ChatPanel.vue'
import MinimapCluster from '../components/hud/MinimapCluster.vue'
import VehicleHud from '../components/vehicle/VehicleHud.vue'
import StatusCluster from '../components/status/StatusCluster.vue'
import NotificationList from '../components/notifications/NotificationList.vue'
import ProgressBar from '../components/progress/ProgressBar.vue'
import RadialMenu from '../components/radial/RadialMenu.vue'
import Scoreboard from '../components/scoreboard/Scoreboard.vue'
import SettingsPanel from '../components/settings/SettingsPanel.vue'
import AdminPanel from '../components/settings/AdminPanel.vue'
import { useVehicleStore } from '../stores/vehicle'

const settings = useSettingsStore()
const player = usePlayerStore()
const vehicle = useVehicleStore()
</script>

<template>
  <div class="hud-root">
    <div class="hud-region hud-region--top-left">
      <ChatPanel v-if="player.hudVisible && settings.moduleEnabled('chat')" />
    </div>
    <div class="hud-region hud-region--top-right">
      <Transition name="slide-right" appear>
        <PlayerInfoPanel v-if="player.hudVisible && settings.moduleEnabled('playerInfo')" />
      </Transition>
      <NotificationList v-if="settings.moduleEnabled('notifications')" class="hud-toasts" />
    </div>
    <div class="hud-region hud-region--bottom-left">
      <Transition name="slide-left" appear>
        <MinimapCluster v-if="player.hudVisible && settings.moduleEnabled('minimapOverlay')" />
      </Transition>
    </div>
    <div class="hud-region hud-region--bottom-center">
      <ProgressBar class="hud-progress" />
      <Transition name="rise">
        <VehicleHud
          v-if="player.hudVisible && vehicle.active && settings.moduleEnabled('vehicle')"
        />
      </Transition>
    </div>
    <div class="hud-region hud-region--bottom-right">
      <Transition name="rise" appear>
        <StatusCluster v-if="player.hudVisible && settings.moduleEnabled('status')" />
      </Transition>
    </div>
    <div class="hud-region hud-region--overlay">
      <RadialMenu />
      <Scoreboard />
      <SettingsPanel />
    </div>
    <div class="hud-region hud-region--mid-left">
      <AdminPanel />
    </div>
  </div>
</template>

<style scoped>
.hud-root {
  position: fixed;
  inset: 0;
  pointer-events: none;
}

.hud-region {
  position: absolute;
  display: flex;
  pointer-events: none;
}

.hud-region--top-left {
  top: 1.5rem;
  left: 1.5rem;
  flex-direction: column;
  align-items: flex-start;
}

.hud-region--top-right {
  top: 1.5rem;
  right: 1.5rem;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.6rem;
}

.hud-progress {
  margin-bottom: 0.6rem;
}

/* Sits above the native GTA minimap, which lives in the bottom-left
   safe zone — the overlay wraps it without ever covering it. */
.hud-region--bottom-left {
  left: 1rem;
  bottom: 1rem;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.5rem;
}

.hud-region--bottom-center {
  left: 50%;
  bottom: 1.25rem;
  transform: translateX(-50%);
  flex-direction: column;
  align-items: center;
}

.hud-region--bottom-right {
  right: 1.5rem;
  bottom: 1.25rem;
  flex-direction: column;
  align-items: flex-end;
}

/* Full-screen layer for modal modules: scoreboard, radial, settings */
.hud-region--overlay {
  inset: 0;
  align-items: center;
  justify-content: center;
  gap: 1rem;
}

/* Admin dev overlay: mid-left, clear of chat and minimap */
.hud-region--mid-left {
  left: 1.5rem;
  top: 45%;
  flex-direction: column;
  align-items: flex-start;
}
</style>
