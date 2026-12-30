<script setup>
/**
 * 文件职责：网课推荐（对应原型 courses；补齐 F20 材料提取摘要）。
 * 推荐卡 + 深链跳转 + 加入资料库 + 材料提取。
 */
import { onMounted, reactive, ref } from 'vue'
import { api } from '@/api'
import { showToast, TOAST_TYPES } from '@/utils/toast'
import AppCard from '@/components/base/AppCard.vue'
import AppButton from '@/components/base/AppButton.vue'
import AppLoading from '@/components/base/AppLoading.vue'
import PageHeader from '@/components/base/PageHeader.vue'
import AppEmpty from '@/components/base/AppEmpty.vue'

const loading = ref(true)
const courses = ref([])
const linkForm = reactive({ name: '', deep_link: '' })
const extractForm = reactive({ content: '' })
const extractResult = ref(null)

async function load() {
  loading.value = true
  try {
    courses.value = await api.webcourse.recommendations()
  } finally {
    loading.value = false
  }
}

function openCourse(c) {
  window.open(c.deep_link, '_blank', 'noopener')
}

async function addLink(c) {
  await api.webcourse.addLink({ name: c.name, deep_link: c.deep_link })
  c.added = true
  showToast('已加入课程资料库，只登记链接，不转存网课内容', TOAST_TYPES.SUCCESS)
}

async function extract() {
  if (!extractForm.content.trim()) {
    showToast('请先粘贴材料内容', TOAST_TYPES.WARNING)
    return
  }
  extractResult.value = await api.webcourse.extract({ content: extractForm.content })
}

onMounted(load)
</script>

<template>
  <div class="container">
    <PageHeader title="网课推荐" description="只做推荐卡与深链跳转，不播放、不转存网课内容；可把外部链接加入课程资料库。" />
    <AppCard>
      <p class="sub">推荐卡按当前薄弱知识点与未学节点生成，深链跳转到外部课程平台。</p>
      <AppLoading v-if="loading" />
      <AppEmpty v-else-if="courses.length === 0" text="暂无推荐" />
      <div v-else class="course-grid">
        <div v-for="c in courses" :key="c.course_id" class="card">
          <h3>{{ c.name }}</h3>
          <p class="sub">{{ c.platform }} · {{ c.reason }}</p>
          <div class="row wrap" style="margin-top: 8px">
            <AppButton size="sm" variant="primary" @click="openCourse(c)">打开课程</AppButton>
            <AppButton v-if="!c.added" size="sm" @click="addLink(c)">加入课程资料库</AppButton>
            <span v-else class="chip n">已加入资料库</span>
          </div>
        </div>
      </div>
    </AppCard>

    <AppCard style="margin-top: 12px">
      <h3>课程材料提取与摘要（F20）</h3>
      <p class="sub">粘贴课程录音转写、字幕或文字材料，生成摘要与知识点整理。</p>
      <div class="form-item" style="margin-top: 8px">
        <textarea v-model="extractForm.content" class="form-textarea" rows="4" placeholder="粘贴材料内容…" />
      </div>
      <AppButton @click="extract">提取摘要</AppButton>
      <template v-if="extractResult">
        <div class="hr" />
        <div class="ev"><em>摘要</em><div style="margin-top: 4px">{{ extractResult.summary }}</div></div>
        <div class="mini" style="margin-top: 8px; font-weight: 700">知识点</div>
        <div class="row wrap" style="margin-top: 4px; gap: 5px">
          <span v-for="kp in extractResult.knowledge_points" :key="kp" class="chip b">{{ kp }}</span>
        </div>
        <p class="form-hint" style="margin-top: 8px">确认后的内容才进入资料与知识图谱流程。</p>
      </template>
    </AppCard>
  </div>
</template>

<style scoped>
.course-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 12px;
  margin-top: 8px;
}
</style>
