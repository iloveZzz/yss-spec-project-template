# CLI Profile 技能地图

工程可选择 `spec`、`backend`、`frontend`、`test`、`deploy`、`maintain` 或 `review` 作为主 Profile。`project` 与 `skills` 是安装模式；同一 Profile 在两种模式下默认安装相同技能。Profile 选择影响预装内容，不代替用户授权，也不阻止承接已有能力能够完成的明确请求。

Spec、Backend、Frontend 默认分别为 24、47、25 项。测试工程默认 5 项，部署、运行维护各默认 3 项，代码审查（`review`）工程默认 8 项。各工程入口均可直接问用法，明确研发请求由现有专业技能承接；后续根据实际任务中反复出现的能力缺口调整预装，不按技能数量判断完整程度。本地图供需要了解能力组成或衔接时阅读，普通任务直接选用相关技能，不要求全量加载。

## 同名入口如何选择

先看目标工程，再看任务。按需打开目标根的 `.agents/skills/<名称>/SKILL.md` 及适用的调用策略。宿主有时仅显示名称和位置。工程实际安装与本表不同，以核实过的内容为准。被停用或仅限显式调用的入口不能借个人同名版本自动启动。

| 用户目标 | 共享入口 | Backend 专有入口 |
| --- | --- | --- |
| 组织交付 | `implement` 协调单仓或跨仓研发。明确要求拆票时用 `to-tickets` 区分业务票和工程票 | `implement` 落实后端行为。明确要求或完整交付确需拆分时用 `to-tickets` 组织工程任务 |
| 设计与分析 | 按需分析业务。技术与战术设计限显式请求 | `yss-analyze-business` 限显式请求，技术或战术设计可随适用任务选择 |
| 验证假设 | `yss-prototype-logic` 验证业务规则和状态 | 同名技能用最小技术试验验证算法、接口或状态模型 |

已安装、宿主已发现、允许自动选择、本次实际采用分别核实。工程可能只借用另一项技能的 `references/` 文件，查清收据归属后按实际入口选择。已绑定的来源缺失、被限制或内容变化时，回到原助手核对，保留原选择直到明确采用。正文可读时仍需另查工程模板和脚本的版本与可用性。需要排查时由 `yss-help` 接续。

## 存量研发问题从哪里进入

- 跨页复用、读缓存和轮询从 `yss-frontend-application`、`codebase-design` 看现有分层、调用者和状态所有者。保留能承载的结构，已选 Tier 2 走公开入口。等待与失败找 `yss-frontend-loading`，表单沿用已选栈。
- 追查撤权、超时重放或生成差异时，前端应用、后端技术设计、应用层、OpenAPI 和审查技能按需读取 `.template-spec/agents/operation-contract.md`。从同一操作追到当前可见字段、回执和生产调用。
- 模块扩展、事务与后台任务由技术设计、领域与应用技能按需读取 `.template-spec/agents/backend-architecture-profiles.md`。后端测试与代码审查分别说明结构证据、隔离模拟和真实运行边界。参考随相应技能提供，只咨询时不安装或迁移。

## 技能改名

| 旧称 | 现用 ID | 可复制的中文提示词 |
| --- | --- | --- |
| `setup-matt-pocock-skills` | `setup-yss-harness` | `$setup-yss-harness 按当前工程核实并配置 Issue tracker、triage 标签表和最小文档导航，保留已有配置。`（多仓 Home 关系与地图使用 `yss-home-repo`） |
| `handoff` | `yss-deliver-pr-mr` | `$yss-deliver-pr-mr 把我选定的退款规格和交互说明交给目标 MR 的后端负责人，限这两份文件，列出变更、未决项和接收方下一步。` |
| `wayfinder` | `yss-map-decisions` | `$yss-map-decisions 我们想优化退款，目前只确定原路退回。请列出已知决定、开放问题和依赖，暂时说不清的留白。` |
| `yss-product-lifecycle` | `yss-build-spec` | `$yss-build-spec 根据已确认的退款规则，编制业务规格、高保真交互原型和交互说明，标出仍待确定的例外。` |
| `i-have-adhd` | `yss-write-docs` | `$yss-write-docs 把下面的研发记录改成周报，分清已完成、待验证和下一步，保留原始事实。` |
| `yss-stage-decision` | `yss-analyze-business` | `$yss-analyze-business 请根据已有退款需求，梳理角色、允许退款的条件、例外和可观察的验收标准。` |
| `yss-design-system` | `yss-design-ui` | `$yss-design-ui 请根据已确认的退款规则，设计申请页和审核页的操作流程，制作高保真交互原型并说明失败反馈。` |
| `prototype` | `yss-prototype-logic` | `$yss-prototype-logic 请用可重复的状态试验验证退款退回后能否再次提交，覆盖重复操作并记录观察结果。` |

旧版工程以实际启用的名称为准。表中的 `$技能名` 是 Codex 的显式调用写法。旧工程曾手动补装某个入口时，升级后用 `yss skills list --root <工程> --json` 核对新名。仍需该能力且新名尚未安装时，可用 `yss skills ensure <新ID> --root <工程>` 补装。补装成功后，`diagnostics` 仍可能列出旧名的 `retired` 记录。用新名的 `installed` 状态和目标宿主的菜单确认当前入口。

**规格查阅与来源同步。** 旧版 `yss-spec-progress` 已退役。按原文、需求与验收及 Playbook 查证，分歧只在原会话澄清。可选保存同步由 `setup-yss-harness` 按授权迁移，不再上报阶段或保存问题。

**退役后按产物选路。** 现版 Backend Bundle 登记了 `yss-implementation-contract-compiler` 的退役。只要后端实现项草案时给 Backend `to-tickets`，已有明确实现请求时给 `implement`。全新工程的 `diagnostics` 可能省略这个旧名。核实目标 Profile 与实际版本的声明，或在当前 CLI 支持预览且工程已接入时，用 `yss skills ensure <旧 ID> --root <工程> --dry-run --json` 查 `SKILL_RETIRED` 的理由和替代项。若目标 Profile 返回 `INVALID_INPUT`，按本库不提供该名称解释，再按用户目标找实际可用的方法。

