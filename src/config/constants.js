/**
 * 文件职责：业务枚举与领域常量统一出口。
 * 说明：枚举 value 与后端契约（数据库设计说明书）一致；label 为界面展示文案。
 * 页面/组件禁止硬编码状态值，统一从本文件引用。
 */

/* ============ 接口与响应 ============ */
export const API_CODE = { SUCCESS: 0 }

export const HTTP_STATUS_MESSAGE = {
  400: '请求参数有误',
  401: '登录已过期，请重新登录',
  403: '没有操作权限',
  404: '内容不存在或已被删除',
  413: '内容过大，请精简后重试',
  429: '操作太频繁，请稍后再试',
  500: '服务开小差了，请稍后再试',
  502: '服务暂时不可用',
  503: '服务升级中，请稍后再试',
}

/* ============ 通用 ============ */
export const THEME_TYPE = { LIGHT: 'light', DARK: 'dark' }

/* ============ 掌握状态（功能清单 F55：未学/薄弱/掌握/熟练） ============ */
export const MASTERY_LEVELS = [
  { value: 'NOT_LEARNED', label: '未学' },
  { value: 'WEAK', label: '薄弱' },
  { value: 'MASTERED', label: '掌握' },
  { value: 'PROFICIENT', label: '熟练' },
]

export const MASTERY_LABEL = MASTERY_LEVELS.reduce((map, item) => {
  map[item.value] = item.label
  return map
}, {})

/* ============ 知识图谱 ============ */
/** 知识关系类型（功能清单 F54 + 数据库，合并四类） */
export const RELATION_TYPES = [
  { value: 'PREREQUISITE', label: '前置' },
  { value: 'CONTAINS', label: '包含' },
  { value: 'RELATED', label: '相关' },
  { value: 'DERIVED', label: '推导' },
]

/** 知识图谱三层视图（F53） */
export const GRAPH_VIEW_LAYERS = [
  { value: 'DEPENDENCY', label: '知识依赖' },
  { value: 'EVIDENCE', label: '证据来源' },
  { value: 'MASTERY', label: '掌握状态' },
]

/** 能力值四维（F59）：识别/计算/应用/迁移 */
export const MASTERY_DIMENSIONS = [
  { key: 'recognition', label: '识别' },
  { key: 'calculation', label: '计算' },
  { key: 'application', label: '应用' },
  { key: 'transfer', label: '迁移' },
]

/* ============ 学习偏好 ============ */
export const DIFFICULTY_OPTIONS = ['简单', '适中', '较难']
export const AI_ASSIST_OPTIONS = ['低', '中', '高']
export const RETRIEVAL_SCOPE_OPTIONS = ['课件', '笔记', '题目', '知识图谱', '复习计划']
export const DAILY_MINUTES_OPTIONS = [30, 45, 60, 90, 120, 150, 180]

/* ============ Agent 设置（F04 系统 Agent 配置，非数据库表） ============ */
export const AGENT_PERMISSION_OPTIONS = ['读取资料', '生成题目', '生成笔记', '调整计划', '外部检索']
export const CONTEXT_LENGTH_OPTIONS = [2048, 4096, 8192]

/* ============ 遗忘/记忆模型（正式功能；公式参数集中此处，调整只改本处） ============ */
export const MEMORY_MODEL = {
  /** 稳定度定义点：t = stability（天）时保持率衰减到 DECAY */
  DECAY: 0.9,
  /** 默认目标保持率（0-1） */
  DEFAULT_TARGET_RETENTION: 0.85,
  /** 低置信度阈值：估计置信度低于此值标「样本少」 */
  LOW_CONFIDENCE_THRESHOLD: 0.6,
  /** 疑似假性掌握：连续复习未通过次数达到该值 */
  FAKE_MASTERY_MISS: 2,
  /** 即将到期：距到期天数 <= 该值 */
  SOON_DAYS: 1,
  /** 目标保持率可选档位 */
  TARGET_OPTIONS: [0.8, 0.85, 0.9],
  /** 趋势区间可选（天） */
  RANGE_OPTIONS: [14, 30, 90],
}

