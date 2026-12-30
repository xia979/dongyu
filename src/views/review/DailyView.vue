<script setup>
/**
 * 文件职责：每日练题（对应原型 daily，F41/F42）。
 * 每天两道前一天内容；只有错题来源的结果同步掌握状态。
 */
import { onMounted, ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { api } from '@/api'
import { ROUTES } from '@/config'
import { DAILY_PRACTICE_SOURCES } from '@/config/constants'
import AppCard from '@/components/base/AppCard.vue'
import AppButton from '@/components/base/AppButton.vue'
import AppLoading from '@/components/base/AppLoading.vue'
import PageHeader from '@/components/base/PageHeader.vue'

const router = useRouter()
const loading = ref(true)
const daily = ref(null)

const doneCount = computed(() => (daily.value?.items || []).filter((it) => it.done).length)

async function load() {
  loading.value = true
  try {
    daily.value = await api.dailyPractice.today()
  } finally {
    loading.value = false
  }
}

onMounted(load)
</script>

<template>
  <div class="container">
    <AppLoading v-if="loading" />
    <template v-else>
      <PageHeader title="每日练题" :description="`每天两道前一天内容的题，题源从错题集或收藏集（重点题）改编，或由系统选未出现过的重点题。`">
        <template #actions>
          <span class="chip" :class="doneCount === daily.items.length ? 'n' : 'b'">已完成 {{ doneCount }} / {{ daily.items.length }}</span>
        </template>
      </PageHeader>
      <AppCard headcard>
        <div class="flex-between"><h3>今日 {{ daily.date }} · {{ daily.items.length }} 道前一天内容的题</h3><span class="chip b">{{ daily.base_date }} 内容</span></div>
        <p class="sub">题源从错题集或收藏集（重点题）改编，或由系统选未出现过的重点题；覆盖全部重点知识点，题量随覆盖调整。</p>
        <div class="kv"><span>今日重点知识点</span><b>{{ daily.points.join(' · ') }}</b></div>
        <div class="kv"><span>掌握度同步</span><b></b></div>
      </AppCard>

      <AppCard style="margin-top: 12px">
        <h3>今日题目</h3>
        <div v-for="it in daily.items" :key="it.item_id" class="drill-row">
          <div class="flex-between">
            <span class="drill-name">{{ it.question?.content }}</span>
            <span class="chip" :class="DAILY_PRACTICE_SOURCES[it.source_type]?.sync ? 'b' : 'line'">
              {{ DAILY_PRACTICE_SOURCES[it.source_type]?.label }}{{ it.source_type === 'IMPORTANT' ? '改编' : '' }}
            </span>
            <span class="chip" :class="it.done ? 'n' : 'g'">{{ it.done ? '已完成' : '待完成' }}</span>
          </div>
          <div class="mini" style="margin-top: 3px">覆盖重点知识点：{{ it.point }} · {{ it.question?.question_type }}</div>
          <div class="mini" style="margin-top: 3px" :style="DAILY_PRACTICE_SOURCES[it.source_type]?.sync ? 'color:var(--brand)' : ''">
            {{ DAILY_PRACTICE_SOURCES[it.source_type]?.sync ? '同步掌握状态' : '不同步掌握状态' }}
          </div>
          <AppButton size="sm" variant="primary" style="margin-top: 6px" @click="router.push(ROUTES.quizDetail(it.question_id))">去做</AppButton>
        </div>
      </AppCard>
    </template>
  </div>
</template>
