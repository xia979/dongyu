/**
 * 文件职责：Vite 构建与开发服务器配置。
 * - 统一路径别名 @ -> src
 * - 开发服务器代理 /api 到后端（启用 Mock 时该代理不生效）
 */
import { fileURLToPath, URL } from 'node:url'
import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig(({ mode }) => {
  // 加载对应模式的 .env 文件（.env.development / .env.production）
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [vue()],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    server: {
      host: true,
      port: 5173,
      // 仅在关闭 Mock、联调真实后端时生效
      proxy: {
        '/api': {
          target: env.VITE_API_BASE_URL || 'http://localhost:8080',
          changeOrigin: true,
        },
      },
    },
  }
})
