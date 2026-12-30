/**
 * 文件职责：Mock 接口路由处理器。
 * 说明：字段名与数据库契约对齐（snake_case）；会话树三层；记忆状态用 utils/memory 纯函数计算。
 */
import { db, nextId } from './data'
import { VERIFY_STATUS } from '@/config/constants'
import { validateNickname, validatePhone, validatePassword } from '@/utils/validate'
import { dueNodes, soonNodes, avgRetention, trendSeries, isFakeMastery } from '@/utils/memory'

export function createMockError(code, message) {
  const err = new Error(message)
  err.code = code
  return err
}

function findQuestion(id) {
  return db.questions.find((q) => q.question_id === id)
}
function findConversation(id) {
  return db.conversations.find((c) => c.conversation_id === id)
}
function masteryLabel(s) {
  return { NOT_LEARNED: '未学', WEAK: '薄弱', MASTERED: '掌握', PROFICIENT: '熟练' }[s] || s
}

/** 简单意图模拟：命中关键词返回差异化回复 */
function casualReply(text) {
  if (/待办|任务|记得|提醒|点|号|周/.test(text) && /\d/.test(text)) {
    return { content: '这句话里有一条时间安排，我先提取成待办，你确认后才会存进琐事箱。', extraction: text }
  }
  return { content: '好的，这类内容不进入复习上下文。', extraction: null }
}

