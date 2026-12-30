/**
 * 文件职责：主题组合式函数。
 * 说明：主题是全局单例（见 theme/index.js），此文件为组件提供便捷的响应式访问。
 */
import { computed } from 'vue'
import { themeStore, applyTheme, restoreTheme, currentTheme } from '@/theme'

export function useTheme() {
  const themeList = computed(() => themeStore.presets)
  const currentId = computed(() => themeStore.current)
  const current = computed(() => currentTheme())

  return {
    themeStore,
    themeList,
    currentId,
    current,
    applyTheme,
    restoreTheme,
  }
}
