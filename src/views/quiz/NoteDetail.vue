<script setup>
/**
 * 文件职责：笔记详情（对应原型 note-detail）。
 */
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api } from '@/api'
import { ROUTES } from '@/config'
import AppCard from '@/components/base/AppCard.vue'
import AppButton from '@/components/base/AppButton.vue'
import AppLoading from '@/components/base/AppLoading.vue'

const route = useRoute()
const router = useRouter()
const loading = ref(true)
const note = ref(null)

async function load() {
  loading.value = true
  try {
    const list = await api.note.list()
    note.value = list.find((n) => n.note_id === route.params.id) || null
  } finally {
    loading.value = false
  }
}

onMounted(load)
</script>

<template>
  <div class="container">
    <AppLoading v-if="loading" />
    <AppCard v-else-if="note" headcard>
      <div class="flex-between"><h3>{{ note.title }}</h3><span class="chip n">{{ note.note_type }}</span></div>
      <div class="kv" style="margin-top: 8px"><span>出处</span><b>{{ note.evidence }}</b></div>
      <div class="kv"><span>来源</span><b>{{ note.source }}</b></div>
      <p style="margin-top: 8px; line-height: 1.75; font-size: 12.5px">{{ note.content }}</p>
      <div class="mini" style="margin-top: 8px; font-weight: 700">关联知识点</div>
      <div class="row wrap" style="margin-top: 4px; gap: 5px">
        <span v-for="k in note.references?.knowledge || []" :key="k" class="chip b">{{ k }}</span>
      </div>
      <div class="row wrap" style="margin-top: 10px">
        <AppButton size="sm" variant="primary" @click="router.push(ROUTES.noteEdit(note.note_id))">编辑</AppButton>
        <AppButton size="sm" @click="router.push(ROUTES.review)">回到复习聊天</AppButton>
      </div>
    </AppCard>
    <AppCard v-else><p class="empty">笔记不存在</p></AppCard>
  </div>
</template>
