/**
 * 文件职责：全局环境配置、路由常量、导航清单、本地缓存键统一出口。
 * 规则：接口地址、路由地址、缓存键等魔法值统一收敛，禁止散落业务代码。
 */
const env = import.meta.env

export const APP_CONFIG = {
  appName: '东隅未晚',
  apiBaseUrl: env.VITE_API_BASE_URL || '/',
  useMock: env.VITE_USE_MOCK === 'true',
  requestTimeout: 15000,
  pageSize: 20,
}

/** 路由地址常量（router 与导航统一引用） */
export const ROUTES = {
  // 我的
  me: '/me',
  mePlan: '/me/plan',
  meProgress: '/me/progress',
  meAgents: '/me/agents',
  meSync: '/me/sync',
  meSettings: '/me/settings',
  // 轻松聊天
  casual: '/casual',
  casualHistory: '/casual/history',
  todo: '/casual/todo',
  courses: '/casual/courses',
  // 复习
  review: '/review',
  sessions: '/review/sessions',
  graph: '/review/graph',
  memory: '/review/memory',
  plan: '/review/plan',
  daily: '/review/daily',
  // 资料
  materials: '/materials',
  report: (id) => `/materials/report/${id}`,
  // 题目与笔记
  quiz: '/quiz',
  quizDetail: (id) => `/quiz/${id}`,
  quizEdit: (id) => `/quiz/${id}/edit`,
  quizUpload: '/quiz/upload',
  exam: '/quiz/exam',
  examResult: '/quiz/exam/result',
  notes: '/quiz/notes',
  noteDetail: (id) => `/quiz/notes/${id}`,
  noteEdit: (id) => `/quiz/notes/${id}/edit`,
  // 产出文件
  files: '/files',
  filePreview: (id) => `/files/${id}`,
}

/** 手机底部 Tab */
export const MOBILE_TABS = [
  { id: 'me', path: ROUTES.me, label: '我的', icon: 'home' },
  { id: 'casual', path: ROUTES.casual, label: '轻松聊天', icon: 'message-circle' },
  { id: 'review', path: ROUTES.review, label: '复习', icon: 'book-open' },
  { id: 'materials', path: ROUTES.materials, label: '资料', icon: 'folder-open' },
  { id: 'quiz', path: ROUTES.quiz, label: '题目与笔记', icon: 'file-text' },
]

/** PC 左侧导航 */
export const PC_NAV = [
  { id: 'casual', path: ROUTES.casual, label: '轻松聊天', icon: 'message-square' },
  { id: 'todo', path: ROUTES.todo, label: '琐事箱', icon: 'list-todo' },
  { id: 'review', path: ROUTES.review, label: '复习聊天', icon: 'message-circle' },
  { id: 'sessions', path: ROUTES.sessions, label: '会话树', icon: 'git-branch' },
  { id: 'graph', path: ROUTES.graph, label: '知识图谱', icon: 'network' },
  { id: 'memory', path: ROUTES.memory, label: '遗忘趋势', icon: 'trending-down' },
  { id: 'plan', path: ROUTES.plan, label: '复习计划', icon: 'calendar-days' },
  { id: 'daily', path: ROUTES.daily, label: '每日练题', icon: 'check-circle' },
  { id: 'materials', path: ROUTES.materials, label: '资料', icon: 'folder-open' },
  { id: 'quiz', path: ROUTES.quiz, label: '题目与笔记', icon: 'file-text' },
  { id: 'files', path: ROUTES.files, label: '产出文件', icon: 'files' },
  { id: 'me', path: ROUTES.me, label: '我的', icon: 'home' },
]

/** 本地缓存键统一前缀 */
const STORAGE_PREFIX = 'dongyu_'
export const STORAGE_KEYS = {
  token: `${STORAGE_PREFIX}token`,
  user: `${STORAGE_PREFIX}user`,
  theme: `${STORAGE_PREFIX}theme`,
}
