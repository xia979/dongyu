# 东隅未晚 · 前端（H5）

面向学习者的复习闭环系统前端。已完整实现 **7 个模块**：我的页面、轻松聊天、资料、题目与笔记、复习、外部 Agent、外部接入与轻量 Agent 包（覆盖功能清单 F01～F84 的前端交互）。字段名与枚举统一对齐《MySQL 数据库设计说明书》契约。

## 技术栈

| 项 | 选型 |
|---|---|
| 框架 | Vue 3（`<script setup>`） |
| 构建 | Vite |
| 路由 | vue-router |
| 请求 | axios + 统一封装 |
| 组件库 | 无第三方 UI 库，原生组件 + 自定义 CSS |
| 状态 | 无全局状态库，主题/登录态用模块级 `reactive` 单例 |
| 样式 | CSS 变量（设计令牌）+ `data-theme` 深色主题 |
| 数据 | 内置 Mock 数据层，切真实后端只改 `.env` |

> 说明：原规范面向 uni-app（H5 + 小程序），本阶段按你确认的「纯 H5」落地，把 `uni.request → axios`、`pages.json → vue-router`、`rpx → rem/clamp`、`view/text → HTML 元素` 做了等价替换，分层与契约思想保持一致。

## 目录结构

```
dongyu/
├─ README.md                    # 本文件：目录职责 + 运行 + 扩展指南
├─ package.json                 # 依赖与脚本
├─ vite.config.js               # 构建配置、路径别名、开发代理
├─ index.html                   # HTML 入口
├─ .env.development             # 开发环境变量（Mock 开启）
├─ .env.production              # 生产环境变量（Mock 关闭）
├─ .env.example                 # 环境变量模板
│
└─ src/
   ├─ main.js                   # 应用入口：挂载根组件与路由、引入全局样式
   ├─ App.vue                   # 根组件：恢复主题/登录态、组装布局与 Toast
   │
   ├─ config/                   # 配置与常量（唯一允许出现“魔法值”的地方）
   │  ├─ index.js               # 环境配置、应用常量、本地缓存键
   │  └─ constants.js           # 业务枚举与领域常量
   │
   ├─ styles/                   # 全局样式
   │  ├─ variables.css          # 设计令牌（CSS 变量，含深色主题覆盖）
   │  └─ base.css               # 重置 + 通用工具类（容器/卡片/表单/文字/布局）
   │
   ├─ theme/                    # 主题系统
   │  ├─ presets.js             # 主题预设定义
   │  └─ index.js               # 主题单例：应用/持久化/恢复
   │
   ├─ utils/                    # 纯函数工具（无组件依赖）
   │  ├─ storage.js             # 本地缓存封装（JSON/过期/异常兜底）
   │  ├─ format.js              # 日期/数字/百分比格式化
   │  ├─ validate.js            # 参数校验规则与中文提示
   │  └─ toast.js               # 全局 Toast 状态与触发 API
   │
   ├─ api/                      # 接口层（契约集中）
   │  ├─ request.js             # 统一请求：令牌/超时/解包/错误规范化/Toast
   │  ├─ index.js               # 接口方法（按业务域分组）
   │  ├─ types.js               # 出入参类型（JSDoc）
   │  └─ mock/                  # 内置 Mock 数据层（后端就绪后整体删除）
   │     ├─ index.js            # 分发器：延迟/路由匹配/失败模拟
   │     ├─ data.js             # 种子数据
   │     └─ handlers.js         # 接口处理器（含校验与业务规则）
   │
   ├─ composables/              # 组合式函数（业务逻辑抽离，不写进组件）
   │  ├─ useTheme.js            # 主题响应式访问
   │  ├─ useAuth.js             # 登录态单例
   │  └─ useRequest.js          # 异步请求 loading/error 封装
   │
   ├─ components/               # 组件
   │  ├─ base/                  # 通用基础组件（纯展示，props/事件通信）
   │  │  ├─ AppCard.vue         # 卡片容器
   │  │  ├─ AppButton.vue       # 按钮（多变体/加载态）
   │  │  ├─ AppSwitch.vue       # 开关
   │  │  ├─ AppModal.vue        # 弹窗
   │  │  ├─ AppField.vue        # 表单字段（label/hint/error）
   │  │  ├─ AppTag.vue          # 语义标签
   │  │  ├─ AppEmpty.vue        # 空状态
   │  │  ├─ AppLoading.vue      # 加载中
   │  │  └─ AppToast.vue        # Toast 渲染
   │  ├─ layout/                # 布局组件
   │  │  ├─ AppLayout.vue       # 侧边栏 + 顶栏 + 内容 + 悬浮窗
   │  │  ├─ AppSidebar.vue      # 侧边导航
   │  │  └─ AppHeader.vue       # 顶栏（标题/主题切换/用户）
   │  └─ mine/                  # 「我的页面」模块私有组件
   │     └─ DraftFloatingBox.vue # 草稿箱悬浮窗（F05）
   │
   ├─ views/                    # 页面
   │  ├─ Placeholder.vue        # 未实现模块占位页
   │  └─ mine/                  # 「我的页面」样板模块
   │     ├─ MineHome.vue        # 首页：账号概要 + 功能入口 + 同步状态
   │     ├─ Settings.vue        # 系统设置（F01/F04/F05/F09/F11）
   │     ├─ ProfileSecurity.vue # 个人资料与账号安全（F02）
   │     ├─ LearningPreferences.vue # 学习偏好（F03）
   │     ├─ ProgressOverview.vue    # 进度总览与历史学科（F06）
   │     ├─ ArchiveExport.vue       # 学习档案导出与验证（F07）
   │     └─ DualAgentTasks.vue      # 双 Agent 任务（F08）
   │
   └─ router/
      └─ index.js               # 路由配置（含文档标题同步）
```