export const handlers = [
  // ---------- 用户与账号 ----------
  { method: 'GET', path: '/api/user/profile', handler: () => ({ ...db.meta.user, phone: db.meta.user.phone }) },
  { method: 'PUT', path: '/api/user/profile', handler: ({ data }) => {
    const err = validateNickname(data?.nickname)
    if (err) throw createMockError(400, err)
    db.meta.user.nickname = data.nickname
    return db.meta.user
  } },
  { method: 'PUT', path: '/api/user/password', handler: ({ data }) => {
    const err = validatePassword(data?.new_password)
    if (err) throw createMockError(400, err)
    return { success: true }
  } },
  { method: 'PUT', path: '/api/user/phone', handler: ({ data }) => {
    const err = validatePhone(data?.phone)
    if (err) throw createMockError(400, err)
    db.meta.user.phone = data.phone
    return { success: true, need_relogin: true }
  } },

  // ---------- 学习偏好 ----------
  { method: 'GET', path: '/api/preferences', handler: () => db.settings.prefs },
  { method: 'PUT', path: '/api/preferences', handler: ({ data }) => {
    if (Array.isArray(data?.prefs)) db.settings.prefs = data.prefs
    return db.settings.prefs
  } },

  // ---------- Agent 设置 ----------
  { method: 'GET', path: '/api/agent/settings', handler: () => db.settings.agent },
  { method: 'PUT', path: '/api/agent/settings', handler: ({ data }) => {
    if (Array.isArray(data?.agent)) db.settings.agent = data.agent
    return db.settings.agent
  } },
  { method: 'GET', path: '/api/agent/tutorial', handler: () => ({ version: 'v1.0', steps: ['上传资料并检查', '确认知识图', '复习聊天作答', '按计划推进'] }) },

  // ---------- 进度与档案 ----------
  { method: 'GET', path: '/api/progress/overview', handler: () => {
    const nodes = db.graph.nodes
    let learned = 0, weak = 0, unlearned = 0, wsum = 0, vsum = 0
    nodes.forEach((n) => {
      if (n.mastery_status === 'NOT_LEARNED') unlearned++
      else if (n.mastery_status === 'WEAK') weak++
      else learned++
      wsum += n.weight
      vsum += n.mastery_score * n.weight
    })
    let toReview = 0
    db.plan.days.forEach((d) => d.items.forEach((t) => { if (!t.done) toReview++ }))
    return {
      course: db.meta.course,
      exam_date: db.meta.exam_date,
      days_left: db.meta.days_left,
      counts: { learned, weak, unlearned, to_review: toReview, total: nodes.length },
      overall: wsum ? vsum / wsum : 0,
      tiers: { NOT_LEARNED: unlearned, WEAK: weak, MASTERED: nodes.filter((n) => n.mastery_status === 'MASTERED').length, PROFICIENT: nodes.filter((n) => n.mastery_status === 'PROFICIENT').length },
      history: db.progress.history,
      archive: db.progress.archive,
      due_count: dueNodes(nodes).length,
      avg_retention: avgRetention(nodes),
    }
  } },
  { method: 'POST', path: '/api/archive/export', handler: () => ({ file_version: 1, file_hash: 'sha256:arch…', url: '/mock/archive.zip' }) },
  { method: 'POST', path: '/api/archive/verify', handler: () => ({
    verify_status: VERIFY_STATUS.MISMATCH,
    expected_hash: 'sha256:arch…',
    actual_hash: 'sha256:alt…',
    differences: (db.progress.archive.diffs || []).map((d) => ({ item: d.at, field: d.field, expected: d.in_system, actual: d.in_file, note: d.note })),
  }) },

  // ---------- 双 Agent 任务 ----------
  { method: 'GET', path: '/api/agents', handler: () => db.agent_tasks },
  { method: 'POST', path: '/api/agents/tasks/:id/retry', handler: ({ pathParams }) => {
    const t = db.agent_tasks.find((x) => x.agent_id === pathParams.id)
    if (!t) throw createMockError(404, '任务不存在')
    t.status = 'RUNNING'
    return t
  } },

  // ---------- 草稿箱 ----------
  { method: 'GET', path: '/api/drafts', handler: () => db.drafts || [] },
  { method: 'POST', path: '/api/drafts', handler: ({ data }) => {
    if (!data?.draft_content?.trim()) throw createMockError(400, '草稿内容不能为空')
    const draft = { draft_id: nextId('d'), question_id: data.question_id || '', draft_content: data.draft_content, updated_at: new Date().toISOString() }
    db.drafts = db.drafts || []
    db.drafts.unshift(draft)
    return draft
  } },
  { method: 'DELETE', path: '/api/drafts/:id', handler: ({ pathParams }) => {
    db.drafts = (db.drafts || []).filter((d) => d.draft_id !== pathParams.id)
    return { success: true }
  } },

  // ---------- 多端同步 ----------
  { method: 'GET', path: '/api/sync/status', handler: () => ({ status: 'SYNCED', last_sync_at: '12-18 08:00', sync: db.settings.sync }) },

  // ---------- 轻松聊天 ----------
  { method: 'GET', path: '/api/chat/history', handler: () => ({ conversation_id: 'casual', messages: db.casual_chat, history: db.casual_history }) },
  { method: 'POST', path: '/api/chat/reply', handler: ({ data }) => {
    const text = (data?.content || '').trim()
    if (!text) throw createMockError(400, '消息不能为空')
    const reply = casualReply(text)
    db.casual_chat.push({ role: 'me', content: text })
    const msg = { role: 'ai', content: reply.content }
    if (reply.extraction) msg.card = { kind: 'todo', content: reply.extraction, confirm_status: 'PENDING' }
    db.casual_chat.push(msg)
    return msg
  } },

  // ---------- 琐事箱 ----------
  { method: 'GET', path: '/api/todos', handler: () => db.todos },
  { method: 'POST', path: '/api/todos', handler: ({ data }) => {
    if (!data?.content?.trim()) throw createMockError(400, '待办内容不能为空')
    const todo = { todo_id: nextId('h'), content: data.content, source: data.source || '手动添加', done: false, start_time: data.start_time || null, end_time: data.end_time || null, plan_impact: '待排计划时评估' }
    db.todos.unshift(todo)
    return todo
  } },
  { method: 'PUT', path: '/api/todos/:id', handler: ({ pathParams, data }) => {
    const t = db.todos.find((x) => x.todo_id === pathParams.id)
    if (!t) throw createMockError(404, '待办不存在')
    Object.assign(t, data)
    return t
  } },
  { method: 'DELETE', path: '/api/todos/:id', handler: ({ pathParams }) => {
    db.todos = db.todos.filter((x) => x.todo_id !== pathParams.id)
    return { success: true }
  } },

  // ---------- 网课 ----------
  { method: 'GET', path: '/api/webcourse/recommendations', handler: () => db.courses },
  { method: 'POST', path: '/api/webcourse/link', handler: ({ data }) => {
    if (!data?.name?.trim()) throw createMockError(400, '课程名称不能为空')
    if (!data?.deep_link?.trim()) throw createMockError(400, '课程链接不能为空')
    db.materials.unshift({ material_id: nextId('m'), name: data.name, file_type: 'LINK', category: '链接', pages: '外部链接', version: '—', uploaded_at: '现在', status: 'CONFIRMED', parse_status: 'SUCCESS', report_id: null })
    return { success: true }
  } },
  { method: 'POST', path: '/api/webcourse/extract', handler: ({ data }) => {
    if (!data?.content?.trim()) throw createMockError(400, '材料内容不能为空')
    return { summary: '本节围绕「栈与表达式求值」展开，核心知识点包括运算符优先级与括号处理。', knowledge_points: ['运算符优先级', '括号匹配', '后缀表达式'] }
  } },

  // ---------- 资料 ----------
  { method: 'GET', path: '/api/materials', handler: () => db.materials },
  { method: 'GET', path: '/api/materials/search', handler: ({ params }) => {
    const kw = (params?.keyword || '').toLowerCase()
    return db.material_search.hits.filter((h) => h.note.toLowerCase().includes(kw) || h.mat.toLowerCase().includes(kw))
  } },
  { method: 'GET', path: '/api/materials/:id/report', handler: ({ pathParams }) => {
    const m = db.materials.find((x) => x.material_id === pathParams.id)
    if (!m || !m.report_id) throw createMockError(404, '报告不存在')
    return db.reports[m.report_id]
  } },
  { method: 'POST', path: '/api/materials/:id/confirm', handler: ({ pathParams }) => {
    const m = db.materials.find((x) => x.material_id === pathParams.id)
    if (!m) throw createMockError(404, '资料不存在')
    m.status = 'CONFIRMED'
    m.parse_status = 'SUCCESS'
    return m
  } },
  { method: 'GET', path: '/api/materials/:id', handler: ({ pathParams }) => {
    const m = db.materials.find((x) => x.material_id === pathParams.id)
    if (!m) throw createMockError(404, '资料不存在')
    return m
  } },
  { method: 'POST', path: '/api/materials', handler: ({ data }) => {
    if (!data?.name?.trim()) throw createMockError(400, '资料名称不能为空')
    const m = { material_id: nextId('m'), name: data.name, file_type: data.file_type || 'DOCUMENT', category: data.category || '课件', pages: '—', version: 'v1', uploaded_at: '现在', status: 'PENDING', parse_status: 'RUNNING', report_id: 'r4' }
    db.materials.unshift(m)
    return m
  } },

  // ---------- 题目 ----------
  { method: 'GET', path: '/api/questions', handler: () => db.questions },
  { method: 'POST', path: '/api/questions/generate', handler: ({ data }) => {
    const qt = data?.question_type || 'SINGLE_CHOICE'
    const q = {
      question_id: nextId('q'), question_type: qt, content: data?.content || '生成题目（示例）',
      options: qt === 'SINGLE_CHOICE' ? ['选项 A', '选项 B', '选项 C', '选项 D'] : [],
      reference_answer: qt === 'SINGLE_CHOICE' ? 0 : '参考答案', source_type: data?.source_type || 'MATERIAL', evidence: data?.evidence || '联网检索',
      knowledge: data?.knowledge || '示例知识点', mastery_status: 'NOT_LEARNED', review_status: 'PENDING_REVIEW', confidence: 0.8, license: '个人材料', file_id: 'f1',
      hints: ['方向提示', '关键步骤', '局部答案', '完整解析'], done_level: 0, last_result: '未作答', in_wrong: false, in_fav: false,
    }
    db.questions.unshift(q)
    return q
  } },
  { method: 'POST', path: '/api/questions/upload', handler: ({ data }) => {
    if (!data?.content?.trim()) throw createMockError(400, '题干不能为空')
    const q = { question_id: nextId('q'), question_type: data.question_type || 'SUBJECTIVE', content: data.content, options: [], reference_answer: data.reference_answer || '', source_type: 'UPLOAD', evidence: '', knowledge: data.knowledge || '', mastery_status: 'NOT_LEARNED', review_status: 'DRAFT', confidence: 0.9, license: '个人材料', file_id: 'f1', hints: ['', '', '', ''], done_level: 0, last_result: '未作答', in_wrong: false, in_fav: false }
    db.questions.unshift(q)
    return q
  } },
  { method: 'GET', path: '/api/questions/:id', handler: ({ pathParams }) => {
    const q = findQuestion(pathParams.id)
    if (!q) throw createMockError(404, '题目不存在')
    return q
  } },
  { method: 'PUT', path: '/api/questions/:id', handler: ({ pathParams, data }) => {
    const q = findQuestion(pathParams.id)
    if (!q) throw createMockError(404, '题目不存在')
    Object.assign(q, data)
    return q
  } },
  { method: 'DELETE', path: '/api/questions/:id', handler: ({ pathParams }) => {
    db.questions = db.questions.filter((q) => q.question_id !== pathParams.id)
    return { success: true }
  } },
  { method: 'POST', path: '/api/questions/:id/answer', handler: ({ pathParams, data }) => {
    const q = findQuestion(pathParams.id)
    if (!q) throw createMockError(404, '题目不存在')
    const hintLevel = data?.hint_level ?? 0
    if (q.question_type === 'SUBJECTIVE') {
      return { judge_method: 'SELF', is_correct: null, reference_answer: q.reference_answer, explanation: '', hint_level: hintLevel }
    }
    const isCorrect = q.question_type === 'SINGLE_CHOICE' ? (data?.user_answer === q.reference_answer) : String(data?.user_answer || '').trim() === String(q.reference_answer).trim()
    return { judge_method: 'SYSTEM', is_correct: isCorrect, reference_answer: q.question_type === 'SINGLE_CHOICE' ? q.options[q.reference_answer] : q.reference_answer, explanation: '', hint_level: hintLevel }
  } },

  // ---------- 题目集合（错题集/重点题，直接改题目标记） ----------
  { method: 'GET', path: '/api/collections/:type', handler: ({ pathParams }) => {
    const type = String(pathParams.type).toUpperCase()
    const list = db.questions.filter((q) => (type === 'WRONG' ? q.in_wrong : q.in_fav))
    return { collection_type: type, questions: list }
  } },
  { method: 'POST', path: '/api/collections/:type/toggle', handler: ({ pathParams, data }) => {
    const type = String(pathParams.type).toUpperCase()
    const q = findQuestion(data?.question_id)
    if (!q) throw createMockError(404, '题目不存在')
    if (type === 'WRONG') q.in_wrong = !q.in_wrong
    else q.in_fav = !q.in_fav
    return q
  } },

  // ---------- 考试 ----------
  { method: 'GET', path: '/api/exam', handler: () => db.exam },
  { method: 'POST', path: '/api/exam/generate', handler: ({ data }) => {
    db.exam = { title: data?.title || '阶段小测', duration_minutes: data?.duration_minutes || 30, max_attempts: data?.max_attempts || 1, question_ids: data?.question_ids || ['q1', 'q2', 'q3'], settings: db.exam.settings }
    return db.exam
  } },
  { method: 'POST', path: '/api/exam/submit', handler: ({ data }) => {
    const answers = data?.answers || {}
    const details = db.exam.question_ids.map((qid) => {
      const q = findQuestion(qid)
      const isCorrect = q && q.question_type !== 'SUBJECTIVE' ? (q.question_type === 'SINGLE_CHOICE' ? answers[qid] === q.reference_answer : String(answers[qid] || '').trim() === String(q.reference_answer).trim()) : null
      return { question_id: qid, content: q?.content || '', is_correct: isCorrect, knowledge: q?.knowledge || '' }
    })
    const correct = details.filter((d) => d.is_correct === true).length
    db.exam_result = { score: `${correct} / ${details.length}`, wrong: details.filter((d) => d.is_correct === false || d.is_correct === null).map((d) => ({ question_id: d.question_id, reason: '作答错误', gap: d.knowledge })), gaps: [...new Set(details.filter((d) => d.is_correct !== true).map((d) => d.knowledge))], weight: db.exam_result.weight }
    return db.exam_result
  } },
  { method: 'GET', path: '/api/exam/result', handler: () => db.exam_result },

  // ---------- 每日练题 ----------
  { method: 'GET', path: '/api/daily-practice/today', handler: () => ({
    date: db.daily.date, base_date: db.daily.base_date, points: db.daily.points,
    items: db.daily.items.map((it) => ({ ...it, question: findQuestion(it.question_id) })),
  }) },

  // ---------- 笔记 ----------
  { method: 'GET', path: '/api/notes', handler: () => db.notes },
  { method: 'POST', path: '/api/notes', handler: ({ data }) => {
    if (!data?.title?.trim()) throw createMockError(400, '笔记标题不能为空')
    const n = { note_id: nextId('n'), note_type: data.note_type || '个人笔记', title: data.title, source: '手动创建', evidence: '手动创建', updated_at: new Date().toISOString(), file_id: 'f6', content: data.content || '', references: { materials: [], knowledge: data.knowledge || [] } }
    db.notes.unshift(n)
    return n
  } },
  { method: 'PUT', path: '/api/notes/:id', handler: ({ pathParams, data }) => {
    const n = db.notes.find((x) => x.note_id === pathParams.id)
    if (!n) throw createMockError(404, '笔记不存在')
    Object.assign(n, data)
    return n
  } },
  { method: 'DELETE', path: '/api/notes/:id', handler: ({ pathParams }) => {
    db.notes = db.notes.filter((x) => x.note_id !== pathParams.id)
    return { success: true }
  } },

  // ---------- 导出 ----------
  { method: 'POST', path: '/api/export', handler: ({ data }) => ({
    export_type: data?.export_type || 'ARCHIVE', file_name: `导出.zip`, file_hash: 'sha256:exp…', file_version: 1, url: '/mock/export.zip',
  }) },

  // ---------- 复习聊天 ----------
  { method: 'GET', path: '/api/review/chat/history', handler: ({ params }) => {
    const cid = params?.conversation_id || 'c3'
    return { conversation_id: cid, messages: db.review_chat[cid] || [], context: db.context_panel }
  } },
  { method: 'POST', path: '/api/review/chat/reply', handler: ({ data }) => {
    const text = (data?.content || '').trim()
    if (!text) throw createMockError(400, '消息不能为空')
    const msg = { role: 'ai', content: `关于「${text}」：根据你的资料，这部分对应的关键概念是栈的后进先出与运算符优先级。`, references: [{ kind: 'note', id: 't1', label: '中缀转后缀：优先级与括号处理' }], context: db.context_panel }
    return msg
  } },

  // ---------- 会话树（三层） ----------
  { method: 'GET', path: '/api/review/sessions', handler: () => db.conversations },
  { method: 'POST', path: '/api/review/sessions/split', handler: ({ data }) => {
    const parent = findConversation(data?.parent_id)
    if (!parent) throw createMockError(404, '父会话不存在')
    if ((parent.depth || 1) >= 3) throw createMockError(400, '子会话最多三层，无法继续拆分')
    if (!data?.title?.trim()) throw createMockError(400, '子会话标题不能为空')
    const c = { conversation_id: nextId('c'), title: data.title, conversation_type: 'REVIEW', parent_id: parent.conversation_id, depth: (parent.depth || 1) + 1, status: 'ACTIVE', scope: `继承「${parent.title}」资料范围`, summary: '' }
    db.conversations.push(c)
    return c
  } },

  // ---------- 知识图谱 ----------
  { method: 'GET', path: '/api/review/graph', handler: () => db.graph },
  { method: 'POST', path: '/api/review/graph/mastery', handler: ({ data }) => {
    const n = db.graph.nodes.find((x) => x.knowledge_id === data?.knowledge_id)
    if (!n) throw createMockError(404, '知识点不存在')
    n.mastery_status = data?.mastery_status || n.mastery_status
    return n
  } },

  // ---------- 复习计划 ----------
  { method: 'GET', path: '/api/review/plans', handler: () => db.plan },
  { method: 'POST', path: '/api/review/plans/generate', handler: () => db.plan },
  { method: 'POST', path: '/api/review/plans/confirm', handler: ({ data }) => {
    if (db.plan.pending) db.plan.pending.status = data?.accept ? 'CONFIRMED' : 'REJECTED'
    return db.plan
  } },

  // ---------- 遗忘趋势（用 utils/memory 计算） ----------
  { method: 'GET', path: '/api/review/forgetting', handler: () => {
    const nodes = db.graph.nodes
    return {
      target_retention: 0.85,
      due: dueNodes(nodes),
      soon: soonNodes(nodes),
      avg_retention: avgRetention(nodes),
      trend: trendSeries(nodes, 30, db.meta.today),
      fake: nodes.filter(isFakeMastery),
      tracked_count: nodes.filter((n) => n.mastery_status !== 'NOT_LEARNED').length,
      total_count: nodes.length,
    }
  } },
  { method: 'POST', path: '/api/review/forgetting/insert-plan', handler: ({ data }) => {
    if (!data?.knowledge_id) throw createMockError(400, '请选择知识点')
    const n = db.graph.nodes.find((x) => x.knowledge_id === data.knowledge_id)
    db.plan.days[0].items.push({ task_id: nextId('p'), task_name: `${n?.knowledge_name || '知识点'} · 到期复习`, task_type: 'REVIEW', meta: '约 25 分钟', done: false, reason: '按遗忘曲线到期' })
    return { success: true }
  } },

  // ---------- 外部 Agent ----------
  { method: 'GET', path: '/api/external/agents', handler: () => db.dual_agent },
  { method: 'POST', path: '/api/external/authorizations/:id/revoke', handler: ({ pathParams }) => {
    const g = db.dual_agent.granted.find((x) => x.authorization_id === pathParams.id)
    if (!g) throw createMockError(404, '授权不存在')
    g.status = 'REVOKED'
    return g
  } },
  { method: 'GET', path: '/api/external/write-batches', handler: () => [db.dual_agent.pending_write] },
  { method: 'POST', path: '/api/external/write-batches/:id/confirm', handler: ({ pathParams, data }) => {
    db.dual_agent.pending_write.status = data?.accept ? 'CONFIRMED' : 'REJECTED'
    return db.dual_agent.pending_write
  } },

  // ---------- 外部接入与轻量包 ----------
  { method: 'GET', path: '/api/integration/connections', handler: () => db.dual_agent.granted },
  { method: 'GET', path: '/api/skill-packages', handler: () => db.dual_agent.pack },
  { method: 'POST', path: '/api/skill-packages/download', handler: () => ({ url: '/mock/skill-pack.zip' }) },

  // ---------- 产出文件 ----------
  { method: 'GET', path: '/api/files', handler: () => db.files },
  { method: 'GET', path: '/api/files/:id', handler: ({ pathParams }) => {
    const f = db.files.find((x) => x.file_id === pathParams.id)
    if (!f) throw createMockError(404, '文件不存在')
    return f
  } },
]
