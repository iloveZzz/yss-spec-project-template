# YSS 前端务实 DDD 架构演进与边界门禁规格

<!-- yss-spec {"schemaVersion":1,"scope":"Frontend Profile 的两档务实 DDD 架构规范、状态分层双轨口径、Starter 零依赖 ESLint 边界门禁与三合一隔离验收","contentStatus":"ready","resources":[{"kind":"supplement","label":"前端 DDD 架构深度调研报告","targetType":"local","target":"docs/discovery/2026-12-10-frontend-ddd-architecture-analysis.md","usage":"reference"}],"questions":[{"id":"OQ-01","title":"Spec 归属与本期交付范围","kind":"decision","impact":"决定本期是否新建独立 Spec 以及是否跨仓纳入 yss-cli/ui 实盘重构","recommendation":"新建独立 Spec，本期聚焦模板规范 + Starter 边界门禁 + 隔离验证，yss-cli/ui 实盘重构留作后续独立阶段","blocking":false,"affectedScope":"范围、FR-01 至 FR-06、AC-01 至 AC-08","status":"resolved","resolution":"用户在当前会话 Q1 选择推荐方案 A：新建独立 Spec，聚焦模板规范、Starter 零依赖边界门禁与隔离验证，yss-cli/ui 试点另立后续阶段","appliedDecisionId":null},{"id":"OQ-02","title":"Server State 官方架构路线与 vue-hooks-plus 定位","kind":"decision","impact":"决定中大型工程服务端缓存状态推荐方案以及 useRequest 与既有补丁的定位","recommendation":"采用分层双轨：中大型/共享缓存场景正式推荐 @pinia/colada + 独立 Pinia Draft Store；vue-hooks-plus/useRequest 收窄为轻量单页或存量兼容选项","blocking":false,"affectedScope":"FR-03、AC-05、AC-06","status":"resolved","resolution":"用户在当前会话 Q2 选择推荐方案 A：分层双轨路线","appliedDecisionId":null},{"id":"OQ-03","title":"Frontend Starter 默认 ESLint 边界门禁强度","kind":"decision","impact":"决定 Starter 是否新增 devDependencies/锁文件改动以及开箱边界拦截能力","recommendation":"Level 1 零新增依赖内置 Starter（ESLint 原生 no-restricted-imports），Level 2（eslint-plugin-boundaries/Sheriff）作为 Tier 2 按需接入模板","blocking":false,"affectedScope":"FR-04、AC-02、AC-03、AC-07","status":"resolved","resolution":"用户在当前会话 Q3 选择推荐方案 A：Level 1 零依赖内置 Starter + Level 2 按需模板","appliedDecisionId":null},{"id":"OQ-04","title":"domain-modeling 在 Frontend Profile 中的分发策略","kind":"decision","impact":"决定是否修改 Frontend project/skills 默认安装技能清单","recommendation":"保持 domain-modeling 为可按需补装技能，在升档 Tier 2 指南中明确触发引流","blocking":false,"affectedScope":"FR-02、FR-05、AC-01、AC-08","status":"resolved","resolution":"用户在当前会话 Q4 选择推荐方案 A：保持按需补装并显式引流","appliedDecisionId":null},{"id":"OQ-05","title":"Tier 2 升档时的共享层目录兼容性","kind":"decision","impact":"决定升档 Tier 2 是否需要搬迁现有共享目录并改配 components.json","recommendation":"采用原位平滑升档：保留 src/{api,components/ui,hooks,lib,styles} 原位作为共享底座层，升档 Tier 2 仅新增 src/domains/ 与 src/features/","blocking":false,"affectedScope":"FR-01、AC-01、AC-04","status":"resolved","resolution":"用户在当前会话 Q5 选择推荐方案 A：原位平滑升档","appliedDecisionId":null},{"id":"OQ-06","title":"Level 1 Starter ESLint 边界规则的导入约定与诚实边界","kind":"decision","impact":"决定页面内部导入写法约定、跨视图拦截范围及已知静态分析局限说明","recommendation":"约定页内相对导入，除路由、App 装配入口及测试文件外禁止导入 @/views/** 及经过 views/ 的相对路径，并阻断 1–2 级跨页相对逃逸；更深层逃逸与动态导入明示交由 Level 2 插件覆盖","blocking":false,"affectedScope":"FR-04、AC-02、AC-03、AC-07","status":"resolved","resolution":"用户在当前会话 Q6 选择推荐方案 A：页内相对导入 + 全局禁非豁免入口导入 @/views/** 与跨页私有路径 + 禁下层反引 views/","appliedDecisionId":null},{"id":"OQ-07","title":"本期隔离验收覆盖深度","kind":"decision","impact":"决定本期验收是否包含最小 Tier 2 运行样板以实证 ACL、类型建模与状态隔离","recommendation":"执行三合一隔离验收：Starter 边界探针 + 最小 Tier 2 运行样板 + 候选 Bundle 分发/同步核对","blocking":false,"affectedScope":"FR-06、AC-02 至 AC-05、AC-08","status":"resolved","resolution":"用户在当前会话 Q7 选择推荐方案 A：三合一隔离验收","appliedDecisionId":null}]} -->