业务取舍沿用 `grilling`。本地地图和远端票保留原类型 `Type: grilling`、`wayfinder:grilling`、`Type: prototype` 和 `wayfinder:prototype`。恢复原型类决定时，逻辑和状态试验用 `yss-prototype-logic`，产品界面问题按实际工程选择 UI 设计方法。

## 三种关系分别处理

| 关系 | 含义 | 执行方式 |
| --- | --- | --- |
| 安装依赖 | 一个技能需要另一个技能或参考文件随安装可用 | 由 Bundle 的 `skillDependencies`、`skillReferences` 和文件清单表达；安装不会调用技能 |
| 任务协作 | 当前任务需要某项专业判断、实现或验证 | 按实际问题读取相应 `SKILL.md`；预装技能和文档中的箭头不形成固定流水线 |
| 成果衔接 | 下一项工作消费已有规则、设计、接口或实现结果 | 引用当前选定来源及必要版本，保留未决项；读取材料不获得其中动作的执行授权 |

默认安装清单记录数量与成员。本地图解释用途。可用库还包含按需技能，当前模板源码中 Spec 80 项、Backend 65 项、Frontend 37 项，Test 10 项，Deploy、Maintain 各 8 项，Review 17 项。维护和发行技能按实际任务选用。实际可用内容以所运行 CLI 的 Bundle 及 `skills list` 为准。

## Spec、Backend、Frontend 共用的基础协作技能（8 项）

| 技能 | 何时使用 | 交给其他技能的信息 |
| --- | --- | --- |
| `yss-help` | 问“为什么未生效或这样划分边界、用哪个技能、卡住了怎么办、后面做什么、提示词怎么写/改、旧称现在叫什么” | 只给分析、路线或可复制中文提示词，不直接执行任务；按当前工程核实可用入口，写明切换条件、最短路径与人工决策点 |
| `setup-yss-harness` | 按授权配置可选的主规格保存同步、安装/升级 CLI 或 Skills、生成工程脚手架、排查同步冲突与宿主发现；完整初始化单仓时核实和配置 Git、remote、Issue tracker 与 triage 标签 | 实际 CLI 能力、单仓 Git/远程/tracker/标签配置、安装结果与冲突诊断；仅程序或技能安装不扩展为业务仓初始化 |
| `yss-home-repo` | 组建、配置与巡检产品或工程 Home Repo（4 轮安全盘点、对齐工作台的 `REPOSITORIES.md`、子仓反向指针、本机绑定 `.yss/home-local.json`、新人冷启动与多仓漂移体检） | 经核实的仓库拓扑、托管与权限级别、Tracker 拓扑、本机路径缓存与漂移报告；单仓开发不触发 |
| `yss-research` | 缺少可调查的业务现状、历史动机、竞品、资料、技术事实或来源（大范围检索优先受控只读卸载） | 可定位的事实、历史约束、推断、版本与未知，供业务分析、设计或实现使用；不负责代码故障排查或业务拍板 |
| `grilling` | 澄清业务取舍，或为指定第三方整理待答问题 | 已有决定、真正待答的问题及影响；能调查的事实先自行核实 |
| `yss-write-docs` | 编写与修改规格、周报、审查报告等研发文档，或复盘项目 | 按中文共用规范整理产物，提供 PR/MR 和复盘的共用方法 |
| `pr` | 根据已有改动、验证记录或正文起草或修订 PR/MR 描述 | 可直接使用的正文草稿，采用目标仓可读模板并标明证据缺口 |
| `yss-deliver-pr-mr` | 用户明确要求通过 PR/MR 交付选定材料 | 真实文件变更、来源、验证、未完成项及接收方下一动作；普通成果引用不自动调用 |

`implement` 与 `to-tickets` 也在 Spec、Backend 和 Frontend 中默认提供。其共享入口与 Backend 专有覆盖的职责分别见下文。

## Spec：默认 24 项

Spec 在共用 8 项之外预装以下 16 项，覆盖事实与规则分析、产品设计、规格表达、明确研发、Spec 自动推进与 Agent 会话复盘。

准备 Spec 交接要点和提示词用 `yss-build-spec`。明确要求通过 PR/MR 交付选定规格、原型及交互说明时，用 `yss-deliver-pr-mr` 形成真实文件变更并按授权完成交付。

| 技能 | 职责与衔接条件 |
| --- | --- |
| `retro` | 按用户明确请求复盘当前或指定 Agent 会话，从可读证据核实发现，按实际影响提出可复验的改进 |
| `yss-build-spec` | 编制业务规格、产品原型和交互说明。完整 Spec 成稿后默认审查正文和验收，实质修订按影响范围复查。单独要求审查时只读检查，其他局部任务可直接使用对应技能 |
| `yss-analyze-business` | 校准原问题并分析业务规则、责任、权限、状态与反例边界，分流已锁定规则、冲突反例、待 `grilling` 拍板的决策前沿与待查事实；高风险多轮分析可做独立只读复核 |
| `domain-modeling` | 统一业务词汇、关系、边界与关键决定，为规则和原型提供一致含义；不据此生成生产库表 |
| `yss-design-ui` | 根据本次选定规则设计产品 UI、交互和高保真原型；具体业务逻辑试验可使用 `yss-prototype-logic` |
| `yss-a2ui-prototype` | 用 A2UI 1.0 消息动态组合 Vue 3 与 shadcn-vue 高保真交互原型，验证结构变化、数据绑定和用户动作 |
| `yss-openui-prototype` | 指定 OpenUI 或要求组合可复用业务组件时，制作独立交互原型、保留现场改稿或另建旧版复现工程 |
| `yss-prototype-logic` | 用代表输入验证业务行为、状态和异常组合；试验结果不自动成为生产实现 |
| `prototype-review` | 对照实际规格与原型复核承诺行为、适用视觉和可访问性；结论用于修订本次范围 |
| `yss-map-decisions` | 显式为跨会话的大型工作从模糊目标起图，梳理已有决定、未知与依赖，暂时问不清的保留为空白 |
| `to-spec` | 仅显式调用时，综合已确认讨论与设计为主 Spec 业务规格正文；复用决定不重访谈，不依赖原型时审查通过即可 `ready` 并确认后交 `implement`，确需补原型时保持草稿并明示欠项 |
| `to-tickets` | 仅明确要求拆票时使用；业务拆分保留规则与验收，明确工程拆分按实际仓库组织可验收增量，不凭 Profile 改变任务范围 |
| `triage` | 仅显式请求时，分析反馈、Issue 或作为请求入口的外部 PR；只读分析不更新远程状态 |
| `llm-wiki` | 仅显式请求时创建、查询、摄取、巡检和维护有来源的知识库，按授权保存研究成果。查询保护知识文件，QMD 派生状态按选定工具工作区授权维护。 |
| `implement` | 按明确开发、修复或规格实现请求核实工程上下文，完成单仓/跨仓研发与结果整合；只读分析、规格确认和准备交接不触发实现 |
| `yss-spec-autopilot` | 仅显式调用时，基于已确认 Spec 自治推进实现、独立自动验收、有界故障检修与原验收证据核对，默认推进至 PR/MR 创建（可按指定止于本地验收或继续跟进 CI/合并）；不替业务拍板，不越权外发 |

