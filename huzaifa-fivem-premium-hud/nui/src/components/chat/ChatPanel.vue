<script setup>
/**
 * Top-left RP chat: scrollable role-colored history with auto-scroll,
 * idle-message fading, and a glass input row that appears on T.
 */
import { ref, computed, watch, nextTick } from 'vue'
import { MessageSquare, CornerDownLeft } from 'lucide-vue-next'
import { useChatStore } from '../../stores/chat'
import { useSettingsStore } from '../../stores/settings'
import ChatMessage from './ChatMessage.vue'

const chat = useChatStore()
const settings = useSettingsStore()

const listEl = ref(null)
const inputEl = ref(null)
const draft = ref('')

// While closed, only the tail of the history renders (visible count);
// opening the input unlocks the full scrollback.
const shown = computed(() =>
  chat.open ? chat.messages : chat.messages.slice(-settings.config.chat.visible),
)

const scrollToEnd = () => {
  const el = listEl.value?.$el
  if (el) el.scrollTop = el.scrollHeight
}

watch(
  () => chat.messages.length,
  () => nextTick(scrollToEnd),
)

watch(
  () => chat.open,
  (open) => {
    if (open) nextTick(() => {
      scrollToEnd()
      inputEl.value?.focus()
    })
  },
)

const submit = () => {
  const text = draft.value.trim()
  draft.value = ''
  if (text) chat.submit(text)
  else chat.close()
}

const cancel = () => {
  draft.value = ''
  chat.close()
}
</script>

<template>
  <section class="chat" :class="{ 'chat--open': chat.open }">
    <header v-if="chat.open" class="chat__head glass glass--pill">
      <MessageSquare />
      <span>Chat</span>
      <span class="chat__hint">Esc to close</span>
    </header>

    <TransitionGroup ref="listEl" name="slide-left" tag="div" class="chat__list">
      <ChatMessage v-for="entry in shown" :key="entry.id" :entry="entry" />
    </TransitionGroup>

    <form v-if="chat.open" class="chat__input glass" @submit.prevent="submit">
      <input
        ref="inputEl"
        v-model="draft"
        maxlength="256"
        placeholder="Say something… ( / for commands )"
        @keydown.esc.prevent="cancel"
      />
      <button type="submit" aria-label="Send">
        <CornerDownLeft />
      </button>
    </form>
  </section>
</template>

<style scoped>
.chat {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  width: 26rem;
  max-width: 34vw;
  pointer-events: none;
}

.chat--open {
  pointer-events: auto;
}

.chat__head {
  align-self: flex-start;
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.35rem 0.9rem;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
}

.chat__head svg {
  width: 0.85rem;
  height: 0.85rem;
  color: var(--primary);
}

.chat__hint {
  font-weight: 500;
  text-transform: none;
  letter-spacing: 0;
  color: var(--text-muted);
}

.chat__list {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  max-height: 40vh;
  overflow-y: auto;
  padding-right: 0.2rem;
  /* top-fade so long history melts into the screen instead of clipping */
  mask-image: linear-gradient(to bottom, transparent 0, black 2.5rem);
}

.chat__input {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.3rem 0.3rem 0.3rem 0.85rem;
}

.chat__input input {
  flex: 1;
  background: transparent;
  border: none;
  outline: none;
  color: var(--text);
  font: inherit;
  font-size: 0.82rem;
}

.chat__input input::placeholder {
  color: var(--text-muted);
}

.chat__input button {
  display: grid;
  place-items: center;
  width: 2rem;
  height: 2rem;
  border: none;
  border-radius: 10px;
  background: rgba(var(--primary-rgb), 0.18);
  color: var(--primary);
  cursor: pointer;
  transition: background-color 0.2s ease, transform 0.2s ease;
}

.chat__input button:hover {
  background: rgba(var(--primary-rgb), 0.32);
  transform: translateY(-1px);
}

.chat__input button svg {
  width: 0.95rem;
  height: 0.95rem;
}
</style>
