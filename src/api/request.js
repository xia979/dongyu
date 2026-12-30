/**
 * 文件职责：统一请求层。
 * - 附加令牌、超时、响应统一解包、错误规范化
 * - 启用 Mock 时路由到本地数据层（切真实后端只需改 .env 的 VITE_USE_MOCK）
 * - 所有错误在此统一 Toast，页面 catch 只做局部状态处理，避免重复提示
 */
import axios from 'axios'
import { APP_CONFIG, STORAGE_KEYS } from '@/config'
import { API_CODE, HTTP_STATUS_MESSAGE } from '@/config/constants'
import { storage } from '@/utils/storage'
import { showToast, TOAST_TYPES } from '@/utils/toast'
import { mockRequest } from './mock'

const instance = axios.create({
  baseURL: APP_CONFIG.apiBaseUrl,
  timeout: APP_CONFIG.requestTimeout,
})

// 请求拦截：附加令牌
instance.interceptors.request.use((config) => {
  const token = storage.get(STORAGE_KEYS.token)
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// 响应拦截：统一解包（成功返回业务 data；失败规范化为带 code/status 的 Error）
instance.interceptors.response.use(
  (response) => {
    const body = response.data
    // 非统一包装的响应（文件流等）直接透传
    if (body == null || typeof body !== 'object' || !('code' in body)) return body
    if (body.code === API_CODE.SUCCESS) return body.data
    const err = new Error(body.message || '请求失败')
    err.code = body.code
    err.status = response.status
    return Promise.reject(err)
  },
  (error) => {
    const normalized = new Error()
    normalized.config = error.config
    if (error.response) {
      const { status, data } = error.response
      normalized.status = status
      normalized.code = data?.code ?? status
      normalized.message = data?.message || HTTP_STATUS_MESSAGE[status] || '请求失败'
      // 登录失效：清令牌与用户摘要（接入真实登录页后在此跳转）
      if (status === 401) {
        storage.remove(STORAGE_KEYS.token)
        storage.remove(STORAGE_KEYS.user)
      }
    } else if (error.code === 'ECONNABORTED') {
      normalized.message = '请求超时，请稍后再试'
      normalized.code = 'TIMEOUT'
    } else {
      normalized.message = '网络不太顺，稍后再试'
      normalized.code = 'NETWORK'
    }
    return Promise.reject(normalized)
  },
)

/**
 * 统一请求入口（页面/组合式函数只依赖此方法，不直接调 axios）
 * @param {object} config axios 风格配置
 */
export async function request(config) {
  try {
    if (APP_CONFIG.useMock) {
      return await mockRequest(config)
    }
    return await instance.request(config)
  } catch (error) {
    if (error && error.__toasted !== true) {
      showToast(error.message || '请求失败', TOAST_TYPES.ERROR)
      error.__toasted = true
    }
    throw error
  }
}
