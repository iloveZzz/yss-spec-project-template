# YSS 前端 DDD 架构深度调研与演进分析报告

> 本报告为架构调研与演进建议产物，基于 2026-12-10 对 YSS 模板仓库、Frontend Profile 规范资产、`yss-cli/ui` 实战代码库的直接核验，以及对 Google 与 GitHub 高质量开源前端架构的横向调研整理而成。本报告未修改任何模板规范、Starter 源码、ESLint 配置或分发清单；涉及规范变更、依赖路线调整或工程试点，需由维护所有者确认后另行授权实施。

## 1. 文档信息与核心结论

| 项 | 内容 |
| --- | --- |
| 调研主题 | 前端 DDD 架构设计对标、YSS 前端架构优劣势诊断与演进增强方案 |
| 调研日期 | 2026-12-10 |
| 内部核验基线 | `yss-spec-project-template`（`HEAD: 87e81fd2`，`v5.26.1`）、Frontend Profile 规范与 Starter、`docs/spec/2026-12-09-frontend-vue3-development/`；实战样本 `yss-cli/ui/src`（91,790 行 TS/Vue） |
| 外部标杆对象 | Google 前端大型工程实践（`google3` BUILD Visibility、Angular Signals/Enterprise Modulith、Nx、Sheriff、Modern Web Guidance）；GitHub 高质量架构范式（Feature-Sliced Design v2、Bulletproof Architecture、GitLab Vue Modular Monolith、Directus、Hoppscotch、Pragmatic Functional DDD、AI-Ready Codebase） |
| 读者 | YSS 前端架构与模板维护所有者、复杂前端应用研发负责人 |

### 核心判断

1. **当前定位与真实水平**：YSS 现有前端架构属于**“页面中心的两极轻量架构（共享技术底座 + 页面三目录 `components/hooks/schemas`）”**。它在极简起步、真实运行态韧性（竞态、取消、回执归属、错误恢复、无障碍）、设计—原型—工程—三类证据闭环以及 AI-Native 技能组织四个维度，**显著优于绝大多数 GitHub 通用前端模板**。
2. **中大型演进的结构性瓶颈**：当应用从中小规模（3–6 个独立页面）成长为多上下文复杂应用（以 `yss-cli/ui` 为例：91,790 行代码、12 个视图、30 个服务、184 个组件）时，缺少**中间业务域层（Domains / Entities 与 Cross-Page Features）**、缺少**机械化静态边界检查**、以及**状态层规范与实战脱节**（规范锚定 `vue-hooks-plus/useRequest`，实战已转向 `@pinia/colada` + 独立 Pinia 草稿库）三大短板会集中爆发，实测已产生 **31 处跨视图私有目录直接互引**（含双向循环依赖）、**1,407 行混杂型服务文件**与 **2,854 行上帝页面 SFC**。
3. **演进方向**：**不应**照搬后端 OOP 聚合根/重型仓储类的“Java-in-TypeScript”式前端 DDD；而应采纳业界与 Google/GitLab 验证收敛的**“渐进式务实函数式前端 DDD（Pragmatic Functional Frontend DDD）”**——保留现有 Starter 的小工程极简起点（Tier 1），为中大型工程定义明确的**升档路径（Tier 2：`app/views → features → domains → shared` 单向依赖 + `index.ts` Public API）**、**机械化 ESLint/边界检查**、**Zod 反腐层（ACL）与类型级状态建模**，以及**Server State 与 Client/Draft State 正式分离**的架构约定。

---

## 2. YSS 前端架构现状盘点（规范层 vs 实战层）

为了避免脱离实际空谈理论，本次调研同时核验了 **规范定义层**（`yss-spec-project-template`）与 **真实复杂应用层**（`yss-cli/ui`）。

### 2.1 规范层基线（`yss-spec-project-template`）

* **技术基线**：Vue 3.5 + TypeScript 5.9 + Vite 8 + ESM + pnpm 10 + Tailwind CSS 4 + 本地 `shadcn-vue` / Reka UI 2.11 + VueUse 15（见 [Frontend Starter package.json](../../profiles/frontend/.template-spec/templates/frontend-starter/package.json)）。运行依赖仅 6 个，保持极低心智负担。
* **目录架构**（见 [project-structure.md](../../.agents/skills/yss-frontend-application/references/project-structure.md)）：
  * 共享层：`src/api/{generated,transport.ts}`、`src/components/ui/`、`src/hooks/`、`src/lib/`、`src/services/`、`src/styles/`。
  * 页面层：`src/views/<Page>/{index.vue, components/, hooks/, schemas/}`，要求多页面复用上移到共享层、禁止从另一页私有目录借用实现。
* **状态与契约规范**（见 [engineering.md](../../.agents/skills/yss-frontend-application/references/engineering.md)、[openapi.md](../../.agents/skills/yss-frontend-application/references/openapi.md)、[optional-capabilities.md](../../.agents/skills/yss-frontend-application/references/optional-capabilities.md)）：
  * OpenAPI 3 + Orval 8（`axios-functions`）生成普通异步函数与 DTO；明确强调“DTO 是传输形状，不是 Vue 状态”，业务 service 在边界执行运行时校验与映射。
  * 异步请求状态默认指向 `vue-hooks-plus/useRequest`（且模板仓库随附 `vue-hooks-plus@2.4.3.patch` 修复 timer 泄漏）；`TanStack Query` 标注为“暂不默认引入，避免与 `useRequest` 职责重叠”。
* **边界检查现状**（见 [quality-tooling.md](../../.agents/skills/yss-frontend-application/references/quality-tooling.md) 与 [eslint.config.mjs](../../profiles/frontend/.template-spec/templates/frontend-starter/eslint.config.mjs)）：
  * `quality-tooling.md` 已形成高水准的边界验证方法论（识别了路径规范化绕过、ESM URL 编码、Vite 别名、动态导入与依赖环），但明确“不分发结构检查脚本 / 不引入 dependency-cruiser”。
  * Starter 默认 `eslint.config.mjs` 仅 13 行，仅启用 `pluginVue.configs['flat/essential']` 与 `vueTsConfigs.recommended`，**未配置任何导入方向或跨页面私有引用约束**。
