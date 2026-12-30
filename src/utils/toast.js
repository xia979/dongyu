/**
 * 文件职责：全局轻提示（Toast）状态与 API。
 * 说明：与 UI 解耦——只维护 reactive 列表与触发函数，渲染由 components/base/AppToast.vue 负责。
 * 请求层可直接调用 showToast，不产生组件循环依赖。
 */
import { reactive } from 'vue'

export const TOAST_TYPES = {
  INFO: 'info',
  SUCCESS: 'success',
  WARNING: 'warning',
  ERROR: 'error',
}

const TOAST_DURATION = 2600

const state = reactive({ items: [] })
let seed = 0

/** 关闭单条 toast */
export function dismissToast(id) {
  const index = state.items.findIndex((item) => item.id === id)
  if (index !== -1) state.items.splice(index, 1)
}

/**
 * 弹出轻提示
 * @param {string} message 提示文案
 * @param {string} [type] TOAST_TYPES 之一
 * @param {number} [duration] 展示时长（毫秒）
 */
export function showToast(message, type = TOAST_TYPES.INFO, duration = TOAST_DURATION) {
  const id = ++seed
  state.items.push({ id, message, type })
  setTimeout(() => dismissToast(id), duration)
}

/** 供 AppToast 组件订阅 */
export function useToastState() {
  return state
}
