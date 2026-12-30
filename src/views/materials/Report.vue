<script setup>
/**
 * 文件职责：资料检查报告（对应原型 report）。
 * 六类检查结果，每条附原文位置、材料版本与判断依据；确认前不覆盖旧知识图。
 */
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api } from '@/api'
import { ROUTES } from '@/config'
import { CHECK_RESULT_TYPES } from '@/config/constants'
import { showToast, TOAST_TYPES } from '@/utils/toast'
import AppCard from '@/components/base/AppCard.vue'
import AppButton from '@/components/base/AppButton.vue'
import AppLoading from '@/components/base/AppLoading.vue'

const route = useRoute()
const router = useRouter()
const loading = ref(true)
const report = ref(null)
const checked = ref({})

function typeMeta(t) {
  return CHECK_RESULT_TYPES.find((x) => x.value === t) || { label: t, tone: 'g' }
}

async function load() {
  loading.value = true
  try {
    // report 的 id 来自资料；这里用 material id 反查，直接按 report id 处理
    report.value = await api.material.report(route.params.id)
    report.value.items.forEach((it) => {
      if (it.confirm_status === 'CONFIRMED') checked.value[it.detail_id] = 'ok'
    })
  } finally {
    loading.value = false
  }
}

function confirm(item, option) {
  checked.value[item.detail_id] = 'ok'
  item.confirm_status = 'CONFIRMED'
  showToast(`已确认：${option}`, TOAST_TYPES.SUCCESS)
}

function skip(item) {
  checked.value[item.detail_id] = 'skip'
  showToast('已标记为暂不处理', TOAST_TYPES.INFO)
}

async function confirmAll() {
  await api.material.confirm(route.params.id)
  report.value.items.forEach((it) => { it.confirm_status = 'CONFIRMED' })
  showToast('已全部确认：知识点、题目与复习计划同步更新', TOAST_TYPES.SUCCESS)
}

onMounted(load)
</script>

<template>
  <div class="container">
    <AppLoading v-if="loading" />
    <template v-else>
      <AppCard headcard>
        <h3>{{ report.title }}</h3>
        <div class="kv" style="margin-top: 8px"><span>检查方式</span><b>{{ report.check_type === 'INCREMENTAL' ? '增量检查' : '全量检查' }}</b></div>
        <div class="kv"><span>完成时间</span><b>{{ report.finished_at }}</b></div>
        <div class="kv"><span>结果摘要</span><b>{{ report.summary }}</b></div>
        <p class="sub" style="margin-top: 8px">六类结果：新增、重复、疑似冲突、版本过时、低置信度识别、引用缺失。确认前不覆盖旧知识图。</p>
      </AppCard>

      <div v-for="it in report.items" :key="it.detail_id" class="card" style="margin-top: 10px">
        <div class="flex-between">
          <span class="chip" :class="typeMeta(it.result_type).tone">{{ typeMeta(it.result_type).label }}</span>
          <span v-if="checked[it.detail_id] === 'ok'" class="chip n">{{ it.confirm_status === 'CONFIRMED' && checked[it.detail_id] === 'ok' ? '已确认' : '已确认' }}</span>
          <span v-else-if="checked[it.detail_id] === 'skip'" class="chip g">已忽略</span>
        </div>
        <div style="font-weight: 600; font-size: 12.5px; margin-top: 7px">{{ it.title }}</div>
        <div class="kv"><span>原文位置</span><b>{{ it.location }}</b></div>
        <div class="kv"><span>材料版本</span><b>{{ it.version }}</b></div>
        <div class="kv"><span>判断依据</span><b style="max-width: 60%">{{ it.evidence }}</b></div>
        <div class="kv"><span>影响范围</span><b style="max-width: 60%">{{ it.affects }}</b></div>
        <div v-if="!checked[it.detail_id]" class="row wrap" style="margin-top: 8px">
          <AppButton v-for="opt in it.options" :key="opt" size="sm" @click="confirm(it, opt)">{{ opt }}</AppButton>
          <AppButton size="sm" @click="skip(it)">先不处理</AppButton>
        </div>
      </div>

      <AppCard style="margin-top: 12px">
        <AppButton block variant="primary" @click="confirmAll">全部确认并同步更新知识点、题目与计划</AppButton>
        <p class="sub" style="margin-top: 8px">确认后系统才把修正传播到知识图、题目和复习计划，不静默覆盖。</p>
      </AppCard>
    </template>
  </div>
</template>
