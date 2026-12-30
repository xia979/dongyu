/**
 * 文件职责：记忆/遗忘趋势纯函数层（正式功能）。
 * 公式参数集中在 config/constants.js 的 MEMORY_MODEL，改公式只动常量，函数不变。
 * R(t) = DECAY^(t/stability)；到期时间 t_target = stability × ln(target)/ln(DECAY)。
 */
import { MEMORY_MODEL } from '@/config/constants'

const { DECAY, DEFAULT_TARGET_RETENTION, LOW_CONFIDENCE_THRESHOLD, FAKE_MASTERY_MISS, SOON_DAYS } = MEMORY_MODEL

/** 稳定度（天，下限 0.5） */
export function stabilityOf(node) {
  return Math.max(0.5, Number(node?.stability) || 3)
}

/** 最近一次复习距今天数（reviews 为距今天数数组，越小越近） */
export function lastReviewAgo(node) {
  const reviews = ((node && node.reviews) || []).slice().sort((a, b) => a - b)
  return reviews.length ? reviews[0] : null
}

/** 是否纳入记忆模型（非未学且有复习记录） */
export function isTracked(node) {
  return !!node && node.mastery_status !== 'NOT_LEARNED' && lastReviewAgo(node) != null
}

/** 距上次复习 ago 天时的保持率 */
export function retentionAt(node, ago) {
  return Math.pow(DECAY, ago / stabilityOf(node))
}

/** 当前保持率（null 表示未纳入） */
export function retentionOf(node) {
  const ago = lastReviewAgo(node)
  return isTracked(node) && ago != null ? retentionAt(node, ago) : null
}

/** 距到期还剩几天（<=0 表示已到期；null 表示未纳入） */
export function dueIn(node, target = DEFAULT_TARGET_RETENTION) {
  const ago = lastReviewAgo(node)
  if (!isTracked(node) || ago == null) return null
  return Math.ceil(stabilityOf(node) * (Math.log(target) / Math.log(DECAY)) - ago)
}

/** 记忆状态：cold(未纳入) / ok(在保持期内) / soon(即将到期) / due(已到期) */
export function memoryStateOf(node, target = DEFAULT_TARGET_RETENTION) {
  const d = dueIn(node, target)
  if (d == null) return 'cold'
  if (d <= 0) return 'due'
  if (d <= SOON_DAYS) return 'soon'
  return 'ok'
}

/** 疑似假性掌握：掌握/熟练但连续 miss 次复习未通过 */
export function isFakeMastery(node) {
  return (
    isTracked(node) &&
    (node.mastery_status === 'MASTERED' || node.mastery_status === 'PROFICIENT') &&
    (Number(node.miss) || 0) >= FAKE_MASTERY_MISS
  )
}

/** 低置信度（样本少） */
export function isLowConfidence(node) {
  return isTracked(node) && Number(node.confidence) < LOW_CONFIDENCE_THRESHOLD
}

/** 比值 -> 百分比字符串 */
export function toPct(v) {
  return v == null ? '—' : `${Math.round(v * 100)}%`
}

/** 到期且薄弱的排最前，其余按保持率升序 */
function weakFirst(a, b) {
  const aw = a.mastery_status === 'WEAK' || a.mastery_status === 'NOT_LEARNED' ? 0 : 1
  const bw = b.mastery_status === 'WEAK' || b.mastery_status === 'NOT_LEARNED' ? 0 : 1
  return aw - bw
}

/** 到期清单 */
export function dueNodes(nodes, target = DEFAULT_TARGET_RETENTION) {
  return nodes
    .filter(isTracked)
    .filter((n) => memoryStateOf(n, target) === 'due')
    .sort((a, b) => weakFirst(a, b) || retentionOf(a) - retentionOf(b))
}

/** 即将到期清单 */
export function soonNodes(nodes, target = DEFAULT_TARGET_RETENTION) {
  return nodes
    .filter(isTracked)
    .filter((n) => memoryStateOf(n, target) === 'soon')
    .sort((a, b) => weakFirst(a, b) || dueIn(a, target) - dueIn(b, target))
}

/** 平均保持率 */
export function avgRetention(nodes) {
  const list = nodes.filter(isTracked)
  if (!list.length) return null
  const sum = list.reduce((acc, n) => acc + retentionOf(n), 0)
  return sum / list.length
}

/**
 * 近 N 天保持率趋势（锯齿状：复习日之后重新抬高，再随时间下滑）。
 * @returns {Array<{day:number,label:string,retention:number|null,dueCount:number,count:number}>}
 */
export function trendSeries(nodes, days, todayLabel) {
  const list = nodes.filter(isTracked)
  const out = []
  for (let k = days - 1; k >= 0; k--) {
    let sum = 0
    let count = 0
    let dueCount = 0
    list.forEach((n) => {
      const before = ((n.reviews || []).slice().sort((a, b) => a - b)).filter((a) => a >= k)
      if (!before.length) return
      const r = retentionAt(n, before[0])
      sum += r
      count += 1
      if (r < DEFAULT_TARGET_RETENTION) dueCount += 1
    })
    out.push({ day: k, label: dayLabel(k, todayLabel), retention: count ? sum / count : null, dueCount, count })
  }
  return out
}

/** 由「今天」反推 k 天前的 MM-DD 标签 */
function dayLabel(k, todayLabel) {
  const t = String(todayLabel || '').split('-')
  const month = Number(t[0]) || 1
  const day = Number(t[1]) || 1
  const d = new Date(2026, month - 1, day)
  d.setDate(d.getDate() - k)
  const m = d.getMonth() + 1
  const dd = d.getDate()
  return `${m < 10 ? '0' + m : m}-${dd < 10 ? '0' + dd : dd}`
}
