<script setup>
/**
 * 文件职责：修改题目（对应原型 quiz-edit）。
 */
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api } from '@/api'
import { ROUTES } from '@/config'
import { showToast, TOAST_TYPES } from '@/utils/toast'
import AppCard from '@/components/base/AppCard.vue'
import AppButton from '@/components/base/AppButton.vue'
import AppLoading from '@/components/base/AppLoading.vue'
import ConfirmDialog from '@/components/base/ConfirmDialog.vue'

const route = useRoute()
const router = useRouter()
const loading = ref(true)
const content = ref('')
const q = ref(null)
const confirmVisible = ref(false)

async function load() {
  loading.value = true
  try {
    q.value = await api.question.detail(route.params.id)
    content.value = q.value.content
  } finally {
    loading.value = false
  }
}

async function save() {
  if (!content.value.trim()) {
    showToast('题干不能为空', TOAST_TYPES.WARNING)
    return
  }
  await api.question.update(q.value.question_id, { content: content.value })
  showToast('已保存修改，产出文件已登记新版本与哈希', TOAST_TYPES.SUCCESS)
  router.push(ROUTES.quizDetail(q.value.question_id))
}

async function remove() {
  await api.question.remove(q.value.question_id)
  showToast('题目已删除', TOAST_TYPES.SUCCESS)
  router.push(ROUTES.quiz)
}

onMounted(load)
</script>

<template>
  <div class="container">
    <AppLoading v-if="loading" />
    <AppCard v-else>
      <h3>题干</h3>
      <textarea v-model="content" class="form-textarea" rows="4" style="margin-top: 8px" />
      <div class="kv" style="margin-top: 8px"><span>知识点</span><b>{{ q.knowledge }}</b></div>
      <div class="row wrap" style="margin-top: 8px">
        <AppButton variant="primary" size="sm" @click="save">保存修改</AppButton>
        <AppButton size="sm" @click="router.back()">取消</AppButton>
        <AppButton size="sm" variant="danger" @click="confirmVisible = true">删除题目</AppButton>
      </div>
    </AppCard>

    <ConfirmDialog v-model:visible="confirmVisible" title="删除题目" message="删除后不可恢复，确定删除这道题吗？" confirm-text="删除" danger @confirm="remove" />
  </div>
</template>
