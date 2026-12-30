<script setup>
/**
 * 文件职责：保持率趋势折线图（手写 SVG，正式功能）。
 */
import { computed } from 'vue'

const props = defineProps({
  data: { type: Array, default: () => [] },
  target: { type: Number, default: 0.85 },
})

const W = 640
const H = 220
const PAD = { top: 16, right: 16, bottom: 26, left: 40 }
const LO = 0.5
const HI = 1
const innerW = W - PAD.left - PAD.right
const innerH = H - PAD.top - PAD.bottom

const pts = computed(() => props.data.filter((d) => d.retention != null))

const line = computed(() =>
  pts.value.map((d, i) => {
    const x = PAD.left + (i / Math.max(pts.value.length - 1, 1)) * innerW
    const y = PAD.top + (1 - (d.retention - LO) / (HI - LO)) * innerH
    return `${x.toFixed(1)},${y.toFixed(1)}`
  }).join(' '),
)

const targetY = computed(() => PAD.top + (1 - (props.target - LO) / (HI - LO)) * innerH)

const xLabels = computed(() => {
  if (pts.value.length < 2) return []
  return [pts.value[0].label, pts.value[Math.floor(pts.value.length / 2)].label, pts.value[pts.value.length - 1].label]
})
</script>

<template>
  <svg :viewBox="`0 0 ${W} ${H}`" class="retention-chart" role="img" aria-label="保持率趋势">
    <line :x1="PAD.left" :y1="targetY" :x2="W - PAD.right" :y2="targetY" class="r-target" />
    <polyline :points="line" class="r-line" />
    <text :x="PAD.left" :y="targetY - 4" class="r-target-text">目标 {{ Math.round(target * 100) }}%</text>
    <text v-for="(l, i) in xLabels" :key="l" :x="PAD.left + i * (innerW / 2)" :y="H - 8" class="r-xlabel">{{ l }}</text>
  </svg>
</template>

<style scoped>
.retention-chart {
  width: 100%;
  height: auto;
  display: block;
}
.r-target {
  stroke: var(--danger);
  stroke-dasharray: 4 4;
}
.r-line {
  fill: none;
  stroke: var(--brand);
  stroke-width: 2;
}
.r-target-text {
  fill: var(--danger);
  font-size: 10px;
}
.r-xlabel {
  fill: var(--text-3);
  font-size: 10px;
  text-anchor: middle;
}
</style>