* **技能分发现状**（见 [bundle-profile.json](../../profiles/frontend/.template-source/distribution/bundle-profile.json) 与 [2026-12-09-frontend-vue3-development-spec.md](../spec/2026-12-09-frontend-vue3-development/2026-12-09-frontend-vue3-development-spec.md)）：
  * Frontend Profile 已覆盖 `yss-frontend-application`、`yss-frontend-loading`、`shadcn-vue`、`formkit`、`vueuse-functions`、`modern-web-guidance`、`vue-best-practices`、`create-adaptable-composable`、`codebase-design` 等核心技能，并计划通过新 Spec 补齐 Vue 测试、Router、Pinia 专题。
  * 注意：`domain-modeling` 虽在 `allowFiles` 中列出，但**未纳入 `installations.project.skills` 与 `installations.skills.skills` 的默认安装集合**。

### 2.2 实战样本压力测试（`yss-cli/ui/src` 实测度量）

`yss-cli/ui` 是遵循同一 YSS Vue 3 技术栈（Vue 3.5 / Vite 8 / Tailwind 4 / Reka UI / 页面三目录）构建的真实大型前端工作台，直接反映了当前架构在复杂业务规模下的真实表现：

| 度量维度 | 实测数据（2026-12-10） | 架构含义 |
| --- | --- | --- |
| 代码总规模 | 91,790 行（`.ts` + `.vue`） | 典型中大型富交互桌面/Web 工作台体量 |
| 目录与文件分布 | 12 个 `views/`、184 个 `components` 文件、43 个 `hooks`、30 个 `services`、19 个 `schemas`、1 个 `stores` | 视图层与扁平 `services/` 承载了绝大多数业务逻辑 |
| 最大单文件体量 | `views/Bots/index.vue`（2,854 行）、`SpecClausesPanel.vue`（1,834 行）、`PiSettingsPanel.vue`（1,492 行）、`BotTraceDialog.vue`（1,456 行）、`services/workbench-bots.ts`（1,407 行） | 缺乏用例编排层与可复用业务区块层，导致复杂 SFC 与单服务文件急剧膨胀 |
| 跨视图私有导入 | 静态 grep 检出 **31 处** `from '@/views/...'` 跨页直引 | 规范禁止的“借用另一页内部路径”在缺乏机械检查时大规模发生 |
| 双向页面耦合实例 | `Bots` → `Jobs/{components,schemas}` 且 `Jobs/UnifiedQueuePanel.vue` → `Bots/overview-navigation`；`SpecDetail/index.vue` → `Bots/components/DeliveryPanel.vue` 且 `HomeWiki`/`Jobs` → `SpecDetail/{components,schemas}` | 已形成页面间网状依赖，局部修改牵一发而动全身 |
| 实际状态与校验栈 | `@pinia/colada`（Server State 缓存/失效/WS resync）+ `Pinia`（独立 `stores/bot-draft.ts` 隔离草稿）+ `zod`；**未使用 `vue-hooks-plus`** | 真实复杂工程已自发突破原 `useRequest` 规范，验证了 Server/Client 状态分离的必要性 |
| ESLint 边界规则 | `eslint.config.mjs` 与 Starter 完全一致（13 行，零边界规则） | 架构约束完全依赖人工自律，无法阻断漂移 |

---

## 3. GitHub 与 Google 高质量前端架构与 DDD 范式调研

调研综合了 Google 内部及 Angular 生态、GitHub 高星标杆架构方法论以及大型 Vue 3 开源工程的共性演进规律。

### 3.1 六大代表性架构横向对标

