<script setup>
/**
 * 文件职责：轻松聊天（F12/F13/F14/F16/F17）。
 * 日常对话 + 待办提取确认（可修改后保存）+ 一键转待办确认流程 + 停止生成。
 */
import { onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { api } from '@/api'
import { ROUTES } from '@/config'
import { useChat } from '@/composables/useChat'
import { showToast, TOAST_TYPES } from '@/utils/toast'
import MessageList from '@/components/chat/MessageList.vue'
import ChatInput from '@/components/chat/ChatInput.vue'
import AppButton from '@/components/base/AppButton.vue'
import AppLoading from '@/components/base/AppLoading.vue'
import AppModal from '@/components/base/AppModal.vue'
import AppField from '@/components/base/AppField.vue'

const router = useRouter()
const { messages, sending, loadHistory, send, stop } = useChat(api.chat)
const loading = ref(true)

// 待办确认弹窗（一键转待办 F17 + 待办提取确认 F16 共用）
const todoModalVisible = ref(false)
const todoForm = reactive({ content: '', start_time: '', end_time: '' })
const todoCard = ref(null)
const saving = ref(false)

onMounted(async () => {
  try {
    await loadHistory()
  } finally {
    loading.value = false
  }
})

/** 打开待办确认弹窗（默认带内容，可修改后再保存） */
function openTodo(content = '', card = null) {
  todoForm.content = content
  todoForm.start_time = ''
  todoForm.end_time = ''
  todoCard.value = card
  todoModalVisible.value = true
}

/** 确认保存待办（来源记为本次对话） */
async function confirmTodo() {
  if (!todoForm.content.trim()) {
    showToast('待办内容不能为空', TOAST_TYPES.WARNING)
    return
  }
  saving.value = true
  try {
    const todo = await api.todo.create({
      content: todoForm.content,
      start_time: todoForm.start_time || null,
      end_time: todoForm.end_time || null,
      source: '本次对话',
    })
    if (todo) {
      if (todoCard.value) todoCard.value.confirm_status = 'SAVED'
      todoModalVisible.value = false
      showToast('已保存到琐事箱，来源记为本次对话', TOAST_TYPES.SUCCESS)
    }
  } finally {
    saving.value = false
  }
}

function cancelTodo(card) {
  card.confirm_status = 'DROPPED'
  showToast('已放弃这条待办', TOAST_TYPES.INFO)
}

function openRef(ref) {
  if (ref.kind === 'note') router.push(ROUTES.noteDetail(ref.id))
  else router.push(ROUTES.quizDetail(ref.id))
}
</script>

<template>
  <div class="container">
    <div class="casual">
      <div class="casual__head">
        <div>
          <h2 class="casual__title">轻松聊天</h2>
          <p class="casual__sub">日常对话与临时想法，不进入复习上下文，也不改掌握度。</p>
        </div>
        <div class="casual__nav">
          <AppButton size="sm" @click="router.push(ROUTES.todo)">琐事记录箱</AppButton>
          <AppButton size="sm" @click="router.push(ROUTES.casualHistory)">历史记录</AppButton>
          <AppButton size="sm" @click="router.push(ROUTES.courses)">网课推荐</AppButton>
          <AppButton size="sm" variant="primary" @click="openTodo('')">一键转待办</AppButton>
        </div>
      </div>

      <div class="casual__body">
        <AppLoading v-if="loading" />
        <template v-else>
          <MessageList
            :messages="messages"
            empty-title="开始闲聊或随手记件事"
            empty-hint="输入含时间的内容，我会识别成待办，你确认后才保存到琐事箱。"
            @open-ref="openRef"
            @confirm-todo="openTodo($event.content, $event)"
            @cancel-todo="cancelTodo"
          />
          <ChatInput :sending="sending" placeholder="随便聊聊，或随手记件事…" @send="send" @stop="stop" />
        </template>
      </div>
    </div>

    <AppModal v-model:visible="todoModalVisible" title="转成待办" width="460px">
      <AppField label="待办内容" required>
        <textarea v-model="todoForm.content" class="form-textarea" rows="3" />
      </AppField>
      <div class="todo-form__row">
        <AppField label="开始时间（可选）">
          <input v-model="todoForm.start_time" type="datetime-local" class="form-input" />
        </AppField>
        <AppField label="结束时间（可选）">
          <input v-model="todoForm.end_time" type="datetime-local" class="form-input" />
        </AppField>
      </div>
      <template #footer>
        <AppButton @click="todoModalVisible = false">取消</AppButton>
        <AppButton variant="primary" :loading="saving" @click="confirmTodo">确认保存</AppButton>
      </template>
    </AppModal>
  </div>
</template>

<style scoped>
.casual {
  max-width: 860px;
  margin: 0 auto;
  height: calc(100vh - var(--layout-header-height) - 40px);
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.casual__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}
.casual__title {
  font-size: 18px;
  font-weight: 600;
}
.casual__sub {
  font-size: 12px;
  color: var(--text-3);
  margin-top: 2px;
}
.casual__nav {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}
.casual__body {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  background: var(--card);
  border: 1px solid var(--line-1);
  border-radius: var(--radius-lg);
  padding: 14px;
  gap: 12px;
}
.todo-form__row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}
@media (max-width: 600px) {
  .todo-form__row {
    grid-template-columns: 1fr;
  }
}
</style>
