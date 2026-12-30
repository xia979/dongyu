/**
 * 文件职责：主题预设定义。
 * 说明：新增主题只需在数组里加一项，其余逻辑（应用、持久化、回写）由 theme/index.js 统一处理，页面零改动。
 */
import { THEME_TYPE } from '@/config/constants'

export const THEME_PRESETS = [
  {
    id: 'light',
    name: '浅色',
    type: THEME_TYPE.LIGHT,
    /** 该主题可覆盖的品牌主色（对齐原型 Element Plus 风品牌蓝） */
    accent: '#0f45ea',
  },
  {
    id: 'dark',
    name: '深色',
    type: THEME_TYPE.DARK,
    accent: '#5b8cff',
  },
]

/** 默认主题 id */
export const DEFAULT_THEME_ID = THEME_PRESETS[0].id
