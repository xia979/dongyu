<script setup>
/**
 * 文件职责：知识图谱（对应原型 kg，三层同图：依赖/证据/掌握状态四档）。
 */
import { onMounted, ref } from 'vue'
import { api } from '@/api'
import { MASTERY_LEVELS, MASTERY_DIMENSIONS, EXPORT_TYPE } from '@/config/constants'
import { showToast, TOAST_TYPES } from '@/utils/toast'
import AppCard from '@/components/base/AppCard.vue'
import AppButton from '@/components/base/AppButton.vue'
import AppLoading from '@/components/base/AppLoading.vue'
import GraphView from '@/components/review/GraphView.vue'

const loading = ref(true)
const nodes = ref([])
const relations = ref([])
const selected = ref(null)

const MASTERY_TONE = { NOT_LEARNED: 'g', WEAK: 'o', MASTERED: 'b', PROFICIENT: 'n' }

async function load() {
  loading.value = true
  try {
    const g = await api.graph.get()
    nodes.value = g.nodes
    relations.value = g.relations
    selected.value = g.nodes[0] || null
  } finally {
    loading.value = false
  }
}

function select(node) {
  selected.value = node
}

async function setMastery(m) {
  await api.graph.updateMastery({ knowledge_id: selected.value.knowledge_id, mastery_status: m })
  selected.value.mastery_status = m
  showToast('掌握度四档已改，出题权重同步调整', TOAST_TYPES.SUCCESS)
}

async function exportGraph() {
  await api.exportFile(EXPORT_TYPE.GRAPH)
  showToast('知识图谱导出已生成', TOAST_TYPES.SUCCESS)
}

onMounted(load)
</script>

<template>
  <div class="container">
    <AppLoading v-if="loading" />
    <div v-else class="kg-layout">
      <AppCard>
        <div class="flex-between">
          <h3>知识点与关联</h3>
          <div class="row wrap">
            <AppButton size="sm" @click="exportGraph">导出图谱</AppButton>
          </div>
        </div>
        <div class="legend" style="margin-top: 8px">
          <span v-for="m in MASTERY_LEVELS" :key="m.value"><i :class="`sw-${MASTERY_TONE[m.value].replace('b', 'b').replace('o', 'o').replace('n', 'n').replace('g', 'g')}`" />{{ m.label }}</span>
        </div>
        <GraphView :nodes="nodes" :relations="relations" @node-click="select" />
      </AppCard>

      <AppCard class="kg-side">
        <template v-if="selected">
          <div class="kg-node-title">{{ selected.knowledge_name }}</div>
          <div class="kv"><span>掌握状态</span><b><span class="chip" :class="MASTERY_TONE[selected.mastery_status]">{{ MASTERY_LEVELS.find((m) => m.value === selected.mastery_status)?.label }}</span></b></div>
          <div class="kv"><span>掌握度评分</span><b>{{ selected.mastery_score.toFixed(2) }}</b></div>
          <div class="kv"><span>出题权重</span><b>{{ selected.weight.toFixed(2) }}</b></div>
          <div class="kv"><span>证据来源</span><b style="max-width: 60%">{{ selected.evidences.join(' · ') }}</b></div>

          <div class="hr" />
          <div class="mini" style="font-weight: 700; color: var(--text-1)">能力值四维（会不会）</div>
          <div v-for="dim in MASTERY_DIMENSIONS" :key="dim.key" class="ability-row">
            <span class="ability-label">{{ dim.label }}</span>
            <div class="bar"><i :style="{ width: `${Math.round(selected[dim.key] * 100)}%` }" /></div>
            <span class="ability-val">{{ selected[dim.key].toFixed(2) }}</span>
          </div>

          <div class="hr" />
          <div class="mini" style="font-weight: 700; color: var(--text-1)">手动改掌握度</div>
          <div class="row wrap" style="margin-top: 6px">
            <AppButton v-for="m in MASTERY_LEVELS" :key="m.value" size="sm" :variant="selected.mastery_status === m.value ? 'primary' : 'secondary'" @click="setMastery(m.value)">{{ m.label }}</AppButton>
          </div>
          <p class="mini" style="margin-top: 6px">改动会同步影响后续出题权重，可回退。</p>
        </template>
        <p v-else class="mini">点击节点查看详情</p>
      </AppCard>
    </div>
  </div>
</template>

<style scoped>
.kg-layout {
  display: flex;
  gap: 12px;
}
.kg-layout > .card:first-child {
  flex: 1;
  min-width: 0;
}
.kg-side {
  width: 280px;
  flex-shrink: 0;
}
.kg-node-title {
  font-size: 16px;
  font-weight: 700;
  margin-bottom: 8px;
}
.ability-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 0;
}
.ability-label {
  width: 32px;
  flex: none;
  font-size: 12px;
  color: var(--text-2);
}
.ability-row .bar {
  flex: 1;
  height: 7px;
}
.ability-val {
  width: 32px;
  text-align: right;
  font-size: 12px;
  font-weight: 600;
  color: var(--text-1);
}
@media (max-width: 900px) {
  .kg-layout {
    flex-direction: column;
  }
  .kg-side {
    width: 100%;
  }
}
</style>
