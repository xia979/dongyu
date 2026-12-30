<script setup>
/**
 * 文件职责：聊天输入框（多行自动扩展，Enter 发送 / Shift+Enter 换行）。
 */
import { ref } from 'vue'
import Icon from '@/components/Icon.vue'

defineProps({
  sending: { type: Boolean, default: false },
  placeholder: { type: String, default: '输入内容，Enter 发送，Shift+Enter 换行' },
})

const emit = defineEmits(['send', 'stop'])
const text = ref('')
const textareaEl = ref(null)

function autoResize() {
  const el = textareaEl.value
  if (!el) return
  el.style.height = 'auto'
  el.style.height = `${Math.min(el.scrollHeight, 160)}px`
}

function onInput() {
  autoResize()
}

function submit() {
  const v = text.value.trim()
  if (!v) return
  emit('send', v)
  text.value = ''
  requestAnimationFrame(autoResize)
}

function onKeydown(event) {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault()
    submit()
  }
}
</script>

<template>
  <div class="composer">
    <textarea
      ref="textareaEl"
      v-model="text"
      rows="1"
      :placeholder="placeholder"
      @keydown="onKeydown"
      @input="onInput"
    />
    <button v-if="sending" type="button" class="send send--stop" @click="emit('stop')">停止生成</button>
    <button v-else type="button" class="send" :class="{ disabled: !text.trim() }" @click="submit">
      <Icon name="pen-line" :size="15" /><span>发送</span>
    </button>
  </div>
</template>

<style scoped>
.composer textarea {
  max-height: 160px;
  overflow-y: auto;
}
.send {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: var(--brand);
  color: #fff;
  border-radius: var(--radius);
  padding: 7px 15px;
  font-size: 13px;
  font-weight: 500;
  white-space: nowrap;
  transition: background 0.15s, opacity 0.15s;
}
.send:hover {
  background: var(--brand-strong);
}
.send.disabled {
  opacity: 0.5;
}
.send--stop {
  background: var(--danger);
}
.send--stop:hover {
  background: var(--danger);
}
</style>
