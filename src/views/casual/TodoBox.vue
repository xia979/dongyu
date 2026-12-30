<script setup>
/**
 * 文件职责：琐事记录箱（对应原型 chores；补齐 F15 日历起止时间）。
 * 增删改查 + 待办完成切换 + 日历起止 + 来源/计划影响。
 */
import { onMounted, reactive, ref } from 'vue'
import { api } from '@/api'
import { showToast, TOAST_TYPES } from '@/utils/toast'
import AppCard from '@/components/base/AppCard.vue'
import AppButton from '@/components/base/AppButton.vue'
import AppLoading from '@/components/base/AppLoading.vue'
import PageHeader from '@/components/base/PageHeader.vue'
import AppEmpty from '@/components/base/AppEmpty.vue'
import AppModal from '@/components/base/AppModal.vue'
import AppField from '@/components/base/AppField.vue'
import ConfirmDialog from '@/components/base/ConfirmDialog.vue'

const loading = ref(true)
const todos = ref([])
const form = reactive({ content: '', start_time: '', end_time: '' })
const confirmVisible = ref(false)
const pendingDelete = ref(null)
const editVisible = ref(false)
const editForm = reactive({ todo_id: '', content: '', start_time: '', end_time: '' })

function fmtTime(t) {
  return t ? String(t).replace('T', ' ') : null
}

async function load() {
  loading.value = true
  try {
    todos.value = await api.todo.list()
  } finally {
    loading.value = false
  }
}

async function add() {
  if (!form.content.trim()) {
    showToast('待办内容不能为空', TOAST_TYPES.WARNING)
    return
  }
  const todo = await api.todo.create({ content: form.content, start_time: form.start_time || null, end_time: form.end_time || null })
  if (todo) {
    todos.value.unshift(todo)
    form.content = ''
    form.start_time = ''
    form.end_time = ''
    showToast('已添加', TOAST_TYPES.SUCCESS)
  }
}

async function toggle(todo) {
  const updated = await api.todo.update(todo.todo_id, { done: !todo.done })
  if (updated) todo.done = updated.done
}

function askRemove(todo) {
  pendingDelete.value = todo
  confirmVisible.value = true
}

function toInputTime(t) {
  return t ? String(t).replace(' ', 'T') : ''
}

function openEdit(todo) {
  editForm.todo_id = todo.todo_id
  editForm.content = todo.content
  editForm.start_time = toInputTime(todo.start_time)
  editForm.end_time = toInputTime(todo.end_time)
  editVisible.value = true
}

async function saveEdit() {
  if (!editForm.content.trim()) {
    showToast('待办内容不能为空', TOAST_TYPES.WARNING)
    return
  }
  await api.todo.update(editForm.todo_id, {
    content: editForm.content,
    start_time: editForm.start_time || null,
    end_time: editForm.end_time || null,
  })
  editVisible.value = false
  load()
  showToast('已保存修改', TOAST_TYPES.SUCCESS)
}

async function remove() {
  const todo = pendingDelete.value
  if (!todo) return
  await api.todo.remove(todo.todo_id)
  todos.value = todos.value.filter((t) => t.todo_id !== todo.todo_id)
  confirmVisible.value = false
  showToast('已删除', TOAST_TYPES.SUCCESS)
}

onMounted(load)
</script>

<template>
  <div class="container">
    <PageHeader title="琐事记录箱" description="琐事只影响计划排布，不进入复习条目、不改掌握度；从聊天提取的待办要你确认后才保存。" />
    <AppCard>
      <p class="sub">支持结合日历设置起止时间；来源标注「本次对话」或「手动记录」。</p>
      <div class="todo-form" style="margin-top: 10px">
        <div class="form-item">
          <label class="form-label">待办内容</label>
          <input v-model="form.content" class="form-input" placeholder="要做什么？" />
        </div>
        <div class="todo-form__row">
          <div class="form-item">
            <label class="form-label">开始时间（日历）</label>
            <input v-model="form.start_time" type="datetime-local" class="form-input" />
          </div>
          <div class="form-item">
            <label class="form-label">结束时间（日历）</label>
            <input v-model="form.end_time" type="datetime-local" class="form-input" />
          </div>
        </div>
        <AppButton @click="add">添加</AppButton>
      </div>
    </AppCard>

    <AppCard style="margin-top: 12px">
      <h3>待办列表</h3>
      <AppLoading v-if="loading" />
      <AppEmpty v-else-if="todos.length === 0" text="暂无待办" />
      <div v-else class="list">
        <div v-for="t in todos" :key="t.todo_id" class="item">
          <button class="box" :style="t.done ? 'background:var(--brand);border-color:var(--brand)' : ''" @click="toggle(t)">
            {{ t.done ? '✓' : '' }}
          </button>
          <div class="grow">
            <div class="t" :style="t.done ? 'color:var(--text-3);text-decoration:line-through' : ''">{{ t.content }}</div>
            <div class="d">来源：{{ t.source }} · 对计划的影响：{{ t.plan_impact }}</div>
            <div v-if="t.start_time || t.end_time" class="mini" style="margin-top: 2px">
              🗓 {{ fmtTime(t.start_time) || '…' }} ~ {{ fmtTime(t.end_time) || '…' }}
            </div>
          </div>
          <AppButton size="sm" @click="openEdit(t)">编辑</AppButton>
          <AppButton size="sm" variant="danger" @click="askRemove(t)">删除</AppButton>
        </div>
      </div>
    </AppCard>

    <AppModal v-model:visible="editVisible" title="编辑待办" width="460px">
      <AppField label="待办内容" required>
        <textarea v-model="editForm.content" class="form-textarea" rows="3" />
      </AppField>
      <div class="edit-form__row">
        <AppField label="开始时间（可选）">
          <input v-model="editForm.start_time" type="datetime-local" class="form-input" />
        </AppField>
        <AppField label="结束时间（可选）">
          <input v-model="editForm.end_time" type="datetime-local" class="form-input" />
        </AppField>
      </div>
      <template #footer>
        <AppButton @click="editVisible = false">取消</AppButton>
        <AppButton variant="primary" @click="saveEdit">保存</AppButton>
      </template>
    </AppModal>

    <ConfirmDialog v-model:visible="confirmVisible" title="删除待办" message="确定删除这条待办吗？" confirm-text="删除" danger @confirm="remove" />
  </div>
</template>

<style scoped>
.todo-form__row,
.edit-form__row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}
.box {
  width: 20px;
  height: 20px;
  border: 1px solid var(--line-1);
  border-radius: var(--radius-sm);
  flex: none;
  margin-top: 2px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  color: #fff;
  background: var(--card);
}
@media (max-width: 600px) {
  .todo-form__row,
  .edit-form__row {
    grid-template-columns: 1fr;
  }
}
</style>