/** 保持率分档（用于节点详情卡着色 F60） */
export const RETENTION_TIERS = [
  { min: 85, label: '健康', tone: 'success' },
  { min: 60, label: '需关注', tone: 'warning' },
  { min: 0, label: '待复习', tone: 'danger' },
]

/* ============ 会话与消息 ============ */
export const CONVERSATION_TYPE = { CASUAL: 'CASUAL', REVIEW: 'REVIEW' }
export const MESSAGE_ROLE = { ME: 'me', AI: 'ai' }
export const MESSAGE_STATUS = {
  SENDING: 'SENDING',
  DONE: 'DONE',
  STOPPED: 'STOPPED',
  FAILED: 'FAILED',
}
export const MESSAGE_STATUS_META = {
  [MESSAGE_STATUS.SENDING]: { label: '生成中', tone: 'primary' },
  [MESSAGE_STATUS.DONE]: { label: '已完成', tone: 'success' },
  [MESSAGE_STATUS.STOPPED]: { label: '已停止', tone: 'default' },
  [MESSAGE_STATUS.FAILED]: { label: '失败', tone: 'danger' },
}

/* ============ 琐事/待办 ============ */
export const TODO_STATUS = {
  PENDING: 'PENDING',
  DONE: 'DONE',
}
export const TODO_STATUS_META = {
  [TODO_STATUS.PENDING]: { label: '待办', tone: 'warning' },
  [TODO_STATUS.DONE]: { label: '已完成', tone: 'success' },
}

/* ============ 资料 ============ */
export const PARSE_STATUS = {
  PENDING: { label: '等待解析', tone: 'default' },
  RUNNING: { label: '解析中', tone: 'primary' },
  SUCCESS: { label: '解析成功', tone: 'success' },
  FAILED: { label: '解析失败', tone: 'danger' },
}
export const VERSION_STATUS = {
  CANDIDATE: 'CANDIDATE',
  ACTIVE: 'ACTIVE',
  REJECTED: 'REJECTED',
}
export const VERSION_STATUS_META = {
  [VERSION_STATUS.CANDIDATE]: { label: '候选', tone: 'warning' },
  [VERSION_STATUS.ACTIVE]: { label: '当前', tone: 'success' },
  [VERSION_STATUS.REJECTED]: { label: '已拒绝', tone: 'default' },
}
export const CHECK_TYPE = { INCREMENTAL: '增量检查', FULL: '全量检查' }

/** 检查报告状态 */
export const REPORT_STATUS = {
  PENDING: 'PENDING',
  RUNNING: 'RUNNING',
  DONE: 'DONE',
  CONFIRMED: 'CONFIRMED',
}

/** 资料检查六类结果（F25） */
export const CHECK_RESULT_TYPES = [
  { value: 'NEW', label: '新增', tone: 'success' },
  { value: 'DUPLICATE', label: '重复', tone: 'default' },
  { value: 'CONFLICT', label: '疑似冲突', tone: 'danger' },
  { value: 'OUTDATED', label: '版本过时', tone: 'warning' },
  { value: 'LOW_CONFIDENCE', label: '低置信度识别', tone: 'warning' },
  { value: 'MISSING_REFERENCE', label: '引用缺失', tone: 'danger' },
]

export const MATERIAL_FILE_TYPES = [
  { value: 'DOCUMENT', label: '文档' },
  { value: 'AUDIO', label: '音频' },
  { value: 'IMAGE', label: '图片' },
  { value: 'VIDEO', label: '视频' },
]

