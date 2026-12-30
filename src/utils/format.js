/**
 * 文件职责：展示格式化工具（日期、数字、百分比）。
 * 说明：格式化逻辑集中在此，页面不跨页复制。
 */

function pad(value) {
  return String(value).padStart(2, '0')
}

/** 统一转 Date，兼容 'YYYY-MM-DD HH:mm:ss'（空格分隔）等后端常见格式 */
function toDate(input) {
  if (input instanceof Date) return input
  if (typeof input === 'number') return new Date(input)
  const normalized = String(input).replace(' ', 'T')
  return new Date(normalized)
}

/** 格式化日期：YYYY-MM-DD */
export function formatDate(input) {
  if (!input) return '—'
  const d = toDate(input)
  if (Number.isNaN(d.getTime())) return '—'
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/** 格式化日期时间：YYYY-MM-DD HH:mm */
export function formatDateTime(input) {
  if (!input) return '—'
  const d = toDate(input)
  if (Number.isNaN(d.getTime())) return '—'
  return `${formatDate(d)} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

/** 百分比展示：0.68 -> 68% */
export function formatPercent(ratio) {
  if (ratio == null || Number.isNaN(Number(ratio))) return '—'
  return `${Math.round(Number(ratio) * 100)}%`
}

/** 数字千分位（用于学习时长等统计） */
export function formatCount(value) {
  if (value == null) return '0'
  return Number(value).toLocaleString('zh-CN')
}

/** 文件大小可读展示 */
export function formatFileSize(bytes) {
  if (bytes == null) return '—'
  const n = Number(bytes)
  if (n < 1024) return `${n} B`
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`
  return `${(n / 1024 / 1024).toFixed(1)} MB`
}
