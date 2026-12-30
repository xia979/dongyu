<script setup>
/**
 * 文件职责：草稿箱悬浮窗（功能 F05，任意页面可打开）。
 * 按题保存、随账号同步；草稿不作为最终答案或作答记录。
 */
import { ref } from 'vue'
import { api } from '@/api'
import { showToast, TOAST_TYPES } from '@/utils/toast'
import AppModal from '@/components/base/AppModal.vue'
import AppButton from '@/components/base/AppButton.vue'
import Icon from '@/components/Icon.vue'

const visible = ref(false)
const drafts = ref([])
const content = ref('')

async function open() {
  visible.value = true
  drafts.value = await api.draft.list()
}

async function save() {
  if (!content.value.trim()) {
    showToast('草稿内容不能为空', TOAST_TYPES.WARNING)
    return
  }
  const d = await api.draft.save({ draft_content: content.value })
  drafts.value.unshift(d)
  content.value = ''
  showToast('草稿已保存', TOAST_TYPES.SUCCESS)
}

async function remove(id) {
  await api.draft.remove(id)
  drafts.value = drafts.value.filter((d) => d.draft_id !== id)
}
</script>

<template>
  <button type="button" class="draft-fab" title="草稿箱悬浮窗 · 任意页面可打开" @click="open">
    <Icon name="pen-line" :size="20" />
  </button>

  <AppModal v-model:visible="visible" title="草稿箱" width="520px">
    <div class="form-item">
      <textarea v-model="content" class="form-textarea" rows="3" placeholder="记录中间推导和演算（草稿不作为最终答案）" />
    </div>
    <AppButton size="sm" @click="save">保存草稿</AppButton>
    <div class="hr" />
    <div v-if="!drafts.length" class="empty">暂无草稿</div>
    <div v-for="d in drafts" :key="d.draft_id" class="ev" style="margin-top: 6px">
      <div class="flex-between">
        <span class="mini">题 {{ d.question_id || '未关联' }}</span>
        <AppButton size="sm" variant="danger" @click="remove(d.draft_id)">删除</AppButton>
      </div>
      <div style="font-size: 12.5px; margin-top: 4px">{{ d.draft_content }}</div>
    </div>
  </AppModal>
</template>

<style scoped>
.draft-fab {
  position: fixed;
  right: 20px;
  bottom: 20px;
  z-index: 60;
  width: 48px;
  height: 48px;
  border-radius: 999px;
  background: var(--brand);
  color: #fff;
  font-size: 20px;
  box-shadow: 0 6px 16px rgba(15, 69, 234, 0.34);
  display: flex;
  align-items: center;
  justify-content: center;
}
.draft-fab:hover {
  transform: translateY(-2px);
}
</style>
