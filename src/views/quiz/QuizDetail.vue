<script setup>
/**
 * 文件职责：题目详情与作答（对应原型 quiz-detail）。
 * 四级提示 + 作答 + 系统判定/自判 + 给自己打分 + 加入错题/重点 + 转发。
 */
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api } from '@/api'
import { ROUTES } from '@/config'
import { HINT_LEVELS } from '@/config/constants'
import { showToast, TOAST_TYPES } from '@/utils/toast'
import AppCard from '@/components/base/AppCard.vue'
import AppButton from '@/components/base/AppButton.vue'
import AppLoading from '@/components/base/AppLoading.vue'

const route = useRoute()
const router = useRouter()
const loading = ref(true)
const q = ref(null)
const selected = ref(null)
const answerText = ref('')
const hintLevel = ref(0)
const result = ref(null)
const self = ref('')

async function load() {
  loading.value = true
  try {
    q.value = await api.question.detail(route.params.id)
    hintLevel.value = q.value.done_level || 0
  } finally {
    loading.value = false
  }
}

function nextHint() {
  if (hintLevel.value < 4) hintLevel.value += 1
}

async function submit() {
  const userAnswer = q.value.question_type === 'SINGLE_CHOICE' ? selected.value : answerText.value
  if (userAnswer == null || userAnswer === '') {
    showToast('请先作答', TOAST_TYPES.WARNING)
    return
  }
  result.value = await api.question.submit(q.value.question_id, { user_answer: userAnswer, hint_level: hintLevel.value })
  if (result.value.is_correct === false) q.value.in_wrong = true
}

async function toggleCollection(type) {
  await api.collection.toggle(type, q.value.question_id)
  showToast(type === 'WRONG' ? '已加入错题集' : '已加入收藏集（重点题）', TOAST_TYPES.SUCCESS)
}

function forward() {
  if (!q.value.in_wrong && !q.value.in_fav) {
    showToast('先加入错题集或重点题，加入后再转发', TOAST_TYPES.WARNING)
    return
  }
  showToast('已转发到复习聊天', TOAST_TYPES.INFO)
  router.push(ROUTES.review)
}

onMounted(load)
</script>

<template>
  <div class="container">
    <AppLoading v-if="loading" />
    <template v-else>
      <AppCard>
        <div class="flex-between">
          <div class="row" style="gap: 5px">
            <span class="chip b">{{ { SINGLE_CHOICE: '单选题', FILL_BLANK: '填空题', SUBJECTIVE: '主观题' }[q.question_type] }}</span>
            <span class="chip" :class="q.source_type === 'MATERIAL' ? 'n' : 'g'">{{ q.source_type === 'MATERIAL' ? '材料题' : '检索题' }}</span>
          </div>
          <span class="chip g">上次：{{ q.last_result }}</span>
        </div>
        <div style="font-weight: 600; font-size: 13.5px; margin-top: 8px; line-height: 1.65">{{ q.content }}</div>
        <div class="kv" style="margin-top: 8px"><span>知识点</span><b>{{ q.knowledge }}</b></div>
        <div class="kv"><span>出处</span><b>{{ q.source_type === 'MATERIAL' ? q.evidence : '网络检索题，不给出处' }}</b></div>
        <div class="kv"><span>审核状态</span><b>{{ q.review_status }} · 置信度 {{ q.confidence }}</b></div>
      </AppCard>

      <!-- 作答 -->
      <AppCard style="margin-top: 12px">
        <h3>作答</h3>
        <div v-if="q.question_type === 'SINGLE_CHOICE'" class="opts">
          <button v-for="(opt, i) in q.options" :key="i" class="opt" :class="result ? (i === q.reference_answer ? 'right' : selected === i ? 'wrong' : '') : selected === i ? 'sel' : ''" @click="selected = i">
            {{ String.fromCharCode(65 + i) }}. {{ opt }}
          </button>
        </div>
        <textarea v-else v-model="answerText" class="form-textarea" rows="4" :placeholder="q.question_type === 'FILL_BLANK' ? '填答案，用分号隔开' : '写下你的推导或答案…'" />
        <div class="row wrap" style="margin-top: 8px">
          <AppButton variant="primary" @click="submit">提交判定</AppButton>
          <AppButton size="sm" @click="nextHint" :disabled="hintLevel >= 4">要下一级提示</AppButton>
        </div>
      </AppCard>

      <!-- 四级提示 -->
      <AppCard style="margin-top: 12px">
        <div class="flex-between"><h3>分级提示</h3><span class="mini">已用到第 {{ hintLevel }} 级</span></div>
        <div v-for="i in 4" :key="i" class="hint" :class="{ locked: i > hintLevel }">
          <b>第 {{ i }} 级 · {{ HINT_LEVELS[i].label }}：</b>{{ i <= hintLevel ? q.hints[i - 1] : '（未解锁）' }}
        </div>
      </AppCard>

      <!-- 结果 -->
      <AppCard v-if="result" style="margin-top: 12px">
        <div class="flex-between">
          <h3 :style="result.is_correct ? 'color:var(--ok)' : 'color:var(--danger)'">{{ result.is_correct ? '判定：答对' : '判定：答错' }}</h3>
          <span class="chip" :class="result.is_correct ? 'n' : 'r'">完成级别：第 {{ result.hint_level }} 级</span>
        </div>
        <div class="sub">标准答案：{{ result.reference_answer }}</div>
        <div class="row wrap" style="margin-top: 8px">
          <AppButton size="sm" @click="toggleCollection('WRONG')">加入错题集</AppButton>
          <AppButton size="sm" @click="toggleCollection('IMPORTANT')">加入重点题</AppButton>
          <AppButton size="sm" variant="primary" @click="forward">转发到复习聊天</AppButton>
        </div>
      </AppCard>
    </template>
  </div>
</template>
