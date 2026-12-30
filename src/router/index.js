/**
 * 文件职责：路由配置。
 * 说明：路径统一引用 config 的 ROUTES 常量；模块重建期间全部临时挂占位页，随视图逐个替换。
 */
import { createRouter, createWebHistory } from 'vue-router'
import { ROUTES, APP_CONFIG } from '@/config'
import MeHome from '@/views/me/MeHome.vue'
import MeSettings from '@/views/me/MeSettings.vue'
import MeProgress from '@/views/me/MeProgress.vue'
import MeAgents from '@/views/me/MeAgents.vue'
import MeSync from '@/views/me/MeSync.vue'
import PlanView from '@/views/review/PlanView.vue'
import Casual from '@/views/casual/Casual.vue'
import CasualHistory from '@/views/casual/CasualHistory.vue'
import TodoBox from '@/views/casual/TodoBox.vue'
import Courses from '@/views/casual/Courses.vue'
import ReviewChat from '@/views/review/ReviewChat.vue'
import Sessions from '@/views/review/Sessions.vue'
import KnowledgeGraph from '@/views/review/KnowledgeGraph.vue'
import MemoryView from '@/views/review/MemoryView.vue'
import DailyView from '@/views/review/DailyView.vue'
import Materials from '@/views/materials/Materials.vue'
import Report from '@/views/materials/Report.vue'
import Quiz from '@/views/quiz/Quiz.vue'
import QuizDetail from '@/views/quiz/QuizDetail.vue'
import QuizEdit from '@/views/quiz/QuizEdit.vue'
import QuizUpload from '@/views/quiz/QuizUpload.vue'
import Exam from '@/views/quiz/Exam.vue'
import ExamResult from '@/views/quiz/ExamResult.vue'
import Notes from '@/views/quiz/Notes.vue'
import NoteDetail from '@/views/quiz/NoteDetail.vue'
import NoteEdit from '@/views/quiz/NoteEdit.vue'
import Files from '@/views/files/Files.vue'
import FilePreview from '@/views/files/FilePreview.vue'

const routes = [
  { path: '/', redirect: ROUTES.me },

  // 我的
  { path: ROUTES.me, name: 'me', component: MeHome, meta: { title: '我的' } },
  { path: ROUTES.mePlan, name: 'mePlan', component: PlanView, meta: { title: '复习计划' } },
  { path: ROUTES.meProgress, name: 'meProgress', component: MeProgress, meta: { title: '进度查看' } },
  { path: ROUTES.meAgents, name: 'meAgents', component: MeAgents, meta: { title: '双 Agent 模式' } },
  { path: ROUTES.meSync, name: 'meSync', component: MeSync, meta: { title: '多端账号同步' } },
  { path: ROUTES.meSettings, name: 'meSettings', component: MeSettings, meta: { title: '系统设置' } },

  // 轻松聊天
  { path: ROUTES.casual, name: 'casual', component: Casual, meta: { title: '轻松聊天' } },
  { path: ROUTES.casualHistory, name: 'casualHistory', component: CasualHistory, meta: { title: '历史记录' } },
  { path: ROUTES.todo, name: 'todo', component: TodoBox, meta: { title: '琐事箱' } },
  { path: ROUTES.courses, name: 'courses', component: Courses, meta: { title: '网课推荐' } },

  // 复习
  { path: ROUTES.review, name: 'review', component: ReviewChat, meta: { title: '复习聊天' } },
  { path: ROUTES.sessions, name: 'sessions', component: Sessions, meta: { title: '会话树' } },
  { path: ROUTES.graph, name: 'graph', component: KnowledgeGraph, meta: { title: '知识图谱' } },
  { path: ROUTES.memory, name: 'memory', component: MemoryView, meta: { title: '遗忘趋势' } },
  { path: ROUTES.plan, name: 'plan', component: PlanView, meta: { title: '复习计划' } },
  { path: ROUTES.daily, name: 'daily', component: DailyView, meta: { title: '每日练题' } },

  // 资料
  { path: ROUTES.materials, name: 'materials', component: Materials, meta: { title: '资料' } },
  { path: ROUTES.report(':id'), name: 'report', component: Report, meta: { title: '检查报告' } },

  // 题目与笔记
  { path: ROUTES.quiz, name: 'quiz', component: Quiz, meta: { title: '题目与笔记' } },
  { path: ROUTES.quizDetail(':id'), name: 'quizDetail', component: QuizDetail, meta: { title: '题目详情' } },
  { path: ROUTES.quizEdit(':id'), name: 'quizEdit', component: QuizEdit, meta: { title: '修改题目' } },
  { path: ROUTES.quizUpload, name: 'quizUpload', component: QuizUpload, meta: { title: '上传题目' } },
  { path: ROUTES.exam, name: 'exam', component: Exam, meta: { title: '考试' } },
  { path: ROUTES.examResult, name: 'examResult', component: ExamResult, meta: { title: '考试结果' } },
  { path: ROUTES.notes, name: 'notes', component: Notes, meta: { title: '笔记' } },
  { path: ROUTES.noteDetail(':id'), name: 'noteDetail', component: NoteDetail, meta: { title: '笔记详情' } },
  { path: ROUTES.noteEdit(':id'), name: 'noteEdit', component: NoteEdit, meta: { title: '编辑笔记' } },

  // 产出文件
  { path: ROUTES.files, name: 'files', component: Files, meta: { title: '产出文件' } },
  { path: ROUTES.filePreview(':id'), name: 'filePreview', component: FilePreview, meta: { title: '文件预览' } },
]

const router = createRouter({ history: createWebHistory(), routes })

router.afterEach((to) => {
  document.title = to.meta?.title ? `${to.meta.title} · ${APP_CONFIG.appName}` : APP_CONFIG.appName
})

export default router