Spec 以业务规格为核心交付，按任务需要附高保真交互原型及交互说明，可共用文件；需要原型时按 UI/纯展示/无 UI 选择适用形式，不依赖原型的纯规格确认后即可进入实现。业务票不是必交付物。“确认 Spec”或“准备交研发”不自动拆票、设计生产 API 或开始实现。普通查询、局部修订及模板维护只完成当前范围。

Spec 可按需补装 `code-review`、`formkit`、`modern-web-guidance` 等工程技能。在开发模式下实时调试 YSS 可视化工作台页面、服务与 AI Bot 时，用 `dev-yss-workbench`。打包或校验 YSS 工作台桌面候选时，可按需使用 `package-yss-desktop`。构建 DeepSeek Harness 桌面候选或查询本机 DSH 版本、插件与产物时，用 `build-dsh`。构建 DSH 插件及校验供插件管理器安装的 `.tgz` 时，用 `build-dsh-plugin`。明确研发请求按已有授权与实际可用能力承接；不得把原型模拟结构当作生产契约，也不因 Profile 标签强制换仓。需要的技能或工具不可用时，说明具体缺口并继续可独立完成的部分。

### 从产品或工程 Home 进入关联仓

Home 是产品目标与关联工程的默认会话入口，默认由 Spec 仓兼任，也支持纯多仓工程 Home（Backend / Frontend 仓同样默认安装 `yss-home-repo`）。组建 Home、维护对齐工作台契约的 `REPOSITORIES.md`、管理 gitignored 本机绑定 `.yss/home-local.json`、配置子仓反向指针、新人冷启动及多仓漂移体检，统一使用 `yss-home-repo`。

所有跨仓任务（`implement`、`yss-research`、`llm-wiki`、`triage`、`code-review`、`diagnosing-bugs`、`yss-deliver-pr-mr`、`retro` 等）进入关联工程前，统一按项目根读取 `.template-spec/agents/home-repo-navigation.md`：按「显式路径 → 本机绑定缓存（须 `git rev-parse` 复核）→ `REPOSITORIES.md` 与有限父目录查找」定位目标，严守 `read-only-ref` 权限边界，并执行同名技能三步防错护栏（先读目标 `AGENTS.md`、核对目标 `.yss/project.json` 与有效 `SKILL.md` 路径、在交付摘要注明跨仓采用技能来源）。改变 shell cwd 不代表宿主重新加载规则；宿主原生发现与多客户端差异见 `setup-yss-harness/references/host-compatibility.md`。首次研发写入及委派写入前，按目标研发工程 `implement/references/repository-scope.md` 的「写入前核对」核实 Git 目标、采用版本与适用确认。测试、审查、部署或维护工程不必为了查地图另装实现技能。

Home 内明确区分**业务规格区**（Spec 型 Home 的 `docs/spec/`、`prototypes/`，保持业务纯净）与**跨仓共享区**（`REPOSITORIES.md`、权威 `CONTEXT.md`、仅限跨多仓系统级决策的 `docs/adr/` 与跨仓 `wiki/`）。Monorepo 无论 Home 安装根是否在子目录均复用 Git 根唯一 `CONTEXT.md`；工程技术方案、单服务 ADR、源码与验证仍留在各自工程仓。仅安装 skills 不创建地图、不把已有工程自动改为 Home，也不启动研发或发布。

## Backend：默认 47 项

Backend 在共用 8 项之外预装以下 39 项。较完整的后端研发由 `implement` 协调；设计、诊断和只读 review 等明确请求可以直接进入对应技能。

