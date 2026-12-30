<script setup>
/**
 * 文件职责：表单字段容器（label + 内容 + 提示/错误）。
 */
defineProps({
  label: { type: String, default: '' },
  hint: { type: String, default: '' },
  error: { type: String, default: '' },
  required: { type: Boolean, default: false },
})
</script>

<template>
  <div class="form-item">
    <label v-if="label" class="form-label">
      {{ label }}<span v-if="required" class="app-field__req">*</span>
    </label>
    <slot />
    <p v-if="error" class="app-field__err">{{ error }}</p>
    <p v-else-if="hint" class="form-hint">{{ hint }}</p>
  </div>
</template>

<style scoped>
.app-field__req {
  color: var(--danger);
  margin-left: 2px;
}
.app-field__err {
  font-size: 11px;
  color: var(--danger);
  margin-top: 4px;
}
</style>
