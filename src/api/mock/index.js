/**
 * 文件职责：Mock 请求分发器。
 * 说明：模拟网络延迟、路由匹配与失败；返回/抛出与真实请求层一致（成功返回业务 data，失败抛带 code 的 Error）。
 */
import { handlers, createMockError } from './handlers'
import { MOCK_DELAY, MOCK_FAIL_RATE } from './data'

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/** 匹配路由，返回 { handler, params }，支持 /:id 路径参数 */
function matchRoute(method, path) {
  for (const route of handlers) {
    if (route.method !== method) continue
    const keys = []
    const pattern = route.path.replace(/:[^/]+/g, (m) => {
      keys.push(m.slice(1))
      return '([^/]+)'
    })
    const match = path.match(new RegExp(`^${pattern}$`))
    if (match) {
      const params = {}
      keys.forEach((key, index) => {
        params[key] = decodeURIComponent(match[index + 1])
      })
      return { handler: route.handler, params }
    }
  }
  return null
}

/** 是否模拟失败：显式传 mockFail 必失败；否则按配置概率随机 */
function shouldFail(params, data) {
  if (params?.mockFail || data?.mockFail) return true
  return Math.random() < MOCK_FAIL_RATE
}

/**
 * 执行一次 Mock 请求
 * @param {object} config { url, method, data, params }
 */
export async function mockRequest(config) {
  const { url, method = 'get', data, params } = config
  const httpMethod = String(method).toUpperCase()
  const path = String(url).split('?')[0]

  await sleep(MOCK_DELAY)

  const matched = matchRoute(httpMethod, path)
  if (!matched) throw createMockError(404, 'Mock 未实现该接口')

  if (shouldFail(params, data)) throw createMockError(500, '服务开小差了，请稍后再试')

  return matched.handler({ data, params, pathParams: matched.params })
}
