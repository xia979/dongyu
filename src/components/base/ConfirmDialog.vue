<script setup>
/**
 * 文件职责：二次确认弹窗（删除/撤销等危险操作前确认）。
 */
import AppModal from './AppModal.vue'
import AppButton from './AppButton.vue'

defineProps({
  visible: { type: Boolean, default: false },
  title: { type: String, default: '确认操作' },
  message: { type: String, default: '' },
  confirmText: { type: String, default: '确认' },
  danger: { type: Boolean, default: false },
  loading: { type: Boolean, default: false },
})

const emit = defineEmits(['update:visible', 'confirm', 'cancel'])

function close() {
  emit('update:visible', false)
  emit('cancel')
}
</script>

<template>
  <AppModal :visible="visible" :title="title" @update:visible="(v) => emit('update:visible', v)">
    <p class="confirm-dialog__msg">{{ message }}</p>
    <template #footer>
      <AppButton @click="close">取消</AppButton>
      <AppButton :variant="danger ? 'danger' : 'primary'" :loading="loading" @click="emit('confirm')">
        {{ confirmText }}
      </AppButton>
    </template>
  </AppModal>
</template>

<style scoped>
.confirm-dialog__msg {
  font-size: 13px;
  color: var(--text-2);
  line-height: 1.7;
}
</style>
