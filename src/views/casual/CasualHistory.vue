<script setup>
/**
 * 文件职责：轻松聊天历史记录（对应原型 casual-history）。
 */
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { api } from '@/api'
import { ROUTES } from '@/config'
import AppCard from '@/components/base/AppCard.vue'
import AppLoading from '@/components/base/AppLoading.vue'

const router = useRouter()
const loading = ref(true)
const history = ref([])
const currentCount = ref(0)

async function load() {
  loading.value = true
  try {
    const data = await api.chat.history()
    history.value = data.history || []
    currentCount.value = (data.messages || []).length
  } finally {
    loading.value = false
  }
}

onMounted(load)
</script>

<template>
  <div class="container">
    <AppLoading v-if="loading" />
    <AppCard v-else>
      <h3>历史记录</h3>
      <div class="list" style="margin-top: 8px">
        <div class="item" @click="router.push(ROUTES.casual)">
          <div class="ico b">💬</div>
          <div class="grow"><div class="t">当前会话 · 记录琐事</div><div class="d">12-18 · 进行中</div></div>
          <div class="mini">{{ currentCount }} 条</div>
        </div>
        <div v-for="h in history" :key="h.history_id" class="item">
          <div class="ico g">💬</div>
          <div class="grow"><div class="t">{{ h.title }}</div><div class="d">{{ h.at }}</div></div>
          <div class="mini">{{ h.count }} 条</div>
        </div>
      </div>
      <p class="sub" style="margin-top: 8px">多轮上下文与历史记录可回看；这里的对话不进入复习上下文。</p>
    </AppCard>
  </div>
</template>