## 背景与目标

YSS Frontend Profile 现有架构以「共享技术底座 + 页面三目录（`views/<Page>/{components,hooks,schemas}`）」为核心，在中小规模应用起步、真实运行态韧性（加载、竞态、取消、回执归属、无障碍）及设计还原闭环上表现扎实。但对 91,790 行实战前端样本 `yss-cli/ui` 及 Google/GitHub 高质量前端架构的调研表明，当应用成长为多视图复杂工程时，现有体系存在三类结构性缺口：[前端 DDD 架构深度调研报告](../../discovery/2026-12-10-frontend-ddd-architecture-analysis.md)

1. **中间业务域层缺失与跨视图耦合**：缺少面向跨页复用与领域规则的中间层，导致实战工程出现 31 处跨 `views/*` 私有目录直引（含双向循环依赖）、扁平 `services/` 膨胀及巨型页面 SFC。
2. **规范与实战的状态管理剪刀差**：现行规范仍默认指向 `vue-hooks-plus/useRequest`（并维护私有 `2.4.3.patch`），而复杂工程已自然演进为 `@pinia/colada`（服务端缓存与失效）配合独立 Pinia Draft Store（草稿严格隔离）和 Zod 运行时校验，规范尚未吸收并统一口径。
3. **边界约束停留在文档自律**：Starter 默认 `eslint.config.mjs` 仅 13 行基础规则，零边界门禁，多人协作与 AI Agent 高频改码下极易写穿页面和层次边界。

本规格与 [YSS Frontend Profile Vue 3 研发能力增强规格](../2026-12-09-frontend-vue3-development/2026-12-09-frontend-vue3-development-spec.md) 正交互补：前者补齐 Vue 测试、Router、Pinia 专题技能分发，本规格承接其留作后续独立范围的架构与状态演进，在**保留小工程极简起点与 Starter 依赖零膨胀**的前提下，建立 YSS 渐进式务实前端 DDD 架构规范、Starter 零依赖静态边界门禁与双轨状态分层口径，并通过隔离环境的三合一验收验证可运行性。

## 需求与验收

### FR-01 两档前端架构与原位平滑升档

Frontend 工程架构采用**两档平滑演进模型（Tier 1 → Tier 2）**，小工程不预建空域或空特性目录：

- **Tier 1（轻量页面模式，新工程默认）**：沿用现行 [项目与页面目录规范](../../../.agents/skills/yss-frontend-application/references/project-structure.md)，保持根 `src/` 下平铺共享层（`api/`、`components/ui/`、`hooks/`、`lib/`、`services/`、`styles/`）与 `views/<Page>/{index.vue, components/, hooks/, schemas/}`（含业务分组 `views/<Group>/<Page>/`）。
- **升档触发条件**：当工程出现以下任一客观信号时，对受影响业务范围局部升档至 Tier 2，不要求全站一次性重构：
  1. 同一业务组件、校验定义或业务 Hook 被 **≥ 2 个不同 `views/` 页面**消费；
  2. 同一核心业务实体在多页面共享读取、缓存失效同步或存在非平凡跨页业务规则；
  3. 单一扁平 `src/services/<name>.ts` 职责混杂（同时耦合传输协议、DTO、业务规则与 UI 展示标签）或持续膨胀影响维护。
- **Tier 2（原位务实领域模块模式）**：
  - **原位兼容**：既有共享目录 `src/{api,components/ui,hooks,lib,styles}` 保留原位作为共享底座层，不要求迁入 `src/shared/`，不改配 `components.json` 与既有样式别名。
  - **新增两层与既有目录归属**：
    - `src/domains/<domain>/`：核心业务域层（名词，如 `spec`、`order`），承载领域模型、运行时契约防线、ACL 映射、纯规则与 Query 封装。
    - `src/features/<feature>/`：跨页业务能力层（动词/能力，如 `document-viewer`、`pi-runtime-setup`），承载跨页复用的用户意图、写操作用例与复合业务区块。
    - `src/stores/`：跨页客户端与草稿状态层（独立 Pinia Store 可置于特性内部或 `src/stores/`），**依赖权限与 `features/` 同级**——可依赖 `domains/` 与原位共享底座层，严禁反向导入 `views/`，严禁被 `domains/` 或共享底座层反向导入。
    - 过渡期 `src/services/`：存量工程收敛过渡层，严禁反向导入 `views/` 与 `features/`；新增领域逻辑不再继续堆入扁平 `services/`，且禁止存量 `services/` 与已迁出的 `domains/` 形成双向循环依赖。
  - **单向依赖方向与 Public API**：严格遵循 **应用装配（`main.ts`、`App.vue`、`router/`）→ `views/` → `features/` · `stores/` → `domains/` → 原位共享底座层（`api/`、`components/ui/`、`hooks/`、`lib/`、`styles/`）** 单向依赖。每个 `domains/<name>/` 与 `features/<name>/` 通过根目录 `index.ts` 暴露唯一 Public API，禁止外部深导其内部实现文件。
  - **同层隔离规则**：
    - `views/` 同层严禁互引；
    - `features/` 同层原则上不直接互引（需协同编排时由 `views/` 组合或将稳定概念下沉至 `domains/`）；
    - `domains/` 同层原则上保持隔离，确需跨领域引用稳定核心类型（如 `ProjectId`）时，仅允许经目标域 `index.ts` 无环单向引用（禁止循环依赖与深导内部文件）。
  - **深度模块与反模式禁令**：遵循 `codebase-design` 深度模块原则，禁止为凑分层编写无业务逻辑的透传包装层；禁止在 `domains/` 中引入可变 OOP 聚合根类、继承层级或重型 DI 容器；禁止把前端 `domains/` 做成后端数据库物理表镜像。

