<script setup>
/**
 * 文件职责：我的首页（对应原型「我的」首页）。
 * 账号卡 + 统计卡 + 复习工具 + 复习计划摘要 + 入口列表。
 */
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { api } from '@/api'
import { ROUTES } from '@/config'
import StatCards from '@/components/StatCards.vue'
import AppCard from '@/components/base/AppCard.vue'
import AppButton from '@/components/base/AppButton.vue'
import AppLoading from '@/components/base/AppLoading.vue'
import PageHeader from '@/components/base/PageHeader.vue'

const router = useRouter()
const loading = ref(true)
const overview = ref({})
const profile = ref({})
const prefs = ref([])
const plan = ref(null)

const entries = [
  { path: ROUTES.meProgress, title: '进度查看', desc: '已学习 / 待复习 / 薄弱 · 历史学科 · 掌握状态跳图谱' },
  { path: ROUTES.files, title: '产出文件', desc: '题目、解析、笔记、试卷与答题卡，全量查看与下载' },
  { path: ROUTES.meAgents, title: '双 Agent 模式', desc: '两线并行 · 任务状态 · 外部 Agent 授权' },
  { path: ROUTES.meSync, title: '多端账号同步', desc: '手机 Web / 小程序 / PC Web 同一账号' },
  { path: ROUTES.meSettings, title: '系统设置', desc: '学习偏好 · 草稿箱悬浮窗 · 主题 · 账号安全' },
]

async function load() {
  loading.value = true
  try {
    const [o, p, pr, pl] = await Promise.all([api.progress.overview(), api.user.getProfile(), api.preferences.get(), api.plan.list()])
    overview.value = o
    profile.value = p
    prefs.value = pr
    plan.value = pl
  } finally {
    loading.value = false
  }
}

function drill(tab) {
  router.push({ path: ROUTES.meProgress, query: { tab } })
}

onMounted(load)
</script>

<template>
  <div class="container">
    <AppLoading v-if="loading" />
    <template v-else>
      <PageHeader :title="overview.course || '我的'" description="查看学习进度、复习计划与系统设置。">
        <template #actions>
          <span class="chip o">⏰ 距离考试 {{ overview.days_left }} 天</span>
          <AppButton size="sm" @click="router.push(ROUTES.meSettings)">设置</AppButton>
        </template>
      </PageHeader>

      <div class="me-grid">
        <div class="me-main">
          <!-- 账号卡 -->
          <AppCard headcard>
            <div class="flex items-center gap-3">
              <span class="avatar">同</span>
              <div class="grow">
                <div class="avatar-name">{{ profile.nickname }}</div>
                <div class="mini">{{ profile.account }} · {{ overview.course }}</div>
              </div>
              <AppButton size="sm" @click="router.push(ROUTES.meSettings)">设置</AppButton>
            </div>
            <div class="hr" />
            <div class="kv"><span>考试时间</span><b>{{ overview.exam_date }}</b></div>
            <div class="kv"><span>距离考试</span><b>{{ overview.days_left }} 天</b></div>
            <div class="kv"><span>学习偏好</span><b>{{ prefs.map((p) => p.v).join(' · ') }}</b></div>
          </AppCard>

          <StatCards :overview="overview" @drill="drill" />

          <!-- 复习工具 -->
          <AppCard tight>
            <div class="flex-between">
              <h3>复习工具</h3>
              <span class="mini">图谱 · 每日练题 · 题库</span>
            </div>
            <div class="row wrap" style="margin-top: 8px">
              <AppButton size="sm" variant="primary" @click="router.push(ROUTES.graph)">知识图谱</AppButton>
              <AppButton size="sm" @click="router.push(ROUTES.daily)">每日练题</AppButton>
              <AppButton size="sm" @click="router.push(ROUTES.quiz)">题目与笔记</AppButton>
              <AppButton size="sm" @click="router.push(ROUTES.memory)">遗忘趋势</AppButton>
            </div>
          </AppCard>

          <!-- 复习计划摘要 -->
          <AppCard>
            <div class="flex-between">
              <h3>复习计划</h3>
              <span class="chip b">今天 {{ plan?.days?.[0]?.no }}</span>
            </div>
            <div class="sub">{{ plan?.horizon }}</div>
            <div v-for="t in plan?.days?.[0]?.items" :key="t.task_id" class="task">
              <span class="box">{{ t.done ? '✓' : '' }}</span>
              <div class="grow">
                <div class="t">{{ t.task_name }}</div>
                <div class="d">{{ t.task_type }} · {{ t.meta }}</div>
              </div>
            </div>
            <div class="row" style="margin-top: 8px">
              <AppButton size="sm" variant="primary" @click="router.push(ROUTES.mePlan)">查看复习计划</AppButton>
              <AppButton size="sm" @click="router.push(ROUTES.plan)">在复习里打开</AppButton>
            </div>
          </AppCard>
        </div>

        <!-- 入口列表 -->
        <div class="me-side">
          <AppCard tight>
            <div class="list">
              <div v-for="e in entries" :key="e.path" class="item" @click="router.push(e.path)">
                <div class="ico">→</div>
                <div class="grow"><div class="t">{{ e.title }}</div><div class="d">{{ e.desc }}</div></div>
              </div>
            </div>
          </AppCard>
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.me-grid {
  display: grid;
  grid-template-columns: 1fr 280px;
  gap: 12px;
  align-items: start;
}
.me-main {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.avatar {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: var(--brand-gradient);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 15px;
  font-weight: 700;
  flex: none;
}
.avatar-name {
  font-weight: 700;
  font-size: 14px;
}
.task {
  display: flex;
  gap: 8px;
  align-items: flex-start;
  padding: 7px 0;
}
.task .box {
  width: 17px;
  height: 17px;
  border: 1px solid var(--line-1);
  border-radius: var(--radius-sm);
  flex: none;
  margin-top: 2px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  color: #fff;
}
.task .t {
  font-size: 12.5px;
  font-weight: 600;
}
.task .d {
  font-size: 11px;
  color: var(--text-2);
  margin-top: 2px;
}
@media (max-width: 900px) {
  .me-grid {
    grid-template-columns: 1fr;
  }
}
</style>