| 默认技能 | 职责与衔接条件 |
| --- | --- |
| `implement` | 读取已有需求及实际工程，选择必要设计、实现和验证，负责集成；依赖明确、资源可隔离且宿主允许时才使用并行工作 |
| `yss-technical-design` | 处理架构、方案和详细设计问题，沿用实际 DDD/MVC 工程；只读设计不自动转实现 |
| `database-analysis-docs` | 负责数据库结构审查、设计说明书、只读元信息采集和可审阅 DDL；默认逻辑关联与写入方提供 ID，保留必要主键、非空和唯一性；已有库如实记录，不自动执行 DDL |
| `yss-tactical-design` | 仅在 DDD 任务需要时设计聚合、不变量、行为和 Gateway，再交给相应实现技能；MVC 不补这一层 |
| `codebase-design`、`domain-modeling` | 分别处理模块接口与封装、业务词汇与边界；不重复替代技术设计或既有业务决定 |
| `yss-prototype-logic` | 对技术假设做有限的逻辑或接口试验；不制作产品 UI，不自动把试验代码迁入生产 |
| `to-tickets` | 明确要求后端拆分，或完整交付确需细化时，组织研发实现切片；沿业务行为贯通实际技术层，不先补业务票 |
| `yss-ddd-scaffold-generator`、`yss-layered-mvc-scaffold-generator` | 仅在新工程需要时，依据实际选定架构生成脚手架；共享生成资源不意味着选择 DDD |
| `mvnd` | 使用 Maven Daemon 本地启动或断点调试 Spring Boot，按需要用工程 Maven Wrapper 对照 |
| `yss-config-crypto` | 使用配置组件与 Maven 插件处理既有配置及启动解密故障，调试能力不改变组件生产准入 |
| `alibaba-java-code-style`、`lombok`、`mapstruct` | 分别支撑适用 Java 规范、对象代码生成与模型映射；按本次代码和实际版本选用 |
| `yss-domain`、`yss-application` | DDD 分别实现领域行为与用例编排；MVC 由 `implement → yss-application` 在现有 Service 中处理规则、事务与幂等，按需协作持久化和 Web 技能 |
| `yss-repository`、`yss-mybatis` | 分别处理持久化职责实现、MyBatis 组件用法与兼容性；读取已有模型、Mapper 和实际依赖 |
| `yss-web-controller`、`yss-dto`、`yss-openapi-governance` | 分别实现 Web 边界、统一传输模型、维护实际 API 契约与兼容性；与前端消费的接口保持一致 |
| `yss-validation`、`yss-exception` | 在涉及输入约束、错误码和错误处理时使用，保留业务校验与错误语义 |
| `yss-cache`、`yss-userinfo`、`yss-audit-log` | 分别在缓存一致性、可信用户上下文、审计投递任务中使用；未涉及组件不顺带接入 |
| `yss-distributed-id`、`yss-excel-mvc`、`yss-resilience4j` | 分别处理 ID、Excel 导入导出、熔断限流等实际需求；以组件源码和平台线为依据 |
| `yss-backend-testing` | 普通后端测试与集成验证入口，沿当前行为选择合适验证；组件测试不冒充 HTTP、数据库或端到端验证 |
| `tdd` | 仅在用户明确要求 TDD、测试优先或 red-green-refactor 时使用；默认安装不使普通补测自动进入 TDD |
| `diagnosing-bugs`、`code-review` | 分别诊断具体故障、审查真实候选及相关代码；只读请求不自行修复或启动新开发 |
| `using-git-worktrees`、`resolving-merge-conflicts` | 分别处理确需隔离的并发工作、实际 merge/rebase 冲突；不为普通局部修改自动建工作树 |
| `java-backend-commit`、`git-commit-core` | 在已有提交授权下分别组织 Java 后端提交、执行共享 Git 提交方法；完成实现不自动获得提交授权 |
| `yss-skill-source-index-refresh` | 仅显式要求维护来源索引时使用；作为组件技能的安装依赖，不代表每次组件任务都要刷新索引 |

按需能力包括 `yss-spec-autopilot`、`retro`、`yss-backend-spec-review`、`yss-up-springboot3`、`yss-security-algorithm`、`writing-for-agents`、`maintaining-skills` 等。用户明确要求复盘 Agent 会话时可补装 `retro`，需要显式按已确认 Spec 自动推进实现、验收、检修直至 PR/MR 创建时可补装 `yss-spec-autopilot`。需求差异核验、版本迁移、既有安全组件排查或技能维护命中时再选用相应技能；`yss-security-algorithm` 保持禁止新生产接入的限制。普通工程不默认安装上游插件或执行发行类动作。

## Frontend：默认 25 项

Frontend 在共用 8 项之外预装以下 17 项。测试与质量工具方法由应用技能的参考提供，沿用目标工程工具；无需为了数量对称新增一项测试路由技能。

| 默认技能 | 职责与衔接条件 |
| --- | --- |
| `implement` | 按明确研发请求协调来源、范围、依赖、恢复与结果，前端具体实现交给应用技能；局部修改与只读 review 可直接进入专业技能 |
| `to-tickets` | 明确要求拆票时按意图区分业务票和工程票；工程票沿可观察行为组织，不按组件、hooks 或技术层机械拆分 |
| `prototype-review` | 按规格核对原型的行为、视觉和可访问性，记录前端交接要点 |
| `yss-frontend-application` | 承接选定规格、高保真原型、已有复核结论或 API，用目标工程组件、主题、路由和服务实现已确认的体验并验证 |
| `yss-frontend-scaffold-generator` | 仅在不存在的新目录需要新应用时生成 starter，再由应用技能实现业务；已有工程和只读 review 不生成脚手架 |
| `yss-frontend-loading` | 按真实请求、权限及回执实现或审查冷启动、导航、分区加载、表格刷新、追加和异步写入的用户反馈及恢复 |
| `shadcn-vue` | 随包分发固定版本的官方技能资料，以目标包的配置、官方 registry 和本地源码选用、组合与定制组件 |
| `formkit` | 已选 FormKit 的 Vue 或 Nuxt 表单推荐用独立 `*.form.schema.json` 管理渲染结构，按工程版本接入本地 shadcn-vue 控件、应用校验及写入恢复 |
| `vueuse-functions` | 随包提供 VueUse 官方函数索引及离线参考，按项目版本选择交互、存储、异步任务与计时所需的组合式函数 |
| `modern-web-guidance` | Frontend 和 Review 预装。前端初始化须实际检索并读取指南。前端审查、检查和验证必须按本次改动检索、核对并报告依据和缺口。开发涉及 Web 平台能力时先查对应指南，沿用本地组件栈 |
| `vue-best-practices` | 在 Vue 响应性、状态、数据流、生命周期和组件行为任务中提供判断；纯文案、颜色与间距不触发 |
| `create-adaptable-composable` | 需要独立状态职责或可复用组合式接口时使用；不为普通页面强制抽取 composable |
| `code-review`、`codebase-design`、`diagnosing-bugs` | 分别审查前端候选及关联行为、梳理模块接口深度与接缝可测试性、诊断故障或性能问题；按实际涉及的 Vue 和应用行为选用专业技能，只读审计不自动修改代码 |
| `using-git-worktrees`、`resolving-merge-conflicts` | 分别处理确需隔离的并发工作、实际 Git 冲突；保留已有未提交修改 |

