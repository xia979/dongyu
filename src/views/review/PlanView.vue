<script setup>
/**
 * 文件职责：复习计划（对应原型 plan，同时供「我的-复习计划」复用）。
 * 计划依据 + 全量/阶段 + 动态调整确认 + 按日/按周展示。
 */
import { onMounted, ref, computed } from 'vue'
import { api } from '@/api'
import { showToast, TOAST_TYPES } from '@/utils/toast'
import AppCard from '@/components/base/AppCard.vue'
import AppButton from '@/components/base/AppButton.vue'
import AppLoading from '@/components/base/AppLoading.vue'
import PageHeader from '@/components/base/PageHeader.vue'

const loading = ref(true)
const plan = ref(null)
const view = ref('day')

const TASK_TYPE_LABEL = { LEARN: '理论学习', PRACTICE: '练习', REVIEW: '复习', EXAM: '考试' }

const progress = computed(() => {
  let done = 0
  let total = 0
  ;(plan.value?.days || []).forEach((d) => d.items.forEach((t) => { total += 1; if (t.done) done += 1 }))
  return { done, total }
})

async function load() {
  loading.value = true
  try {
    plan.value = await api.plan.list()
  } finally {
    loading.value = false
  }
}

function toggleTask(task) {
  task.done = !task.done
  showToast(task.done ? '已按练习结果回填完成状态' : '已取消回填', TOAST_TYPES.INFO)
}

async function confirmPlan(accept) {
  await api.plan.confirm({ accept })
  if (plan.value.pending) plan.value.pending.status = accept ? 'CONFIRMED' : 'REJECTED'
  showToast(accept ? '已确认，计划现在生效' : '先不调整，原计划继续生效', TOAST_TYPES.SUCCESS)
}

async function regenerate() {
  await api.plan.generate({})
  showToast('已按你的要求、琐事记录和最新掌握度重新生成', TOAST_TYPES.INFO)
}

onMounted(load)
</script>

<template>
  <div class="container">
    <AppLoading v-if="loading" />
    <template v-else>
      <PageHeader title="复习计划" :description="plan.horizon">
        <template #actions>
          <span class="chip b">已完成 {{ progress.done }} / {{ progress.total }} 项</span>
          <AppButton size="sm" @click="regenerate">重新生成</AppButton>
        </template>
      </PageHeader>

      <!-- 计划依据 -->
      <AppCard headcard>
        <div class="flex-between"><h3>按你的要求生成</h3><span class="chip b">4 天</span></div>
        <div class="sub">{{ plan.horizon }}</div>
        <div v-for="b in plan.basis" :key="b.k" class="kv"><span>{{ b.k }}</span><b>{{ b.v }}</b></div>
        <div class="kv"><span>当前计划</span><b>{{ plan.stage }}</b></div>
        <div class="row wrap" style="margin-top: 9px">
          <div class="segbar">
            <button :class="{ on: view === 'day' }" @click="view = 'day'">按日</button>
            <button :class="{ on: view === 'week' }" @click="view = 'week'">按周</button>
          </div>
          <AppButton size="sm" @click="regenerate">重新生成</AppButton>
        </div>
      </AppCard>

      <!-- 动态调整待确认 -->
      <div v-if="plan.pending" class="why">
        <div class="t">⚠️ {{ plan.pending.title }}</div>
        <div class="li">{{ plan.pending.detail }}</div>
        <div v-if="plan.pending.status === 'PENDING_CONFIRM'" class="row" style="margin-top: 8px">
          <AppButton size="sm" variant="primary" @click="confirmPlan(true)">同意调整</AppButton>
          <AppButton size="sm" @click="confirmPlan(false)">先不调整</AppButton>
        </div>
        <span v-else class="chip" :class="plan.pending.status === 'CONFIRMED' ? 'n' : 'g'">
          {{ plan.pending.status === 'CONFIRMED' ? '已确认' : '已忽略' }}
        </span>
      </div>

      <!-- 每日/按周安排 -->
      <AppCard style="margin-top: 12px">
        <div class="flex-between"><h3>{{ view === 'week' ? '按周展示' : '每日安排' }}</h3><span class="mini">完成状态来自练习记录</span></div>
        <template v-if="view === 'day'">
          <div v-for="d in plan.days" :key="d.no" class="day" :class="{ today: d.no === plan.days[0].no }">
            <div class="no">{{ d.no }}<div class="mini">{{ d.tag }}</div></div>
            <div class="c">
              <div v-for="t in d.items" :key="t.task_id" class="task" :class="{ done: t.done }">
                <button class="box" @click="toggleTask(t)">{{ t.done ? '✓' : '' }}</button>
                <div class="grow">
                  <div class="t">{{ t.task_name }}</div>
                  <div class="d">{{ TASK_TYPE_LABEL[t.task_type] || t.task_type }} · {{ t.meta }} · 排它是因为：{{ t.reason }}</div>
                </div>
              </div>
            </div>
          </div>
        </template>
        <div v-else class="week">
          <div v-for="d in plan.days" :key="d.no" class="col" :class="{ today: d.no === plan.days[0].no }">
            <h4>{{ d.no }}<span v-if="d.tag" class="chip g">{{ d.tag }}</span></h4>
            <div v-for="t in d.items" :key="t.task_id" class="task" :class="{ done: t.done }">
              <button class="box" @click="toggleTask(t)">{{ t.done ? '✓' : '' }}</button>
              <div class="grow"><div class="t">{{ t.task_name }}</div><div class="d">{{ t.meta }}</div></div>
            </div>
          </div>
        </div>
      </AppCard>

      <!-- 计划为什么这样排 -->
      <AppCard style="margin-top: 12px">
        <h3>计划为什么这样排</h3>
        <div v-for="r in plan.replan" :key="r.at" class="why">
          <div class="t">🕐 {{ r.at }} · {{ r.what }}</div>
          <div class="li">{{ r.basis }}</div>
        </div>
        <p class="mini" style="margin-top: 8px">条目完成状态由练习与复习行为自动回填，系统不做打卡任务，也不以打卡影响计划或掌握状态。</p>
      </AppCard>
    </template>
  </div>
</template>

<style scoped>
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
  background: var(--card);
}
.task.done .box {
  background: var(--brand);
  border-color: var(--brand);
}
</style>
