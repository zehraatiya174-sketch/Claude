<script setup>
/** Floating key hint chips, e.g. [E] Interact. Data-driven from config
 *  or the ShowKeybinds export; hidden entirely when the list is empty. */
import { computed } from 'vue'
import { useWorldStore } from '../../stores/world'

const world = useWorldStore()
const binds = computed(() => world.keybinds)
</script>

<template>
  <TransitionGroup v-if="binds.length" name="slide-left" tag="div" class="binds">
    <span v-for="bind in binds" :key="bind.key" class="binds__chip glass glass--pill">
      <kbd>{{ bind.key }}</kbd>
      {{ bind.label }}
    </span>
  </TransitionGroup>
</template>

<style scoped>
.binds {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
}

.binds__chip {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.25rem 0.6rem 0.25rem 0.3rem;
  font-size: 0.68rem;
  font-weight: 600;
  color: var(--text-secondary);
}

.binds__chip kbd {
  display: grid;
  place-items: center;
  min-width: 1.25rem;
  height: 1.25rem;
  padding: 0 0.3rem;
  border-radius: 7px;
  background: rgba(var(--primary-rgb), 0.16);
  border: 1px solid rgba(var(--primary-rgb), 0.4);
  color: var(--primary);
  font-family: inherit;
  font-size: 0.62rem;
  font-weight: 800;
}
</style>
