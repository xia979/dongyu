<script setup>
/**
 * 文件职责：进度统计卡（已学习 / 待复习 / 薄弱 / 总掌握度），点击下钻。
 */
import { useRouter } from 'vue-router'
import { ROUTES } from '@/config'

defineProps({
  overview: { type: Object, default: () => ({}) },
})

const emit = defineEmits(['drill'])
const router = useRouter()

function drill(tab) {
  if (tab === 'overall') {
    router.push(ROUTES.graph)
    return
  }
  emit('drill', tab)
}
</script>

<template>
  <div class="statgrid">
    <div class="stat spot" role="button" tabindex="0" @click="drill('learned')">
      <div class="lbl">✅ 已学习</div>
      <div class="val">{{ overview.counts?.learned ?? 0 }}<small>个知识点</small></div>
      <div class="foot">本课程累计<span>→</span></div>
    </div>
    <div class="stat spot" role="button" tabindex="0" @click="drill('toReview')">
      <div class="lbl">⏰ 待复习</div>
      <div class="val">{{ overview.counts?.to_review ?? 0 }}<small>项</small></div>
      <div class="foot">按复习计划<span>→</span></div>
    </div>
    <div class="stat spot" role="button" tabindex="0" @click="drill('weak')">
      <div class="lbl">⚠️ 薄弱</div>
      <div class="val">{{ overview.counts?.weak ?? 0 }}<small>个</small></div>
      <div class="foot">出题权重已上调<span>→</span></div>
    </div>
    <div class="stat spot" role="button" tabindex="0" @click="drill('overall')">
      <div class="lbl">📈 总掌握度</div>
      <div class="val">{{ (overview.overall ?? 0).toFixed(2) }}<small>/ 1.00</small></div>
      <div class="bar" style="margin-top: 8px"><i :style="{ width: `${(overview.overall ?? 0) * 100}%` }" /></div>
      <div class="foot">跳知识图谱看四档<span>→</span></div>
    </div>
  </div>
</template>