| 维度 | Google / Angular Modulith (`google3` / Nx / Sheriff) | Feature-Sliced Design (FSD v2) | Bulletproof Architecture (Feature-Driven) | GitLab Vue Modular Monolith | Hoppscotch / Directus (大型 Vue 3 标杆) | YSS 当前前端架构（规范层） |
| --- | --- | --- | --- | --- | --- | --- |
| **核心组织单位** | 垂直业务域（Bounded Context）× 水平类型库（`feature`/`ui`/`data`/`util`） | 严格六层（`app`/`pages`/`widgets`/`features`/`entities`/`shared`）→ Slice → Segment | `app/` + `features/<domain>/` + `components/` + `lib/` | 顶层按领域分包的单体（`shared` / `features` / `entrypoints`） | Hoppscotch：pnpm Monorepo 分内核/数据/UI；Directus：模块化 SPA + 顺序 Hydration | 两极结构：扁平共享层 + 页面三目录 `views/<Page>/{components,hooks,schemas}` |
| **依赖方向规则** | 严格单向，同层领域原则上隔离，通过 Public API 或显式共享域通信 | 严格自上而下，禁止同层 Slice 互引，强制只经 `index.ts` 导入 | 单向（`app` → `features` → `shared`），禁止跨 feature 直接耦合 | `entrypoints` 不可被引用；`shared` 禁引 `features` | Workspace 包边界天然单向（UI 依赖 Data，内核与 UI 解耦） | 文档约定“共享不反引页面、页间不互引”，**无中间业务域层** |
| **边界强制机制** | **强机械门禁**：Bazel `BUILD visibility` / Nx ESLint tags / Sheriff | **强机械门禁**：`eslint-plugin-boundaries` / `eslint-plugin-fsd-lint` | 推荐 ESLint `import/no-restricted-paths` | **强机械门禁**：`dependency-cruiser` 纳入 CI 与本地检查 | Workspace 协议 + TypeScript Project References | **无默认机械门禁**（Starter ESLint 13 行，仅理论说明） |
| **DDD 落地形态** | 战略 DDD（限界上下文切分）+ Facade/Signal 只读暴露（`asReadonly()`） | 领域实体（`entities`）与用户意图（`features`）分离，偏务实 | 轻量垂直切片，按需封装业务 hook 与 API 适配 | 领域模块自治，强调防共享层被业务污染 | 独立 `data` 包用 Zod 定义契约与模式，平台能力通过 Kernel 抽象 | `CONTEXT.md` 词汇表 + `codebase-design` 深度模块，**代码层无显式领域模型层** |
| **Server / Client 状态分离** | Signals（细粒度派生 `computed`）+ `rxResource` / Store 隔离副作用 | 放入 Slice 的 `model/` 与 `api/`，通常搭配 TanStack Query | 强推 React Query 管理服务端缓存，客户端状态极小化 | Apollo Client / Pinia 分治服务端与本地状态 | Pinia 分阶段 Hydration（用户→权限→字段→数据） | 规范锚定 `useRequest`；实战 `yss-cli/ui` 已自发采用 `@pinia/colada` + 独立 Draft Pinia |
| **运行态韧性与设计还原** | 侧重架构与性能预算，较少绑定具体设计交接证据链 | 仅关注目录与依赖结构，不覆盖加载竞态、无障碍与设计还原 | 覆盖基础错误边界与测试，缺少精细异步竞态与回执归属规范 | 有完善设计系统（Pajamas），工程流程较重 | 强产品定制，非通用工程规范模板 | **极强**：加载/竞态/取消/回执/草稿保护/无障碍/三类证据还原闭环 |
| **AI Agent 友好度** | 高（清晰边界 + 报错可自愈），但重型 Nx/Bazel 配置对小项目过重 | 中高（结构确定，但 `widgets/features/entities` 分类边界易令 Agent 犹豫） | 高（Feature 内聚度高，上下文局部性好） | 高（静态依赖图清晰），受 Rails 历史包袱限制 | 高（Monorepo 职责极清晰） | **中高**：技能文档与局部性极强，但缺少机械边界导致 Agent 容易写穿页面边界 |

### 3.2 业界高质量前端 DDD 的五项核心共识

综合 Google、GitLab、FSD、Vue/Pinia 生态及“AI-Ready Codebase”最新工程实践，前端落地的 DDD 已经形成了高度一致的**务实共识**：

1. **做“战略 DDD + 轻量战术建模”，拒绝“Java-in-TypeScript”反模式**：前端不直接管理数据库事务与强一致性锁，照搬后端的 Mutable OOP 聚合根类、深继承树、Repository/Factory/UnitOfWork 样板会带来严重的过度设计与 Vue 响应式代理冲突（`Proxy` 包裹类实例私有字段/原型链的经典陷阱）。前端真正高价值的 DDD 是：
   * **限界上下文（Bounded Context）与通用语言（Ubiquitous Language）**：对齐业务词汇（YSS 的 `CONTEXT.md` 已具备极佳基础），用业务域而非纯技术类型组织中大型代码。
   * **反腐层（Anti-Corruption Layer, ACL）**：在网络边界用运行时校验（Zod/Valibot）解析不可信 DTO，再通过纯函数 Mapper 转为贴合前端消费语义的只读领域模型，隔绝后端命名变更与脏数据。
   * **函数式领域建模（Functional Domain Modeling）**：用 TypeScript 不可变接口、**Branded Types（品牌类型，如 `SpecId` / `ProjectId`）**、**Discriminated Unions（可辨识联合，消灭布尔标志位组合爆炸）**和纯规则函数表达领域不变量，实现“非法状态不可表达（Make Illegal States Unrepresentable）”。
2. **明确分离“领域模型层”与“应用交互层”**：
   * 当多个页面都需要渲染或操作同一个业务对象（如 `Spec`、`Bot`、`Job`、`Customer`）时，仅靠 `views/` 和全局 `services/` 会陷入两难：放在某个页面里会导致跨页耦合，堆进全局 `services/` 会形成无边界大泥球。
   * FSD 与 Angular Modulith 的共同解法是引入中间层：**稳定的领域概念与规则归 `domains/`（或 `entities/`），跨页复用的交互动作/复合区块归 `features/`，页面路由仅做装配**。
3. **Server State 与 Client/Draft State 必须物理隔离**：
   * Google Signals 最佳实践与 Vue 生态（`@pinia/colada` / `@tanstack/vue-query`）一致指出：远程服务端快照（需缓存、去重、失效、WS 同步、后台刷新）与本地交互/编辑草稿（绝不能被后台刷新覆盖）属于两类本质不同的状态。
   * `yss-cli/ui/src/stores/bot-draft.ts` 的设计（独立 Draft Store 与 `@pinia/colada` 缓存失效和 WS `resync` 严格隔离）正是这一共识的绝佳本土验证。
4. **“文档规范”必须配“机械化边界门禁”，尤其在 AI Agent 时代**：
   * Google 的 `BUILD visibility`、GitLab 的 `dependency-cruiser`、Angular 的 `Sheriff` 以及 AI-Ready Codebase 实践反复证明：**靠人记的目录规则在 5 万行以上或高密度 AI 编码下必将腐化**。
   * 对 AI Coding Agent 而言，一条明确的 ESLint 报错（如 `Forbidden cross-view import: extract shared logic to src/domains/ or src/features/`）比 500 字架构文档更有效，能形成“编写 → 静态检查阻断 → Agent 自动重构归位”的自愈闭环。
5. **深度模块（Deep Modules）与高局部性（Co-location）优于过度切碎**：
   * 这与 YSS 已引入的 `codebase-design` 技能完全同源：每个领域或特性通过窄小的 Public API（`index.ts`）暴露高杠杆能力，隐藏内部实现；避免为了追求分层形式而造出一堆仅做一层透传的浅模块（Pass-through Wrapper）。

