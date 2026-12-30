<script setup>
/**
 * 文件职责：考试结果（对应原型 exam-result）。
 * 成绩 + 错题与知识缺口 + 出题权重调整。
 */
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { api } from '@/api'
import { ROUTES } from '@/config'
import AppCard from '@/components/base/AppCard.vue'
import AppButton from '@/components/base/AppButton.vue'
import AppLoading from '@/components/base/AppLoading.vue'

const router = useRouter()
const loading = ref(true)
const result = ref(null)
const questions = ref([])

async function load() {
  loading.value = true
  try {
    const [r, all] = await Promise.all([api.exam.result(), api.question.list()])
    result.value = r
    questions.value = all
  } finally {
    loading.value = false
  }
}

function qContent(id) {
  return questions.value.find((q) => q.question_id === id)?.content || ''
}

onMounted(load)
</script>

<template>
  <div class="container">
    <AppLoading v-if="loading" />
    <template v-else>
      <AppCard headcard>
        <div class="flex-between"><h3>得分</h3><span class="chip b">{{ result.score }}</span></div>
        <p class="sub">考后已更新掌握度并调整出题权重；解析考后展示。</p>
      </AppCard>

      <AppCard style="margin-top: 12px">
        <h3>错题与知识缺口</h3>
        <div v-for="w in result.wrong" :key="w.question_id" class="ev" style="margin-top: 8px">
          <em>{{ qContent(w.question_id) }}</em>
          <div class="mini" style="margin-top: 4px">错因：{{ w.reason }} · 缺口：{{ w.gap }}</div>
          <AppButton size="sm" style="margin-top: 6px" @click="router.push(ROUTES.quizDetail(w.question_id))">看题目</AppButton>
        </div>
      </AppCard>

      <AppCard style="margin-top: 12px">
        <h3>出题权重调整</h3>
        <div v-for="w in result.weight" :key="w.name" class="kv"><span>{{ w.name }}</span><b>{{ w.before }} → {{ w.after }}</b></div>
        <AppButton size="sm" style="margin-top: 8px" @click="router.push(ROUTES.plan)">查看计划重排</AppButton>
      </AppCard>
    </template>
  </div>
</template>