/* ============ 题目 ============ */
export const QUESTION_TYPES = [
  { value: 'SINGLE_CHOICE', label: '单选题' },
  { value: 'MULTIPLE_CHOICE', label: '多选题' },
  { value: 'FILL_BLANK', label: '填空题' },
  { value: 'JUDGE', label: '判断题' },
  { value: 'SUBJECTIVE', label: '主观题' },
]
export const QUESTION_TYPE = {
  SINGLE_CHOICE: 'SINGLE_CHOICE',
  MULTIPLE_CHOICE: 'MULTIPLE_CHOICE',
  FILL_BLANK: 'FILL_BLANK',
  JUDGE: 'JUDGE',
  SUBJECTIVE: 'SUBJECTIVE',
}
export const QUESTION_SOURCE_TYPE = {
  MATERIAL: 'MATERIAL',
  WEB: 'WEB',
  UPLOAD: 'UPLOAD',
}

export const QUESTION_REVIEW_STATUS = {
  DRAFT: { label: '草稿', tone: 'default' },
  PENDING_REVIEW: { label: '待审核', tone: 'warning' },
  APPROVED: { label: '已通过', tone: 'success' },
  REJECTED: { label: '已驳回', tone: 'danger' },
}

/** 四级提示 + 无提示基线（F34，hint_level 0~4） */
export const HINT_LEVELS = [
  { value: 0, label: '无提示' },
  { value: 1, label: '方向提示' },
  { value: 2, label: '关键步骤' },
  { value: 3, label: '局部答案' },
  { value: 4, label: '完整解析' },
]

export const JUDGE_METHOD = { SYSTEM: 'SYSTEM', SELF: 'SELF', SNAPSHOT: 'SNAPSHOT' }
export const JUDGE_METHOD_LABEL = {
  [JUDGE_METHOD.SYSTEM]: '系统判定',
  [JUDGE_METHOD.SELF]: '自判',
  [JUDGE_METHOD.SNAPSHOT]: '截图判定',
}

export const COLLECTION_TYPES = [
  { value: 'WRONG', label: '错题集' },
  { value: 'FAVORITE', label: '收藏集' },
  { value: 'IMPORTANT', label: '重点题' },
  { value: 'CUSTOM', label: '自定义' },
]
export const COLLECTION_TYPE = {
  WRONG: 'WRONG',
  FAVORITE: 'FAVORITE',
  IMPORTANT: 'IMPORTANT',
  CUSTOM: 'CUSTOM',
}

/** 每日练题来源（F41/F42） */
export const DAILY_PRACTICE_SOURCES = {
  WRONG: { label: '错题', sync: true },
  IMPORTANT: { label: '重点题', sync: false },
  NEW: { label: '系统新题', sync: false },
}

/* ============ 考试 ============ */
export const EXAM_STATUS = {
  DRAFT: { label: '草稿', tone: 'default' },
  IN_PROGRESS: { label: '进行中', tone: 'primary' },
  SUBMITTED: { label: '已提交', tone: 'success' },
  GRADED: { label: '已批改', tone: 'success' },
}

/* ============ 笔记 ============ */
export const NOTE_TYPES = [
  { value: 'SYSTEM', label: '系统笔记' },
  { value: 'PERSONAL', label: '个人笔记' },
]
export const NOTE_TYPE = {
  SYSTEM: 'SYSTEM',
  PERSONAL: 'PERSONAL',
}

/* ============ 复习计划 ============ */
export const PLAN_TYPES = [
  { value: 'FULL', label: '全量计划' },
  { value: 'STAGE', label: '阶段计划' },
]
export const PLAN_STATUS = {
  DRAFT: 'DRAFT',
  PENDING_CONFIRM: 'PENDING_CONFIRM',
  ACTIVE: 'ACTIVE',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
}
export const PLAN_STATUS_META = {
  [PLAN_STATUS.DRAFT]: { label: '草稿', tone: 'default' },
  [PLAN_STATUS.PENDING_CONFIRM]: { label: '待确认', tone: 'warning' },
  [PLAN_STATUS.ACTIVE]: { label: '生效中', tone: 'success' },
  [PLAN_STATUS.COMPLETED]: { label: '已完成', tone: 'success' },
  [PLAN_STATUS.CANCELLED]: { label: '已取消', tone: 'default' },
}
export const PLAN_TASK_TYPES = [
  { value: 'LEARN', label: '理论学习' },
  { value: 'PRACTICE', label: '练习' },
  { value: 'REVIEW', label: '复习' },
  { value: 'EXAM', label: '考试' },
]

