<script setup>
/**
 * 文件职责：通用弹窗（visible 受控）。
 */
defineProps({
  visible: { type: Boolean, default: false },
  title: { type: String, default: '' },
  width: { type: String, default: '440px' },
})
const emit = defineEmits(['update:visible', 'close'])

function close() {
  emit('update:visible', false)
  emit('close')
}
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="visible" class="app-modal__mask" @click.self="close">
        <div class="app-modal" :style="{ width }">
          <header class="app-modal__header">
            <span class="app-modal__title">{{ title }}</span>
            <button type="button" class="app-modal__close" aria-label="关闭" @click="close">×</button>
          </header>
          <div class="app-modal__body"><slot /></div>
          <footer v-if="$slots.footer" class="app-modal__footer"><slot name="footer" /></footer>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.app-modal__mask {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(21, 34, 76, 0.4);
  backdrop-filter: blur(2px);
}
.app-modal {
  max-width: calc(100vw - 40px);
  max-height: 80vh;
  display: flex;
  flex-direction: column;
  background: var(--card);
  border: 1px solid var(--line-1);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-3);
  overflow: hidden;
}
.app-modal__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  border-bottom: 1px solid var(--line-2);
}
.app-modal__title {
  font-size: 14px;
  font-weight: 700;
}
.app-modal__close {
  font-size: 22px;
  line-height: 1;
  color: var(--text-3);
}
.app-modal__body {
  padding: 16px;
  overflow-y: auto;
}
.app-modal__footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 12px 16px;
  border-top: 1px solid var(--line-2);
}
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.25s ease;
}
.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}
</style>
