<script setup>
/**
 * 文件职责：知识图谱力导向图（ECharts）。
 * 三层同图：连线=知识依赖，节点颜色=掌握状态（四档），节点详情看证据来源。
 */
import { onMounted, onBeforeUnmount, ref, watch } from 'vue'
import * as echarts from 'echarts'
import { RELATION_TYPES } from '@/config/constants'

const MASTERY_COLORS = { NOT_LEARNED: '#94a3b8', WEAK: '#f59e0b', MASTERED: '#16a34a', PROFICIENT: '#2563eb' }

const props = defineProps({
  nodes: { type: Array, default: () => [] },
  relations: { type: Array, default: () => [] },
})
const emit = defineEmits(['node-click'])

const el = ref(null)
let chart = null

function relationLabel(t) {
  return RELATION_TYPES.find((x) => x.value === t)?.label || t
}

function buildOption() {
  const nodes = props.nodes.map((n) => ({
    id: n.knowledge_id,
    name: n.knowledge_name,
    symbolSize: 40,
    itemStyle: { color: MASTERY_COLORS[n.mastery_status] || '#8a93a6' },
  }))
  const links = props.relations.map((r) => ({
    source: r.source,
    target: r.target,
    label: { show: true, formatter: relationLabel(r.relation_type), fontSize: 10, color: '#64748b' },
  }))
  return {
    series: [{
      type: 'graph',
      layout: 'force',
      data: nodes,
      links,
      roam: true,
      label: { show: true, position: 'bottom', fontSize: 12, color: '#15224c' },
      force: { repulsion: 200, edgeLength: 120 },
      lineStyle: { color: '#cbd5e1', width: 1, curveness: 0.1 },
      emphasis: { focus: 'adjacency' },
    }],
  }
}

function render() {
  if (chart) chart.setOption(buildOption(), true)
}
function onClick(p) {
  if (p.dataType === 'node') emit('node-click', props.nodes.find((n) => n.knowledge_id === p.data.id))
}

onMounted(() => {
  chart = echarts.init(el.value)
  chart.on('click', onClick)
  render()
})
watch(() => [props.nodes, props.relations], render)
onBeforeUnmount(() => {
  chart?.dispose()
  chart = null
})
</script>

<template>
  <div ref="el" class="graph-view" />
</template>

<style scoped>
.graph-view {
  width: 100%;
  height: 480px;
}
</style>
