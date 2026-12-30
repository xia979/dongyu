<script setup>
/**
 * 文件职责：卡片容器（映射到原型 .card）。
 */
defineProps({
  title: { type: String, default: '' },
  padded: { type: Boolean, default: true },
  tight: { type: Boolean, default: false },
  headcard: { type: Boolean, default: false },
})
</script>

<template>
  <section class="card" :class="{ tight, headcard }">
    <header v-if="title || $slots.header" class="card-head" style="margin-bottom: 6px">
      <h3 v-if="title">{{ title }}</h3>
      <slot name="header" />
    </header>
    <slot />
  </section>
</template>
