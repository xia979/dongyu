/**
 * 文件职责：主题状态单例与切换逻辑。
 * 说明：主题是全局共享状态，按规范不引入全局状态库，用模块级 reactive 单例。
 * - applyTheme 设置 data-theme 属性 + 注入品牌主色变量
 * - 本地缓存优先，服务端保存回写（当前走 Mock）
 */
import { reactive } from 'vue'
import { THEME_PRESETS, DEFAULT_THEME_ID } from './presets'
import { STORAGE_KEYS } from '@/config'
import { storage } from '@/utils/storage'

/** 主题状态单例 */
export const themeStore = reactive({
  /** 当前主题 id */
  current: DEFAULT_THEME_ID,
  /** 全部预设 */
  presets: THEME_PRESETS,
})

/** 当前主题对象 */
export function currentTheme() {
  return THEME_PRESETS.find((t) => t.id === themeStore.current) || THEME_PRESETS[0]
}

/** 应用主题到根节点（data-theme + 主色变量） */
export function applyTheme(id) {
  const preset = THEME_PRESETS.find((t) => t.id === id)
  if (!preset) return

  themeStore.current = id
  const root = document.documentElement
  root.setAttribute('data-theme', preset.type)
  // 品牌主色支持按主题覆盖（深色/浅色可不同），未配置则回退 CSS 变量默认值
  if (preset.accent) {
    root.style.setProperty('--color-primary', preset.accent)
  }
  storage.set(STORAGE_KEYS.theme, id)
}

/** 恢复本地缓存的主题（应用启动时调用） */
export function restoreTheme() {
  const saved = storage.get(STORAGE_KEYS.theme)
  applyTheme(saved || DEFAULT_THEME_ID)
}
