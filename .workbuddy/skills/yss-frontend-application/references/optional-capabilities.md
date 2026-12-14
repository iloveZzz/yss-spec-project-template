# 按场景启用的前端能力

需求确实涉及以下职责时才读取相关行和官方资料。先查已有实现与锁文件；引入一种能力不表示整套生态都要安装。不为每个页面加载所有技能或创建空目录。

| 触发场景 | 优先能力 | 工程边界 |
|---|---|---|
| 多页面、深链、导航守卫 | Vue Router；可用的 vue-router-best-practices | 刷新/参数变化/前进后退验证；导航隐藏不是后端授权 |
| 跨页面共享且需统一生命周期的客户端/草稿状态 | Pinia；可用的 vue-pinia-best-practices | 明确所有者、按实体 ID 分键隔离、退出/切租户清理；不复制服务端快照成为第二来源，草稿严禁被后台刷新静默覆盖 |
| 跨组件服务端读缓存、去重与实时失效同步 | 优先复用满足需求的存量封装。中大型新选型推荐 `@pinia/colada` 配合独立 Pinia Draft Store，`@tanstack/vue-query` 按需备选 | 保留原有查询入口，已选 Tier 2 时封装于 `domains/<name>/queries.ts`。同一读取路径只保留一个状态所有者 |
| 中大型多域边界与 Public API 静态检查（Level 2） | `eslint-plugin-boundaries` 或 `@softarc/sheriff-core` | 见 [前端务实 DDD 架构演进](domain-architecture.md#分级静态边界门禁) 与 [工程检查](quality-tooling.md#已确认模块边界的检查)；优先沿用已验证的边界检查，确认接入 Level 2 时按基线与增量分开验证 |
| 排序、选择、列显隐等多种表格行为 | TanStack Vue Table + 包内官方 skills | UI 使用 shadcn-vue/设计 tokens；列配置就近放 schemas，状态放 hook；服务端分页/筛选不能再对单页数据伪装全量处理 |
| 测得的大列表/行列渲染瓶颈 | TanStack Vue Virtual | 先明确数据量与瓶颈；验证稳定 key、动态测量、滚动、焦点和可访问性，不承诺自动具备表格键盘语义 |
| 简单表单、局部字段和提交 | 现有约定或 Vue 局部状态 | 复用 shadcn-vue 控件，按需处理校验、提交和错误反馈 |
| 动态字段、字段数组、Schema 驱动或复杂校验与提交 | 先复用工程表单栈。需选型时按需求评估 vee-validate、FormKit 等方案 | 由同一种机制管理表单值、校验与提交，字段组件沿用项目主题，依赖按任务采用 |
| 共享组件需要独立状态目录和反复 review | Storybook Vue + Vite | 复用原 tokens、组件和场景；不为少量一次性页面新增第二套应用平台 |
| 构建、测试配置或故障诊断 | Vite/Vitest 官方资料；可用的专题技能或 vue-debug-guides | 查实际版本/API后使用；不默认套入 antfu 全部个人偏好或 pnpm 12 配置 |

TanStack Table 官方 skills 随已安装包分发时，按实际包的 skills 入口读取，不额外安装 Intent CLI 才能工作；不假设不同大版本 API 一致。官网当前 Table 9 示例使用 useTable/tableFeatures，应用必须绑定实际选定版本。Table 不要求同时引入 Query/Form/Store 的全部生态。

沿用能满足需求的既有查询封装。新选型时，`@pinia/colada` 是中大型工程处理跨组件服务端读缓存、去重与实时失效同步的推荐引擎（与 Vue/Pinia 原生一体，搭配独立 Pinia Draft Store 隔离草稿，见 [前端务实 DDD 架构演进](domain-architecture.md#server-state-与-clientdraft-state-分层双轨)）。轻量单页无需共享缓存时使用 [VueUse 的 useAsyncState](vueuse.md#轻量单页读取)；`@tanstack/vue-query` 保留为按需备选。任何工程在同一读取路径上只允许存在一个 Server State 所有者，切勿将 `@pinia/colada`、`@tanstack/vue-query` 与 `useAsyncState` 叠加使用。

## 表单选型与实现

工程已用或本次明确选定 FormKit 时，按技能名查阅 `formkit`，先核对 Vue 或 Nuxt、锁文件和配置。单项安装缺少该技能时，按实际依赖和官方资料处理。工程已有其他表单栈时，优先复用能满足任务的现有方案。

已选 FormKit 的 Vue 表单在新建或本次改造时，推荐使用 `schemas/<name>.form.schema.json` 管理分组、字段、顺序与声明式展示条件。Vue 入口装配 `FormKitSchema`、本地组件库及所需数据，在代码中连接表单值、提交和业务操作。控件沿用目标工程的 shadcn-vue 组件和主题。既有简单表单沿用项目写法。

远端业务字段定义经过运行时校验，由本地适配器按允许的组件、属性和条件运算符生成渲染结构。原文中的组件名、事件、表达式和 HTML 保持数据身份，只有本地定义的映射可进入渲染器。仅给渲染器传所需的数据和经审查的回调。影响写入的配置无法安全解释时，提示配置异常并暂停该表单的写入。

渲染结构描述页面。运行时输入校验沿用项目的 Zod、Valibot 或现有等价机制。OpenAPI 生成 DTO 表达接口格式。写入投影根据实际动作和权限选择字段，保留接口的省略、清空与只读语义；提交与错误回填继续经过既有 service 和状态所有者。[FormKit Vue Schema 文档](https://formkit.com/essentials/schema.vue.md)

依据：[Vue Router](https://router.vuejs.org/guide/)、[Pinia](https://pinia.vuejs.org/core-concepts/)、[Table Vue](https://tanstack.com/table/latest/docs/framework/vue/quick-start)、[Table 官方技能](https://tanstack.com/table/latest/docs/agent-skills)、[Vue Virtual](https://tanstack.com/virtual/latest/docs/framework/vue/vue-virtual)、[VeeValidate](https://vee-validate.logaretm.com/v5/)、[Storybook Vue/Vite](https://storybook.js.org/docs/get-started/frameworks/vue3-vite)。可选工具未预装，其文档能力不是当前项目已验证的事实。
