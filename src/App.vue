<script setup>
/**
 * 文件职责：根组件。
 * - 启动时恢复主题与登录态
 * - 组装全局布局（侧边栏 + 顶栏 + 内容区）与全局 Toast
 */
import { onMounted } from 'vue'
import AppLayout from '@/components/layout/AppLayout.vue'
import AppToast from '@/components/base/AppToast.vue'
import { useTheme } from '@/composables/useTheme'
import { useAuth } from '@/composables/useAuth'

const { restoreTheme } = useTheme()
const { restoreAuth } = useAuth()

onMounted(() => {
  restoreTheme()
  restoreAuth()
})
</script>

<template>
  <AppLayout>
    <RouterView />
  </AppLayout>
  <AppToast />
</template>
