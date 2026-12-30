<script setup>
/**
 * 文件职责：新建/编辑笔记（对应原型 note-edit）。
 */
import { onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api } from '@/api'
import { ROUTES } from '@/config'
import { showToast, TOAST_TYPES } from '@/utils/toast'
import AppCard from '@/components/base/AppCard.vue'
import AppButton from '@/components/base/AppButton.vue'
import AppField from '@/components/base/AppField.vue'
import AppLoading from '@/components/base/AppLoading.vue'

const route = useRoute()
const router = useRouter()
const isNew = route.params.id === 'new'
const loading = ref(!isNew)
const form = reactive({ title: '', content: '', note_type: '个人笔记', knowledge: '' })
const noteTypes = ['复习笔记', '错题解析', '课堂要点', '个人笔记']

async function load() {
  const list = await api.note.list()
  const n = list.find((x) => x.note_id === route.params.id)
  if (n) {
    form.title = n.title
    form.content = n.content
    form.note_type = n.note_type
    form.knowledge = (n.references?.knowledge || []).join('、')
  }
}

async function save() {
  if (!form.title.trim()) {
    showToast('先写个标题', TOAST_TYPES.WARNING)
    return
  }
  const payload = { title: form.title, content: form.content, note_type: form.note_type, knowledge: form.knowledge ? form.knowledge.split(/[、,，\s]+/).filter(Boolean) : [] }
  if (isNew) await api.note.create(payload)
  else await api.note.update(route.params.id, payload)
  showToast('笔记已保存', TOAST_TYPES.SUCCESS)
  router.push(ROUTES.notes)
}

onMounted(() => {
  if (!isNew) load()
})
</script>

<template>
  <div class="container">
    <AppLoading v-if="loading" />
    <AppCard v-else :title="isNew ? '新建个人笔记' : '编辑笔记'">
      <AppField label="标题" required>
        <input v-model="form.title" class="form-input" />
      </AppField>
      <AppField label="类型">
        <div class="row wrap">
          <AppButton v-for="t in noteTypes" :key="t" size="sm" :variant="form.note_type === t ? 'primary' : 'secondary'" @click="form.note_type = t">{{ t }}</AppButton>
        </div>
      </AppField>
      <AppField label="正文">
        <textarea v-model="form.content" class="form-textarea" rows="5" />
      </AppField>
      <AppField label="关联知识点" hint="多个知识点用顿号或逗号分隔">
        <input v-model="form.knowledge" class="form-input" />
      </AppField>
      <div class="row wrap">
        <AppButton variant="primary" @click="save">保存</AppButton>
        <AppButton @click="router.back()">取消</AppButton>
      </div>
    </AppCard>
  </div>
</template>