---

## 4. YSS 前端架构的优劣势深度分析

### 4.1 必须坚守的五大核心优势

在后续任何架构升级中，以下五项已验证优势必须作为**不可回退的底线**保留：

1. **极克制的起步成本与“拒绝空壳平台”纪律**：Starter 仅含 6 个运行依赖，不预装微前端、通用 CRUD DSL、重型表单引擎或大而全权限壳，避免小项目陷入过度工程化。
2. **业界领先的“运行态工程韧性”规范**：`yss-frontend-loading`、`engineering.md` 和 `openapi.md` 对 `AbortSignal` 真实传输中断 vs `cancel()` 结果抛弃、竞态版本号校验、写入回执归属与未知终态防盲目重试、表格刷新旧行保护与禁用行动作、弹层 top layer / 焦点回退、`prefers-reduced-motion` 等细节的定义深度，是绝大多数前端架构指南完全缺失的实战护城河。
3. **完整的“规格 → 设计/原型 → 工程实现 → 三类证据验收”闭环**：通过 `yss-design-ui`、`prototype-review`、`yss-frontend-application`、`DESIGN.md` 与 `modern-web-guidance` 串起端到端交付，明确以“工程检查 + 同条件浏览器视觉对比 + 关键交互”三类证据判断还原完成。
4. **原生 AI-Ready 的资产与认知体系**：`AGENTS.md` 入口 + 渐进式披露技能 + `CONTEXT.md` 权威业务词汇表 + `codebase-design`（Deep Module / Seam / Adapter），为引入前端 DDD 提供了现成的语言基础与治理框架。
5. **无历史债务的现代 Web 平台基线**：统一面向 Vue 3.5、ESM、Vite 8、Tailwind 4、Reka UI 与 Google Baseline Widely Available，不背负 Vue 2 / Tailwind 3 / CJS 兼容包袱。

### 4.2 亟待补齐的六大劣势与演进痛点

| 编号 | 架构劣势 / 痛点 | 内部实证依据 | 对标缺失与长期风险 |
| --- | --- | --- | --- |
| **G1** | **中间业务域层断层，跨页面横向耦合失控** | `yss-cli/ui/src` 实测存在 **31 处**跨 `views/*` 私有目录互引；`Bots ↔ Jobs`、`SpecDetail ↔ Bots` 已形成双向循环依赖 | 两极结构（`views` + `shared`）在多页共享同一实体或复合业务区块时无合法落脚点，最终击穿页面封装边界 |
| **G2** | **扁平 `services/` 桶腐化与职责混杂** | `yss-cli/ui/src/services/` 平铺 30 个文件；`workbench-bots.ts` 达 **1,407 行**，混杂跨仓相对路径协议引用、DTO、业务规则、HTTP 请求与中文 UI 展示标签 | 后端契约变更直接冲击全站 UI；业务规则与网络传输耦合，无法脱离网络层独立单测 |
| **G3** | **复杂页面与交互工作流缺少编排层，滋生上帝组件** | `Bots/index.vue`（2,854 行）、`SpecClausesPanel.vue`（1,834 行）、`PiSettingsPanel.vue`（1,492 行）、`BotTraceDialog.vue`（1,456 行） | 缺少明确的应用用例（Use Case / Action）与复杂交互状态机规范，组件同时承担布局、多路并发状态、草稿同步与业务规则 |
| **G4** | **规范层与实战层的状态管理“剪刀差”** | 规范默认 `vue-hooks-plus/useRequest` 并维护私有 `2.4.3.patch`；实战 `yss-cli/ui` 采用 `@pinia/colada` + 独立 `Pinia Draft Store`，且 `useSpecDetailWorkbench.ts` 出现 `useQuery` 与手写 `AbortController`/`shallowRef` 混用 | 新项目遵循规范无法获得跨组件缓存与失效能力；复杂项目自行引入 `@pinia/colada` 却缺少统一接入模板与规范背书，状态所有者容易分裂 |
| **G5** | **架构边界仅靠文档自律，缺少机械化静态门禁** | Starter 与 `yss-cli/ui` 的 `eslint.config.mjs` 均仅 13 行，无任何跨目录/跨层导入限制 | 在多人协作与 AI Agent 高频改码下，文档规则会被静默绕过，重构成本随代码量指数级上升 |
| **G6** | **领域建模止步于词汇文档，未贯通至 TS 代码层** | `bundle-profile.json` 默认安装集未含 `domain-modeling`；`workbench-model.ts` 等大量模型仍用裸 `string` ID 与多布尔旗标并存（如 `dirty`/`saving`/`stalled`/`conflict`） | `CONTEXT.md` 的业务术语与前端代码模型脱节；非法状态组合依赖大量防御性 `if` 判断，难以编译期消除 |

---

## 5. 目标架构蓝图：YSS 渐进式务实前端 DDD

为同时守住“小工程零样板起步”与“中大型工程可长期演进”，建议将 YSS 前端架构升级为**两档平滑演进模型（Dual-Tier Evolution）**：

* **Tier 1（轻量页面模式，保留为新工程默认起点）**：沿用现有 Starter 与页面三目录（`views/<Page>/{components,hooks,schemas}`），仅增加零额外依赖的 ESLint 跨视图禁令，确保 1–6 页应用零架构负担。
* **Tier 2（务实领域模块模式，按需平滑升档）**：当工程命中升档信号（见第 6.1 节）时，在 `views/` 与 `shared/` 之间按需引入 `domains/` 与 `features/` 两个中间层，并激活 Public API 与边界规则；存量页面无需推倒重写，按受影响业务域渐进迁移。

### 5.1 Tier 2 目标分层与单向依赖蓝图