Frontend 有 12 项可按需补装。除下节的专项技能与 OCR 审查技能（`open-code-review-delegate`、`open-code-review`）外，还有 `yss-spec-autopilot`、`yss-design-ui`、`yss-a2ui-prototype`、`yss-openui-prototype`、`yss-prototype-logic`、`domain-modeling` 和 `retro`。用户明确要求复盘 Agent 会话时可补装 `retro`，需要显式按已确认 Spec 自动推进实现、验收、检修直至 PR/MR 创建时可补装 `yss-spec-autopilot`。补装设计技能时，Bundle 同时补齐其声明的原型、复核与研究依赖；安装不等于执行。设计、原型和业务分析技能按实际任务选用，沿用已经确认的设计。

应用技能随包取得原型与前端接续参考，可用已有结论定位设计决定、演示边界与待复验状态。由 `yss-frontend-application` 更新正式页面、只读对照或提供回写证据，`yss-design-ui` 接续已确认的原型修订。涉及异步反馈时用 `yss-frontend-loading`，单独复核原型时用 `prototype-review`。

应用技能负责选择适用工程检查、同条件视觉对比、关键交互和接口验证。模拟数据、生成客户端、构建通过分别说明其实际意义，不能合并声称完成真实联调。

## 测试、部署、运行维护与代码审查

测试、部署、运行维护三类专项工程默认安装 `setup-yss-harness`、`yss-help` 和本职技能。测试工程另含 `prototype-review` 与 `diagnosing-bugs`。代码审查（`review`）工程默认安装 `code-review`、`modern-web-guidance`、`open-code-review-delegate`、`open-code-review`、`yss-home-repo`、`yss-research`、`setup-yss-harness` 和 `yss-help`（`project` 模式另生成 `user-owned` 的 `.opencodereview/rule.json` 初始规则模板，并开放语言/领域规范按需补装）。七类工程均可从自己的目录按需补装下面任一项，保留单个主身份。

| 工程类型 | 本职技能 | 交付结果 |
| --- | --- | --- |
| `test` | `yss-integration-testing`、`prototype-review`、`diagnosing-bugs` | 运行跨仓用例，独立复核原型，定位故障并核实业务终态 |
| `deploy` | `yss-application-deploy` | 经已有通道发布并回读运行版本和业务结果 |
| `maintain` | `yss-service-maintenance` | 核实用户影响并复验授权缓解结果 |
| `review` | `code-review`、`modern-web-guidance`、`open-code-review-delegate`、`open-code-review` | 前端审查必须核对适用的 Web 指南。结合本机 OCR 确定性文件筛选/多语言规则（无 OCR 时优雅降级）输出 YSS 三轴只读审查报告、文件覆盖率与行为影响摘要 |

工作台的测试助手、部署助手与默认只读的代码审查助手可从本次允许的来源使用相同的专业方法。选择角色或安装技能本身不派发任务。

## 跨 Profile 如何衔接

下面描述职责和材料流向；箭头不触发下游执行、外部发布或额外审批。用户可以直接提出其中任一项任务。

```mermaid
flowchart LR
  U[用户当前目标] -->|规格编制与审查、产品设计| S[yss-build-spec]
  U -->|单仓或跨仓研发| I[implement]
  U -->|前端局部修改或审查| F[yss-frontend-application]
  U -->|明确拆票| T[to-tickets]
  S -.选定规格、原型、交互说明.-> I
  S -.选定来源与验收.-> T
  T -.按授权实现工作项.-> I
  I -->|前端实现| F
  I -->|后端实现| B[Backend 专业技能]
  B <-->|实际 API、错误、权限与联调结果| F
  I -.规则缺口与行为差异.-> S
```

| 衔接方向 | 消费哪些信息 | 接收方补充什么 |
| --- | --- | --- |
| Spec → Backend | 业务规则、词汇、权限与状态、验收、选定原型及模拟边界、未决项 | 根据真实工程决定必要技术方案、API、数据模型、实现与验证；不把演示结构直接用于生产 |
| Spec → Frontend | 选定页面、原型与交互版本、已确认的体验、关键状态的可重放场景及原验收 | 在现有技术栈中还原受影响的行为和视觉，记录实测结果、模拟边界和未验证项 |
| Frontend → 产品原型 | 正式页面与原型的采用版本、运行环境、可重放差异、已有决定及原 FR/AC | 在授权内更新已确认需要回写的原型状态和交互说明。涉及规则或验收时由 Spec 一侧同步既有条款并复查 |
| Backend ↔ Frontend | 当前真实 API 契约、参数、返回与错误、权限、分页和兼容性约束 | 对齐请求与响应行为，分别报告模拟、契约检查和实际联调覆盖，不由前端补造后端生产约定 |
| 研发 → Spec | 与原规则或验收的具体差异、来源位置、影响及选项 | 沿用已确认决定；只有新的业务取舍才需要业务方决定，技术等义细化不重新审批 |
| 各工程 → 本次集成负责人 | 实现与验证位置、真实依赖、采用版本及未完成范围 | 核对版本组合和整体 AC，明确剩余事项与实际下一责任人 |
| 集成 → 发布与运行反馈接收人 | 实际源码/制品、配置/迁移、目标环境及业务验收结果 | 沿既有记录接续发布结果、恢复依据、观察对象与时机及反馈入口，分别保留部分成功与未知 |

衔接优先引用已有权威材料及本次选定版本；代码或原型处于未提交工作树时，说明相关路径、状态与观察时间。普通任务在既有说明中保留必要上下文即可，不要求建立交接包或先调用 `yss-deliver-pr-mr`。明确要求通过 PR/MR 交付时才使用该技能，并核对相应动作授权。

有明确接收方、影响结果的待决分支，或用户主动问下一步时，带上已选材料、已定事项、未决问题和接收方动作。以退款例外为例，可以给后端一句：“请读[已选退款规格和原型]，按已定规则分析影响，列出仍取决于退款例外的行为。” 单项任务完成即可收尾。