/* ============ 双 Agent 任务（F08） ============ */
export const TASK_STATUS = {
  PENDING_CONFIRM: { label: '等待确认', tone: 'warning' },
  RUNNING: { label: '执行中', tone: 'primary' },
  DONE: { label: '已完成', tone: 'success' },
  FAILED: { label: '失败', tone: 'danger' },
}

/* ============ 外部 Agent ============ */
export const AUTH_STATUS = {
  ACTIVE: { label: '已授权', tone: 'success' },
  PAUSED: { label: '已停用', tone: 'warning' },
  REVOKED: { label: '已撤销', tone: 'default' },
  EXPIRED: { label: '已过期', tone: 'default' },
}
export const CONNECTION_STATUS = {
  CONNECTED: { label: '已连接', tone: 'success' },
  DISCONNECTED: { label: '未连接', tone: 'default' },
  ERROR: { label: '异常', tone: 'danger' },
}
/** 外部 Agent 可协作的资源类型 */
export const RESOURCE_TYPES = [
  { value: 'conversation_tree', label: '会话树' },
  { value: 'knowledge_graph', label: '知识图谱' },
  { value: 'memory_state', label: '遗忘趋势' },
  { value: 'study_plan', label: '复习计划' },
  { value: 'chat', label: '复习聊天' },
  { value: 'question', label: '题目' },
  { value: 'note', label: '笔记' },
]
export const WRITE_BATCH_STATUS = {
  PENDING: { label: '待确认', tone: 'warning' },
  CONFIRMED: { label: '已确认', tone: 'success' },
  REJECTED: { label: '已拒绝', tone: 'default' },
  PARTIAL: { label: '部分通过', tone: 'warning' },
  EXPIRED: { label: '已过期', tone: 'default' },
}
export const WRITE_REQUEST_STATUS = {
  PENDING: { label: '待审批', tone: 'warning' },
  APPROVED: { label: '已批准', tone: 'success' },
  REJECTED: { label: '已拒绝', tone: 'default' },
  APPLIED: { label: '已生效', tone: 'success' },
  FAILED: { label: '执行失败', tone: 'danger' },
}

/* ============ 导出 ============ */
export const EXPORT_TYPES = [
  { value: 'QUESTION', label: '题目' },
  { value: 'ANALYSIS', label: '解析' },
  { value: 'NOTE', label: '笔记' },
  { value: 'GRAPH', label: '知识图谱' },
  { value: 'PROGRESS', label: '复习进度' },
  { value: 'ARCHIVE', label: '学习档案' },
]

/** 导出类型取值 */
export const EXPORT_TYPE = {
  QUESTION: 'QUESTION',
  ANALYSIS: 'ANALYSIS',
  NOTE: 'NOTE',
  GRAPH: 'GRAPH',
  PROGRESS: 'PROGRESS',
  ARCHIVE: 'ARCHIVE',
}
export const EXPORT_STATUS = {
  PENDING: { label: '待处理', tone: 'default' },
  RUNNING: { label: '生成中', tone: 'primary' },
  SUCCEEDED: { label: '已完成', tone: 'success' },
  FAILED: { label: '失败', tone: 'danger' },
}

/** 导出档案校验结果 */
export const VERIFY_STATUS = { MATCH: 'MATCH', MISMATCH: 'MISMATCH' }

/* ============ 分页 ============ */
export const PAGE_SIZES = [10, 20, 50]
export const DEFAULT_PAGE_SIZE = 20