```mermaid
flowchart TD
    APP["app/ 应用装配层<br/>main.ts · Router · Providers · Boot Hydration"]
    VIEWS["views/ 路由页面层<br/>Page/index.vue · 页面私有 components / hooks / schemas"]
    FEATURES["features/ 跨页业务能力层（动词 / 复合交互）<br/>每个能力仅经 index.ts 暴露 Public API"]
    DOMAINS["domains/ 核心业务域层（名词 / 纯 TS 优先）<br/>model · schemas(Zod ACL) · mappers · rules · queries · index.ts"]
    SHARED["shared/ 通用技术底座层（无业务语义）<br/>api(generated/transport) · components/ui · hooks · platform · lib · styles"]

    APP --> VIEWS
    APP --> FEATURES
    APP --> DOMAINS
    APP --> SHARED

    VIEWS --> FEATURES
    VIEWS --> DOMAINS
    VIEWS --> SHARED

    FEATURES --> DOMAINS
    FEATURES --> SHARED

    DOMAINS --> SHARED
```

### 5.2 各层职责、公开接口与硬性禁令

| 层级 | 核心职责与定位 | 内部推荐组织 | Public API 与硬性依赖规则 |
| --- | --- | --- | --- |
| **`app/`** | 应用启动、Router 装配、全局 Pinia/Colada 插件、按序 Boot Hydration（会话→权限→全局目录） | `router/`、`providers/`、`hydrate.ts`、`App.vue` | 最高层，**禁止任何其他层反向导入 `app/`** |
| **`views/`** | 路由级薄装配页、URL 查询参数编解码、页面独享的布局与局部编排 | `<Page>/{index.vue, components/, hooks/, schemas/}` | **严禁跨 `views/<A>` 与 `views/<B>` 任何直接导入**；超过 1 页复用必须下沉至 `features/` 或 `domains/` |
| **`features/`** | 跨页面复用的用户意图、写操作用例与复合业务 UI 区块（如 `pi-install-wizard`、`delivery-review`、`source-viewer`） | `<feature>/{ui/, hooks/, use-cases/, index.ts}` | 只允许经 `features/<name>/index.ts` 导入；同层 Feature 原则上不直接互引（需要协作时通过 `views/` 组合或下沉 `domains/`） |
| **`domains/`** | 对应 `CONTEXT.md` 的核心业务责任区与领域对象（如 `spec`、`project`、`bot`、`job`） | `<domain>/{model.ts, schemas.ts, mappers.ts, rules.ts, queries.ts, index.ts}` | **零 Vue 组件依赖（纯 TS + 可选 Query 键/选项定义）**；只允许依赖 `shared/` 与经明确声明的只读共享域核心类型；对外仅暴露 `index.ts` |
| **`shared/`** | 完全脱离具体业务的通用能力与基础设施 | `api/{generated,transport.ts}`、`components/ui/`、`hooks/`、`platform/`、`lib/`、`styles/` | 最底层，**严禁反向引用 `domains/`、`features/`、`views/` 或 `app/`** |

### 5.3 明确的非目标与反模式禁令

1. **禁止“Java-in-TypeScript”重型 OOP 领域层**：不编写带 getter/setter/继承树的可变 Entity 类，不强造只有单个实现的 `IXxxRepository` + `XxxRepositoryImpl` + DI 容器；用**纯函数 + 不可变类型 + 窄模块 Seam（`codebase-design`）**替代。
2. **禁止小项目预先创建空 `domains/` 与 `features/` 骨架**：延续 YSS“不预建空平台”原则，未命中升档信号时保持 Tier 1。
3. **禁止在前端复制后端数据库关系模型**：前端 `domains/` 只建模**面向界面任务与业务规则的投影模型（Read/Command Models）**，不替后端维护跨聚合持久化一致性。
4. **禁止把 `domains/` 变成 `services/` 的换皮**：`domains/<name>/rules.ts` 必须是纯函数（无网络、无 DOM、无 Pinia 全局副作用），可直接用 Vitest 毫秒级单测；网络调用封装在 `api/` 或 `queries.ts` 中并通过 ACL 输出领域模型。

---

## 6. 六大优化、增强与提升落地方案

按价值密度与风险收益比划分为 **P0（架构根基）**、**P1（领域深化）**、**P2（平台扩展）** 三个优先级。

### P0-1：确立“两档平滑升档协议”，消除中间层断层

* **优化动作**：修订 `yss-frontend-application/references/project-structure.md`，新增“从 Tier 1（页面模式）升档到 Tier 2（领域模块模式）的触发条件与迁移边界”。
* **明确的客观升档信号（满足任一条即触发局部升档，无需全仓重写）**：
  1. 同一业务组件、校验 Schema 或业务 Hook 被 **≥ 2 个不同 `views/` 页面**消费（立即提取到 `features/<capability>/` 或 `domains/<entity>/`，严禁跨页直引）；
  2. 同一核心业务实体（如 `Spec`、`Bot`、`Order`）在多页共享读取、失效同步或复杂规则计算（立即建立 `domains/<entity>/`）；
  3. 单一扁平 `src/services/<name>.ts` 超过约 400 行或同时混入 DTO 定义、HTTP 传输、业务规则与 UI 文案（按领域拆入 `domains/<entity>/`）。
* **与 `yss-cli/ui` 结合的直观拆解示例**：
  * 将目前被 `SpecDetail`、`HomeWiki`、`Jobs`、`MergeRequests` 4 个视图跨页互引的 Markdown 渲染与源码预览能力，下沉为 `features/document-viewer/`（Public API 导出 `SourcePreview`、`ResourceViewer`、`renderMarkdown`）；
  * 将 `PiInstallWizardDialog` 下沉为 `features/pi-runtime-setup/`；
  * 将 `workbench-model.ts` 与 `workbench-bots.ts`（1,407 行）按 `CONTEXT.md` 边界拆分为 `domains/spec/`、`domains/project/`、`domains/bot/`、`domains/job/`，把跨仓协议导入收敛在各自域的 `acl.ts` 单一出口内。

