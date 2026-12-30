<script setup>
/**
 * 文件职责：资料管理（对应原型 materials）。
 * 分类筛选 + 全文搜索（只给位置与版本）+ 历史检查报告 + 上传。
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
const materials = ref([])
const reports = ref([])
const cat = ref('all')
const keyword = ref('')
const hits = ref([])

const CATS = ['all', '课件', '录音', '作业', '板书', '链接']
const FILE_TYPE_LABEL = { DOCUMENT: '文档', AUDIO: '音频', IMAGE: '图片', VIDEO: '视频', LINK: '链接' }

async function load() {
  loading.value = true
  try {
    materials.value = await api.material.list()
    reports.value = [{ report_id: 'r1', title: '课件 · 第4章 栈与队列.pdf（v2）', finished_at: '12-16 21:11', summary: '新增 3 项、重复 1 项、版本过时 1 项', pending: 0 }, { report_id: 'r4', title: '12-18 上传的两份资料', finished_at: '12-18 08:45', summary: '疑似冲突 1 项、重复 1 项、低置信度识别 1 项', pending: 3 }]
  } finally {
    loading.value = false
  }
}

const filtered = () => materials.value.filter((m) => (cat.value === 'all' ? true : m.category === cat.value))

const stats = computed(() => {
  const total = materials.value.length
  const pending = materials.value.filter((m) => m.status === 'PENDING').length
  return { total, pending }
})

async function search() {
  if (!keyword.value.trim()) {
    showToast('先输入要检索的关键词', TOAST_TYPES.WARNING)
    return
  }
  hits.value = await api.material.search(keyword.value)
}

async function upload() {
  await api.material.upload({ name: '新上传资料 · 示例.pdf', file_type: 'DOCUMENT', category: '课件' })
  showToast('已上传并自动做增量检查，确认后才同步知识点、题目与计划', TOAST_TYPES.SUCCESS)
  load()
}

onMounted(load)
</script>

<template>
  <div class="container">
    <PageHeader title="资料" description="上传后自动增量检查；确认采用哪份材料与版本后，知识点、题目和计划才同步更新。资料原件只上传不下载。">
      <template #actions>
        <AppButton size="sm" variant="primary" @click="upload">上传资料</AppButton>
        <AppButton size="sm" @click="router.push(ROUTES.quizUpload)">上传题目</AppButton>
        <AppButton size="sm" @click="router.push(ROUTES.files)">产出文件</AppButton>
      </template>
    </PageHeader>

    <div class="statgrid c3" style="margin-bottom: 12px">
      <div class="stat"><div class="lbl">资料总数</div><div class="val">{{ stats.total }}</div></div>
      <div class="stat"><div class="lbl">待确认</div><div class="val">{{ stats.pending }}</div></div>
      <div class="stat"><div class="lbl">已确认</div><div class="val">{{ stats.total - stats.pending }}</div></div>
    </div>

    <AppCard>
      <div class="tabs">
        <button v-for="c in CATS" :key="c" :class="{ on: cat === c }" @click="cat = c">{{ c === 'all' ? '全部' : c }}</button>
      </div>
    </AppCard>

    <AppCard style="margin-top: 12px">
      <div class="flex-between"><h3>资料全文搜索</h3><span class="chip b">{{ keyword }}</span></div>
      <div class="composer" style="margin-top: 8px">
        <input v-model="keyword" placeholder="输入关键词，如「判满」" @keyup.enter="search" />
        <button class="send" @click="search">搜索</button>
      </div>
      <div v-for="h in hits" :key="h.loc" class="item" style="margin-top: 6px">
        <div class="ico n">🔍</div>
        <div class="grow">
          <div class="t">{{ h.note }}</div>
          <div class="d">{{ h.mat }} · {{ h.loc }} · <span class="chip b">{{ h.version }}</span></div>
        </div>
      </div>
      <p v-if="hits.length" class="mini" style="margin-top: 6px">只给原文位置与资料版本，用于定位引用，不因此提供原件下载。</p>
    </AppCard>

    <AppCard style="margin-top: 12px">
      <h3>资料列表</h3>
      <AppLoading v-if="loading" />
      <div v-else class="list">
        <div v-for="m in filtered()" :key="m.material_id" class="item" @click="m.report_id && router.push(ROUTES.report(m.report_id))">
          <div class="ico">{{ FILE_TYPE_LABEL[m.file_type]?.[0] || '文' }}</div>
          <div class="grow">
            <div class="t">{{ m.name }}</div>
            <div class="d">{{ m.category }} · {{ m.pages }} · {{ m.version }} · 上传于 {{ m.uploaded_at }} · {{ m.parse_status === 'RUNNING' ? '解析中' : '已解析' }}</div>
          </div>
          <span class="chip" :class="m.status === 'CONFIRMED' ? 'n' : 'o'">{{ m.status === 'CONFIRMED' ? '已确认' : '待确认' }}</span>
        </div>
      </div>
    </AppCard>

    <AppCard style="margin-top: 12px">
      <h3>历史检查报告</h3>
      <div class="list">
        <div v-for="r in reports" :key="r.report_id" class="item" @click="router.push(ROUTES.report(r.report_id))">
          <div class="ico" :class="r.pending ? 'o' : 'n'">✓</div>
          <div class="grow"><div class="t">{{ r.title }}</div><div class="d">{{ r.finished_at }} · {{ r.summary }}</div></div>
          <span class="chip" :class="r.pending ? 'o' : 'n'">{{ r.pending ? r.pending + ' 条待确认' : '已确认' }}</span>
        </div>
      </div>
    </AppCard>
  </div>
</template>
