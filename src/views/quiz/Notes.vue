<script setup>
/**
 * 文件职责：笔记列表（对应原型 notes）。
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
import AppEmpty from '@/components/base/AppEmpty.vue'
import ConfirmDialog from '@/components/base/ConfirmDialog.vue'

const router = useRouter()
const loading = ref(true)
const notes = ref([])
const filter = ref('all')
const noteTypes = ['复习笔记', '错题解析', '课堂要点', '个人笔记']
const confirmVisible = ref(false)
const pendingDelete = ref(null)

const list = computed(() => (filter.value === 'all' ? notes.value : notes.value.filter((n) => n.note_type === filter.value)))

async function load() {
  loading.value = true
  try {
    notes.value = await api.note.list()
  } finally {
    loading.value = false
  }
}

function askRemove(n) {
  pendingDelete.value = n
  confirmVisible.value = true
}

async function remove() {
  const n = pendingDelete.value
  if (!n) return
  await api.note.remove(n.note_id)
  notes.value = notes.value.filter((x) => x.note_id !== n.note_id)
  confirmVisible.value = false
  showToast('已删除', TOAST_TYPES.SUCCESS)
}

onMounted(load)
</script>

<template>
  <div class="container">
    <PageHeader title="笔记" description="系统产出与个人笔记同模块管理，按类型区分查看。">
      <template #actions>
        <AppButton size="sm" variant="primary" @click="router.push(ROUTES.noteEdit('new'))">新建笔记</AppButton>
      </template>
    </PageHeader>
    <AppCard>
      <div class="tabs">
        <button :class="{ on: filter === 'all' }" @click="filter = 'all'">全部</button>
        <button v-for="t in noteTypes" :key="t" :class="{ on: filter === t }" @click="filter = t">{{ t }}</button>
      </div>
      <div class="row wrap" style="margin-top: 8px">
        <AppButton size="sm" variant="primary" @click="router.push(ROUTES.noteEdit('new'))">新建个人笔记</AppButton>
        <AppButton size="sm" @click="router.push(ROUTES.files)">笔记文件</AppButton>
      </div>
      <p class="mini" style="margin-top: 8px">系统产出的题目、解析和笔记放在同一模块的不同子目录，按类型区分查看。</p>
    </AppCard>

    <AppCard style="margin-top: 12px">
      <AppLoading v-if="loading" />
      <AppEmpty v-else-if="list.length === 0" text="暂无笔记" />
      <div v-else class="list">
        <div v-for="n in list" :key="n.note_id" class="item" @click="router.push(ROUTES.noteDetail(n.note_id))">
          <div class="ico" :class="n.note_type === '个人笔记' ? 'o' : 'n'">📝</div>
          <div class="grow">
            <div class="t">{{ n.title }}</div>
            <div class="d">{{ n.source }} · 出处：{{ n.evidence }}</div>
          </div>
          <span class="chip line">{{ n.note_type }}</span>
          <AppButton size="sm" variant="danger" @click.stop="askRemove(n)">删除</AppButton>
        </div>
      </div>
    </AppCard>

    <ConfirmDialog v-model:visible="confirmVisible" title="删除笔记" message="删除后不可恢复，确定删除这条笔记吗？" confirm-text="删除" danger @confirm="remove" />
  </div>
</template>