### P0-2：落地“分层机械边界门禁”，让架构规则可被 AI Agent 自愈

对比业界工具后，建议采用**零负担起步 + 按需增强**的两级静态门禁策略，而不是一开始就引入重型 Nx 或 Bazel：

| 级别 | 适用工程 | 推荐工具 | 零新增依赖？ | 核心守卫能力 |
| --- | --- | --- | --- | --- |
| **Level 1（默认内置 Starter）** | 所有 Tier 1/Tier 2 新工程 | ESLint 内置 `no-restricted-imports`（按 `files` 作用域精准配置） | **是（0 新依赖）** | 1. 禁止 `src/views/*` 跨视图导入其他视图私有目录（如 `@/views/Other/**`）<br>2. 禁止 `src/shared/**`、`src/components/ui/**`、`src/services/**` 反向导入 `src/views/**` |
| **Level 2（中大型 Tier 2 按需接入）** | 视图 ≥ 8 个或多人/多 Agent 并行演进的工程（如 `yss-cli/ui`） | `eslint-plugin-boundaries` 或 `@softarc/sheriff-core`（备选 `dependency-cruiser`） | 否（1 个 devDependency） | 1. 强控五层单向依赖矩阵（`app → views → features → domains → shared`）<br>2. 强制 Public API（禁止绕过 `index.ts` 深导内部文件）<br>3. 结合 `tsc`/Vite alias 精准解析与循环依赖检测 |

* **AI-Ready 增强**：在 Tier 2 复杂域或大型工程根目录配套精简的目录边界声明（在 `AGENTS.md` 或域级 `README.md` 注明该域的 Public API 与不变量），使 AI Agent 在触发 `pnpm lint` 报错时能立即读懂规则并自动完成合理归位。同时保留 `quality-tooling.md` 中“故意制造违规探针验证规则生效后再恢复”的核验方法。

### P0-3：对齐 Server State 与 Client/Draft State 规范，消除剪刀差

将 `yss-cli/ui` 已经在生产级复杂度下验证跑通的状态分层模式，沉淀为 YSS 官方双轨推荐：

```mermaid
flowchart LR
    API["Orval 8 生成函数<br/>src/shared/api/generated"] --> ACL["Zod 运行时校验 + ACL 映射<br/>domains/*/schemas.ts & mappers.ts"]
    ACL --> SERVER["Server State 缓存层<br/>@pinia/colada (中大型推荐)<br/>或 useRequest (轻量单页)"]
    WS["WebSocket / 实时事件<br/>仅触发 queryCache.invalidate"] -.失效通知.-> SERVER
    SERVER --> UI["Views / Features UI"]
    CLIENT["Client / Draft State<br/>独立 Pinia Store (如 bot-draft)<br/>与 Server 缓存失效严格隔离"] <--> UI
    URL["URL Search Params<br/>可分享筛选 / 排序 / 页码"] <--> UI
```

* **明确状态四象限归属（写入 `engineering.md` 与 `optional-capabilities.md`）**：
  1. **服务端读状态（Server State）**：需要跨组件/跨页共享缓存、去重、后台刷新、WS 失效同步的中大型工程，**推荐采用 `@pinia/colada`**（与 Vue/Pinia 原生一体、体量轻、`defineQueryOptions` 极易放在 `domains/<name>/queries.ts` 中封装为深度模块）；轻量单页或存量项目继续按需使用 `vue-hooks-plus/useRequest`，并逐步淘汰对 `vue-hooks-plus@2.4.3.patch` 私有补丁的长期依赖。
  2. **编辑草稿与本地交互态（Client / Draft State）**：归页面局部状态或**独立 Pinia Draft Store**，强制遵循 `yss-cli/ui/src/stores/bot-draft.ts` 已验证的隔离原则——仅在 `!dirty && !saving` 时接受服务端水合，绝不被后台刷新或 WS `resync` 静默覆盖。
  3. **导航与可分享筛选态（URL State）**：由 Vue Router Query 承载并经过运行时 schema 校验。
  4. **单组件瞬时 UI 态**：留在组件内部 `ref` / `computed`，遵循 Google Signals/Vue 最佳实践：**对外暴露 `readonly(...)`，派生一律用 `computed`，禁止用 `watch` 做状态镜像拷贝**。

### P1-1：建立“务实函数式前端 DDD 建模”标准管道（ACL + 类型级不变量）

1. **打通 `CONTEXT.md` 到前端代码层**：建议将 `domain-modeling` 纳入 Frontend Profile 的默认（或显式推荐）技能集合，使前端新建 `domains/<name>/` 时直接复用根 `CONTEXT.md` 中的英文标识与稳定词汇，前后端保持同一套通用语言。
2. **固化四段式反腐层（ACL）管道**：在 `openapi.md` 与新增的 `domain-architecture.md` 中给出标准模式：
   * **第 1 段（生成传输层）**：Orval 8 生成原始 HTTP 函数与 `*Dto` / `*Schema`（永不直接进入组件模板）；
   * **第 2 段（运行时契约防线）**：在域边界用 `Zod`（或工程已有 `Valibot`）校验不可信网络响应，字段漂移时在边界快速失败并上报可诊断错误；
   * **第 3 段（纯函数 ACL 映射）**：将后端 `snake_case`、枚举码、字符串时间戳转换为前端语义化、只读的 Domain Model；
   * **第 4 段（类型级不变量）**：
     * 对高混淆风险的业务主键使用 **Branded Types**（如 `SpecId`、`ProjectId`、`BotId`、`JobId`），在编译期杜绝参数传错位；
     * 对异步/编辑/冲突/审批等业务状态使用 **Discriminated Unions** 替代多布尔标志位共存（例如将 `dirty/saving/stalled/conflict` 收敛为 `clean | editing | saving | stalled | conflicted` 显式状态联合，配合 `switch` 穷尽检查）。

