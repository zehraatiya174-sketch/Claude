<script setup>
/** Single chat line: role badge, optional author, message body. */
import { computed } from 'vue'
import { roleOf } from '../../config/roles'

const props = defineProps({
  entry: { type: Object, required: true },
})

const role = computed(() => roleOf(props.entry.role))
</script>

<template>
  <div class="msg accent-edge" :class="{ 'msg--stale': entry.stale }" :style="{ '--edge-color': role.color }">
    <span class="msg__badge" :style="{ color: role.color, borderColor: role.color }">{{ role.label }}</span>
    <span v-if="entry.author" class="msg__author">{{ entry.author }}</span>
    <span class="msg__body" :class="{ 'msg__body--emote': entry.role === 'me' || entry.role === 'do' }">
      {{ entry.message }}
    </span>
  </div>
</template>

<style scoped>
.msg {
  display: block;
  padding: 0.4rem 0.65rem 0.4rem 0.85rem;
  border-radius: 10px;
  background: var(--glass);
  border: 1px solid var(--border);
  font-size: 0.78rem;
  line-height: 1.35;
  transition: opacity 0.8s ease;
  overflow-wrap: anywhere;
}

.msg--stale {
  opacity: 0.25;
}

.msg__badge {
  display: inline-block;
  padding: 0.05rem 0.4rem;
  margin-right: 0.4rem;
  border: 1px solid;
  border-radius: 6px;
  font-size: 0.62rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  vertical-align: 1px;
}

.msg__author {
  margin-right: 0.35rem;
  font-weight: 700;
  color: var(--text);
}

.msg__body {
  color: var(--text-secondary);
}

.msg__body--emote {
  font-style: italic;
}
</style>
