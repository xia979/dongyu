<script setup>
/**
 * 文件职责：统一页面头部（标题 + 描述 + 操作区）。
 * 用法：<PageHeader title="..." description="..."><template #actions>…</template></PageHeader>
 */
defineProps({
  title: { type: String, required: true },
  description: { type: String, default: '' },
})
</script>

<template>
  <div class="page-header">
    <div class="page-header__text">
      <h1 class="page-header__title">{{ title }}</h1>
      <p v-if="description" class="page-header__desc">{{ description }}</p>
    </div>
    <div v-if="$slots.actions" class="page-header__actions">
      <slot name="actions" />
    </div>
  </div>
</template>

<style scoped>
.page-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 16px;
  flex-wrap: wrap;
}
.page-header__text {
  min-width: 0;
}
.page-header__title {
  font-size: 22px;
  font-weight: 700;
  letter-spacing: -0.2px;
  color: var(--text-1);
  line-height: 1.3;
}
.page-header__desc {
  font-size: 13px;
  color: var(--text-2);
  margin-top: 4px;
  line-height: 1.6;
}
.page-header__actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
</style>
