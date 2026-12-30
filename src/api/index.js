/**
 * 文件职责：接口方法统一出口（按业务域分组）。
 * 说明：页面/组件只从这里拿方法；字段名 snake_case，与后端契约一致。
 */
import { request } from './request'

export const api = {
  /** 用户与账号安全 */
  user: {
    getProfile: () => request({ url: '/api/user/profile', method: 'get' }),
    updateProfile: (data) => request({ url: '/api/user/profile', method: 'put', data }),
    updatePassword: (data) => request({ url: '/api/user/password', method: 'put', data }),
    updatePhone: (data) => request({ url: '/api/user/phone', method: 'put', data }),
  },

  /** 学习偏好 */
  preferences: {
    get: () => request({ url: '/api/preferences', method: 'get' }),
    update: (data) => request({ url: '/api/preferences', method: 'put', data }),
  },

  /** Agent 设置与教程 */
  agent: {
    getSettings: () => request({ url: '/api/agent/settings', method: 'get' }),
    updateSettings: (data) => request({ url: '/api/agent/settings', method: 'put', data }),
    getTutorial: () => request({ url: '/api/agent/tutorial', method: 'get' }),
  },

  /** 进度与档案 */
  progress: { overview: () => request({ url: '/api/progress/overview', method: 'get' }) },
  archive: {
    export: () => request({ url: '/api/archive/export', method: 'post' }),
    verify: () => request({ url: '/api/archive/verify', method: 'post' }),
  },

  /** 双 Agent 任务 */
  agents: {
    list: () => request({ url: '/api/agents', method: 'get' }),
    retryTask: (id) => request({ url: `/api/agents/tasks/${id}/retry`, method: 'post' }),
  },

  /** 草稿箱 */
  draft: {
    list: () => request({ url: '/api/drafts', method: 'get' }),
    save: (data) => request({ url: '/api/drafts', method: 'post', data }),
    remove: (id) => request({ url: `/api/drafts/${id}`, method: 'delete' }),
  },

  /** 多端同步 */
  sync: { status: () => request({ url: '/api/sync/status', method: 'get' }) },

  /** 轻松聊天 */
  chat: {
    history: () => request({ url: '/api/chat/history', method: 'get' }),
    reply: (data) => request({ url: '/api/chat/reply', method: 'post', data }),
  },

  /** 琐事箱 */
  todo: {
    list: () => request({ url: '/api/todos', method: 'get' }),
    create: (data) => request({ url: '/api/todos', method: 'post', data }),
    update: (id, data) => request({ url: `/api/todos/${id}`, method: 'put', data }),
    remove: (id) => request({ url: `/api/todos/${id}`, method: 'delete' }),
  },

  /** 网课 */
  webcourse: {
    recommendations: () => request({ url: '/api/webcourse/recommendations', method: 'get' }),
    addLink: (data) => request({ url: '/api/webcourse/link', method: 'post', data }),
    extract: (data) => request({ url: '/api/webcourse/extract', method: 'post', data }),
  },

  /** 资料 */
  material: {
    list: () => request({ url: '/api/materials', method: 'get' }),
    search: (keyword) => request({ url: '/api/materials/search', method: 'get', params: { keyword } }),
    detail: (id) => request({ url: `/api/materials/${id}`, method: 'get' }),
    upload: (data) => request({ url: '/api/materials', method: 'post', data }),
    report: (id) => request({ url: `/api/materials/${id}/report`, method: 'get' }),
    confirm: (id) => request({ url: `/api/materials/${id}/confirm`, method: 'post' }),
  },

  /** 题目 */
  question: {
    list: () => request({ url: '/api/questions', method: 'get' }),
    detail: (id) => request({ url: `/api/questions/${id}`, method: 'get' }),
    generate: (data) => request({ url: '/api/questions/generate', method: 'post', data }),
    upload: (data) => request({ url: '/api/questions/upload', method: 'post', data }),
    update: (id, data) => request({ url: `/api/questions/${id}`, method: 'put', data }),
    remove: (id) => request({ url: `/api/questions/${id}`, method: 'delete' }),
    submit: (id, data) => request({ url: `/api/questions/${id}/answer`, method: 'post', data }),
  },

  /** 题目集合（错题集 / 重点题） */
  collection: {
    detail: (type) => request({ url: `/api/collections/${type}`, method: 'get' }),
    toggle: (type, questionId) => request({ url: `/api/collections/${type}/toggle`, method: 'post', data: { question_id: questionId } }),
  },

  /** 考试 */
  exam: {
    get: () => request({ url: '/api/exam', method: 'get' }),
    generate: (data) => request({ url: '/api/exam/generate', method: 'post', data }),
    submit: (data) => request({ url: '/api/exam/submit', method: 'post', data }),
    result: () => request({ url: '/api/exam/result', method: 'get' }),
  },

  /** 每日练题 */
  dailyPractice: { today: () => request({ url: '/api/daily-practice/today', method: 'get' }) },

  /** 笔记 */
  note: {
    list: () => request({ url: '/api/notes', method: 'get' }),
    create: (data) => request({ url: '/api/notes', method: 'post', data }),
    update: (id, data) => request({ url: `/api/notes/${id}`, method: 'put', data }),
    remove: (id) => request({ url: `/api/notes/${id}`, method: 'delete' }),
  },

  /** 产出文件 */
  files: {
    list: () => request({ url: '/api/files', method: 'get' }),
    detail: (id) => request({ url: `/api/files/${id}`, method: 'get' }),
  },

  /** 导出学习产出 */
  exportFile: (exportType) => request({ url: '/api/export', method: 'post', data: { export_type: exportType } }),

  /** 复习聊天 */
  reviewChat: {
    history: (conversationId) => request({ url: '/api/review/chat/history', method: 'get', params: { conversation_id: conversationId } }),
    reply: (data) => request({ url: '/api/review/chat/reply', method: 'post', data }),
  },

  /** 会话树（三层） */
  session: {
    tree: () => request({ url: '/api/review/sessions', method: 'get' }),
    split: (data) => request({ url: '/api/review/sessions/split', method: 'post', data }),
  },

  /** 知识图谱 */
  graph: {
    get: () => request({ url: '/api/review/graph', method: 'get' }),
    updateMastery: (data) => request({ url: '/api/review/graph/mastery', method: 'post', data }),
  },

  /** 复习计划 */
  plan: {
    list: () => request({ url: '/api/review/plans', method: 'get' }),
    generate: (data) => request({ url: '/api/review/plans/generate', method: 'post', data }),
    confirm: (data) => request({ url: '/api/review/plans/confirm', method: 'post', data }),
  },

  /** 遗忘趋势 */
  forgetting: {
    overview: () => request({ url: '/api/review/forgetting', method: 'get' }),
    insertToPlan: (data) => request({ url: '/api/review/forgetting/insert-plan', method: 'post', data }),
  },

  /** 外部 Agent */
  externalAgent: {
    get: () => request({ url: '/api/external/agents', method: 'get' }),
    revokeAuth: (id) => request({ url: `/api/external/authorizations/${id}/revoke`, method: 'post' }),
    writeBatches: () => request({ url: '/api/external/write-batches', method: 'get' }),
    confirmBatch: (id, data) => request({ url: `/api/external/write-batches/${id}/confirm`, method: 'post', data }),
  },

  /** 外部接入 */
  integration: { connections: () => request({ url: '/api/integration/connections', method: 'get' }) },

  /** 轻量 Agent 技能包 */
  skillPack: {
    list: () => request({ url: '/api/skill-packages', method: 'get' }),
    download: () => request({ url: '/api/skill-packages/download', method: 'post' }),
  },
}
