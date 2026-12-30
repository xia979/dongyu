/**
 * 文件职责：登录态管理（模块级单例）。
 * 说明：登录态跨页共享但量小，按规范不引入全局状态库，用模块级 ref 共享。
 * Mock 阶段无登录页，首次进入注入模拟登录态；接入真实登录后移除 MOCK_USER 逻辑。
 */
import { ref, computed } from 'vue'
import { STORAGE_KEYS } from '@/config'
import { storage } from '@/utils/storage'

/** 模拟用户（接入真实登录后删除） */
const MOCK_USER = { account: 'xiaoming', nickname: '小明', avatar: '' }

const user = ref(null)
const token = ref(null)

export function useAuth() {
  const isLoggedIn = computed(() => Boolean(token.value))

  /** 恢复登录态（应用启动时调用） */
  function restoreAuth() {
    token.value = storage.get(STORAGE_KEYS.token)
    user.value = storage.get(STORAGE_KEYS.user)
    if (!token.value) {
      token.value = 'mock-token'
      user.value = MOCK_USER
      storage.set(STORAGE_KEYS.token, token.value)
      storage.set(STORAGE_KEYS.user, MOCK_USER)
    }
  }

  /** 退出登录 */
  function logout() {
    token.value = null
    user.value = null
    storage.remove(STORAGE_KEYS.token)
    storage.remove(STORAGE_KEYS.user)
  }

  return { user, token, isLoggedIn, restoreAuth, logout }
}
