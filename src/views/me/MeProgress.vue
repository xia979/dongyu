<script setup>
/**
 * 文件职责：进度查看（对应原型 me-progress）。
 * 统计卡 + 下钻清单（已学习/待复习/薄弱）+ 历史学科 + 可验证学习档案。
 */
import { onMounted, ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import { api } from '@/api'
import { MASTERY_LABEL, MASTERY_LEVELS } from '@/config/constants'
import StatCards from '@/components/StatCards.vue'
import AppCard from '@/components/base/AppCard.vue'
import AppButton from '@/components/base/AppButton.vue'
import AppLoading from '@/components/base/AppLoading.vue'
import PageHeader from '@/components/base/PageHeader.vue'
import { showToast, TOAST_TYPES } from '@/utils/toast'

const route = useRoute()
const loading = ref(true)
const overview = ref({})
const nodes = ref([])
const plan = ref(null)
const tab = ref(route.query.tab || 'learned')

const MASTERY_TONE = { NOT_LEARNED: 'g', WEAK: 'o', MASTERED: 'b', PROFICIENT: 'n' }
const TABS = [['learned', '已学习'], ['toReview', '待复习'], ['weak', '薄弱']]

const learnedNodes = computed(() => nodes.value.filter((n) => n.mastery_status === 'MASTERED' || n.mastery_status === 'PROFICIENT'))
const weakNodes = computed(() => nodes.value.filter((n) => n.mastery_status === 'WEAK'))
const todoItems = computed(() => {
  const out = []
  ;(plan.value?.days || []).forEach((d) => d.items.forEach((t) => { if (!t.done) out.push({ day: d.no, task: t }) }))
  return out
})

const tierList = computed(() => MASTERY_LEVELS.map((m) => ({ ...m, count: overview.value.tiers?.[m.value] ?? 0, tone: MASTERY_TONE[m.value] || 'g' })))
const maxTier = computed(() => Math.max(1, ...tierList.value.map((t) => t.count)))

async function load() {
  loading.value = true
  try {
    const [o, g, p] = await Promise.all([api.progress.overview(), api.graph.get(), api.plan.list()])
    overview.value = o
    nodes.value = g.nodes
    plan.value = p
  } finally {
    loading.value = false
  }
}

function switchTab(t) {
  tab.value = t
}

async function exportArchive() {
  await api.archive.export()
  showToast('完整版：导出档案并校验，不一致时列出差异位置', TOAST_TYPES.INFO)
}

onMounted(load)
</script>

<template>
  <div class="container">
    <AppLoading v-if="loading" />
    <template v-else>
      <PageHeader title="进度查看" description="已学习 / 待复习 / 薄弱下钻清单 · 掌握状态在知识图谱内体现" />
      <StatCards :overview="overview" @drill="switchTab" />

      <!-- 掌握度分布 -->
      <AppCard style="margin-top: 12px">
        <div class="flex-between"><h3>掌握度分布</h3><span class="mini">{{ overview.counts?.total }} 个知识点</span></div>
        <div v-for="t in tierList" :key="t.value" class="dist-row">
          <span class="dist-label">{{ t.label }}</span>
          <div class="bar" :class="t.tone === 'b' ? '' : t.tone"><i :style="{ width: `${(t.count / maxTier) * 100}%` }" /></div>
          <span class="dist-count">{{ t.count }}</span>
        </div>
      </AppCard>

      <div class="tabs" style="margin-top: 12px">
        <button v-for="[k, label] in TABS" :key="k" :class="{ on: tab === k }" @click="switchTab(k)">{{ label }}</button>
      </div>

      <!-- 已学习 -->
      <AppCard v-if="tab === 'learned'" style="margin-top: 12px">
        <div class="flex-between"><h3>已学习知识点</h3><span class="mini">{{ learnedNodes.length }} / {{ overview.counts?.total }}</span></div>
        <div v-for="n in learnedNodes" :key="n.knowledge_id" class="drill-row">
          <div class="flex-between">
            <span class="drill-name">{{ n.knowledge_name }}</span>
            <span class="chip" :class="MASTERY_TONE[n.mastery_status]">{{ MASTERY_LABEL[n.mastery_status] }}</span>
          </div>
          <div class="bar" :class="n.mastery_status === 'PROFICIENT' ? 'n' : ''" style="margin-top: 5px"><i :style="{ width: `${n.mastery_score * 100}%` }" /></div>
        </div>
      </AppCard>

      <!-- 待复习 -->
      <AppCard v-else-if="tab === 'toReview'" style="margin-top: 12px">
        <div class="flex-between"><h3>计划内未完成</h3><span class="mini">{{ todoItems.length }} 项</span></div>
        <div v-for="x in todoItems" :key="x.task.task_id" class="drill-row">
          <div class="flex-between"><span class="drill-name">{{ x.task.task_name }}</span><span class="mini">{{ x.day }}</span></div>
          <div class="mini" style="margin-top: 3px">{{ x.task.task_type }} · {{ x.task.meta }}</div>
        </div>
      </AppCard>

      <!-- 薄弱 -->
      <AppCard v-else style="margin-top: 12px">
        <div class="flex-between"><h3>薄弱知识点</h3><span class="mini">{{ weakNodes.length }} 个 · 出题权重已上调</span></div>
        <div v-for="n in weakNodes" :key="n.knowledge_id" class="drill-row">
          <div class="flex-between">
            <span class="drill-name">{{ n.knowledge_name }}</span>
            <span class="mini">{{ n.mastery_score.toFixed(2) }} · 权重 {{ n.weight.toFixed(2) }}</span>
          </div>
          <div class="bar o" style="margin-top: 5px"><i :style="{ width: `${n.mastery_score * 100}%` }" /></div>
        </div>
      </AppCard>

      <!-- 历史学科 -->
      <AppCard style="margin-top: 12px">
        <h3>历史学科</h3>
        <div class="list">
          <div v-for="h in overview.history" :key="h.name" class="item">
            <div class="ico g">📚</div>
            <div class="grow"><div class="t">{{ h.name }}</div><div class="d">{{ h.rate }}</div></div>
            <div class="mini">{{ h.at }}</div>
          </div>
        </div>
      </AppCard>

      <!-- 学习档案 -->
      <AppCard style="margin-top: 12px">
        <div class="flex-between"><h3>可验证学习档案</h3><span class="chip g">完整版</span></div>
        <div class="kv"><span>导出记录</span><b>{{ overview.archive?.items }}</b></div>
        <div class="kv"><span>校验状态</span><b>{{ overview.archive?.verify }}</b></div>
        <div v-for="d in overview.archive?.diffs" :key="d.at" class="ev" style="margin-top: 8px">
          <em>{{ d.at }} · 字段：{{ d.field }}</em>
          <div class="mini" style="margin-top: 3px">系统内 {{ d.in_system }} / 档案内 {{ d.in_file }}</div>
          <div class="mini">{{ d.note }}</div>
        </div>
        <AppButton size="sm" style="margin-top: 8px" @click="exportArchive">导出并校验</AppButton>
      </AppCard>
    </template>
  </div>
</template>

<style scoped>
.dist-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px 0;
}
.dist-label {
  width: 44px;
  flex: none;
  font-size: 13px;
  color: var(--text-2);
}
.dist-count {
  width: 28px;
  text-align: right;
  font-size: 13px;
  font-weight: 600;
  color: var(--text-1);
}
.dist-row .bar {
  flex: 1;
  height: 10px;
  border-radius: 5px;
}
</style>
