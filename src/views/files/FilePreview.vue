<script setup>
/**
 * 文件职责：产出文件全量查看（对应原型 file-preview）。
 */
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api } from '@/api'
import { ROUTES } from '@/config'
import AppCard from '@/components/base/AppCard.vue'
import AppButton from '@/components/base/AppButton.vue'
import AppLoading from '@/components/base/AppLoading.vue'
import { showToast, TOAST_TYPES } from '@/utils/toast'

const route = useRoute()
const router = useRouter()
const loading = ref(true)
const file = ref(null)
const items = ref([])

async function load() {
  loading.value = true
  try {
    const [f, questions, notes] = await Promise.all([api.files.detail(route.params.id), api.question.list(), api.note.list()])
    file.value = f
    items.value = (f.item_ids || []).map((id) => {
      const q = questions.find((x) => x.question_id === id)
      if (q) return { kind: '题目', title: q.content }
      const n = notes.find((x) => x.note_id === id)
      if (n) return { kind: '笔记', title: n.title }
      return { kind: '条目', title: id }
    })
  } finally {
    loading.value = false
  }
}

onMounted(load)
</script>

<template>
  <div class="container">
    <AppLoading v-if="loading" />
    <template v-else>
      <AppCard>
        <div class="row wrap">
          <AppButton size="sm" @click="router.back()">返回</AppButton>
          <AppButton size="sm" variant="primary" @click="showToast('下载文件（原型本地生成）', TOAST_TYPES.INFO)">下载文件</AppButton>
          <span class="chip b">{{ file.file_type }} · {{ file.format }} · {{ file.version }}</span>
          <span class="chip g">{{ file.scope }}</span>
        </div>
        <p class="mini" style="margin-top: 8px">哈希 {{ file.file_hash }} · 生成于 {{ file.generated_at }} · {{ file.size }} · 来源：{{ file.source }}</p>
      </AppCard>

      <AppCard style="margin-top: 12px">
        <h3>文件内容（全量）</h3>
        <div v-for="it in items" :key="it.title" class="drill-row">
          <div class="flex-between">
            <span class="drill-name">{{ it.title }}</span>
            <span class="chip line">{{ it.kind }}</span>
          </div>
        </div>
      </AppCard>
    </template>
  </div>
</template>
