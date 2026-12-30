<script setup>
/**
 * 文件职责：上传题目（对应原型 upload-quiz）。
 * 自己的题 / 老师复习题，上传后先预览再保存；作为出题辅助，不直接进知识图。
 */
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { api } from '@/api'
import { ROUTES } from '@/config'
import { QUESTION_TYPES } from '@/config/constants'
import { showToast, TOAST_TYPES } from '@/utils/toast'
import AppCard from '@/components/base/AppCard.vue'
import AppButton from '@/components/base/AppButton.vue'
import AppField from '@/components/base/AppField.vue'

const router = useRouter()
const form = reactive({ content: '', question_type: 'SUBJECTIVE', reference_answer: '' })
const preview = ref(false)

function togglePreview() {
  if (!form.content.trim()) {
    showToast('请先填写题干', TOAST_TYPES.WARNING)
    return
  }
  preview.value = !preview.value
}

async function save() {
  if (!form.content.trim()) {
    showToast('题干不能为空', TOAST_TYPES.WARNING)
    return
  }
  await api.question.upload(form)
  showToast('已上传并解析，可预览；作为出题辅助，不直接进知识图', TOAST_TYPES.SUCCESS)
  router.push(ROUTES.quiz)
}
</script>

<template>
  <div class="container">
    <AppCard>
      <h3>上传自己的题 / 老师复习题</h3>
      <p class="sub">解析后可预览校对，作为出题辅助，不直接进入知识图。</p>
      <AppField label="题干" required>
        <textarea v-model="form.content" class="form-textarea" rows="3" placeholder="粘贴题目" />
      </AppField>
      <AppField label="题型">
        <select v-model="form.question_type" class="form-select">
          <option v-for="t in QUESTION_TYPES" :key="t.value" :value="t.value">{{ t.label }}</option>
        </select>
      </AppField>
      <AppField label="参考答案">
        <textarea v-model="form.reference_answer" class="form-textarea" rows="2" />
      </AppField>
      <div class="row wrap">
        <AppButton size="sm" @click="togglePreview">{{ preview ? '收起预览' : '预览' }}</AppButton>
        <AppButton size="sm" variant="primary" @click="save">保存</AppButton>
      </div>
      <div v-if="preview" class="ev" style="margin-top: 8px"><em>题目预览</em><div style="margin-top: 4px; line-height: 1.65">{{ form.content }}</div></div>
    </AppCard>
  </div>
</template>
