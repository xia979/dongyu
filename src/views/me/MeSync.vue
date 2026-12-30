<script setup>
/**
 * 文件职责：多端账号同步（对应原型 me-sync）。
 */
import { onMounted, ref } from 'vue'
import { api } from '@/api'
import AppCard from '@/components/base/AppCard.vue'
import AppLoading from '@/components/base/AppLoading.vue'

const loading = ref(true)
const sync = ref([])

async function load() {
  loading.value = true
  try {
    const data = await api.sync.status()
    sync.value = data.sync || []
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
      <div v-for="s in sync" :key="s.k" class="kv"><span>{{ s.k }}</span><b>{{ s.v }}</b></div>
      <p class="sub" style="margin-top: 8px">掌握度、复习计划与作答记录随账号同步；资料原件只上传不下载，系统产出的题目、笔记与试卷文件可全量查看与下载。</p>
    </AppCard>
  </div>
</template>
