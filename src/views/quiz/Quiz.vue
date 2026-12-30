<script setup>
/**
 * 文件职责：题目列表（对应原型 quiz）。
 * 筛选 + 出题设置 + 联网出题 + 每日练题入口 + 转发/加入错题/重点。
 */
import { onMounted, ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { api } from '@/api'
import { ROUTES } from '@/config'
import { QUESTION_TYPES, MASTERY_LABEL } from '@/config/constants'
import { showToast, TOAST_TYPES } from '@/utils/toast'
import AppCard from '@/components/base/AppCard.vue'
import AppButton from '@/components/base/AppButton.vue'
import AppLoading from '@/components/base/AppLoading.vue'
import AppEmpty from '@/components/base/AppEmpty.vue'
import PageHeader from '@/components/base/PageHeader.vue'

const router = useRouter()
const loading = ref(true)
const questions = ref([])
const filter = ref('all')
const genType = ref('SINGLE_CHOICE')
const genCount = ref(5)

const MASTERY_TONE = { NOT_LEARNED: 'g', WEAK: 'o', MASTERED: 'b', PROFICIENT: 'n' }

const FILTERS = [['all', '全部'], ['mat', '材料题'], ['web', '检索题'], ['wrong', '错题集'], ['mark', '收藏集']]

const list = computed(() => {
  if (filter.value === 'all') return questions.value
  if (filter.value === 'wrong') return questions.value.filter((q) => q.in_wrong)
  if (filter.value === 'mark') return questions.value.filter((q) => q.in_fav)
  return questions.value.filter((q) => q.source_type === (filter.value === 'mat' ? 'MATERIAL' : 'WEB'))
})

const stats = computed(() => ({
  total: questions.value.length,
  wrong: questions.value.filter((q) => q.in_wrong).length,
  fav: questions.value.filter((q) => q.in_fav).length,
}))

function typeLabel(t) {
  return QUESTION_TYPES.find((x) => x.value === t)?.label || t
}

async function load() {
  loading.value = true
  try {
    questions.value = await api.question.list()
  } finally {
    loading.value = false
  }
}

async function generate() {
  const q = await api.question.generate({ question_type: genType.value, source_type: 'WEB', knowledge: '联网检索' })
  questions.value.unshift(q)
  showToast(`已联网生成一道${typeLabel(genType.value)}`, TOAST_TYPES.SUCCESS)
}

async function toggleCollection(type, q) {
  await api.collection.toggle(type, q.question_id)
  showToast(type === 'WRONG' ? (q.in_wrong ? '已移出错题集' : '已加入错题集') : (q.in_fav ? '已移出收藏集（重点题）' : '已加入收藏集（重点题）'), TOAST_TYPES.SUCCESS)
  load()
}

function forward(q) {
  if (!q.in_wrong && !q.in_fav) {
    showToast('这道题还不在错题集或重点题里：先加入，加入后即可转发', TOAST_TYPES.WARNING)
    return
  }
  showToast('已转发到复习聊天，携带原题与作答上下文', TOAST_TYPES.INFO)
  router.push(ROUTES.review)
}

onMounted(load)
</script>

<template>
  <div class="container">
    <PageHeader title="题目与笔记" description="错题集与收藏集（重点题）都由你自行加题；收藏集题目不作为掌握度判断标准。">
      <template #actions>
        <AppButton size="sm" variant="primary" @click="router.push(ROUTES.quizUpload)">上传题目</AppButton>
        <AppButton size="sm" @click="router.push(ROUTES.exam)">考试模式</AppButton>
        <AppButton size="sm" @click="router.push(ROUTES.notes)">笔记</AppButton>
      </template>
    </PageHeader>

    <div class="statgrid c3" style="margin-bottom: 12px">
      <div class="stat"><div class="lbl">题目总数</div><div class="val">{{ stats.total }}</div></div>
      <div class="stat"><div class="lbl">错题集</div><div class="val">{{ stats.wrong }}</div></div>
      <div class="stat"><div class="lbl">重点题</div><div class="val">{{ stats.fav }}</div></div>
    </div>

    <AppCard>
      <div class="tabs">
        <button v-for="[k, label] in FILTERS" :key="k" :class="{ on: filter === k }" @click="filter = k">{{ label }}</button>
      </div>
    </AppCard>

    <AppCard style="margin-top: 12px">
      <div class="flex-between"><h3>出题设置 · 联网出题</h3><span class="chip b">薄弱优先</span></div>
      <div class="row wrap" style="margin-top: 8px">
        <AppButton v-for="t in QUESTION_TYPES" :key="t.value" size="sm" :variant="genType === t.value ? 'primary' : 'secondary'" @click="genType = t.value">{{ t.label }}</AppButton>
        <AppButton size="sm" @click="genCount = 3" :variant="genCount === 3 ? 'primary' : 'secondary'">3 道</AppButton>
        <AppButton size="sm" @click="genCount = 5" :variant="genCount === 5 ? 'primary' : 'secondary'">5 道</AppButton>
        <AppButton size="sm" variant="primary" @click="generate">联网生成题目</AppButton>
      </div>
    </AppCard>

    <AppCard style="margin-top: 12px">
      <h3>题目列表</h3>
      <AppLoading v-if="loading" />
      <AppEmpty v-else-if="list.length === 0" text="没有符合条件的题目" />
      <div v-else class="list">
        <div v-for="q in list" :key="q.question_id" class="item" @click="router.push(ROUTES.quizDetail(q.question_id))">
          <div class="ico" :class="q.source_type === 'MATERIAL' ? '' : 'g'">{{ typeLabel(q.question_type)?.[0] }}</div>
          <div class="grow">
            <div class="t">{{ q.content }}
              <span v-if="q.in_fav" class="chip o">收藏集 · 重点题</span>
              <span v-if="q.in_wrong" class="chip r">错题集</span>
            </div>
            <div class="d">知识点：{{ q.knowledge }} · {{ q.source_type === 'MATERIAL' ? '出处：' + q.evidence : '网络检索题，不给出处' }}</div>
            <div class="row wrap" style="margin-top: 5px; gap: 5px">
              <span class="chip" :class="MASTERY_TONE[q.mastery_status]">{{ MASTERY_LABEL[q.mastery_status] }}</span>
              <span class="chip g">上次：{{ q.last_result }}</span>
            </div>
          </div>
          <div class="row" style="flex: none">
            <AppButton size="sm" @click.stop="forward(q)">转发</AppButton>
            <AppButton size="sm" :variant="q.in_fav ? 'primary' : 'secondary'" @click.stop="toggleCollection('IMPORTANT', q)">★</AppButton>
            <AppButton size="sm" :variant="q.in_wrong ? 'primary' : 'secondary'" @click.stop="toggleCollection('WRONG', q)">✗</AppButton>
          </div>
        </div>
      </div>
    </AppCard>
  </div>
</template>
