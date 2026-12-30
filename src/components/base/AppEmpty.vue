<script setup>
/**
 * 文件职责：空状态（图标 + 标题 + 说明 + 操作入口）。
 */
defineProps({
  title: { type: String, default: '暂无数据' },
  hint: { type: String, default: '' },
})
</script>

<template>
  <div class="empty">
    <div class="empty__icon" aria-hidden="true">🗂️</div>
    <div class="empty__title">{{ title }}</div>
    <div v-if="hint" class="empty__hint">{{ hint }}</div>
    <div class="empty__actions"><slot /></div>
  </div>
</template>

<style scoped>
.empty {
  padding: 40px 16px;
  text-align: center;
  color: var(--text-3);
}
.empty__icon {
  font-size: 36px;
  opacity: 0.55;
  margin-bottom: 8px;
}
.empty__title {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-1);
}
.empty__hint {
  font-size: 12px;
  color: var(--text-3);
  margin-top: 4px;
  line-height: 1.6;
}
.empty__actions {
  margin-top: 14px;
  display: flex;
  justify-content: center;
  gap: 8px;
  flex-wrap: wrap;
}
</style>