## 用 Issue 接续 Spec 与工程

Ticket 是工作项，Issue 是承载方式；Local Markdown 可承担相同职责。规格规则、原型与验收沿原来源，工作项保留本次范围、责任、依赖和结果，PR/MR 表达真实文件变化。小任务可以直接实现，业务父票仅在有聚合价值时建立。共有方法见 [Issue 操作](issue-tracker-operations.md)，项目选择仍在 [tracker 配置](issue-tracker.md)；原 `setup-matt-pocock-skills` 已退役并入 `setup-yss-harness`，日常接票无需调用 setup 技能。

| 当前请求 | 承接入口与结果 |
| --- | --- |
| 将选定 Spec 拆成业务票 | Spec 的 to-tickets 组织业务结果、原规则与验收；保存/发布按明确目标及对应授权，不推导生产接口或技术切片 |
| 按 Spec 或 Issue 完成后端研发 | Backend implement 接收来源，在实际工程中按需调用研发 to-tickets；沿原验收报告实现、验证与交付终点 |
| 按 Spec 或 Issue 完成前端研发 | 共享 implement 协调范围与接续，yss-frontend-application 负责实现和验证；需要工程拆分时读取共享 to-tickets 的工程方法，小任务可直接实现 |
| 将选定需求拆成前端工程票 | 共享 to-tickets 的工程分支记录真实仓库、设计/API 版本、验收与依赖；不补造后端契约，不自动发布 Issue 或启动实现 |
| 继续一个跨仓工作项 | 核对真实 Issue、来源、已有改动、PR/MR 与依赖，衔接已有成果；Home 可汇总业务结果，各工程保持自己的实际来源与执行记录 |

父票按原 AC 聚合实际结果，不凭子票全关闭或各仓 MR 合并宣布业务完成。前端 mock、后端单仓验证与真实联调分别报告；认领字段不是锁，仍需协调共享文件与运行资源。已有集中管理方式可以沿用，不为采用 Issues 强制搬票或维护远程/本地双份状态。

收到明确的复杂研发请求时，适用研发入口主动检查独立责任、跨仓依赖和跨会话接续需要，沿共享工程票方法复用或组织最少工作项；目标及对应操作授权齐备时直接维护。业务 `to-tickets` 继续按明确拆票请求使用。跨仓目标由实际人员或接手的 Agent 承担集成责任，允许兼任；环境交付和运行反馈沿共享 [Issue 操作](issue-tracker-operations.md) 接续，已有任务或部署记录可承载，无需为此强制建票。

七类工程的两种安装范围都为 `setup-yss-harness` 提供对应的工单方法与配置。完整新工程无已确认 tracker 且已核实唯一代码托管项目时，由 setup 默认关联该项目的 Issues 并报告；已有 tracker 和集中管理选择优先。CLI 程序安装独立于工程 Git/remote 配置，CLI 的 init/attach/scaffold 本身不创建 Git 仓或托管项目。

配置可定制、方法独立受管；升级保留平台、实例、仓库、root 和历史字段。旧项目的模板与本地配置同时变化时，当前 CLI 会报告冲突，不会自动合并 frontmatter；先按实际差异及有效授权保留现场，采用工具实际支持的处理方式，不声称只合并正文就能解除冲突。未受管同路径文件也不得覆盖。无需新增 CLI 工单命令，现有连接器或经帮助核对的 gh/glab 承担平台操作。

## 用具体请求检查选择是否合理

