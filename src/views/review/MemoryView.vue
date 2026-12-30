<script setup>
/**
 * 文件职责：遗忘趋势（正式功能，对应原型 memory）。
 * 保持率曲线 + 到期清单 + 疑似假性掌握 + 插入计划；公式来自 utils/memory。
 */
import { onMounted, ref } from 'vue'
import { api } from '@/api'
import { retentionOf, toPct, memoryStateOf } from '@/utils/memory'
import { showToast, TOAST_TYPES } from '@/utils/toast'
import AppCard from '@/components/base/AppCard.vue'
import AppButton from '@/components/base/AppButton.vue'
import AppLoading from '@/components/base/AppLoading.vue'
import PageHeader from '@/components/base/PageHeader.vue'
import RetentionChart from '@/components/review/RetentionChart.vue'

const loading = ref(true)
const data = ref(null)
const target = ref(0.85)

const STATE_LABEL = { cold: '未纳入', ok: '在保持期内', soon: '即将到期', due: '已到期' }
const STATE_TONE = { cold: 'g', ok: 'n', soon: 'o', due: 'r' }

async function load() {
  loading.value = true
  try {
    data.value = await api.forgetting.overview()
    target.value = data.value.target_retention
  } finally {
    loading.value = false
  }
}

function nodeState(n) {
  return memoryStateOf(n, target.value)
}

async function insertToPlan(n) {
  await api.forgetting.insertToPlan({ knowledge_id: n.knowledge_id })
  showToast('已把「' + n.knowledge_name + '」插入今日计划', TOAST_TYPES.SUCCESS)
}

onMounted(load)
</script>

<template>
  <div class="container">
    <AppLoading v-if="loading" />
    <template v-else>
      <PageHeader title="遗忘趋势" description="掌握度看「会不会」，保持率看「还记得多少」；到期由目标保持率反解。" />
      <AppCard>
        <div class="flex-between">
          <h3>整体遗忘趋势</h3>
          <span class="chip b">正式功能</span>
        </div>
        <p class="sub">掌握度回答「会不会」，保持率回答「还记得多少」；R(t) = 0.9^(t/稳定度)，到期由目标保持率反解。</p>
        <RetentionChart :data="data.trend" :target="target" />
        <div class="statgrid c3" style="margin-top: 10px">
          <div class="stat"><div class="lbl">今日平均保持率</div><div class="val">{{ toPct(data.avg_retention) }}</div></div>
          <div class="stat"><div class="lbl">今天到期</div><div class="val">{{ data.due.length }}</div></div>
          <div class="stat"><div class="lbl">纳入模型</div><div class="val">{{ data.tracked_count }}<small>/ {{ data.total_count }}</small></div></div>
        </div>
      </AppCard>

      <AppCard style="margin-top: 12px">
        <div class="flex-between"><h3>到期清单</h3><span class="mini">到期且薄弱的排最前</span></div>
        <div v-if="!data.due.length" class="sub">现在没有到期的知识点，目标保持率调高后会重新排。</div>
        <div v-for="n in data.due" :key="n.knowledge_id" class="item" style="margin-top: 4px">
          <div class="grow">
            <div class="t">{{ n.knowledge_name }} <span class="chip" :class="STATE_TONE[nodeState(n)]">{{ STATE_LABEL[nodeState(n)] }}</span></div>
            <div class="d">保持率 {{ toPct(retentionOf(n)) }} · 稳定度 {{ n.stability }} 天 · 掌握状态 {{ { NOT_LEARNED: '未学', WEAK: '薄弱', MASTERED: '掌握', PROFICIENT: '熟练' }[n.mastery_status] }}</div>
          </div>
          <AppButton size="sm" variant="primary" @click="insertToPlan(n)">插入今日计划</AppButton>
        </div>
      </AppCard>

      <AppCard v-if="data.fake.length" style="margin-top: 12px">
        <h3>疑似假性掌握</h3>
        <div v-for="n in data.fake" :key="n.knowledge_id" class="sub" style="margin-top: 4px">
          「{{ n.knowledge_name }}」掌握状态是{{ { MASTERED: '掌握', PROFICIENT: '熟练' }[n.mastery_status] }}，但连续 {{ n.miss }} 次复习没通过，建议归因。
        </div>
      </AppCard>
    </template>
  </div>
</template>
