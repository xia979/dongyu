<script setup>
/**
 * 文件职责：系统设置（对应原型 me-settings）。
 * 学习偏好 + 草稿功能 + 主题 + Agent 设置 + 账号安全 + 教程。
 */
import { onMounted, ref } from 'vue'
import { api } from '@/api'
import { useTheme } from '@/composables/useTheme'
import { showToast, TOAST_TYPES } from '@/utils/toast'
import AppCard from '@/components/base/AppCard.vue'
import AppButton from '@/components/base/AppButton.vue'
import AppSwitch from '@/components/base/AppSwitch.vue'
import AppLoading from '@/components/base/AppLoading.vue'
import PageHeader from '@/components/base/PageHeader.vue'

const { themeList, currentId, applyTheme } = useTheme()
const loading = ref(true)
const prefs = ref([])
const agent = ref([])
const draftEnabled = ref(true)

async function load() {
  loading.value = true
  try {
    const [p, a] = await Promise.all([api.preferences.get(), api.agent.getSettings()])
    prefs.value = p
    agent.value = a
  } finally {
    loading.value = false
  }
}

function setPref(index, value) {
  prefs.value[index].v = value
  api.preferences.update({ prefs: prefs.value })
  showToast(`学习偏好已更新：${value}`, TOAST_TYPES.SUCCESS)
}

onMounted(load)
</script>

<template>
  <div class="container">
    <AppLoading v-if="loading" />
    <div v-else class="settings">
      <PageHeader title="系统设置" description="学习偏好、草稿箱、主题、Agent 设置与账号安全。" />
      <AppCard>
        <h3>个人学习偏好</h3>
        <div v-for="p in prefs" :key="p.k" class="kv"><span>{{ p.k }}</span><b>{{ p.v }}</b></div>
        <div class="row wrap" style="margin-top: 8px">
          <AppButton size="sm" @click="setPref(0, '2 小时')">每日 2 小时</AppButton>
          <AppButton size="sm" @click="setPref(0, '3 小时')">每日 3 小时</AppButton>
          <AppButton size="sm" @click="setPref(1, '基础')">难度：基础</AppButton>
          <AppButton size="sm" @click="setPref(1, '中等')">难度：中等</AppButton>
        </div>
      </AppCard>

      <AppCard>
        <div class="flex-between">
          <h3>草稿功能</h3>
          <span class="chip b">悬浮窗</span>
        </div>
        <div class="kv"><span>草稿箱悬浮窗</span><AppSwitch v-model="draftEnabled" /></div>
        <div class="kv"><span>存储范围</span><b>只存在本机浏览器，不上传、不判分</b></div>
        <p class="sub">草稿箱悬浮窗在任意页面可打开。</p>
      </AppCard>

      <AppCard>
        <h3>主题</h3>
        <div class="row wrap" style="margin-top: 8px">
          <AppButton v-for="t in themeList" :key="t.id" size="sm" :variant="t.id === currentId ? 'primary' : 'secondary'" @click="applyTheme(t.id)">
            {{ t.name }}
          </AppButton>
        </div>
      </AppCard>

      <AppCard>
        <h3>Agent 设置</h3>
        <div v-for="a in agent" :key="a.k" class="kv"><span>{{ a.k }}</span><b>{{ a.v }}</b></div>
        <p class="sub">额度按调用次数计；系统不做 token 用量统计，也不展示调用成本。</p>
      </AppCard>

      <AppCard>
        <h3>账号安全</h3>
        <div class="kv"><span>手机号</span><b>138****0000</b></div>
        <div class="kv"><span>登录态</span><b>改密码或换绑手机号后，现有设备登录态失效</b></div>
        <div class="row" style="margin-top: 8px">
          <AppButton size="sm" @click="showToast('原型未接后端：改密码后登录态失效（F02）', TOAST_TYPES.WARNING)">改密码</AppButton>
          <AppButton size="sm" @click="showToast('原型未接后端：换绑后登录态失效（F02）', TOAST_TYPES.WARNING)">换绑手机号</AppButton>
        </div>
      </AppCard>

      <AppCard>
        <h3>使用教程</h3>
        <p class="sub">六步闭环：资料检查 → 带出处知识图 → 交互测试 → 掌握度更新 → 题目权重调整 → 计划重排。</p>
        <AppButton size="sm" @click="showToast('原型未接后端，教程正文待补', TOAST_TYPES.INFO)">打开教程</AppButton>
      </AppCard>
    </div>
  </div>
</template>

<style scoped>
.settings {
  max-width: 640px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
</style>