| 用户请求 | 应选能力 | 不因此扩展的工作 |
| --- | --- | --- |
| 周报写乱了，帮我写一句请 Agent 修订的提示词 | 推荐 `yss-write-docs`，提示词带上已有记录、待验证事项及本周要交付的结果 | 直接要求改稿时就在当前请求中交付修订文本 |
| 根据已有改动和验证结果，给我一段 PR/MR 正文 | Spec、Backend、Frontend 均用 `pr`，按目标仓可读模板和实际材料组织正文 | 草稿在对话交付。通过 PR/MR 交付选定材料用 `yss-deliver-pr-mr`，按实际动作授权执行 |
| 复盘本次 Agent 工作，指出返工原因和下一次怎么改 | 用 `retro` 从当前或指定会话的可读记录中核实建议。Spec 默认安装，Backend 和 Frontend 可用 `yss skills ensure retro --root .` 补装 | 复盘采用只读取证，改进的实际落地按用户授权执行 |
| 只有一个方向，还说不清要决定什么，用哪个技能？ | 已装时推荐显式使用 `yss-map-decisions`，参考该技能的 `references/chart-map.md`。本版中 Spec 默认安装，Backend 可补装，Frontend 可直接用普通建图提示词 | 用户选定后梳理已知、未知及依赖，允许留白 |
| 有两个业务选项，需要我来定 | `grilling` 澄清取舍，复用已经确定的答案 | 可调查的事实先核实 |
| 退款需求有哪些业务规则、例外、验收缺口？ | `yss-analyze-business` 梳理业务行为 | 确需业务方决定的取舍再交给 `grilling` |
| 想看看退款页怎样提交、失败后怎样恢复 | `yss-design-ui` 制作页面和交互原型 | 沿用已有产品规则 |
| 想验证退回后能否再次提交、重复操作会怎样 | `yss-prototype-logic` 用代表输入试验状态与规则 | 界面只辅助观察试验 |
| 同是退款失败恢复，查已有原型、审查前端 MR、按原型改正式页面分别选什么？ | 原型是否兑现规则选 `prototype-review`，候选代码是否引入回归选 `code-review`，正式页面局部修复选 `yss-frontend-application`。在目标宿主可用时给相应写法 | 只问用法时交付提示词。用已选规格中的操作和结果说明怎样核对，未定义的行为列为待定 |
| Spec 工程的 CLI 显示前端应用技能已装，菜单却找不到，怎么提要求？ | 核对工程入口和宿主来源。若仅有 `component-engineering.md` 供设计技能查阅，给能表达前端任务的普通提示词 | 只询问用法时保留参考文件和安装记录 |
| 从一个想法推进规格与原型 | `yss-build-spec` 按当前缺口组织业务分析、规格与产品原型 | 按本次请求确定交付范围 |
| 只审查这份退款规格，看看规则和验收有没有缺口 | `yss-build-spec` 双向核对来源与 FR/AC，按风险检查规则组合，核查验收能否依据明确条件和可观察结果判定 | 在对话报告有依据的发现及待核实项，保留规格原文 |
| 讨论已定，把规则与设计综合成规格 | 显式使用 `to-spec`，复用已定决定落主 Spec 正文并核对规则与验收 | 缺原型时保持草稿并明示欠项，补齐三件套接 `yss-design-ui` 或 `yss-build-spec` |
| 规格要交给后端，帮我写一段接棒提示词 | 发送工程可读时沿用 `yss-build-spec` 的 `references/spec-handoff.md`。写入接收工程能回读的版本和原验收。若采用工作树改稿，带上实际读取日期或文件指纹、关键原句、待定项和下一动作 | 在当前对话交付文本。只有发送方能读原件时，在允许共享的范围内摘述并说明限制。接手前条款已改就指出差异，明确选定的口径仍可用于本次草案 |
| 给新会话写拆票提示，这次要业务票草案或后端实现项 | 按目标核对 `to-tickets`。共享版按请求拆业务票或工程票。要业务票就写明业务行为与原验收。Backend 版以可独立验收的后端实现项交付，逐项关联原验收、实际依赖和待定规则 | 用接收工程能解析的路径，按实际请求写明“只在对话交付”。保存或发布沿用对应动作的授权 |
| 留在 Spec 聊天，按另一个工程的 Backend 拆票方法写一句 | 切 shell 目录只改变命令位置。若用户选定的相邻工作树和文件已核实，可写“请先读 `../refund-backend/AGENTS.md` 和 `../refund-backend/.agents/skills/to-tickets/SKILL.md`，按该工程规则依据退款 AC-REFUND-03 列出后端实现项、对应验收和依赖，只在对话给草案” | 保留已确定条款和待定项。需要通过菜单点名时，核对实际接收聊天的来源与调用方式 |
| 菜单看得到 `to-tickets`，只发普通话会自动用吗？ | 核对有效元数据。以本版 Codex 为例，Spec 与 Frontend 的共享版关闭隐式调用，Backend 版允许按其职责选择。想确保选中某来源时在接收聊天按该宿主规则点名 | 从读取或调用记录判断某次实际采用。安装和启用只说明入口条件 |
| 查某个字段当前含义及来源 | 读取现有资料；确需调查时用 `yss-research` | 不重新访谈、不建决策地图或 wiki |
| 整理发给供应商的待答问题 | `grilling` 的第三方问题方法，复用已知事实 | 不向当前用户逐项索要供应商答案，不自动发送 |
| 设计数据库或从元信息生成说明书 | `database-analysis-docs`，按需结合已有业务资料 | 不查询业务记录、不自动建库或迁移；宿主缺工具时报告限制 |
| 后端为已有行为补集成测试 | `yss-backend-testing`，按需使用 `implement` | 不因预装 `tdd` 而改为测试优先，不自动提交 |
| 修复已有 MVC Service 重复提交 | `implement → yss-application` 的 MVC 分支，按需配合持久化与验证 | 沿用 Service、Repository、Controller，不重新生成工程或新增 Domain/Gateway |
| 按明确规则开发 DDD 聚合 | `yss-domain`，按用例需要协作 `yss-application`、`yss-repository`、`yss-web-controller` | 不索要退役合同或架构登记；真正缺少业务决定时澄清 |
| 排查分页或缓存失效 | `yss-mybatis` 或 `yss-cache`，核对当前组件版本、配置和调用路径 | 不因组件存在就假定代理命中或配置生效，不重生成持久层 |
| 评估或执行 Boot 2→3 迁移 | 按需使用 `yss-up-springboot3`，核对实际依赖、Jakarta、Cloud 与受影响组件 | 不要求 Manifest、Slice 或合同编译器，不外推 Boot 4 兼容 |
| 审查当前未提交改动 | `code-review` 读取完整候选与关联行为 | 不转实现，不漏掉相关未跟踪文件，不覆盖用户修改 |
| 改写“重试卡在处理中，直接调长定时器”，本轮只想查因 | 可发“请沿原操作复现退款重试卡住，核对请求和状态在哪一步停下。定时器作为待查线索，给一次支持或排除该原因的观察。只在对话报告结论和依据” | 交付诊断提示词。改参数、修复和补测由后续任务决定 |
| 另一个会话审查时开始改代码，我下一句该怎么说？ | `yss-help` 给一句能直接发送的只读审查要求，点明审查对象、需报告的发现和已有修改 | 直接对当前任务说“只审查，停下改动”时由原任务纠正。以技能本身为研究对象时交付所问的分析 |
| 它只给了构建通过就说退款页已还原，我下一句该怎么说？ | `yss-help` 给一句纠偏提示，要求在相同条件下打开原型和正式页面，通过隔离模拟对照退款失败和重试。可复用已有证据，注明未验证范围 | 用户只问措辞时在当前对话交付提示词 |
| 刚聊完 `grilling` 或刚落完草稿 Spec，后面做什么？ | `yss-help` 优先依据当前对话（不够再最小只读核查相关材料）给最短路径：如只需综合主规格正文选 `to-spec`，需补原型与交互说明或准备研发交接选 `yss-build-spec`，并标出需用户拍板的确认点与可复制提示词 | 交付路线与提示词后停下，不自动执行下一步；小改动一步收尾，不补加固定流水线 |
| 为什么刚才会话没触发目标技能，或某个功能报错为什么发生？ | 技能未触发、冲突或 YSS 方法边界由 `yss-help` 核实宿主策略/安装状态或正文后解释归因；业务/代码报错则路由至 `diagnosing-bugs` 或 `yss-research` 并给带复现/查证目标的提示词 | 查用法和归因保持只读，不越权修改工程或替代专业技能下场调试 |
| 原型只有失败态静态稿，正式页面可用隔离模拟，怎么交代验收？ | 可发“请用已选静态稿核对失败提示和按钮的可见状态，在正式页面用隔离模拟触发退款失败并实际点击重试，记录结果。静态稿的交互列为待验，依据 AC-REFUND-03 给对话结论，备注是否保留仍待定” | 截图对应视觉观察，构建对应工程检查，模拟操作只覆盖模拟范围 |
| 正式页面打不开，只有规格和一张失败态截图，怎么写一句只读复核？ | 可发“请依据已选规格核对失败态截图能看清的内容，把退款重试等实际交互列为待验，只在对话报告可见结果和证据缺口” | 用实际可读材料写提示。用户限定只读时沿用该范围 |
| 请现在只读复核正式退款页和选定原型的失败恢复是否一致 | 用 `yss-frontend-application` 在可比条件下核对无业务副作用的操作、已有证据或范围内的隔离模拟，报告观察结果、差异和依据 | 在共享或真实业务数据上测试保存、退款等动作，须本次明确授权该动作，并使用适用且获授权的测试环境和数据。证据不足时说明具体待验范围 |
| 按已确认的新版原型更新正式退款页 | 用 `yss-frontend-application` 比较前后采用版本，只实现并复测受影响的页面与状态 | 原型和 Spec 供定位依据，保留已有成果及已确认的其他范围 |
| 把已经确认的正式退款页变化补回原型 | 前端应用技能提供版本与运行证据，`yss-design-ui` 更新原型。涉及规则或验收时由 Spec 一侧的 `yss-build-spec` 同步原条款 | 明确授权修改两侧且涉及跨仓时用 `implement` 协调。只授权一侧时保留另一侧的差异、依据与建议 |
| 同步一下原型 | 从上下文确定要交付的结果。仍有歧义时只问是更新正式前端、把变化回写原型，还是先做只读对照 | 方向明确后按该请求及实际接收工程选择技能 |
| 高保真列表及复核已完成，原型用计时器回放刷新，请在前端工程实现 | `yss-frontend-application` 回看选定设计和已有复核，用项目组件实现布局和交互。`yss-frontend-loading` 用实际请求实现等待、旧行归属、失败重试及焦点 | 沿用认可的视觉和行为，按目标工程规范适配控件与样式。在实际页面验证成功、失败和迟到响应 |
| 表格慢翻页要保留旧行，失败可重试，移动列表刷新保留已读位置 | `yss-frontend-loading` 核对最后成功快照、待请求目标、旧动作权限和阅读位置；`shadcn-vue` 提供 Skeleton 与 Spinner 选型 | 局部反馈不自动加入全局遮罩或依赖 |
| 前端只改一处按钮文案和间距 | `yss-frontend-application` 的局部修改方法 | 不加载 Vue 状态、composable、脚手架或产品设计方法 |
| 在新目录开发前端应用 | 生成 starter 后由应用技能实现页面，通过 `shadcn-vue` 选用 UI 组件；涉及响应性或时间行为时使用相应 Vue 技能 | 不重做已经确认的产品设计，不替后端设计数据库 |
| 查看目标 MR 目前卡在哪 | 回读当前候选和已知阻塞，只报告本次状态 | 审查候选是否引入缺陷时选可用 `code-review`，附位置与原验收依据 |
| 给新会话写一句继续跟 MR 到可合并 | 可发“请按已有任务记录接着跟目标 MR。先读当前 head、对应检查和超时操作的结果。完成已授权的修复与复验。推送或回复按各自已有授权处理，授权不明的写入列作待处理。当前版本可合并时在对话列证据并交回” | 由 `implement` 承接。把已知 MR、候选版本、旧证据和运行中检查写进提示词。实际合并沿用该动作的授权 |
| 将选定成果通过 PR/MR 交付 | 明确交付请求下使用可用的 `yss-deliver-pr-mr`，回读实际文件变更和目标 PR/MR | 以本次选定文件和真实交付状态为终点 |
| 把本地几个前后端仓组成 Home，或新增一个小程序仓到关系图 | Spec、Backend、Frontend 均用默认 `yss-home-repo`：先 4 轮安全盘点出决策表，获批后落地对齐工作台的 `REPOSITORIES.md`、反向指针与 gitignored `.yss/home-local.json` | 审批前零写入；不自动 `git clone` 缺失仓，也不替代单仓 CLI 安装 |
| 体检产品各关联仓的地图、本机路径、反向指针与 YSS 版本有没有漂移 | 用 `yss-home-repo` 执行 7 项只读体检，按严重级报告漂移与最小修复建议 | 体检默认只读；受管同步/冲突修复交由 `setup-yss-harness`，术语冲突交由 `domain-modeling` |

