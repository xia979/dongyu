<script setup>
/**
 * 文件职责：PC 左侧导航。
 * 无重复 Logo；Lucide 图标；选中态浅蓝底+蓝字+蓝图标；统一高度/图标/间距；支持折叠。
 */
import { useRoute, useRouter } from 'vue-router'
import { PC_NAV } from '@/config'
import Icon from '@/components/Icon.vue'

defineProps({
  collapsed: { type: Boolean, default: false },
})

const route = useRoute()
const router = useRouter()

function isActive(item) {
  if (item.id === 'review') return route.path === item.path
  return route.path === item.path || route.path.startsWith(`${item.path}/`)
}
</script>

<template>
  <nav class="pcnav" :class="{ collapsed }">
    <div class="pcnav__menu">
      <button
        v-for="item in PC_NAV"
        :key="item.id"
        type="button"
        class="pcnav__item"
        :class="{ on: isActive(item) }"
        :title="item.label"
        @click="router.push(item.path)"
      >
        <span class="pcnav__icon"><Icon :name="item.icon" :size="18" /></span>
        <span v-if="!collapsed" class="pcnav__label">{{ item.label }}</span>
      </button>
    </div>
  </nav>
</template>

<style scoped>
.pcnav {
  width: var(--layout-pc-nav-width);
  flex: none;
  background: var(--side-bg);
  border-right: 1px solid var(--line-1);
  display: flex;
  flex-direction: column;
  transition: width 0.2s ease;
  overflow: hidden;
}
.pcnav.collapsed {
  width: var(--layout-pc-nav-collapsed);
}
.pcnav__menu {
  flex: 1;
  padding: 10px 8px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.pcnav__item {
  display: flex;
  align-items: center;
  gap: 10px;
  height: 40px;
  padding: 0 12px;
  border-radius: var(--radius-sm);
  font-size: 13.5px;
  color: var(--text-2);
  white-space: nowrap;
  transition: background 0.15s, color 0.15s;
}
.pcnav__item:hover {
  background: var(--info-soft);
  color: var(--text-1);
}
.pcnav__item.on {
  background: var(--brand-soft);
  color: var(--brand);
  font-weight: 500;
}
.pcnav__icon {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 20px;
}
.pcnav__label {
  overflow: hidden;
  text-overflow: ellipsis;
}
.pcnav.collapsed .pcnav__item {
  justify-content: center;
  padding: 0;
}
.pcnav.collapsed .pcnav__label {
  display: none;
}
@media (max-width: 900px) {
  .pcnav {
    display: none;
  }
}
</style>
