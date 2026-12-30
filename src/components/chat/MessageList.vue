<script setup>
/**
 * 文件职责：消息流列表（自动滚动到底部；无记录时展示空状态与常用入口）。
 */
import { ref, watch, nextTick } from 'vue'
import ChatMessage from './ChatMessage.vue'

const props = defineProps({
  messages: { type: Array, default: () => [] },
  emptyTitle: { type: String, default: '开始你的复习对话' },
  emptyHint: { type: String, default: '围绕课程资料提问，AI 会检索资料并给出可核对的回答。' },
})

const emit = defineEmits(['open-ref', 'confirm-todo', 'cancel-todo'])
const listEl = ref(null)

watch(
  () => props.messages.length,
  async () => {
    await nextTick()
    if (listEl.value) listEl.value.scrollTop = listEl.value.scrollHeight
  },
)
</script>

<template>
  <div ref="listEl" class="chatlog">
    <template v-if="messages.length">
      <ChatMessage
        v-for="(m, i) in messages"
        :key="i"
        :message="m"
        @open-ref="emit('open-ref', $event)"
        @confirm-todo="emit('confirm-todo', $event)"
        @cancel-todo="emit('cancel-todo', $event)"
      />
    </template>
    <div v-else class="chat-empty">
      <div class="chat-empty__icon">💡</div>
      <div class="chat-empty__title">{{ emptyTitle }}</div>
      <div class="chat-empty__hint">{{ emptyHint }}</div>
      <div class="chat-empty__actions">
        <slot name="empty" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.chatlog {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding-right: 2px;
}
.chat-empty {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  gap: 8px;
  padding: 32px 16px;
}
.chat-empty__icon {
  font-size: 40px;
  opacity: 0.7;
}
.chat-empty__title {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-1);
}
.chat-empty__hint {
  font-size: 13px;
  color: var(--text-3);
  max-width: 360px;
  line-height: 1.6;
}
.chat-empty__actions {
  margin-top: 12px;
}
</style>