## 模板维护定位

各工程的默认技能、安装依赖及参考文件由对应的分发清单定义。

- Spec：`.template-source/distribution/bundle-profile.json`
- Backend：`profiles/backend/.template-source/distribution/bundle-profile.json`
- Frontend：`profiles/frontend/.template-source/distribution/bundle-profile.json`
- Test、Deploy、Maintain、Review 分别使用 `profiles/test/`、`profiles/deploy/`、`profiles/maintain/`、`profiles/review/` 下的 `.template-source/distribution/bundle-profile.json`。

共享技能内容源为 `.agents/skills`；Backend 专有内容及覆盖源为 `profiles/backend/.agents/skills`，Frontend 按白名单分发共享技能。解释同名技能时读取所选 Profile 的有效版本，共享 `to-tickets` 按请求选择业务票或工程票，Backend 覆盖保留后端技术设计和切片职责，不能仅凭同名混用。

修改默认集合、职责或依赖时，同步受影响配置、有效技能、注册表、平台副本和本地图；只修改文档导航时不重算未变化技能的内容哈希。不另建一份机器路由清单，也不把协作关系转换为阶段门禁。七类工程的两种安装范围均分发本地图。工程入口按需指向相应方法。

集合核对日期：2026-12-11。已有项目使用其安装记录对应的 Bundle；模板源仓库更新不会自动改变已安装 CLI 或项目内容。
