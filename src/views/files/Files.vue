<script setup>
/**
 * 文件职责：产出文件（对应原型 files）。
 * 题目/解析/笔记/试卷/答题卡，全量查看与下载。
 */
import { onMounted, ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { api } from '@/api'
import { ROUTES } from '@/config'
import { showToast, TOAST_TYPES } from '@/utils/toast'
import AppCard from '@/components/base/AppCard.vue'
import AppButton from '@/components/base/AppButton.vue'
import AppLoading from '@/components/base/AppLoading.vue'
import PageHeader from '@/components/base/PageHeader.vue'

const router = useRouter()
const loading = ref(true)
const files = ref([])
const filter = ref('all')

const KINDS = ['all', '题目', '解析', '笔记', '试卷', '答题卡']
const list = computed(() => (filter.value === 'all' ? files.value : files.value.filter((f) => f.file_type === filter.value)))

const stats = computed(() => ({ total: files.value.length, kinds: new Set(files.value.map((f) => f.file_type)).size }))

async function load() {
  loading.value = true
  try {
    files.value = await api.files.list()
  } finally {
    loading.value = false
  }
}

function download() {
  showToast('导出文件由服务端生成并登记版本与哈希（原型本地生成）', TOAST_TYPES.INFO)
}

onMounted(load)
</script>

<template>
  <div class="container">
    <PageHeader title="产出文件" description="题目、解析、笔记、试卷与答题卡以文件形式产出，登记版本与哈希；资料原件仍只上传不下载。">
      <template #actions>
        <span class="chip n">可全量查看与下载</span>
      </template>
    </PageHeader>

    <div class="statgrid c3" style="margin-bottom: 12px">
      <div class="stat"><div class="lbl">文件总数</div><div class="val">{{ stats.total }}</div></div>
      <div class="stat"><div class="lbl">文件类型</div><div class="val">{{ stats.kinds }}</div></div>
      <div class="stat"><div class="lbl">当前筛选</div><div class="val">{{ list.length }}</div></div>
    </div>

    <AppCard>
      <div class="tabs">
        <button v-for="k in KINDS" :key="k" :class="{ on: filter === k }" @click="filter = k">{{ k === 'all' ? '全部' : k }}</button>
      </div>
    </AppCard>

    <AppCard style="margin-top: 12px">
      <AppLoading v-if="loading" />
      <div v-else class="file-list">
        <div v-for="f in list" :key="f.file_id" class="filebar">
          <div class="fi" :class="f.file_type === '笔记' ? 'note' : f.file_type === '试卷' ? 'paper' : f.file_type === '答题卡' ? 'card' : ''">📄</div>
          <div class="ft">
            <div class="t">{{ f.title }}</div>
            <div class="d">{{ f.file_type }} · {{ f.format }} · {{ f.version }} · {{ f.scope }} · {{ f.size }} · {{ f.generated_at }}</div>
          </div>
          <div class="fa">
            <AppButton size="sm" @click="router.push(ROUTES.filePreview(f.file_id))">全量查看</AppButton>
            <AppButton size="sm" @click="download">下载</AppButton>
          </div>
        </div>
      </div>
    </AppCard>
  </div>
</template>

<style scoped>
.file-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
</style>