## 运行

```bash
npm install
npm run dev        # 开发（默认 http://localhost:5173）
npm run build      # 生产构建
npm run preview    # 预览构建产物
```

默认 `.env.development` 里 `VITE_USE_MOCK=true`，无需后端即可跑通「我的页面」全部交互。

## 分层与依赖方向

```
views（页面） → composables（业务逻辑） → api（接口） → request/mock
                     ↓
              components（纯展示，props/事件）
                     ↓
              config / constants / utils / theme / styles（横切支撑）
```

- 组件尽量纯展示，业务逻辑进 `composables` 或页面脚本，不硬写在组件内部。
- 组件间通过 props / emit 通信，跨页共享仅主题与登录态（模块级单例），不引入全局状态库。
- 页面不直接调 `axios`，统一走 `api/index.js`；请求层的错误 Toast 已统一处理，页面只 `catch` 做局部状态。

## 如何扩展一个新模块（以「轻松聊天」为例）

1. `src/views/` 下建 `chat/` 目录，写页面（照 `mine/` 样板）。
2. `src/router/index.js` 把 `/chat` 的 `component` 从 `Placeholder` 换成真实页面。
3. `src/api/index.js` 增加 `chat` 分组的接口方法，`api/mock/handlers.js` 加对应处理器。
4. `src/components/layout/AppSidebar.vue` 把该模块 `built` 改为 `true`。
5. 通用组件从 `components/base/` 复用；新增业务枚举进 `config/constants.js`。

## 主题系统

- 预设集中定义在 `theme/presets.js`，新增主题只加一项。
- 颜色走 `styles/variables.css` 的 CSS 变量；`theme/index.js` 通过根节点 `data-theme` + 主色变量切换深色/浅色，本地缓存 + 服务端回写（当前 Mock）。
- 页面与组件禁止写死颜色，换主题改风格零改动。

## 代码约定（摘要）

- 用户可见文案中文、代码标识符英文；所有魔法值收敛到 `config/`。
- 接口字段名与后端契约一致，重构不改契约。
- 接口失败、空数据、参数校验均有兜底：请求层统一 Toast、页面 `AppEmpty`/`AppLoading`、表单中文校验。
- 目标浏览器 Chrome / Edge，响应式适配电脑端。
