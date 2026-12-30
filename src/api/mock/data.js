/**
 * 文件职责：Mock 种子数据。
 * 说明：字段名对齐数据库设计说明书（snake_case）；会话树为三层；记忆状态为正式字段。
 * 仅用于前端独立跑通，接入后端后本目录整体弃用。
 */
export const MOCK_DELAY = 300
export const MOCK_FAIL_RATE = 0

export const db = {
  meta: {
    course: '数据结构 · 期末复习',
    user: { name: '示例同学', account: 'demo_user', phone: '138****0000', nickname: '示例同学' },
    exam_date: '12-22 09:00',
    today: '12-18',
    days_left: 4,
  },

  // ---------- 资料 ----------
  materials: [
    { material_id: 'm1', name: '课件 · 第4章 栈与队列.pdf', file_type: 'DOCUMENT', category: '课件', pages: 'P40-P52', version: 'v2', uploaded_at: '12-16 21:10', status: 'CONFIRMED', parse_status: 'SUCCESS', report_id: 'r1' },
    { material_id: 'm2', name: '课堂录音 · 12-16 第4章.mp3', file_type: 'AUDIO', category: '录音', pages: '时长 41:20', version: 'v1', uploaded_at: '12-16 21:14', status: 'CONFIRMED', parse_status: 'SUCCESS', report_id: 'r2' },
    { material_id: 'm3', name: '课件 · 第5章 树与二叉树.pdf', file_type: 'DOCUMENT', category: '课件', pages: 'P53-P70', version: 'v1', uploaded_at: '12-17 10:02', status: 'PENDING', parse_status: 'SUCCESS', report_id: 'r3' },
    { material_id: 'm4', name: '课后作业答案 · 第4章.pdf', file_type: 'DOCUMENT', category: '作业', pages: 'P1-P6', version: 'v1', uploaded_at: '12-18 08:40', status: 'PENDING', parse_status: 'SUCCESS', report_id: 'r4' },
    { material_id: 'm5', name: '板书照片 · 中缀转后缀.jpg', file_type: 'IMAGE', category: '板书', pages: '1 张', version: 'v1', uploaded_at: '12-18 08:42', status: 'PENDING', parse_status: 'RUNNING', report_id: 'r4' },
  ],

  reports: {
    r1: { title: '课件 · 第4章 栈与队列.pdf（v2）', check_type: 'INCREMENTAL', finished_at: '12-16 21:11', summary: '新增 3 项、重复 1 项、版本过时 1 项', items: [
      { detail_id: 'r1a', result_type: 'NEW', title: '新增「顺序栈的入栈与出栈」一小节', location: '课件 P40 定义 4-1', version: '课件 v2', evidence: '上一版没有该小节标题，v2 正文出现新的术语表', affects: '知识点「栈」· 题目 2 道', confirm_status: 'CONFIRMED', options: ['采用并写入证据'] },
      { detail_id: 'r1b', result_type: 'NEW', title: '例 4-3 补齐了中缀转后缀的分步过程', location: '课件 P42 例 4-3', version: '课件 v2', evidence: 'v1 只有题面，v2 多出四步推导与栈变化表', affects: '知识点「中缀表达式求值」· 解析 1 份', confirm_status: 'CONFIRMED', options: ['采用并写入证据'] },
      { detail_id: 'r1c', result_type: 'NEW', title: '新增「循环队列的判空与判满」', location: '课件 P47 例 5-2', version: '课件 v2', evidence: 'v1 只讲普通队列，v2 增加了取模写法与队满条件', affects: '知识点「队列」· 建议新增图谱节点', confirm_status: 'CONFIRMED', options: ['采纳为待建档建议'] },
      { detail_id: 'r1d', result_type: 'DUPLICATE', title: 'P41 与 P43 对「栈顶指针」的表述重复', location: '课件 P41 表 4-1 / P43 表 4-2', version: '课件 v2', evidence: '两处文字相似度 0.91，指向同一条定义', affects: '知识点「栈」证据来源合并为 1 条', confirm_status: 'CONFIRMED', options: ['合并为同一条证据', '保留两条'] },
      { detail_id: 'r1e', result_type: 'OUTDATED', title: 'v1 的运算符优先级表已被 v2 修订', location: '课件 v1 P42', version: '课件 v1 → v2', evidence: 'v2 修订说明写明修正了括号与乘除的先后顺序', affects: '引用 v1 的 2 道题需要重新标注出处', confirm_status: 'CONFIRMED', options: ['按 v2 重新标注出处'] },
    ] },
    r4: { title: '12-18 上传的两份资料', check_type: 'INCREMENTAL', finished_at: '12-18 08:45', summary: '疑似冲突 1 项、重复 1 项、低置信度识别 1 项', items: [
      { detail_id: 'c1', result_type: 'CONFLICT', title: '中缀转后缀的运算符优先级表与课件 v2 不一致', location: '课后作业答案 P3 第 2 题', version: '作业答案 v1', evidence: '课件 v2 P42 写「( ) > * / > + -」，作业答案写成「* / > ( ) > + -」', affects: '知识点「中缀表达式求值」· 题目 3 道 · 复习计划 1 条', confirm_status: 'PENDING', options: ['采用课件 v2', '采用作业答案', '两份都保留并标注'] },
      { detail_id: 'c2', result_type: 'DUPLICATE', title: '板书照片内容与课堂录音 12:30 段落重复', location: '板书照片 第 1 张', version: '板书 v1', evidence: '与录音 12:30-18:40 转写文本相似度 0.93', affects: '知识点「栈与队列」证据来源 +1', confirm_status: 'PENDING', options: ['合并为同一条证据', '保留两条'] },
      { detail_id: 'c3', result_type: 'LOW_CONFIDENCE', title: '板书照片中的手写公式识别置信度低', location: '板书照片 右下角', version: '板书 v1', evidence: 'OCR 置信度 0.61，识别为「a + b * c」但笔画不清', affects: '不进入知识图，仅存档', confirm_status: 'PENDING', options: ['我手动改写', '忽略这条'] },
    ] },
  },

  // ---------- 知识图谱（记忆字段为正式功能） ----------
  graph: {
    nodes: [
      { knowledge_id: 'n1', knowledge_name: '栈', chapter: 'ch4', mastery_status: 'WEAK', mastery_score: 0.42, weight: 0.22, evidences: ['课件 P40', '录音 12:30'], question_count: 4, session_ids: ['c2', 'c3'], history: [0.3, 0.34, 0.38, 0.4, 0.42], last_review_at: '12-17', stability: 4, reviews: [1, 6, 13, 22, 35, 58], recognition: 0.55, calculation: 0.4, application: 0.3, transfer: 0.22, confidence: 0.78, miss: 0 },
      { knowledge_id: 'n2', knowledge_name: '中缀表达式求值', chapter: 'ch4', mastery_status: 'WEAK', mastery_score: 0.35, weight: 0.26, evidences: ['课件 P42', '录音 14:05', '作业答案 P3'], question_count: 5, session_ids: ['c3'], history: [0.22, 0.26, 0.3, 0.33, 0.35], last_review_at: '12-18', stability: 3, reviews: [0, 2, 6, 11, 18, 27, 44, 66], recognition: 0.48, calculation: 0.34, application: 0.25, transfer: 0.18, confidence: 0.71, miss: 2 },
      { knowledge_id: 'n3', knowledge_name: '队列', chapter: 'ch4', mastery_status: 'MASTERED', mastery_score: 0.71, weight: 0.1, evidences: ['课件 P46'], question_count: 2, session_ids: ['c2'], history: [0.55, 0.6, 0.64, 0.68, 0.71], last_review_at: '12-12', stability: 7, reviews: [6, 13, 20, 34, 52, 70], recognition: 0.85, calculation: 0.72, application: 0.62, transfer: 0.5, confidence: 0.74, miss: 0 },
      { knowledge_id: 'n4', knowledge_name: '表达式树', chapter: 'ch5', mastery_status: 'NOT_LEARNED', mastery_score: 0.08, weight: 0.14, evidences: ['课件 P44'], question_count: 1, session_ids: [], history: [0.02, 0.04, 0.05, 0.07, 0.08], last_review_at: '12-15', stability: 2, reviews: [3, 12], recognition: 0.1, calculation: 0.06, application: 0.04, transfer: 0.02, confidence: 0.42, miss: 0 },
      { knowledge_id: 'n5', knowledge_name: '二叉树遍历', chapter: 'ch5', mastery_status: 'PROFICIENT', mastery_score: 0.86, weight: 0.06, evidences: ['课件 P55', '录音 12-17 09:10'], question_count: 6, session_ids: ['c4'], history: [0.7, 0.76, 0.8, 0.84, 0.86], last_review_at: '12-10', stability: 14, reviews: [8, 15, 22, 30, 45, 60, 78], recognition: 0.92, calculation: 0.86, application: 0.8, transfer: 0.72, confidence: 0.88, miss: 0 },
      { knowledge_id: 'n6', knowledge_name: '后缀表达式', chapter: 'ch4', mastery_status: 'WEAK', mastery_score: 0.38, weight: 0.16, evidences: ['课件 P42'], question_count: 3, session_ids: ['c3'], history: [0.25, 0.29, 0.33, 0.36, 0.38], last_review_at: '12-11', stability: 4, reviews: [7, 14, 21, 30, 41, 55, 74], recognition: 0.52, calculation: 0.36, application: 0.28, transfer: 0.2, confidence: 0.66, miss: 1 },
      { knowledge_id: 'n7', knowledge_name: '括号匹配', chapter: 'ch4', mastery_status: 'MASTERED', mastery_score: 0.64, weight: 0.04, evidences: ['课件 P41', '作业答案 P2'], question_count: 2, session_ids: [], history: [0.48, 0.52, 0.57, 0.61, 0.64], last_review_at: '12-09', stability: 6, reviews: [9, 17, 26, 33, 47, 63, 80], recognition: 0.78, calculation: 0.66, application: 0.55, transfer: 0.42, confidence: 0.69, miss: 2 },
    ],
    relations: [
      { source: 'n1', target: 'n2', relation_type: 'PREREQUISITE' },
      { source: 'n1', target: 'n3', relation_type: 'RELATED' },
      { source: 'n1', target: 'n7', relation_type: 'CONTAINS' },
      { source: 'n2', target: 'n6', relation_type: 'DERIVED' },
      { source: 'n2', target: 'n4', relation_type: 'DERIVED' },
      { source: 'n4', target: 'n5', relation_type: 'PREREQUISITE' },
    ],
  },

  // ---------- 题目 ----------
  questions: [
    { question_id: 'q1', question_type: 'SINGLE_CHOICE', content: '中缀表达式 A + B * (C - D) 转换为后缀表达式，结果是？', options: ['A B C D - * +', 'A B C D * - +', 'A B C - D * +', 'A B + C D - *'], reference_answer: 0, source_type: 'MATERIAL', evidence: '课件 P42 例 4-3', knowledge: '中缀表达式求值', mastery_status: 'WEAK', review_status: 'APPROVED', confidence: 0.92, license: '个人材料', file_id: 'f1', hints: ['先想运算符优先级和括号的作用', '遇到运算符时与栈顶比较优先级', '括号内 C - D 先出栈', 'A B C D - * +'], done_level: 2, last_result: '提示到第 2 级后答对', in_wrong: false, in_fav: false },
    { question_id: 'q2', question_type: 'FILL_BLANK', content: '栈的顺序存储中，判空条件是 ______，判满条件是 ______。', options: [], reference_answer: 'top == -1；top == MaxSize-1', source_type: 'MATERIAL', evidence: '课件 P40', knowledge: '栈', mastery_status: 'WEAK', review_status: 'APPROVED', confidence: 0.95, license: '个人材料', file_id: 'f1', hints: ['top 指向栈顶元素', '空栈时 top 的取值', '判空 top == -1', '判空 top == -1，判满 top == MaxSize-1'], done_level: 0, last_result: '答错（判满条件写反）', in_wrong: true, in_fav: false },
    { question_id: 'q3', question_type: 'SUBJECTIVE', content: '写出中缀表达式 (a + b) * c - d 的后缀形式，并说明栈在转换过程中的变化。', options: [], reference_answer: 'a b + c * d -', source_type: 'MATERIAL', evidence: '课件 P42 习题 4-2', knowledge: '中缀表达式求值', mastery_status: 'WEAK', review_status: 'APPROVED', confidence: 0.81, license: '个人材料', file_id: 'f1', hints: ['左括号直接入栈，右括号弹出到左括号', '* 遇到栈顶 + 时先弹 +', '前半段 a b + c *', 'a b + c * d -'], done_level: 0, last_result: '未作答', in_wrong: false, in_fav: true },
    { question_id: 'q4', question_type: 'SINGLE_CHOICE', content: '以下哪种结构最适合实现「括号匹配」检查？', options: ['队列', '栈', '单链表', '散列表'], reference_answer: 1, source_type: 'WEB', evidence: '', knowledge: '栈', mastery_status: 'WEAK', review_status: 'APPROVED', confidence: 0.78, license: '开放题库 · 保留链接', file_id: 'f1', hints: ['后进先出的特性', '左括号入栈，右括号出栈比较', '栈', '栈的 LIFO 特性正好匹配'], done_level: 0, last_result: '未作答', in_wrong: false, in_fav: false },
    { question_id: 'q5', question_type: 'SINGLE_CHOICE', content: '表达式树的中序遍历结果对应原表达式的哪种形式？', options: ['前缀', '中缀', '后缀', '与原式无关'], reference_answer: 1, source_type: 'MATERIAL', evidence: '课件 P44', knowledge: '表达式树', mastery_status: 'NOT_LEARNED', review_status: 'APPROVED', confidence: 0.74, license: '个人材料', file_id: 'f1', hints: ['三种遍历分别对应三种形式', '中序 = 左 根 右', '中缀', '中序遍历得到中缀表达式'], done_level: 0, last_result: '未作答', in_wrong: false, in_fav: false },
    { question_id: 'q6', question_type: 'SINGLE_CHOICE', content: '后缀表达式 A B + C * 对应原中缀表达式是？', options: ['A + B * C', '(A + B) * C', 'A + (B * C)', '(A * B) + C'], reference_answer: 1, source_type: 'MATERIAL', evidence: '课件 P42', knowledge: '后缀表达式', mastery_status: 'WEAK', review_status: 'APPROVED', confidence: 0.86, license: '个人材料', file_id: 'f1', hints: ['运算符在操作数之后', '先算 A B +，再与 C 相乘', '加括号 (A + B) 再乘以 C', '(A + B) * C'], done_level: 0, last_result: '未作答', in_wrong: false, in_fav: false },
  ],

  quiz_gen: { weight_from: '按掌握状态自动调整（薄弱优先）', types: ['SINGLE_CHOICE', 'FILL_BLANK', 'SUBJECTIVE'], count: 5, difficulty: '中等', options: { types: ['SINGLE_CHOICE', 'FILL_BLANK', 'SUBJECTIVE'], counts: [3, 5, 8], difficulties: ['基础', '中等', '拔高'] } },

  daily: {
    date: '12-18',
    base_date: '12-17',
    points: ['中缀表达式求值', '后缀表达式'],
    items: [
      { item_id: 'd1', question_id: 'q1', source_type: 'WRONG', point: '中缀表达式求值', done: false, sync: true },
      { item_id: 'd2', question_id: 'q6', source_type: 'IMPORTANT', point: '后缀表达式', done: false, sync: false },
      { item_id: 'd3', question_id: 'q5', source_type: 'NEW', point: '表达式树', done: false, sync: false },
    ],
  },

  uploaded: [
    { upload_id: 'u1', kind: '自己的题', title: '习题册 P46 第 3 题', format: 'IMAGE', uploaded_at: '12-18 08:46', status: '已解析 · 可预览', preview: '已知循环队列存储空间为 MaxSize，写出队空、队满的判定条件。' },
    { upload_id: 'u2', kind: '老师复习题', title: '第4章 复习题（老师发）· 第 2 题', format: 'PDF', uploaded_at: '12-18 08:48', status: '已解析 · 可预览', preview: '写出后缀表达式 A B C - * D + 对应的中缀表达式，并画出表达式树。' },
  ],

  // ---------- 笔记 ----------
  notes: [
    { note_id: 't1', note_type: '复习笔记', title: '中缀转后缀：优先级与括号处理', source: '复习聊天 · 会话 c3', evidence: '课件 P42 · 录音 14:05', updated_at: '12-17 20:15', file_id: 'f3', content: '转换规则三条：运算符与栈顶比优先级；左括号直接入栈；右括号弹出到左括号为止。', references: { materials: ['课件 · 第4章 栈与队列.pdf'], knowledge: ['中缀表达式求值', '后缀表达式'] } },
    { note_id: 't2', note_type: '错题解析', title: '题 q1 错因：括号内运算顺序漏判', source: '题目与笔记 · q1', evidence: '课件 P42 例 4-3', updated_at: '12-17 21:02', file_id: 'f3', content: '当时把 (C - D) 当成整体后仍按原优先级处理，正确做法是先弹到左括号。', references: { materials: ['课后作业答案 · 第4章.pdf'], knowledge: ['中缀表达式求值'] } },
    { note_id: 't4', note_type: '个人笔记', title: '我自己记的：判空判满别再写反', source: '手动创建', evidence: '课件 P40', updated_at: '12-18 08:10', file_id: 'f6', content: '空栈 top == -1；满栈 top == MaxSize - 1。写题时先写边界再写主体。', references: { materials: ['课件 · 第4章 栈与队列.pdf'], knowledge: ['栈'] } },
  ],
  note_types: ['复习笔记', '错题解析', '课堂要点', '个人笔记'],

  // ---------- 产出文件 ----------
  files: [
    { file_id: 'f1', file_type: '题目', title: '第4章 栈与队列 · 练习题', format: 'PDF', version: 'v3', file_hash: 'sha256:9f2c41ab', generated_at: '12-18 09:12', size: '412 KB', scope: '全量', source: '资料 m1 / m2 / m4 + 网络检索', item_ids: ['q1', 'q2', 'q3', 'q4', 'q5'] },
    { file_id: 'f2', file_type: '解析', title: '第4章 错题解析合集', format: 'PDF', version: 'v2', file_hash: 'sha256:3b71d0e4', generated_at: '12-18 09:14', size: '268 KB', scope: '阶段', source: '作答记录 + 资料 m1 / m4', item_ids: ['q1', 'q2', 'q3'] },
    { file_id: 'f3', file_type: '笔记', title: '复习笔记合集 · 第4章', format: 'Markdown', version: 'v4', file_hash: 'sha256:7c1ae920', generated_at: '12-18 09:20', size: '36 KB', scope: '全量', source: '复习聊天与资料检查', item_ids: ['t1', 't2'] },
    { file_id: 'f4', file_type: '试卷', title: '阶段小测 · 第4章 试卷', format: 'PDF', version: 'v1', file_hash: 'sha256:5d90bb12', generated_at: '12-18 09:30', size: '198 KB', scope: '阶段', source: '按出题权重从题库抽题', item_ids: ['q1', 'q2', 'q4', 'q5', 'q3'] },
    { file_id: 'f5', file_type: '答题卡', title: '阶段小测 · 答题卡', format: 'PDF', version: 'v1', file_hash: 'sha256:1a44fe07', generated_at: '12-18 09:30', size: '64 KB', scope: '阶段', source: '与试卷 f4 同批生成', item_ids: ['q1', 'q2', 'q4', 'q5', 'q3'] },
    { file_id: 'f6', file_type: '笔记', title: '个人笔记导出', format: 'Markdown', version: 'v1', file_hash: 'sha256:8e02c7f5', generated_at: '12-18 09:40', size: '12 KB', scope: '全量', source: '手动创建与聊天整理', item_ids: ['t4'] },
  ],

  // ---------- 琐事箱 ----------
  todos: [
    { todo_id: 'h1', content: '12-19 下午社团活动 3 小时', source: '本次对话', done: false, start_time: '2026-12-19 14:00', end_time: '2026-12-19 17:00', plan_impact: '当天复习时段缩短到 1.5 小时' },
    { todo_id: 'h2', content: '12-20 上午实验课', source: '本次对话', done: false, start_time: '2026-12-20 09:00', end_time: '2026-12-20 12:00', plan_impact: '上午不排复习' },
    { todo_id: 'h3', content: '打印课件第 4 章', source: '手动添加', done: true, start_time: null, end_time: null, plan_impact: '无' },
  ],

  // ---------- 复习计划 ----------
  plan: {
    horizon: '4 天（12-18 ~ 12-21），按你的可用时间生成，不固定 7 天',
    stage: '阶段计划：先攻薄弱知识点，再做整套错题',
    view: 'day',
    basis: [
      { k: '考试日期', v: '12-22 09:00' },
      { k: '开始复习日期', v: '12-18' },
      { k: '每日学习时长', v: '3 小时' },
      { k: '理论 / 练习分配', v: '理论 40% · 练习 60%' },
      { k: '琐事记录', v: '2 条影响排布（12-19 下午、12-20 上午）' },
      { k: '当前掌握度', v: '薄弱 3 个 · 未学 1 个 · 今日到期 2 个' },
    ],
    pending: { title: '计划动态调整待你确认', detail: '「中缀表达式求值」连续答错 2 次，建议把 12-19 的表达式树入门挪到 12-20，并加 2 道中缀题。', status: 'PENDING_CONFIRM' },
    days: [
      { no: '12-18', tag: '今天', items: [
        { task_id: 'p0', task_name: '每日练题 · 2 道（前一天内容）', task_type: 'PRACTICE', meta: '2 道 · 约 20 分钟', done: false, reason: '错题集与收藏集改编，覆盖今天全部重点知识点' },
        { task_id: 'p1', task_name: '栈与中缀表达式求值 · 四级提示练习', task_type: 'PRACTICE', meta: '5 道 · 约 60 分钟', done: true, reason: '薄弱且是后续节点的前置' },
        { task_id: 'p2', task_name: '后缀表达式 · 知识点精读', task_type: 'LEARN', meta: '课件 P42 · 约 40 分钟', done: false, reason: '与中缀求值同源，一起拿下更省时间' },
      ] },
      { no: '12-19', tag: '有琐事', items: [
        { task_id: 'p3', task_name: '表达式树 · 入门 + 3 道基础题', task_type: 'LEARN', meta: '课件 P44 · 约 90 分钟', done: false, reason: '未学节点，考前至少过一遍' },
      ] },
      { no: '12-20', tag: '', items: [
        { task_id: 'p4', task_name: '错题重做（第 4 章）', task_type: 'PRACTICE', meta: '6 道 · 约 60 分钟', done: false, reason: '上次连续答错 2 次' },
        { task_id: 'p5', task_name: '阶段小测 · 计时 30 分钟', task_type: 'EXAM', meta: '10 道 · 限提交 1 次', done: false, reason: '检验薄弱点是否转掌握' },
      ] },
      { no: '12-21', tag: '', items: [
        { task_id: 'p6', task_name: '全量错题 + 知识缺口复盘', task_type: 'REVIEW', meta: '约 120 分钟', done: false, reason: '考前一天只做已暴露的问题' },
      ] },
    ],
    replan: [
      { at: '12-18 08:50', what: '初始生成', basis: '你的要求（4 天、每天 3 小时）+ 琐事（12-19 下午社团）+ 掌握度（栈、中缀求值薄弱）' },
      { at: '待触发', what: '小测后重排', basis: '若「中缀表达式求值」升到掌握，12-20 的做题量下调，改为表达式树加练' },
    ],
  },

  // ---------- 会话树（三层：主会话 → 子会话 → 子会话） ----------
  conversations: [
    { conversation_id: 'c1', title: '数据结构 · 期末复习', conversation_type: 'REVIEW', parent_id: null, depth: 1, status: 'ACTIVE', scope: '全部章节资料', summary: '' },
    { conversation_id: 'c2', title: '栈与队列复习', conversation_type: 'REVIEW', parent_id: 'c1', depth: 2, status: 'ACTIVE', scope: '继承「数据结构 · 期末复习」+ 第4章课件', summary: '' },
    { conversation_id: 'c3', title: '中缀表达式求值专项', conversation_type: 'REVIEW', parent_id: 'c2', depth: 3, status: 'ACTIVE', scope: '继承「栈与队列复习」+ 课件 P42', summary: '' },
    { conversation_id: 'c4', title: '二叉树遍历', conversation_type: 'REVIEW', parent_id: 'c1', depth: 2, status: 'DONE', scope: '继承「数据结构 · 期末复习」+ 第5章', summary: '归并摘要：三种遍历手写无误，标记熟练。' },
  ],

  review_chat: {
    c2: [
      { role: 'me', content: '第 4 章还有哪些没过关' },
      { role: 'ai', content: '本章「栈」和「中缀表达式求值」仍薄弱，「队列」只在章节会话里提过，「后缀表达式」已是掌握。', references: [{ kind: 'note', id: 't1', label: '中缀转后缀：优先级与括号处理' }] },
    ],
    c3: [
      { role: 'me', content: '栈的判满条件我又写反了' },
      { role: 'ai', content: '这本教材约定 top 指向栈顶元素，所以判空是 top == -1，判满是 top == MaxSize - 1。', trace: [{ t: '命中：题 q2 · 判空与判满条件', kw: '判满', o: 93 }, { t: '命中：笔记「中缀转后缀」', kw: '栈', o: 66 }], references: [{ kind: 'quiz', id: 'q2', label: '题 q2 · 判空与判满条件' }] },
      { role: 'card', type: 'quiz', qid: 'q2' },
    ],
  },

  context_panel: {
    refs: [
      { name: '课件 · 第4章 栈与队列.pdf', loc: 'P40-P52', kind: 'DOCUMENT' },
      { name: '课堂录音 · 12-16 第4章.mp3', loc: '12:30 / 14:05', kind: 'AUDIO' },
    ],
    covered: [
      { name: '栈', mastery_status: 'WEAK' },
      { name: '中缀表达式求值', mastery_status: 'WEAK' },
    ],
    split: '「中缀表达式求值」连续答错 2 次，Agent 判断需要新建子会话单独出题并控制上下文长度，只提议不自动建，等你确认。',
  },

  // ---------- 轻松聊天 ----------
  casual_chat: [
    { role: 'ai', content: '今天想聊点什么？这里的内容不会进入复习上下文。' },
    { role: 'me', content: '12-19 下午有社团活动，12-20 上午实验课' },
    { role: 'ai', content: '已记到琐事箱，来源标为本次对话。它们会影响复习计划排布，但不会变成复习条目。' },
  ],
  casual_history: [
    { history_id: 'ch1', title: '12-18 上午 · 记了两条琐事', at: '12-18 08:30', count: 4 },
    { history_id: 'ch2', title: '12-17 晚上 · 问了下考试时间', at: '12-17 21:40', count: 6 },
  ],

  // ---------- 网课 ----------
  courses: [
    { course_id: 'k1', name: '栈与队列 · 表达式求值专题', platform: '公开课平台 A', reason: '匹配薄弱知识点：中缀表达式求值', deep_link: 'https://example.com/course/stack', added: false },
    { course_id: 'k2', name: '二叉树与表达式树 · 15 分钟速通', platform: '公开课平台 B', reason: '匹配未学节点：表达式树', deep_link: 'https://example.com/course/tree', added: false },
  ],

  // ---------- 考试 ----------
  exam: { title: '阶段小测 · 第 4 章', duration_minutes: 30, max_attempts: 1, question_ids: ['q1', 'q2', 'q4', 'q5', 'q3'], settings: { 时长: '30 分钟', 'AI 设置': '提示关闭 · 自动批改开 · 解析考后展示' } },
  exam_result: {
    score: '3 / 5',
    wrong: [
      { question_id: 'q2', reason: '判满条件写成 top == MaxSize', gap: '栈的顺序存储边界' },
      { question_id: 'q3', reason: '栈变化过程漏写', gap: '转换过程的栈状态' },
    ],
    gaps: ['栈的顺序存储边界', '转换过程的栈状态'],
    weight: [
      { name: '栈', before: '0.20', after: '0.32' },
      { name: '中缀表达式求值', before: '0.25', after: '0.30' },
    ],
  },

  // ---------- 进度 ----------
  progress: {
    history: [
      { name: '离散数学 · 期中', at: '11-04', rate: '掌握度 0.62 · 已归档' },
      { name: '数据结构 · 平时作业', at: '10-20', rate: '掌握度 0.48 · 已归档' },
    ],
    archive: { items: '导出记录 · 12 条', verify: '上次校验 · 12-18 08:00 · 11 条一致 / 1 条有差异', diffs: [{ at: '第 7 条 · 12-17 练习记录', field: '掌握状态', in_system: '掌握', in_file: '薄弱', note: '导出之后你在系统里改过这一项' }] },
  },

  // ---------- 设置 ----------
  settings: {
    prefs: [
      { k: '默认每日学习时长', v: '3 小时' },
      { k: '题目难度偏好', v: '中等' },
      { k: 'AI 辅助程度', v: '提示到第 2 级（关键步骤）' },
    ],
    draft: { float: true, store: '只存在本机浏览器，不上传、不判分、不改掌握度' },
    agent: [
      { k: '每日模型调用额度', v: '20 次 / 天（可调，示例）' },
      { k: '上下文长度', v: '单会话 12 条消息 + 引用片段' },
      { k: '读写权限', v: '资料与笔记只读；掌握度改动需我确认' },
    ],
    security: [
      { k: '密码', v: '上次修改 11-20' },
      { k: '手机号', v: '138****0000' },
    ],
    sync: [
      { k: '已登录设备', v: '手机 Web · 小程序 · PC Web（同一账号）' },
      { k: '同步内容', v: '掌握度、计划、作答记录、笔记与产出文件（完整版）' },
      { k: '离线缓存', v: '完整版' },
    ],
  },

  // ---------- 双 Agent + 外部 Agent ----------
  agent_tasks: [
    { agent_id: 'a1', name: '主 Agent · 复习', duty: '复习问答、提议子会话、生成计划', status: 'RUNNING', last: '12-18 09:20', result: '已生成计划草稿，等你确认' },
    { agent_id: 'a2', name: '子 Agent · 检查', duty: '非考试阶段检查作答并更新知识图', status: 'DONE', last: '12-18 09:05', result: '「栈」掌握度 0.40 → 0.42' },
    { agent_id: 'a3', name: '子 Agent · 出题', duty: '按权重出题并生成答案文档', status: 'QUEUED', last: '12-18 09:30', result: '等待「中缀表达式求值」权重更新' },
  ],
  dual_agent: {
    lines: [
      { line_id: 'l1', name: '线1 · 轻量 Agent 技能包', rule: '不接触系统接口，只提供复习方法与脚本，离线本地使用' },
      { line_id: 'l2', name: '线2 · 远程 MCP 接入', rule: '注册独立身份，只读范围可授权；写入须学生确认；授权可随时撤销' },
    ],
    pack: { version: 'v0.3（示例）', items: ['文档操作脚本', '调研后的复习方法', '计划模板', '使用说明与版本信息'], guard: ['不含账号凭证', '不调用系统业务能力', '不访问系统数据'] },
    granted: [
      { authorization_id: 'g1', name: '外部 Agent A（示例）', scope: '只读：会话树 / 知识图 / 计划 / 题目 / 笔记 / 遗忘趋势', status: 'ACTIVE', since: '12-17', conn: '在线 · 上次检测 12-26 21:40' },
      { authorization_id: 'g2', name: '外部 Agent B（示例）', scope: '只读 + 待确认写入：掌握度 / 保持率与到期修正', status: 'PENDING_CONFIRM', since: '12-18', conn: '超时 · 12-26 20:12 未响应，可重试检测' },
    ],
    pending_write: { write_id: 'w1', agent: '外部 Agent B（示例）', action: '把「栈」掌握度从 薄弱 改为 掌握，并把下次到期时间后移 3 天', basis: '最近 3 题全对，且提示层级停留在第 1 级', status: 'PENDING' },
  },

  // ---------- 资料全文搜索 ----------
  material_search: {
    kw: '判满',
    hits: [
      { mat: '课件 · 第4章 栈与队列.pdf', loc: 'P40 定义 4-1', version: 'v2', note: '顺序栈判满条件 top == MaxSize - 1' },
      { mat: '课后作业答案 · 第4章.pdf', loc: 'P3 第 2 题', version: 'v1', note: '与课件 v2 的优先级表存在冲突，已列为疑似冲突' },
    ],
  },
}

let idSeed = 100
export function nextId(prefix = 'id') {
  idSeed += 1
  return `${prefix}${idSeed}`
}
