<script setup>
/**
 * 文件职责：手机底部 Tab（Lucide 图标）。
 */
import { useRoute, useRouter } from 'vue-router'
import { MOBILE_TABS } from '@/config'
import Icon from '@/components/Icon.vue'

const route = useRoute()
const router = useRouter()

function activeTab(path) {
  const cur = route.path
  for (const t of MOBILE_TABS) {
    if (cur === t.path || (cur.startsWith(`${t.path}/`) && t.id !== 'me')) return t.id
  }
  if (cur.startsWith('/me')) return 'me'
  return ''
}
</script>

<template>
  <nav class="tabbar">
    <button
      v-for="t in MOBILE_TABS"
      :key="t.id"
      type="button"
      :class="{ on: activeTab(t.path) === t.id }"
      @click="router.push(t.path)"
    >
      <span class="tabbar__icon"><Icon :name="t.icon" :size="20" /></span>
      <span>{{ t.label }}</span>
    </button>
  </nav>
</template>

<style scoped>
.tabbar {
  height: var(--layout-mobile-tab-height);
  border-top: 1px solid var(--line-1);
  background: var(--card);
  display: flex;
  flex: none;
  padding: 4px 6px 2px;
}
.tabbar button {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  font-size: 11px;
  color: var(--text-3);
  border-radius: var(--radius-sm);
  transition: color 0.15s;
}
.tabbar button.on {
  color: var(--brand);
  font-weight: 500;
}
.tabbar button:hover {
  color: var(--brand);
}
.tabbar__icon {
  display: flex;
}
@media (min-width: 901px) {
  .tabbar {
    display: none;
  }
}
</style>
