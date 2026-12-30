/**
 * 文件职责：聊天会话组合式函数（轻松聊天与复习聊天复用）。
 * 传入不同 chatApi 复用；流式输出由前端定时器逐字模拟；回复附带的引用/检索痕迹/卡片/右栏上下文均存入消息。
 */
import { ref } from 'vue'
import { api } from '@/api'
import { MESSAGE_ROLE, MESSAGE_STATUS } from '@/config/constants'

const STREAM_TICK_MS = 30

export function useChat(chatApi = api.chat) {
  const messages = ref([])
  const conversationId = ref(null)
  const sending = ref(false)
  const context = ref(null)
  let streamTimer = null

  async function loadHistory(params) {
    const data = await chatApi.history(params)
    conversationId.value = data.conversation_id || null
    messages.value = data.messages || []
    context.value = data.context || null
  }

  async function send(content) {
    const text = (content || '').trim()
    if (!text || sending.value) return

    messages.value.push({ role: MESSAGE_ROLE.ME, content: text, status: MESSAGE_STATUS.DONE })
    const assistant = { role: MESSAGE_ROLE.AI, content: '', status: MESSAGE_STATUS.SENDING, references: [], trace: [], card: null }
    messages.value.push(assistant)
    sending.value = true

    try {
      const reply = await chatApi.reply({ content: text })
      await revealText(assistant, reply.content)
      assistant.references = reply.references || []
      assistant.trace = reply.trace || []
      assistant.card = reply.card || null
      assistant.status = MESSAGE_STATUS.DONE
      context.value = reply.context || null
    } catch {
      assistant.status = MESSAGE_STATUS.FAILED
      if (!assistant.content) assistant.content = '（回复失败，请重试）'
    } finally {
      stopStreamTimer()
      sending.value = false
    }
  }

  function revealText(target, fullText) {
    return new Promise((resolve) => {
      let index = 0
      streamTimer = setInterval(() => {
        index += 1
        target.content = fullText.slice(0, index)
        if (index >= fullText.length) {
          stopStreamTimer()
          resolve()
        }
      }, STREAM_TICK_MS)
    })
  }

  function stopStreamTimer() {
    if (streamTimer) {
      clearInterval(streamTimer)
      streamTimer = null
    }
  }

  function stop() {
    const last = messages.value[messages.value.length - 1]
    if (last && last.status === MESSAGE_STATUS.SENDING) last.status = MESSAGE_STATUS.STOPPED
    stopStreamTimer()
    sending.value = false
  }

  return { messages, conversationId, sending, context, loadHistory, send, stop }
}
