<script setup>
/** Animated toast stack below the player info panel. */
import { useNotifyStore } from '../../stores/notify'
import NotificationToast from './NotificationToast.vue'

const notify = useNotifyStore()
</script>

<template>
  <TransitionGroup name="slide-right" tag="div" class="toasts">
    <NotificationToast
      v-for="toast in notify.toasts"
      :key="toast.id"
      :toast="toast"
      @dismiss="notify.dismiss"
    />
  </TransitionGroup>
</template>

<style scoped>
.toasts {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.45rem;
  pointer-events: auto;
}
</style>
