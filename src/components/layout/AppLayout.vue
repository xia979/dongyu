<script setup>
/**
 * 文件职责：全局布局外壳（顶栏 + PC 左导航 + 内容区 + 手机底部 Tab，响应式 + 侧栏折叠）。
 */
import { ref } from 'vue'
import AppTopBar from './AppTopBar.vue'
import PcNav from './PcNav.vue'
import MobileTabBar from './MobileTabBar.vue'
import DraftFloatingBox from '@/components/DraftFloatingBox.vue'

const sidebarCollapsed = ref(false)
</script>

<template>
  <div class="app-shell">
    <AppTopBar @toggle-sidebar="sidebarCollapsed = !sidebarCollapsed" />
    <div class="app-body">
      <PcNav :collapsed="sidebarCollapsed" />
      <main class="app-main">
        <slot />
      </main>
    </div>
    <MobileTabBar />
    <DraftFloatingBox />
  </div>
</template>

<style scoped>
.app-shell {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--stage);
}
.app-body {
  flex: 1;
  min-height: 0;
  display: flex;
}
.app-main {
  flex: 1;
  min-width: 0;
  overflow-y: auto;
  padding: 20px;
}
@media (max-width: 900px) {
  .app-main {
    padding: 12px;
  }
}
</style>
