/**
 * 文件职责：本地缓存安全封装。
 * - 统一 JSON 序列化，屏蔽 localStorage 异常（隐私模式/配额满）
 * - 支持带过期时间的缓存（用于“有效期逻辑集中一处”的离线/偏好场景）
 */
const memoryFallback = new Map()

function rawGet(key) {
  try {
    return localStorage.getItem(key)
  } catch {
    return memoryFallback.get(key) ?? null
  }
}

function rawSet(key, value) {
  try {
    localStorage.setItem(key, value)
  } catch {
    memoryFallback.set(key, value)
  }
}

function rawRemove(key) {
  try {
    localStorage.removeItem(key)
  } catch {
    memoryFallback.delete(key)
  }
}

export const storage = {
  /**
   * 读取缓存
   * @param {string} key 键名（应来自 STORAGE_KEYS）
   */
  get(key) {
    const raw = rawGet(key)
    if (raw == null) return null
    try {
      const parsed = JSON.parse(raw)
      // 带过期时间的结构 { value, expireAt }；过期则清除
      if (parsed && typeof parsed === 'object' && 'expireAt' in parsed) {
        if (parsed.expireAt && Date.now() > parsed.expireAt) {
          rawRemove(key)
          return null
        }
        return parsed.value
      }
      return parsed
    } catch {
      return raw
    }
  },

  /**
   * 写入缓存
   * @param {string} key 键名
   * @param {*} value 值（自动 JSON 序列化）
   * @param {number} [ttlMs] 有效期毫秒，不传则永久
   */
  set(key, value, ttlMs) {
    if (ttlMs) {
      rawSet(key, JSON.stringify({ value, expireAt: Date.now() + ttlMs }))
    } else {
      rawSet(key, JSON.stringify(value))
    }
  },

  /** 删除缓存 */
  remove(key) {
    rawRemove(key)
  },

  /** 清空全部缓存（登出时使用） */
  clear() {
    try {
      localStorage.clear()
    } catch {
      memoryFallback.clear()
    }
  },
}
