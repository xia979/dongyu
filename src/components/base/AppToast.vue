<script setup>
/**
 * 文件职责：全局轻提示渲染（触发用 utils/toast.js 的 showToast）。
 */
import { useToastState, TOAST_TYPES } from '@/utils/toast'

const { items } = useToastState()

const TONE_CLS = { [TOAST_TYPES.SUCCESS]: 'n', [TOAST_TYPES.WARNING]: 'o', [TOAST_TYPES.ERROR]: 'r', [TOAST_TYPES.INFO]: 'b' }
</script>

<template>
  <Teleport to="body">
    <div class="app-toast-wrap">
      <TransitionGroup name="toast">
        <div v-for="item in items" :key="item.id" class="toast chip" :class="TONE_CLS[item.type] || 'b'">
          {{ item.message }}
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>

<style scoped>
.app-toast-wrap {
  position: fixed;
  left: 50%;
  bottom: 26px;
  transform: translateX(-50%);
  z-index: 99;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  pointer-events: none;
}
.toast-enter-active,
.toast-leave-active {
  transition: opacity 0.25s ease, transform 0.25s ease;
}
.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateY(8px);
}
</style>
