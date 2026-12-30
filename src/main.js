/**
 * 文件职责：应用入口。
 * - 挂载根组件与路由
 * - 引入全局样式（设计令牌 + 基础样式）
 */
import { createApp } from 'vue'
import App from './App.vue'
import router from './router'

import '@/styles/variables.css'
import '@/styles/base.css'

createApp(App).use(router).mount('#app')
