# 技术基线与协作

本技能统一面向 Vue 3、ESM、Tailwind 4 与 Reka，不提供 Vue 2、Tailwind 3、radix-vue 或应用 CJS 的兼容路线。接入旧工程时按明确范围迁移受影响代码并移除失效分支，不维护双栈，也不擅自迁移整个工程。依赖版本仍按实际锁文件和支持范围核验，不把“有更新版本”等同于所有现有依赖都已过时。

| 责任 | 新工程默认 | 存量工程处理 |
|---|---|---|
| 应用 | Vue 3、TypeScript、ESM、Vite、pnpm，`<script setup lang="ts">` | 先读实际版本、scripts、锁文件和约定；只迁移当前明确范围 |
| Vue hooks | Composition API 的 composables；通用浏览器/交互能力优先 VueUse 15（`@vueuse/core`） | “vue hooks”不是唯一 npm 包名；查现有 import，明确具体包后使用 |
| 请求状态 | 轻量单页使用 [VueUse 的 useAsyncState](vueuse.md#轻量单页读取) 对接异步服务；新选型中大型跨组件共享缓存或实时同步推荐 `@pinia/colada`（与独立 Pinia Draft Store 隔离） | 与已有请求管理器选择一个状态所有者；严禁叠加轮询、缓存或两套请求状态引擎 |
| UI | 以 shadcn-vue 本地组件为底座，使用 Tailwind 4 和 Reka UI | 通过 `components.json` 的实际别名找到项目持有的组件，复用定制、tokens 与 variants |
| 路由/共享状态 | 多页面使用 Vue Router；确需跨页面状态时使用 Pinia | 保留既有入口和状态归属，迁移受影响调用者时才调整 |
| 接口契约 | 任务需要时接入 OpenAPI 3 + Orval 8，生成普通异步函数与 DTO 类型 | 复用真实契约与统一 transport，生成代码和手写代码分开 |

修改 Vue 3 响应性、SFC 数据流与生命周期时，使用 `vue-best-practices`。实现浏览器交互、滚动到尾触发列表追加、保存显示偏好、防抖或计时时，用 `vueuse-functions` 按需选用项目版本支持的组合式函数。抽取需要接收普通值、ref 或 getter 的公共 hook 时，使用 `create-adaptable-composable`。产品流程或视觉缺口由可用的 `yss-design-ui` 协作，事实缺口可交给 `yss-research`。按技能名在当前环境发现它们，单项安装缺少协作技能时依据项目源码和官方资料继续。

Frontend Profile 默认分发按 YSS 工程约定适配的官方 `shadcn-vue` 技能。实现或审查 UI 组件时，先用该技能识别项目配置、查找组件并核对组合方式。以本地导出和调用方确认实际 API，用 [组件工程](component-engineering.md) 衔接设计 tokens、业务状态、键盘交互和来源记录。单项安装缺少该技能时，按同一参考和官方文档工作。

实现或审查表单时，先定位目标工程已有表单栈，简单存量表单沿用现状。复杂表单按 [选型与实现](optional-capabilities.md#表单选型与实现) 处理。项目已采用或本次选定 FormKit 时，对新建或纳入本次改造范围的 Vue 表单推荐用 `schemas/<name>.form.schema.json` 管理渲染结构。按技能名查阅 `formkit`，沿用项目锁定版本、本地 shadcn-vue 组件和主题。

启动、路由、首读、分区等待、表格刷新或异步动作影响用户交互时，按需使用 Frontend Profile 的 `yss-frontend-loading`。单项安装缺少该技能时，沿用 [工程实现约定](engineering.md) 中的状态和请求保护。

通用交互和 hooks 见 [VueUse](vueuse.md)，测试与工具接入见 [质量工具](quality-tooling.md)，复杂表格、表单和共享状态见 [可选能力](optional-capabilities.md)，中大型多页共享实体、反腐层（ACL）、`@pinia/colada` 状态分层与静态边界检查见 [前端务实 DDD 架构演进](domain-architecture.md)（升档至 Tier 2 或存在跨上下文术语歧义时按需补装并使用 `domain-modeling`）。

纯文案、颜色或间距修改沿用现有设计规则，不因文件为 `.vue` 就加载逻辑技能、引入新依赖或新增逻辑测试。
