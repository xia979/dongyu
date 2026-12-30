<script setup>
/**
 * 文件职责：考试模式（对应原型 exam）。
 * 计时、关闭提示、限提交；交卷后自动批改。
 */
import { onMounted, onBeforeUnmount, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { api } from '@/api'
import { ROUTES } from '@/config'
import AppCard from '@/components/base/AppCard.vue'
import AppButton from '@/components/base/AppButton.vue'
import AppLoading from '@/components/base/AppLoading.vue'

const router = useRouter()
const loading = ref(true)
const exam = ref(null)
const questions = ref([])
const answers = reactive({})
const remaining = ref(0)
const submitting = ref(false)
let timer = null

function fmt(s) {
  const m = Math.floor(s / 60)
  return `${m}:${String(s % 60).padStart(2, '0')}`
}

async function load() {
  loading.value = true
  try {
    const [ex, all] = await Promise.all([api.exam.get(), api.question.list()])
    exam.value = ex
    questions.value = ex.question_ids.map((id) => all.find((q) => q.question_id === id)).filter(Boolean)
    remaining.value = (ex.duration_minutes || 30) * 60
    startTimer()
  } finally {
    loading.value = false
  }
}

function startTimer() {
  timer = setInterval(() => {
    remaining.value -= 1
    if (remaining.value <= 0) {
      remaining.value = 0
      submit()
    }
  }, 1000)
}

async function submit() {
  if (submitting.value) return
  submitting.value = true
  if (timer) clearInterval(timer)
  await api.exam.submit({ answers: { ...answers } })
  router.push(ROUTES.examResult)
}

onMounted(load)
onBeforeUnmount(() => {
  if (timer) clearInterval(timer)
})
</script>

<template>
  <div class="container">
    <AppLoading v-if="loading" />
    <template v-else>
      <AppCard headcard>
        <div class="flex-between">
          <h3>{{ exam.title }}</h3>
          <span class="chip r">考试模式</span>
        </div>
        <div class="kv" style="margin-top: 8px"><span>计时</span><b>剩余 {{ fmt(remaining) }}</b></div>
        <div class="kv"><span>提示</span><b>已关闭</b></div>
        <div class="kv"><span>提交次数</span><b>限 {{ exam.max_attempts }} 次</b></div>
        <p class="mini" style="margin-top: 6px">考试进行中不提供转发入口，交卷后开放；这里也不给分级提示。</p>
      </AppCard>

      <AppCard v-for="(q, i) in questions" :key="q.question_id" style="margin-top: 12px" :title="`第 ${i + 1} 题`">
        <div style="font-weight: 600; font-size: 13.5px; line-height: 1.65">{{ q.content }}</div>
        <div v-if="q.question_type === 'SINGLE_CHOICE'" class="opts">
          <button v-for="(opt, oi) in q.options" :key="oi" class="opt" :class="{ sel: answers[q.question_id] === oi }" @click="answers[q.question_id] = oi">
            {{ String.fromCharCode(65 + oi) }}. {{ opt }}
          </button>
        </div>
        <textarea v-else v-model="answers[q.question_id]" class="form-textarea" rows="3" style="margin-top: 8px" placeholder="写下你的答案…" />
      </AppCard>

      <AppCard style="margin-top: 12px">
        <AppButton variant="primary" :loading="submitting" @click="submit">交卷</AppButton>
      </AppCard>
    </template>
  </div>
</template>
