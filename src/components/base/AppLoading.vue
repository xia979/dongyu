<script setup>
/**
 * 文件职责：加载中占位。
 */
defineProps({
  text: { type: String, default: '加载中…' },
})
</script>

<template>
  <div class="empty">
    <span class="app-loading__spinner" aria-hidden="true" />
    <div>{{ text }}</div>
  </div>
</template>

<style scoped>
.app-loading__spinner {
  display: inline-block;
  width: 16px;
  height: 16px;
  border: 2px solid var(--line-1);
  border-top-color: var(--brand);
  border-radius: 50%;
  animation: app-loading-spin 0.8s linear infinite;
  margin-bottom: 8px;
}
@keyframes app-loading-spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