### P1-2：治理上帝组件与复杂写流：Use Case 编排与显式状态机

针对 `Bots/index.vue`（2,854 行）和 `SpecClausesPanel.vue`（1,834 行）这类高复杂度页面，在 `yss-frontend-application` 中补充三条可执行的拆分准则（不设僵化行数上限，按职责边界拆）：

1. **`views/<Page>/index.vue` 严守“薄装配层”职责**：只做路由参数读取、顶层布局分栏、子区块组合与上下文提供；不直接编写超过 1 个业务流程的并发提交逻辑。
2. **复杂多步交互与并发写流抽取独立 Use Case / 状态机模块**：
   * 具有明确状态跃迁（如草稿编辑 → 乐观提交 → 503 停滞 → 版本冲突解决 → 强制覆盖/合并）的流程，优先用纯 TypeScript 显式状态转移表（Reducer / Discriminated Union Transition）实现，并在单测中穷举所有状态×事件矩阵（零 DOM 依赖）；
   * 当单个流程包含嵌套并发子状态、超时回退与可视化协同需求时，再按需评估轻量状态机（如 XState v5），不作为全局默认依赖。
3. **禁止在大型业务 Hook 中混写双套请求状态引擎**：如 `useSpecDetailWorkbench.ts` 同时持有 `useQuery` 与手写 `AbortController` + `retryTimer` + `shallowRef`，应统一由 `@pinia/colada` 的 Query Option + 统一的实时失效桥接函数接管，将并发去重与重连恢复收口到单一深度模块。

### P2-1：跨端内核解耦（Platform Seam）与分阶段启动水合（Boot Hydration）

借鉴 **Hoppscotch**（UI 与跨端 Kernel 解耦）与 **Directus**（确定性分阶段 Boot Hydration），针对 YSS 同时服务 Web 应用与桌面工作台（Electron/DSH）的场景：

* **Platform Adapter Seam**：将本地存储、窗口控制、桌面导航、终端通道、剪贴板等宿主相关能力统一抽象到 `src/shared/platform/` 接口后面，业务层（`domains/`、`features/`、`views/`）只依赖抽象接口而不直接判断 `window.__ELECTRON__` 或散落 `desktop-*.ts` 服务，提升 Web 预览、单元测试与桌面宿主之间的可替换性。
* **确定性 Boot Hydration**：对依赖“会话 → 租户/权限 → 全局目录 → 业务视图”的复杂中后台与工作台，在 `src/app/hydrate.ts` 统一编排启动水合状态机（与 `yss-frontend-loading` 的冷启动/深链接规范直接对齐），消除多个组件在 `onMounted` 竞相探测登录态与权限的重复请求。

### P2-2：技能体系轻量化增强（不膨胀 Profile 体积）

不需要新建一整套繁重的“前端 DDD 技能群”，只需做 3 处高杠杆微调：

1. 在 `.agents/skills/yss-frontend-application/references/` 新增一份 **`domain-architecture.md`**（按需加载的参考页），承载 Tier 1→Tier 2 升档标准、五层依赖规则、ESLint 边界配置模板、ACL + 函数式建模范式与 Server/Client 状态分离指南；在 `SKILL.md` 和 `project-structure.md` 增加单行按需索引。
2. 在 `profiles/frontend/.template-source/distribution/bundle-profile.json` 中评估将 `domain-modeling` 纳入默认前端技能集，并在 `codebase-design/references/architecture-audit.md` 中补入前端跨视图耦合与扁平服务膨胀的审计样例。
3. 与 [2026-12-09-frontend-vue3-development-spec.md](../spec/2026-12-09-frontend-vue3-development/2026-12-09-frontend-vue3-development-spec.md) 的后续试点阶段衔接，把 `vue-testing-best-practices` 的行为测试分层与 `domains/` 纯函数单测对齐（Domain 规则与 ACL 走纯 Vitest 毫秒级测试，交互与状态走组件测试，焦点与布局走 Playwright）。

---

## 7. 分阶段演进路线图与待决策事项

### 7.1 渐进式落地路线图

| 阶段 | 核心目标 | 建议交付物 | 验证与验收方法 |
| --- | --- | --- | --- |
| **Phase 1：规范对齐与轻量门禁（低成本高回报）** | 止血跨视图耦合，消除规范—实战状态选型剪刀差 | 1. Starter `eslint.config.mjs` 增加零依赖 `no-restricted-imports`（禁跨视图私有引用、禁共享反引视图）<br>2. 新增 `references/domain-architecture.md` 定义 Tier 1/Tier 2 升档协议、ACL 管道与 Server/Client 状态分离规范<br>3. 更新 `optional-capabilities.md` 与 `engineering.md` 纳入 `@pinia/colada` 推荐路径 | 按 `quality-tooling.md` 探针法实测：合法导入通过 → 故意构造跨视图与共享反引被 `pnpm lint` 精确拒绝 → 恢复后通过；在隔离工程验证 Starter 冻结安装与构建 |
| **Phase 2：真实复杂工程试点（`yss-cli/ui` 局部重构）** | 在 9 万行实战代码中验证 Tier 2 分层与机械门禁的可行性与收益 | 1. 选定 1 个高耦合切面（如 `SpecDetail`/`HomeWiki`/`Jobs` 共用的 `document-viewer` 与 `domains/spec`）抽离试点<br>2. 接入 Level 2 边界检查（`eslint-plugin-boundaries` 或 `Sheriff`）采用“存量 baseline 豁免 + 增量零违规”策略<br>3. 收敛 1 处混合请求状态钩子为标准 Domain Query | 跨视图违规导入数显著下降且新增代码 0 违规；抽离出的 `domains/spec` 规则与 ACL 实现零 DOM 依赖 Vitest 单测覆盖；`typecheck`/`lint`/`build` 与关键浏览器路径回归通过 |
| **Phase 3：全链路沉淀与模板固化** | 形成前后端一体的 YSS 务实 DDD 研发体系 | 1. 汇总试点经验定稿前端架构 ADR 与 Skill 参考<br>2. 同步更新 Frontend Profile Bundle、技能地图与 `yss-cli` 新版 Starter 静态资源<br>3. 联动 `yss-design-ui` 与 `domain-modeling`，形成从 `CONTEXT.md` → Spec → `domains/` 的端到端追踪 | 通过候选 Bundle 新装、存量同步与隔离端到端场景验收（复用 `2026-12-09-frontend-vue3-development-spec` 验收框架） |

