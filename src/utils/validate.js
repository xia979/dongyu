/**
 * 文件职责：参数校验工具与规则。
 * 说明：规则与中文提示集中定义，供表单与 Mock 层复用，避免校验逻辑散落。
 */

/** 中国大陆手机号 */
const PHONE_PATTERN = /^1[3-9]\d{9}$/

/** 密码规则：6-20 位，须同时含字母与数字 */
const PASSWORD_PATTERN = /^(?=.*[A-Za-z])(?=.*\d)[\w!@#$%^&*.]{6,20}$/

/** 昵称长度范围 */
const NICKNAME_LENGTH = { min: 1, max: 20 }

/**
 * 校验手机号
 * @returns {string|null} 错误提示；合法返回 null
 */
export function validatePhone(value) {
  if (!value) return '请输入手机号'
  if (!PHONE_PATTERN.test(value)) return '手机号格式不正确'
  return null
}

/**
 * 校验密码
 * @returns {string|null} 错误提示；合法返回 null
 */
export function validatePassword(value) {
  if (!value) return '请输入密码'
  if (!PASSWORD_PATTERN.test(value)) return '密码需 6-20 位，且同时包含字母和数字'
  return null
}

/**
 * 校验昵称
 * @returns {string|null} 错误提示；合法返回 null
 */
export function validateNickname(value) {
  const trimmed = (value || '').trim()
  if (!trimmed) return '请输入昵称'
  if (trimmed.length < NICKNAME_LENGTH.min || trimmed.length > NICKNAME_LENGTH.max) {
    return `昵称长度需在 ${NICKNAME_LENGTH.min}-${NICKNAME_LENGTH.max} 个字符之间`
  }
  return null
}

/** 简单非空校验 */
export function validateRequired(value, label) {
  if (value == null || String(value).trim() === '') return `请输入${label}`
  return null
}
