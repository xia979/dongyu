<script setup>
/**
 * 文件职责：顶栏（品牌 + 侧栏折叠 + 主题切换 + 用户）。
 */
import { computed } from 'vue'
import { useTheme } from '@/composables/useTheme'
import { useAuth } from '@/composables/useAuth'
import { APP_CONFIG } from '@/config'
import { THEME_TYPE } from '@/config/constants'
import Icon from '@/components/Icon.vue'

const emit = defineEmits(['toggle-sidebar'])
const { user } = useAuth()
const { currentId, applyTheme } = useTheme()
const isDark = computed(() => currentId.value === THEME_TYPE.DARK)

function toggleTheme() {
  applyTheme(isDark.value ? THEME_TYPE.LIGHT : THEME_TYPE.DARK)
}
</script>

<template>
  <header class="topbar">
    <button type="button" class="topbar__icon topbar__collapse" title="折叠/展开侧栏" @click="emit('toggle-sidebar')">
      <Icon name="panel-left" :size="18" />
    </button>
    <div class="topbar__brand">
      <span class="topbar__logo">东</span>
      <span class="topbar__name">{{ APP_CONFIG.appName }}</span>
    </div>
    <div class="grow" />
    <button type="button" class="topbar__icon" :title="isDark ? '切到浅色' : '切到深色'" @click="toggleTheme">
      <Icon :name="isDark ? 'sun' : 'moon'" :size="18" />
    </button>
    <div class="topbar__user">
      <span class="topbar__avatar">{{ (user?.nickname || '东')[0] }}</span>
      <span class="topbar__nickname">{{ user?.nickname || '未登录' }}</span>
    </div>
  </header>
</template>

<style scoped>
.topbar {
  height: var(--layout-header-height);
  background: var(--head-bg);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--line-1);
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 16px;
  position: sticky;
  top: 0;
  z-index: 40;
}
.topbar__icon {
  width: 34px;
  height: 34px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-sm);
  color: var(--text-2);
  transition: background 0.15s, color 0.15s;
}
.topbar__icon:hover {
  background: var(--info-soft);
  color: var(--brand);
}
.topbar__brand {
  display: flex;
  align-items: center;
  gap: 9px;
  font-weight: 700;
  font-size: 15px;
}
.topbar__logo {
  width: 28px;
  height: 28px;
  border-radius: var(--radius-sm);
  background: var(--brand-gradient);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 700;
}
.topbar__name {
  letter-spacing: 0.4px;
  white-space: nowrap;
}
.topbar__user {
  display: flex;
  align-items: center;
  gap: 8px;
}
.topbar__avatar {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: var(--brand-gradient);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 700;
}
.topbar__nickname {
  font-size: 13px;
  color: var(--text-2);
}
@media (max-width: 900px) {
  .topbar__collapse {
    display: none;
  }
  .topbar__nickname {
    display: none;
  }
}
</style>
