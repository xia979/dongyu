<script setup>
/**
 * 文件职责：单条聊天消息（纯展示 + 事件上抛）。
 * 用户靠右 / AI 靠左；支持代码块、行内代码、加粗与引用卡片。
 */
import { computed } from 'vue'
import { MESSAGE_ROLE, MESSAGE_STATUS, MESSAGE_STATUS_META } from '@/config/constants'
import Icon from '@/components/Icon.vue'

const props = defineProps({
  message: { type: Object, required: true },
})

const emit = defineEmits(['open-ref', 'confirm-todo', 'cancel-todo'])

const isMe = computed(() => props.message.role === MESSAGE_ROLE.ME)
const showTyping = computed(() => props.message.status === MESSAGE_STATUS.SENDING)
const interrupted = computed(() => props.message.status === MESSAGE_STATUS.STOPPED || props.message.status === MESSAGE_STATUS.FAILED)
const statusMeta = computed(() => MESSAGE_STATUS_META[props.message.status])

function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c])
}

/** 轻量 Markdown：代码块 / 行内代码 / 加粗 / 换行 */
function renderContent(text) {
  const blocks = []
  let t = escapeHtml(text)
  t = t.replace(/```([\s\S]*?)```/g, (_, code) => {
    blocks.push(`<pre class="md-pre"><code>${code.trim()}</code></pre>`)
    return `\u0000${blocks.length - 1}\u0000`
  })
  t = t.replace(/`([^`]+)`/g, (_, code) => `<code class="md-code">${code}</code>`)
  t = t.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
  t = t.replace(/\n/g, '<br>')
  t = t.replace(/\u0000(\d+)\u0000/g, (_, i) => blocks[Number(i)])
  return t
}

function highlightTrace(t) {
  const text = escapeHtml(t.t)
  if (!t.kw) return text
  return text.split(escapeHtml(t.kw)).join(`<mark class="hl">${escapeHtml(t.kw)}</mark>`)
}
</script>

<template>
  <div class="chat-msg" :class="{ me: isMe }">
    <div class="bubble" :class="isMe ? 'me' : 'ai'">
      <div v-if="message.trace?.length" class="ev trace" style="margin-bottom: 8px">
        <em>检索痕迹</em>
        <div v-for="(t, i) in message.trace" :key="i" class="mini">
          <span v-if="t.o != null" class="ov">重合度 {{ t.o }}%</span>
          <span v-html="highlightTrace(t)" />
        </div>
      </div>

      <span v-if="showTyping" class="chat-typing">● ● ●</span>
      <span v-else class="chat-content" v-html="renderContent(message.content)" />

      <div v-if="message.card?.kind === 'todo'" class="ev" style="margin-top: 8px">
        <em>提取到待办（需你确认）：</em>
        <div>· {{ message.card.content }}</div>
        <div v-if="message.card.confirm_status === 'SAVED'" class="row" style="margin-top: 6px">
          <span class="chip n">已保存到琐事箱</span>
        </div>
        <div v-else-if="message.card.confirm_status === 'DROPPED'" class="row" style="margin-top: 6px">
          <span class="chip g">已放弃，未保存</span>
        </div>
        <div v-else class="row" style="margin-top: 6px">
          <button class="btn sm pri" @click="emit('confirm-todo', message.card)">保存到琐事箱</button>
          <button class="btn sm" @click="emit('cancel-todo', message.card)">不保存</button>
        </div>
      </div>

      <div v-if="message.references?.length" class="cite">
        <button v-for="c in message.references" :key="c.id" @click="emit('open-ref', c)">
          <Icon name="file-text" :size="12" />{{ c.label }}
        </button>
      </div>
    </div>
    <span v-if="interrupted" class="mini">{{ statusMeta?.label }}</span>
  </div>
</template>

<style scoped>
.chat-msg {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
}
.chat-msg.me {
  align-items: flex-end;
}
.chat-content {
  white-space: normal;
  word-break: break-word;
}
.chat-typing {
  color: var(--text-3);
  letter-spacing: 3px;
}
</style>