```mermaid
flowchart TD
    APP["应用装配层<br/>main.ts · App.vue · router/"]
    VIEWS["views/ 路由页面层<br/>Page/{index.vue, components, hooks, schemas}"]
    FEATURES["features/ 跨页能力层 &amp; stores/ 客户端状态层（Tier 2 按需）<br/>features 仅经 index.ts 暴露 Public API"]
    DOMAINS["domains/ 核心业务域层（Tier 2 按需，纯 TS 优先）<br/>model · schemas(ACL) · mappers · rules · queries · index.ts<br/>（存量 services/ 作为过渡层渐进收敛，禁止与 domains/ 循环互引）"]
    BASE["原位共享底座层（Tier 1/2 共用，不改 components.json）<br/>api/ · components/ui/ · hooks/ · lib/ · styles/"]

    APP --> VIEWS
    APP --> FEATURES
    APP --> DOMAINS
    APP --> BASE

    VIEWS --> FEATURES
    VIEWS --> DOMAINS
    VIEWS --> BASE

    FEATURES --> DOMAINS
    FEATURES --> BASE

    DOMAINS --> BASE
```

**共享验收**　[AC-04](#fr-02-务实函数式领域建模与反腐层acl管道)。

#### 验收条件

| 验收编号 | 对应需求 | 前提与操作 | 可观察结果及不变项 | 验收方式 |
| --- | --- | --- | --- | --- |
| AC-01 升级判断依据 | FR-01、FR-05 | 审阅更新后的 `SKILL.md`、`project-structure.md`、`domain-architecture.md`、`profiles/frontend/AGENTS.md` 及分发入口 `.template-source/distribution/entries/frontend-{project,skills}-AGENTS.md`，检查 Tier 1→Tier 2 升档说明、目录归属及技能清单。 | 三项客观升档信号、原位目录结构（`src/{api,components/ui,hooks,lib,styles}` 不搬迁、`components.json` 不变）、`stores/` 与过渡期 `services/` 归属、五层单向依赖、Public API、`domains/` 同层无环单向引用及禁止 OOP 重型类反模式均有清晰一致表述；两种分发入口均包含新架构指引；`domain-modeling` 仍位于可按需补装清单且有明确升档引流入口。 | 实测 |

### FR-02 务实函数式领域建模与反腐层（ACL）管道

Tier 2 的 `src/domains/<domain>/` 必须与界面框架解耦（**零 Vue 组件依赖**），以纯 TypeScript 函数式建模承接业务语义与契约防线：

- **标准四段数据管道**：
  1. **生成传输层**：沿用 OpenAPI 3 + Orval 8（`src/api/generated/` + `src/api/transport.ts`），原始 DTO 永不直接穿透到组件模板或编辑草稿；
  2. **运行时契约防线**：在领域边界（`domains/<name>/schemas.ts`）使用工程选定的运行时校验器（如 Zod 或 Valibot）解析不可信网络输入；字段缺失、类型漂移或未知关键枚举在边界快速失败并保留可诊断错误，不得静默强转或吞错；
  3. **纯函数 ACL 映射**：在 `domains/<name>/mappers.ts` 中将后端命名、编码和原始字符串转换为贴合前端任务的只读领域模型，隔绝后端字段重命名对 UI 的涟漪冲击；
  4. **类型级不变量与纯规则**：在 `domains/<name>/model.ts` 与 `rules.ts` 中，对易混淆业务主键推荐使用 **Branded Types**（如 `SpecId`、`ProjectId`），对异步/编辑/冲突/审批等多互斥状态使用 **Discriminated Unions** 替代多布尔标志位组合；纯业务规则与状态转移函数不得依赖 DOM、网络或 Pinia 全局副作用，须支持零 DOM 环境的纯单元测试。
- **词汇对齐与 `domain-modeling` 引流**：新建或扩展 `domains/<name>/` 时，优先复用项目根 `CONTEXT.md` 中的稳定英文标识与业务词汇。`domain-modeling` 保持为 Frontend Profile 的**可按需补装技能**（不纳入默认安装清单）；规范文档在「升档 Tier 2」「多域共用同名概念」「术语或责任边界存在歧义」三种场景下显式指引按需补装并使用 `domain-modeling`。

#### 验收条件

| 验收编号 | 对应需求 | 前提与操作 | 可观察结果及不变项 | 验收方式 |
| --- | --- | --- | --- | --- |
| AC-04 分层兼容与迁移 | FR-02、FR-01 | 在临时隔离 Tier 2 样板中保持 Starter 原有 `components.json` 与共享目录原位不变，仅新增 `src/domains/<entity>/`（含 Zod schema、ACL mapper、Branded ID、Discriminated Union 状态与纯规则函数）与 `src/features/`（均通过 `index.ts` 导出）；分别输入合法响应与缺必填字段/非法枚举的脏响应，使用 `@ts-expect-error`（或负向类型探针并恢复）断言裸 `string` 不可传入 Branded ID 参数，并运行纯 Vitest 单测与 `vue-tsc`。 | 原 `components.json` 无需任何修改即可完成类型检查与构建；合法响应映射为只读领域模型，脏响应在 Zod ACL 边界显式抛错/拒绝且不进入 UI 模型；裸 `string` 传入 Branded ID 参数被 TypeScript 编译期拒绝；纯领域规则与状态转移在零 DOM 环境下 Vitest 测试通过。**不变项**：样板引入的 `@pinia/colada`、`zod`、`vitest` 仅安装在临时隔离目录，模板仓与 Starter 的 `package.json` / `pnpm-lock.yaml` 零改动。 | 实测 |

### FR-03 Server State 与 Client/Draft State 分层双轨规范

规范正式确立状态四象限归属与服务端状态双轨选型，消除现行文档与复杂实战工程的口径分歧：

- **Server State 双轨选型**：
  - **中大型工程 / 跨组件共享缓存 / 实时失效同步场景**：正式确立 **`@pinia/colada`** 为 YSS 推荐的 Server State 引擎，通过 `domains/<name>/queries.ts` 封装 `defineQueryOptions` / query key 工厂，由单一缓存所有者管理去重、后台刷新与失效（WebSocket / 实时事件只触发对应 query key 失效，不直接改写用户草稿）。`@tanstack/vue-query` 保留为按需备选，不得与 `@pinia/colada` 或 `useRequest` 叠加。
  - **轻量单页 / 无需共享缓存 / 存量工程**：继续允许使用 `vue-hooks-plus/useRequest` 或工程既有请求管理器；保留随附的 `vue-hooks-plus@2.4.3.patch` 供存量工程兼容，但不再要求新工程默认采用 `vue-hooks-plus` 及其补丁。
  - **单一所有者铁律**：同一数据读取路径严禁叠加两套异步状态引擎（不得在同一读取流中混用 `@pinia/colada` 与 `useRequest`，也不得同时维护一套手写 `AbortController` + `shallowRef` 副本状态机）。
- **Client / Draft State 物理隔离与语义状态守卫**：
  - 涉及未保存编辑、表单草稿、乐观提交或断线重连保护的场景，草稿状态归页面局部状态或**独立 Pinia Draft Store**（如 `src/stores/<name>-draft.ts`），按**实体 ID 分键隔离**（切换另一实体不串稿），并在登出或切换租户时与服务端查询缓存一并清理。
  - **水合与写入保护规则**：推荐按 FR-02 使用 **Discriminated Union** 表达草稿生命周期（如 `clean | editing | saving | failed | conflicted`；存量工程可等价以 `!dirty && !saving` 守卫实现）：
    1. 仅当草稿处于**干净已同步态**（`clean`）时，允许服务端刷新或重连响应自动水合更新本地内容与基准版本；
    2. 当草稿处于**编辑未保存态**（`editing`）、**提交中**（`saving`）或**失败/冲突待处理态**（`failed` / `conflicted`）时，后台刷新、缓存失效或实时重连事件**绝不得覆盖**用户草稿内容（可更新服务端最新快照以提示版本冲突，但本地编辑内容与状态保持不变）；
    3. **提交中保护**：进入 `saving` 后立即阻止重复提交，未确认服务端终态前不得静默清空草稿；
    4. **失败与冲突恢复**：保存失败退回 `failed` / `editing` 态，保留用户输入与明确重试入口且继续受水合隔离保护；若在编辑或提交期间检测到服务端版本推进（`conflicted`），仅在用户显式选择放弃本地草稿（接受服务端最新版）或显式解决冲突并重新保存成功后，才允许回到 `clean` 态。
- **URL State 与组件局部态**：可分享或刷新需恢复的筛选/排序/页码归 URL（读取经运行时校验）；单组件瞬时 UI 态留在组件内部 `ref`/`computed`，对外只读暴露（`readonly`），派生一律用 `computed`，禁止用 `watch` 做状态镜像拷贝。
- **上帝组件治理准则**：`views/<Page>/index.vue` 定位为薄装配层，复杂并发写流与多步交互状态跃迁抽离为独立 Use Case 或纯 TS 显式状态机模块，不为机械行数阈值拆碎，而按状态与职责边界拆分。

**共享验收**　[AC-06](#fr-05-技能文档体系整合与分发边界保持)。

#### 验收条件

| 验收编号 | 对应需求 | 前提与操作 | 可观察结果及不变项 | 验收方式 |
| --- | --- | --- | --- | --- |
| AC-05 分层样板边界验证 | FR-03 | 在 AC-04 的最小 Tier 2 样板中接入 `@pinia/colada` 管理实体查询缓存与按实体 ID 分键的独立 Pinia Draft Store（推荐以 Discriminated Union 建模草稿态）。依次执行：① 加载实体 A（`v1`），草稿处于 `clean` 并水合为 `v1`；<br>② 编辑实体 A 进入 `editing`（未保存），期间后台缓存失效/模拟 WS 事件拉回 `v2`；<br>③ 发起保存进入 `saving`，在途再次收到后台拉回 `v3` 且此时点击重复提交；<br>④ 让该次保存明确失败进入 `failed` 态，再触发一次后台回刷；<br>⑤ 切换到实体 B 编辑并观察实体 A 草稿；<br>⑥ 回到实体 A，分别验证两条恢复分支（分支 1：显式放弃本地草稿接受服务端最新版；分支 2：显式解决冲突后重新保存成功）使草稿回到 `clean`，再触发下一次服务端回刷。 | 步骤 ②、③、④ 期间查询缓存虽已更新，但实体 A 的未保存草稿文本全程未被后台刷新覆盖，且步骤 ③ 阻止重复提交、步骤 ④ 保留输入与重试入口；<br>步骤 ⑤ 实体 A 与实体 B 草稿按 ID 独立互不串稿；<br>步骤 ⑥ 仅在显式放弃或解决冲突保存成功后回到 `clean` 态，且随后的新回刷可正常水合；查询层与草稿层各自职责单一，无双套异步状态引擎叠加。 | 实测 |

### FR-04 分级静态边界门禁（Starter Level 1 零依赖 + Tier 2 Level 2 模板）

架构边界必须具备可被 CI 与 AI Agent 立即感知的静态检查，按工程复杂度分级实施：

- **Level 1（默认内置 Frontend Starter，零新增依赖）**：
  - 更新 `profiles/frontend/.template-spec/templates/frontend-starter/eslint.config.mjs`，仅使用 ESLint 10 内置 `no-restricted-imports` 规则（不新增任何 `package.json` 依赖，不改动 `pnpm-lock.yaml`）：
    1. **页内相对导入约定**：同一页面目录内（`views/<Page>/**` 或 `views/<Group>/<Page>/**`）的私有引用统一使用相对路径（如 `./components/...`、`../hooks/...`、`../../schemas/...`）；
    2. **全局禁止非豁免文件导入 `@/views/**` 及经过 `views/` 段的相对路径**：除应用路由装配入口（`src/App.vue`、`src/router/**`）及测试文件（如 `**/*.{test,spec}.{ts,tsx,js,mjs}`、`tests/**`）外，其余所有源码文件（统一覆盖 `src/views/**`、`src/features/**`、`src/stores/**`、`src/domains/**` 及原位共享底座层 `src/{api,components,hooks,lib,services}/**`）均禁止导入 `@/views/**` 以及任何包含 `views/` 段的相对路径（如 `../views/**`、`**/views/**`、`**/views`）；
    3. **阻断同级及邻近跨页相对路径逃逸**：在 `src/views/**`（排除测试文件）中，同时阻断 1 级与 2 级跨页私有目录及页面入口的相对导入模式：`../*/{components,hooks,schemas}/**`、`../*/index.vue`、`../../*/{components,hooks,schemas}/**`、`../../*/index.vue`（嵌套页内如 `components/sub/Foo.vue` 导入 `../../hooks/usePage.ts` 因 `..` 与 `hooks` 间无额外页面目录段，不受误伤）。
  - **诚实声明 Level 1 覆盖边界**：文档与配置注释必须明确说明 Level 1 基于静态导入路径文本匹配，**不覆盖**跨业务分组的 3 级及以上相对路径逃逸（如 `../../../OtherGroup/OtherPage/...`）、页面私有子目录内再嵌套同名 `components/` 目录的极端写法、动态变量导入、URL 编码绕过与符号链接；不能把 Level 1 通过表述为完整模块依赖图已验证。
- **Level 2（Tier 2 中大型工程按需接入模板）**：
  - 在架构参考文档中提供完整的 Level 2 边界工具接入指引（`eslint-plugin-boundaries` 或 `@softarc/sheriff-core`，并沿用 `quality-tooling.md` 的别名/动态导入/依赖环核验方法），支持五层单向依赖矩阵校验与强制 Public API（禁止绕过 `index.ts` 深导）。
  - 为存量工程升档明确提供「存量违规基线豁免 + 增量零违规」渐进迁移策略，避免一刀切阻断存量迭代。

#### 验收条件

| 验收编号 | 对应需求 | 前提与操作 | 可观察结果及不变项 | 验收方式 |
| --- | --- | --- | --- | --- |
| AC-02 隔离生成基础工程 | FR-04 | 从候选 Bundle 在隔离目录生成或复制 Frontend Starter，核对 `package.json` 与 `pnpm-lock.yaml` 差异；在以下合法路径下执行冻结安装、`pnpm lint`、`pnpm typecheck` 与 `pnpm build`：① 页内相对导入（如 `./components/` 及嵌套分组页 `src/views/Customers/Detail/components/Sub.vue` 导入 `../../hooks/useDetail.ts`）；<br>② `src/App.vue` 与 `src/router/**` 导入 `@/views/Home/index.vue`；<br>③ 测试文件（如 `src/views/Home/__tests__/Home.spec.ts`）导入 `@/views/Home/index.vue`；<br>④ 视图导入 `@/components/ui/button`。 | `package.json` 依赖与 `pnpm-lock.yaml` 与改造前保持字节级一致（零新增依赖）；全部四类合法导入路径下 `lint`、`typecheck` 与 `build` 均零错误通过，无误伤。 | 实测 |
| AC-03 违规导入与依赖检查 | FR-04 | 在 AC-02 的隔离 Starter 中依次写入三类违规探针：① 在 `src/views/OrderDetail/index.vue` 中分别测试导入 `@/views/Home/index.vue` 与 `../Home/components/Card.vue`（及在 `src/views/OrderDetail/components/Pane.vue` 中测试导入 `../../Home/hooks/useHome.ts`）；<br>② 在 `src/lib/utils.ts` 中测试导入 `@/views/Home/index.vue` 与真实相对路径 `../views/Home/index.vue`（或在 `src/components/ui/button/Button.vue` 导入 `../../../views/Home/index.vue`）；<br>③ 在 `src/features/doc-viewer/index.ts` 或 `src/stores/draft.ts` 中测试导入 `@/views/Home/index.vue` 与 `../views/Home/index.vue`。每写入一类即运行 `pnpm lint`，随后彻底恢复探针文件再重跑 `pnpm lint`。 | 全部违规探针均导致 `pnpm lint` 以 `no-restricted-imports` 对应边界提示非零退出（非语法或模块缺失错误）；恢复探针后 `pnpm lint` 重新以退出码 0 通过，原文件内容完整无残留。 | 实测 |
| AC-07 架构适用范围 | FR-04、FR-05 | 检查 `domain-architecture.md`、`quality-tooling.md` 与 Starter `eslint.config.mjs` 注释中的边界声明及 Level 2 指引。 | 明确注明 Level 1 仅覆盖静态导入字面量路径，不覆盖跨分组 3 级及以上相对逃逸、页内嵌套同名子目录、动态变量导入、URL 编码绕过与符号链接；提供 Level 2（`eslint-plugin-boundaries` / `Sheriff`）按需配置说明与存量增量零违规基线策略，未将 Level 1 包装为完整依赖图校验。 | 实测 |

### FR-05 技能文档体系整合与分发边界保持

- 在 `.agents/skills/yss-frontend-application/references/` 新增 **`domain-architecture.md`** 作为按需加载参考，系统承载 FR-01 至 FR-04 的两档目录树、升档信号、ACL 四段管道示例、函数式类型建模范式、Server/Client 状态分离模式与 Level 2 边界配置模板。
- 同步更新以下受管文档与入口，确保同一能力与状态选型口径完全一致，并按模板仓库规则同步相关宿主副本（如 `.workbuddy/skills/` 等受管镜像）：
  - `.agents/skills/yss-frontend-application/SKILL.md`
  - `.agents/skills/yss-frontend-application/references/project-structure.md`
  - `.agents/skills/yss-frontend-application/references/engineering.md`
  - `.agents/skills/yss-frontend-application/references/optional-capabilities.md`
  - `.agents/skills/yss-frontend-application/references/openapi.md`
  - `.agents/skills/yss-frontend-application/references/integration-design.md`
  - `.agents/skills/yss-frontend-application/references/quality-tooling.md`
  - `profiles/frontend/AGENTS.md`
  - `.template-source/distribution/entries/frontend-project-AGENTS.md`
  - `.template-source/distribution/entries/frontend-skills-AGENTS.md`
- **分发边界不变项**：不新增独立的前端 DDD 顶层技能；不修改 `bundle-profile.json` 中 Frontend `project`/`skills` 的默认安装技能集合（`domain-modeling` 保持按需补装）；不改动 Spec Profile 与 Backend Profile 的分发基线；不改变 `yss-cli/src/scaffold/frontend.rs` 的必需文件校验清单。

**共享验收**　[AC-01](#fr-01-两档前端架构与原位平滑升档)，[AC-07](#fr-04-分级静态边界门禁starter-level-1-零依赖--tier-2-level-2-模板)，[AC-08](#fr-06-三合一隔离验收与试点边界)。

#### 验收条件

| 验收编号 | 对应需求 | 前提与操作 | 可观察结果及不变项 | 验收方式 |
| --- | --- | --- | --- | --- |
| AC-06 跨文档约定一致 | FR-05、FR-03 | 交叉核对 `yss-frontend-application` 的 `SKILL.md`、`engineering.md`、`optional-capabilities.md`、`openapi.md`、`integration-design.md`、`domain-architecture.md` 与随附补丁目录。 | 六份文档对 `@pinia/colada`（中大型/共享缓存推荐）、`vue-hooks-plus/useRequest`（轻量/存量兼容）与 `@tanstack/vue-query`（按需备选、不叠加）的分工口径完全一致，消除原 `openapi.md`、`integration-design.md` 中“`useRequest` 为唯一异步状态所有者”及 `optional-capabilities.md` 中“TanStack Query 暂不默认引入：它会与现有 useRequest 职责重叠”的过时冲突表述；存量 `assets/patches/vue-hooks-plus@2.4.3.patch` 及 `VUE-HOOKS-PLUS-LICENSE.txt` 完好保留。 | 实测 |

### FR-06 三合一隔离验收与试点边界

首期使用由模板更新产出的候选 Bundle，在隔离目录完成三项互为补充的客观验证，并将验证环境、命令、数据边界与观察结果完整记录：

1. **Starter 零依赖边界探针验证**：核对 Starter 依赖与锁文件未变，按 `quality-tooling.md` 的探针法在隔离副本中依次验证合法导入通过、跨视图与反向导入探针被 `pnpm lint` 精准拒绝、清理探针后 `lint`/`typecheck`/`build` 全通过。
2. **最小 Tier 2 运行样板验证**：在临时隔离工程（不污染 Starter 资产与主仓代码）按 Tier 2 原位结构搭建 1 个代表业务域（含 Zod ACL、Branded ID、Discriminated Union、纯 Vitest 规则单测）及 1 个「实体查询缓存（`@pinia/colada`）+ 独立 Pinia Draft Store」并发回刷/失败/冲突隔离场景，验证架构范式在当前 Vue 3.5 / TypeScript 5.9 / Vite 8 基线下真实编译并行为通过。
3. **候选 Bundle 分发、脚手架渲染与既有工程同步核对**：验证 Frontend `project`/`skills` 新装与存量同步后新参考、新入口与新 Starter 配置可正确落地，候选 Bundle 的 `scaffold frontend` 产物完整且用户自有文件与既有冲突策略不受破坏。

真实工程试点（如 `yss-cli/ui` 局部切面抽离与增量零违规接入）明确保留在后续独立阶段推进。

#### 验收条件

| 验收编号 | 对应需求 | 前提与操作 | 可观察结果及不变项 | 验收方式 |
| --- | --- | --- | --- | --- |
| AC-08 新装与同步 | FR-06、FR-05 | 使用候选 Bundle 在隔离目录分别执行：① Frontend `project` / `skills` 新装与从本次增强前版本同步（预置 1 个用户自有文件与 1 个内容冲突样本）；<br>② `scaffold frontend`（或核对 Starter 渲染树）；<br>③ 核对 Spec 与 Backend Profile 清单。 | 新装与同步均能读取 `domain-architecture.md` 及更新后的参考文件与根目录 `AGENTS.md`，宿主副本同步一致；用户自有文件保留，冲突样本按既有策略处理；`scaffold frontend` 产物自带新版 `eslint.config.mjs` 且 `yss-cli/src/scaffold/frontend.rs` 必需文件清单无需改动；Frontend 默认技能清单、Spec Profile 及 Backend Profile 分发基线均未发生计划外变更。 | 实测 |

## 业务范围与约束

### 范围与使用场景

| 使用者和场景 | 本期应能完成的动作 |
| --- | --- |
| 启动中小型前端应用或维护存量页面的开发者 | 继续沿用 Tier 1 页面三目录极简起步；Starter 开箱具备零依赖 ESLint 边界防线，在写出跨视图私有引用或下层反引视图时立即获得 lint 报错。 |
| 面临多页共享实体、复杂校验或服务端缓存同步的中大型前端开发者 / AI Agent | 依据明确升档信号，原位平滑升档至 Tier 2（新增 `src/domains/` 与 `src/features/`），按标准四段 ACL 管道、函数式领域建模和 `@pinia/colada` + 独立 Draft Store 分层组织代码，并按需接入 Level 2 边界插件与 `domain-modeling` 技能。 |
| 维护 Frontend Profile 与 CLI Bundle 的模板维护者 | 在不破坏现有 Starter 依赖锁、不改动默认技能安装清单、不扰动 Spec/Backend Profile 的前提下，更新规范参考、分发入口与 Starter ESLint 配置，并在隔离目录完成探针、Tier 2 样板与 Bundle 同步验收。 |

#### 明确非目标与延期范围

- **不在本期范围**：`yss-cli/ui` 真实代码库的局部重构与增量零违规试点（留作后续独立研发阶段）；跨端 `shared/platform` 宿主抽象与 `app/hydrate.ts` 启动水合工程化改造；向 Starter 预装 `@pinia/colada`、`zod`、`eslint-plugin-boundaries` 或 `Sheriff`；强制搬迁现有共享目录至 `src/shared/`；照搬后端 OOP 聚合根类、深继承树或重型 DI/Repository 样板（Java-in-TypeScript 反模式）。
- **延续既有边界**：本规格为模板与前端工程规范规格，无新业务产品 UI，不强制制作高保真视觉原型；不引入统一发布门禁、提交钩子或包装脚本。

### 已确认的取舍

| 编号 | 澄清轮次与用户答复 | 采用结果 |
| --- | --- | --- |
| **OQ-01** | 第 1 轮 Q1 选定推荐方案 A。 | 新建独立 Spec，聚焦模板规范、Starter 零依赖边界门禁与隔离验证；`yss-cli/ui` 实盘重构试点另立后续阶段。见 FR-01 至 FR-06。 |
| **OQ-02** | 第 1 轮 Q2 选定推荐方案 A。 | 确立 Server State 分层双轨：中大型/共享缓存场景正式推荐 `@pinia/colada` + 独立 Pinia Draft Store，`vue-hooks-plus/useRequest` 收窄为轻量/存量兼容。见 FR-03、AC-05、AC-06。 |
| **OQ-03** | 第 1 轮 Q3 选定推荐方案 A。 | Starter 默认内置零新增依赖的 Level 1 原生 ESLint 边界规则，Level 2（`eslint-plugin-boundaries`/`Sheriff`）作为 Tier 2 按需模板。见 FR-04、AC-02、AC-03、AC-07。 |
| **OQ-04** | 第 1 轮 Q4 选定推荐方案 A。 | `domain-modeling` 保持为 Frontend 可按需补装技能，在升档 Tier 2 指南中显式触发引流。见 FR-02、FR-05、AC-01、AC-08。 |
| **OQ-05** | 第 2 轮 Q5 选定推荐方案 A。 | Tier 2 采用原位平滑升档，保留 `src/{api,components/ui,hooks,lib,styles}` 原位及原 `components.json`，仅按需新增 `src/domains/` 与 `src/features/`。见 FR-01、AC-01、AC-04。 |
| **OQ-06** | 第 2 轮 Q6 选定推荐方案 A。 | 约定页内相对导入，Starter 禁非豁免入口导入 `@/views/**` 与经过 `views/` 的相对路径，并阻断 1–2 级跨页相对逃逸；更深层逃逸与动态导入明示由 Level 2 覆盖。见 FR-04、AC-02、AC-03、AC-07。 |
| **OQ-07** | 第 2 轮 Q7 选定推荐方案 A。 | 采用三合一隔离验收（Starter 探针 + 最小 Tier 2 运行样板 + 候选 Bundle 分发/同步核对）。见 FR-06、AC-02 至 AC-05、AC-08。 |

### 采用依据

| 材料 | 采用范围 |
| --- | --- |
| [YSS 前端 DDD 架构深度调研与演进分析报告](../../discovery/2026-12-10-frontend-ddd-architecture-analysis.md) | 2026-12-10 调研基线，包含 Google/GitHub 标杆对标与 `yss-cli/ui`（91,790 行、31 处跨视图直引、1,407 行单服务与 2,854 行单页面）一手度量。 |
| [YSS Frontend Profile Vue 3 研发能力增强规格](../2026-12-09-frontend-vue3-development/2026-12-09-frontend-vue3-development-spec.md) | 2026-12-09 同系列前序规格，明确本规格与其正交边界及隔离验收模式。 |
| [Frontend Starter 配置](../../../profiles/frontend/.template-spec/templates/frontend-starter/package.json) 与 [ESLint 配置](../../../profiles/frontend/.template-spec/templates/frontend-starter/eslint.config.mjs) | 核对当前 Starter 6 运行依赖、ESLint 10 flat config、`@/*` 别名及零依赖改造可行性。 |
| [前端应用技能](../../../.agents/skills/yss-frontend-application/SKILL.md) 及参考文件 | 核对现行目录规范、状态约定、OpenAPI/Orval 管道与边界检查探针方法。 |
| [Frontend Profile 清单](../../../profiles/frontend/.template-source/distribution/bundle-profile.json) 与 [技能地图](../../../profiles/frontend/.template-spec/agents/profile-skills.md) | 核对 `domain-modeling` 按需补装现状、受管分发入口清单与分发不变项。 |
