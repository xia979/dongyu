<script setup>
/**
 * 文件职责：复习聊天（对应原型 review/chat）。
 * 左聊天 + 右上下文面板（分区卡片化、可折叠）。
 */
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { api } from '@/api'
import { ROUTES } from '@/config'
import { MASTERY_LABEL } from '@/config/constants'
import { useChat } from '@/composables/useChat'
import MessageList from '@/components/chat/MessageList.vue'
import ChatInput from '@/components/chat/ChatInput.vue'
import AppButton from '@/components/base/AppButton.vue'
import AppLoading from '@/components/base/AppLoading.vue'
import Icon from '@/components/Icon.vue'

const router = useRouter()
const { messages, context, sending, loadHistory, send, stop } = useChat(api.reviewChat)
const loading = ref(true)
const ctxCollapsed = ref(false)

const MASTERY_TONE = { NOT_LEARNED: 'g', WEAK: 'o', MASTERED: 'b', PROFICIENT: 'n' }
const MASTERY_DOT = { NOT_LEARNED: 'g', WEAK: 'o', MASTERED: 'b', PROFICIENT: 'n' }

const quickActions = [
  { label: '每日练题', path: ROUTES.daily },
  { label: '知识图谱', path: ROUTES.graph },
  { label: '上传资料', path: ROUTES.materials },
  { label: '生成题目', path: ROUTES.quiz },
]

onMounted(async () => {
  try {
    await loadHistory()
  } finally {
    loading.value = false
  }
})

function openRef(ref) {
  if (ref.kind === 'note') router.push(ROUTES.noteDetail(ref.id))
  else router.push(ROUTES.quizDetail(ref.id))
}
</script>

<template>
  <div class="container">
    <div class="review">
      <div class="review__main">
        <div class="review__head">
          <div>
            <h2 class="review__title">复习聊天</h2>
            <p class="review__sub">围绕学习内容检索资料与知识点回答，引用可点击跳转。</p>
          </div>
          <div class="review__nav">
            <AppButton size="sm" @click="router.push(ROUTES.sessions)">会话树</AppButton>
            <AppButton size="sm" @click="router.push(ROUTES.graph)">知识图谱</AppButton>
            <AppButton size="sm" @click="router.push(ROUTES.memory)">遗忘趋势</AppButton>
            <AppButton size="sm" @click="router.push(ROUTES.plan)">复习计划</AppButton>
            <AppButton size="sm" @click="router.push(ROUTES.daily)">每日练题</AppButton>
          </div>
        </div>

        <div class="review__body">
          <AppLoading v-if="loading" />
          <template v-else>
            <MessageList
              :messages="messages"
              empty-title="开始你的复习对话"
              empty-hint="围绕课程资料提问，AI 会检索资料并给出可核对、可跳转的回答。"
              @open-ref="openRef"
            >
              <template #empty>
                <div class="row wrap" style="justify-content: center">
                  <AppButton v-for="a in quickActions" :key="a.path" size="sm" @click="router.push(a.path)">{{ a.label }}</AppButton>
                </div>
              </template>
            </MessageList>
            <ChatInput :sending="sending" placeholder="问学习内容，或说说你哪里没懂…" @send="send" @stop="stop" />
          </template>
        </div>
      </div>

      <!-- 右栏上下文 -->
      <aside class="ctx" :class="{ collapsed: ctxCollapsed }">
        <div class="ctx__head">
          <span class="ctx__title">会话上下文</span>
          <button type="button" class="ctx__toggle" :title="ctxCollapsed ? '展开' : '折叠'" @click="ctxCollapsed = !ctxCollapsed">
            <Icon :name="ctxCollapsed ? 'chevron-left' : 'chevron-right'" :size="16" />
          </button>
        </div>

        <template v-if="!ctxCollapsed">
          <section class="ctx__section">
            <div class="ctx__label">引用材料</div>
            <div v-for="r in context?.refs || []" :key="r.name" class="ctx__card">
              <div class="ctx__card-title">{{ r.name }}</div>
              <div class="ctx__card-meta">{{ r.kind }} · {{ r.loc }}</div>
            </div>
            <div v-if="!(context?.refs || []).length" class="ctx__empty">暂无</div>
          </section>

          <section class="ctx__section">
            <div class="ctx__label">覆盖知识点</div>
            <div v-for="k in context?.covered || []" :key="k.name" class="ctx__kp">
              <span class="ctx__dot" :class="MASTERY_DOT[k.mastery_status] || 'g'" />
              <span class="ctx__kp-name">{{ k.name }}</span>
              <span class="chip" :class="MASTERY_TONE[k.mastery_status] || 'g'">{{ MASTERY_LABEL[k.mastery_status] }}</span>
            </div>
          </section>

          <section v-if="context?.split" class="ctx__section">
            <div class="ctx__label">建议拆分会话</div>
            <div class="ctx__split">
              <p class="ctx__split-text">{{ context.split }}</p>
              <AppButton size="sm" @click="router.push(ROUTES.sessions)">查看会话树</AppButton>
            </div>
          </section>
        </template>
      </aside>
    </div>
  </div>
