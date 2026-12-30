<script setup>
/**
 * 文件职责：语义标签（映射到原型 .chip 视觉类）。
 * tone：b(品牌蓝) / o(警示橙) / g(灰) / n(成功绿) / r(危险红)
 */
defineProps({
  tone: { type: String, default: 'g' },
})
</script>

<template>
  <span class="chip" :class="tone"><slot /></span>
</template>
