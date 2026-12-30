/**
 * 文件职责：接口出入参类型定义（JSDoc）。
 * 说明：纯 JS 项目用 JSDoc 声明类型，供编辑器补全与注释参考；字段名与后端契约一致，勿改名。
 */

/**
 * 个人资料
 * @typedef {object} Profile
 * @property {string} account 账号
 * @property {string} nickname 昵称
 * @property {string} avatar 头像地址（空串表示未设置）
 * @property {string} phone 脱敏手机号
 * @property {string} email 邮箱
 * @property {string} createdAt 注册日期
 */

/**
 * 学习偏好
 * @typedef {object} Preferences
 * @property {string[]} retrievalScope 检索范围
 * @property {number} dailyMinutes 每日学习时长（分钟）
 * @property {string} difficulty 题目难度偏好
 * @property {string} aiAssistLevel AI 辅助程度
 */

/**
 * Agent 设置
 * @typedef {object} AgentSettings
 * @property {number} quota Agent 额度
 * @property {number} contextLength 上下文长度
 * @property {string[]} permissions 读写权限
 * @property {boolean} draftBoxEnabled 草稿箱悬浮窗开关
 */

/**
 * 进度总览
 * @typedef {object} ProgressOverview
 * @property {number} learned 已学习
 * @property {number} toReview 待复习
 * @property {number} weak 薄弱知识点
 * @property {number} mastery 整体掌握度（0-100）
 */

/**
 * Agent 任务
 * @typedef {object} AgentTask
 * @property {string} id 任务 id
 * @property {string} agentId 所属 Agent id
 * @property {string} title 任务标题
 * @property {string} status 任务状态（TASK_STATUS 的 key）
 * @property {string} createdAt 创建时间
 * @property {string|null} finishedAt 完成时间
 * @property {string} [error] 失败原因
 */