</template>

<style scoped>
.review {
  display: flex;
  gap: 16px;
  height: calc(100vh - var(--layout-header-height) - 40px);
}
.review__main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.review__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}
.review__title {
  font-size: 18px;
  font-weight: 600;
}
.review__sub {
  font-size: 12px;
  color: var(--text-3);
  margin-top: 2px;
}
.review__nav {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}
.review__body {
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

/* 右栏上下文 */
.ctx {
  width: 300px;
  flex-shrink: 0;
  align-self: flex-start;
  background: var(--card);
  border: 1px solid var(--line-1);
  border-radius: var(--radius-lg);
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  transition: width 0.2s ease;
}
.ctx.collapsed {
  width: 48px;
  padding: 14px 10px;
}
.ctx__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 6px;
}
.ctx__title {
  font-size: 14px;
  font-weight: 600;
}
.ctx.collapsed .ctx__title {
  display: none;
}
.ctx__toggle {
  width: 26px;
  height: 26px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-sm);
  color: var(--text-3);
  transition: background 0.15s, color 0.15s;
}
.ctx__toggle:hover {
  background: var(--info-soft);
  color: var(--brand);
}
.ctx__section {
  margin-top: 10px;
}
.ctx__label {
  font-size: 12px;
  font-weight: 600;
  color: var(--text-3);
  margin-bottom: 6px;
}
.ctx__card {
  padding: 9px 11px;
  border: 1px solid var(--line-2);
  border-radius: var(--radius);
  background: var(--bg-page);
  margin-bottom: 6px;
}
.ctx__card-title {
  font-size: 12.5px;
  font-weight: 500;
  color: var(--text-1);
}
.ctx__card-meta {
  font-size: 11px;
  color: var(--text-3);
  margin-top: 2px;
}
.ctx__empty {
  font-size: 12px;
  color: var(--text-3);
}
.ctx__kp {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 7px 0;
  border-bottom: 1px solid var(--line-2);
}
.ctx__kp:last-child {
  border-bottom: none;
}
.ctx__dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  flex: none;
  background: var(--line-1);
}
.ctx__dot.o {
  background: var(--warn);
}
.ctx__dot.b {
  background: var(--brand);
}
.ctx__dot.n {
  background: var(--ok);
}
.ctx__kp-name {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 13px;
}
.ctx__split {
  padding: 10px 11px;
  border: 1px solid var(--brand-line);
  background: var(--brand-soft);
  border-radius: var(--radius);
}
.ctx__split-text {
  font-size: 12px;
  color: var(--text-2);
  line-height: 1.6;
  margin-bottom: 8px;
}

@media (max-width: 900px) {
  .ctx {
    display: none;
  }
}
</style>
