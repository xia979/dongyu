<script setup>
/**
 * 文件职责：会话树（三层，对应功能清单 F51/F52）。
 * 主会话 → 子会话 → 子会话（最多三层）；子会话继承父会话资料范围，完成后归并摘要。
 */
import { onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { api } from '@/api'
import { ROUTES } from '@/config'
import { showToast, TOAST_TYPES } from '@/utils/toast'
import AppCard from '@/components/base/AppCard.vue'
import AppButton from '@/components/base/AppButton.vue'
import AppLoading from '@/components/base/AppLoading.vue'
import AppModal from '@/components/base/AppModal.vue'
import SessionNode from '@/components/review/SessionNode.vue'

const router = useRouter()
const loading = ref(true)
const tree = ref([])
const currentId = ref('c3')
const splitModal = ref(false)
const splitForm = reactive({ parent_id: '', title: '' })

function buildTree(list) {
  const byId = {}
  list.forEach((c) => { byId[c.conversation_id] = { ...c, children: [] } })
  const roots = []
  list.forEach((c) => {
    if (c.parent_id && byId[c.parent_id]) byId[c.parent_id].children.push(byId[c.conversation_id])
    else roots.push(byId[c.conversation_id])
  })
  return roots
}

async function load() {
  loading.value = true
  try {
    const list = await api.session.tree()
    tree.value = buildTree(list)
  } finally {
    loading.value = false
  }
}

function select(node) {
  currentId.value = node.conversation_id
  router.push(ROUTES.review)
}

function openSplit(node) {
  if (node.depth >= 3) {
    showToast('子会话最多三层，无法继续拆分', TOAST_TYPES.WARNING)
    return
  }
  splitForm.parent_id = node.conversation_id
  splitForm.title = ''
  splitModal.value = true
}

async function confirmSplit() {
  if (!splitForm.title.trim()) {
    showToast('请填写子会话标题', TOAST_TYPES.WARNING)
    return
  }
  await api.session.split({ parent_id: splitForm.parent_id, title: splitForm.title })
  splitModal.value = false
  showToast('已创建子会话，继承父会话资料范围', TOAST_TYPES.SUCCESS)
  load()
}

onMounted(load)
</script>

<template>
  <div class="container">
    <AppCard>
      <div class="flex-between">
        <h3>会话树</h3>
        <span class="chip b">最多三层</span>
      </div>
      <p class="sub"></p>
      <AppLoading v-if="loading" />
      <div v-else style="margin-top: 8px">
        <SessionNode :nodes="tree" :current-id="currentId" @select="select" @split="openSplit" />
      </div>
    </AppCard>

    <AppModal v-model:visible="splitModal" title="拆分子会话">
      <div class="form-item">
        <label class="form-label">子会话标题</label>
        <input v-model="splitForm.title" class="form-input" placeholder="如：中缀表达式求值专项" />
      </div>
      <template #footer>
        <AppButton @click="splitModal = false">取消</AppButton>
        <AppButton variant="primary" @click="confirmSplit">确认创建</AppButton>
      </template>
    </AppModal>
  </div>
</template>
