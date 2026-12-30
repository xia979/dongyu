<script setup>
/**
 * 文件职责：双 Agent 模式（对应原型 me-dualagent）。
 * 双 Agent 两线 + 已接入外部 Agent + 待确认写入。
 */
import { onMounted, ref } from 'vue'
import { api } from '@/api'
import { showToast, TOAST_TYPES } from '@/utils/toast'
import AppCard from '@/components/base/AppCard.vue'
import AppButton from '@/components/base/AppButton.vue'
import AppLoading from '@/components/base/AppLoading.vue'
import PageHeader from '@/components/base/PageHeader.vue'
import ConfirmDialog from '@/components/base/ConfirmDialog.vue'

const loading = ref(true)
const tasks = ref([])
const dual = ref(null)
const confirmVisible = ref(false)
const pendingRevoke = ref(null)

const STATUS_TONE = { RUNNING: 'b', DONE: 'n', QUEUED: 'g' }

async function load() {
  loading.value = true
  try {
    const [t, d] = await Promise.all([api.agents.list(), api.externalAgent.get()])
    tasks.value = t
    dual.value = d
  } finally {
    loading.value = false
  }
}

function askRevoke(id) {
  pendingRevoke.value = id
  confirmVisible.value = true
}

async function revoke() {
  if (!pendingRevoke.value) return
  await api.externalAgent.revokeAuth(pendingRevoke.value)
  confirmVisible.value = false
  load()
  showToast('已撤销授权，凭证立即失效（F64）', TOAST_TYPES.SUCCESS)
}

async function confirmWrite(accept) {
  await api.externalAgent.confirmBatch(dual.value.pending_write.write_id, { accept })
  dual.value.pending_write.status = accept ? 'CONFIRMED' : 'REJECTED'
  showToast(accept ? '已同意外部建议，证据标注外部来源' : '已拒绝写入', TOAST_TYPES.SUCCESS)
}

onMounted(load)
</script>

<template>
  <div class="container">
    <AppLoading v-if="loading" />
    <div v-else class="agents">
      <PageHeader title="双 Agent 模式" description="两线并行（轻量技能包 / 远程 MCP）+ 外部 Agent 授权与写入确认。" />
      <!-- 双 Agent 任务 -->
      <AppCard>
        <div class="flex-between"><h3>Agent 任务职责与执行状态</h3><span class="chip b">主 + 子</span></div>
        <div class="list" style="margin-top: 6px">
          <div v-for="t in tasks" :key="t.agent_id" class="item">
            <div class="ico" :class="t.status === 'DONE' ? 'n' : 'b'">🤖</div>
            <div class="grow">
              <div class="t">{{ t.name }}</div>
              <div class="d">职责：{{ t.duty }}</div>
              <div class="d">结果：{{ t.result }}</div>
              <div class="row wrap" style="margin-top: 6px; gap: 5px">
                <span class="chip" :class="STATUS_TONE[t.status] || 'g'">{{ t.status === 'RUNNING' ? '执行中' : t.status === 'DONE' ? '已完成' : '排队中' }}</span>
                <span class="mini">最近更新 {{ t.last }}</span>
              </div>
            </div>
          </div>
        </div>
      </AppCard>

      <!-- 双 Agent 两线 -->
      <AppCard>
        <div class="flex-between"><h3>双 Agent 两线</h3><span class="chip b">线1 + 线2</span></div>
        <div v-for="l in dual.lines" :key="l.line_id" class="ev"><em>{{ l.name }}</em><div style="margin-top: 3px">{{ l.rule }}</div></div>
        <div class="ev">
          <em>线1 · 轻量技能包</em>
          <div class="row wrap" style="margin-top: 4px; gap: 5px">
            <span v-for="x in dual.pack.items" :key="x" class="chip b">{{ x }}</span>
          </div>
          <div class="mini" style="margin-top: 6px">安全边界：{{ dual.pack.guard.join(' · ') }}（F73）</div>
          <AppButton size="sm" style="margin-top: 6px" @click="showToast('下载包由服务端生成', TOAST_TYPES.INFO)">下载技能包</AppButton>
        </div>
      </AppCard>

      <!-- 已接入的外部 Agent -->
      <AppCard>
        <h3>已接入的外部 Agent</h3>
        <div class="list">
          <div v-for="g in dual.granted" :key="g.authorization_id" class="item">
            <div class="ico o">🤖</div>
            <div class="grow">
              <div class="t">{{ g.name }}</div>
              <div class="d">{{ g.scope }}</div>
              <div class="d">连接状态：{{ g.conn }}</div>
            </div>
            <AppButton v-if="g.status !== 'REVOKED'" size="sm" variant="danger" @click="askRevoke(g.authorization_id)">撤销</AppButton>
          </div>
        </div>
      </AppCard>

      <!-- 待确认写入 -->
      <AppCard>
        <div class="flex-between"><h3>待我确认的写入</h3><span class="chip o">{{ dual.pending_write.status === 'PENDING' ? '1 条' : dual.pending_write.status }}</span></div>
        <div class="ev">
          <em>{{ dual.pending_write.agent }}</em> 请求：{{ dual.pending_write.action }}
          <div class="mini" style="margin-top: 4px">依据：{{ dual.pending_write.basis }}</div>
        </div>
        <div v-if="dual.pending_write.status === 'PENDING'" class="row" style="margin-top: 8px">
          <AppButton size="sm" variant="primary" @click="confirmWrite(true)">同意</AppButton>
          <AppButton size="sm" @click="confirmWrite(false)">拒绝</AppButton>
        </div>
        <span v-else class="chip" :class="dual.pending_write.status === 'CONFIRMED' ? 'n' : 'g'">
          {{ dual.pending_write.status === 'CONFIRMED' ? '已同意' : '已拒绝' }}
        </span>
      </AppCard>
    </div>

    <ConfirmDialog v-model:visible="confirmVisible" title="撤销授权" message="撤销后该外部 Agent 的凭证立即失效，需重新授权才能接入，确定撤销吗？" confirm-text="撤销" danger @confirm="revoke" />
  </div>
</template>

<style scoped>
.agents {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
</style>