### 7.2 待维护所有者确认的关键决策（Open Questions）

以下四项决策影响模板默认边界、依赖路线与工程试点范围，需由维护所有者拍板后进入对应 Spec 或实施授权：

1. **Server State 默认演进路线**：是否将中大型前端工程的官方推荐 Server State 引擎正式明确为 **`@pinia/colada`**（与 `yss-cli/ui` 实战对齐），同时将 `vue-hooks-plus/useRequest` 降级为轻量/存量兼容选项，以逐步摆脱对 `vue-hooks-plus@2.4.3.patch` 的维护？
2. **Starter 内置 ESLint 边界门禁范围**：是否同意在 `frontend-starter/eslint.config.mjs` 中默认内置**零额外依赖的 `no-restricted-imports` 规则**（仅阻断跨 `views/*` 私有目录直引与共享层反向引用 `views/*`），而将 `eslint-plugin-boundaries` / `Sheriff` 保留为 Tier 2 按需接入项？
3. **`domain-modeling` 在 Frontend Profile 中的安装策略**：是否将 `domain-modeling` 纳入 Frontend Profile `project` / `skills` 默认安装集合，以打通 `CONTEXT.md` 业务词汇到前端 `domains/` 的映射？
4. **Tier 2 试点工程选择**：是否指定 `yss-cli/ui` 作为首个局部 Tier 2 架构演进与边界检查（增量零违规 baseline）试点仓库，还是等待下一个新立项的业务前端工程？

---

## 8. 参考依据与限制说明

### 内部依据

* [YSS 前端应用技能](../../.agents/skills/yss-frontend-application/SKILL.md) 及参考：[目录规范](../../.agents/skills/yss-frontend-application/references/project-structure.md)、[工程约定](../../.agents/skills/yss-frontend-application/references/engineering.md)、[OpenAPI 接入](../../.agents/skills/yss-frontend-application/references/openapi.md)、[可选能力](../../.agents/skills/yss-frontend-application/references/optional-capabilities.md)、[工程检查](../../.agents/skills/yss-frontend-application/references/quality-tooling.md)、[来源与适配](../../.agents/skills/yss-frontend-application/references/source-adaptation.md)
* [YSS 前端加载与过渡技能](../../.agents/skills/yss-frontend-loading/SKILL.md)、[Codebase Design](../../.agents/skills/codebase-design/SKILL.md)、[Domain Modeling](../../.agents/skills/domain-modeling/SKILL.md)
* [YSS Frontend Profile Vue 3 研发能力增强规格](../spec/2026-12-09-frontend-vue3-development/2026-12-09-frontend-vue3-development-spec.md)、[Frontend Bundle Profile](../../profiles/frontend/.template-source/distribution/bundle-profile.json)、[Frontend Starter package.json](../../profiles/frontend/.template-spec/templates/frontend-starter/package.json)
* 实战代码库核验样本：`yss-cli/ui/src/`（重点核验 `stores/bot-draft.ts`、`hooks/useSpecDetailWorkbench.ts`、`services/workbench-bots.ts`、`services/workbench-model.ts`、`eslint.config.mjs` 及跨视图导入静态扫描）

### 外部标杆参考

* **Feature-Sliced Design (FSD)**：[feature-sliced.design](https://feature-sliced.design/)（Layers / Slices / Segments、Public API、`eslint-plugin-boundaries` 边界门禁）
* **Google / Angular 大型前端模块化架构**：`google3` BUILD Visibility 思想、[Angular Architects — Enterprise Angular / Strategic DDD & Signals](https://www.angulararchitects.io/)、[Nx Module Boundary Rules](https://nx.dev/)、Softarc **Sheriff**、Google [Modern Web Guidance](https://github.com/GoogleChrome/modern-web-guidance)
* **GitHub 高质量前端与 Vue 3 工程实践**：[bulletproof-react](https://github.com/alan2207/bulletproof-react)（Feature-Driven 垂直切片）、[GitLab Frontend Modular Boundaries (`dependency-cruiser`)](https://docs.gitlab.com/)、[Directus Data Studio Architecture](https://github.com/directus/directus)、[Hoppscotch Monorepo Architecture](https://github.com/hoppscotch/hoppscotch)、[Pinia Colada](https://github.com/posva/pinia-colada)
* **务实函数式领域建模与 AI-Ready 代码库**：*Domain Modeling Made Functional*（Branded Types、Discriminated Unions、ACL）、[jsboundaries / eslint-plugin-boundaries](https://www.jsboundaries.dev/)、Deep Modules（Ousterhout / Matt Pocock）

### 范围与验证限制

* 本次工作为**只读调研与架构分析**，未运行 `yss-cli/ui` 或 Starter 的构建、测试与 lint 命令，也未实际改动任何规范或源码。
* 外部标杆的细节来自公开官方文档与技术社区检索汇总，落地具体依赖工具（如 `@pinia/colada`、`eslint-plugin-boundaries` 或 `Sheriff`）前，仍需按 YSS 规范核对目标工程锁文件、ESLint 10 flat config 兼容性与实际构建结果。
