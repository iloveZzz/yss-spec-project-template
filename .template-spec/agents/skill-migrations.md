# 技能迁移说明

> 本文件记录历史变更；其中退役技能不是当前可调用入口。当前技能以注册表及可用库为准，本文不提供兼容或迁移执行步骤。


本轮技能改名与当前可用写法见[技能地图](profile-skills.md#技能改名)。

- `handoff` → `yss-deliver-pr-mr`（通过 PR/MR 交付材料）。
- `wayfinder` → `yss-map-decisions`（梳理大型任务的决策与依赖）。
- `yss-product-lifecycle` → `yss-build-spec`（编制产品规格与原型）。
- `setup-matt-pocock-skills` → `setup-yss-harness`（单仓 Issue tracker、triage 标签与文档导航配置已合入；多仓 Home 关系与地图管理独立为 `yss-home-repo`）。

## `yss-spec-progress` 退役（2026-12-19）

主规格从原文、需求与验收、Playbook 查阅。可核实事实直接答复，业务选择按原会话与原条款处理。停止进度上报、问题管理与会话提醒，不设替代技能。可选的保存后来源刷新由 `setup-yss-harness` 按工程和宿主授权迁移。受管技能同步保留工程自有配置。

## `setup-matt-pocock-skills` 退役与 `yss-home-repo` 独立（2026-12-02）

`setup-matt-pocock-skills` 兼容层已硬退役，不再保留物理目录、平台副本、注册表或 lock 条目；三份 `bundle-profile.json` 均在 `retiredSkills` 中登记其替代入口为 `setup-yss-harness`。原独有的 GitHub/GitLab/Local 平台细节参考、`triage-labels.md` 默认表及最小文档导航规则已合入 `setup-yss-harness`；产品与工程 Home Repo 的 4 轮安全盘点、`REPOSITORIES.md` 契约维护、本机绑定及多仓漂移体检独立为三 Profile 默认基础技能 `yss-home-repo`。

## 当前入口调整（2026-11-01）

| 旧入口 | 当前承接 |
|---|---|
| `yss-openapi-draft-review` | `yss-openapi-governance` 的只读审查 |
| `yss-implementation-contract-compiler` | `to-tickets` 细化任务；`implement` 承接实现与技能选择 |
| `cross-repo-implementation-routing` | `implement` 的仓库范围参考与原任务内的跨仓分工 |
| `implementation-repo-onboarding` | `implement` 的真实工程识别、只读调查与子模块保护 |

本轮只更新模板源和分发清单，不自动升级已安装项目；不承诺 CLI 自动映射旧名称或返回某个固定错误码。

上述旧入口不再保留物理目录、平台投影、注册表或 lock 条目。提及旧名称时根据当前目标解释替代；不自动执行显式技能或扩大动作授权。公开独立包不保证含 `implement` / `to-tickets`，未安装时按当前请求直接整理任务，或按实际安装能力接入，不要求调用缺失技能。

当前存续的技术设计、战术设计、业务审查和 Backend 角色技能不受旧章节的阶段准入或当时退役措辞限制；其中 `yss-analyze-business` 的当前目录与注册表仍有效。历史章节只作来源解释，不据此重新编译、批准或恢复旧命令。

## 历史记录

以下内容描述当时版本，不作为当前命令、阶段或批准要求。当前可用入口以技能目录和注册表为准。

本文记录已退役技能入口的迁移路径。退役技能不保留物理目录、投影或 lock 条目；本文件是历史名称的唯一持久兼容说明。

## `archify` 技能退役（2026-10-30）

架构图仍按用户或当前设计合同的要求提供，从当前设计与代码证据派生，不替代事实源、设计合同或批准。已有图示、来源输入、交付收据与冻结证据原样保留。

存量实例先预览 `yss sync` 计划：从安装选择中移除退役技能，不因目标 Bundle 缺少它而失败；本地已有技能文件按 `retired-preserved` 原样保留，由使用者决定是否删除。不卸载用户自行安装的工具，也不改写历史审批或快照。

## 前端技能整线退役（2026-10-17）

前端实现改由独立的前端规格与 CLI 维护，本模板不再分发、路由或校验前端实现技能。以下入口已硬退役，不保留运行时 alias、物理目录、投影、Registry 条目或 lock 条目：

- `yss-ui`、`yss-ui-business-page-generation`、`yss-hook`、`yss-api-integration`（含旧 alias `api-integration`）、`theme-token-usage`、`file-export-download`。
- `yss-formily`、`yss-formily-schema-generator`、`formily-foundation`、`formily-linkage-effects`、`formily-mode-slot-detail`、`formily-step-flow`。
- `ytable-usage`、`ytree-usage`、`yedit-table-usage`。
- `yss-frontend-scaffold-generator`（含 `scaffold.frontend-vue3` 能力与 `frontend.vue3-scaffold` recipe）、`frontend-commit`。

- 新请求命中旧 ID 返回 `skill-retired`；前端实现到独立的前端规格与 CLI 中进行。
- 设计阶段技能 `yss-design-system`、`yss-prototype-stage`、`prototype-review` 保留，原型阶段不得调用生产组件库。
- 已有实例升级时，`yss sync` 从安装选择中移除这些已退役技能，不因目标 Bundle 缺少它们而失败；本地已有的技能文件按 retired-preserved 原样保留，由使用者自行决定是否删除。
- 已有的 `frontend-yss-vue3` 脚手架合同与前端脚手架验证文件原样保留，但 `yss` 不再校验通过（`SCAFFOLD_CONTRACT` / `CAPABILITY` 明确拒绝）；实现仓准备中 frontend 只能声明 `not-applicable`。

## 恢复 `.claude/skills` 投影（2026-10-16）

Claude Code 只从 `.claude/skills/<名称>/SKILL.md` 发现项目技能，不读取 `.agents/skills`，也没有设置项可追加技能目录（见 Claude Code Skills 文档）。因此 spec Profile 重新登记唯一投影根 `.claude/skills`：模板源提交指向 `.agents/skills/<名称>` 的相对符号链接，Bundle 构建时展开为副本分发到实例；注册表 `runtimes: [claude]`，锁的 `projectionRoots` 与各技能 `targets` 同步。`.codex/skills`、`.cursor/skills`、`.pi/skills` 仍不恢复，这些运行时直接读取 `.agents/skills`。design、backend Profile 的投影另行恢复。

## 投影根收敛与 `product-design` 移出（2026-10-12）

Codex、Cursor、Pi、Claude Code 都直接读取 `.agents/skills`，不再需要任何投影副本。模板与新实例不再分发 `.claude/skills`、`.codex/skills`、`.cursor/skills`、`.pi/skills`；注册表与锁的运行时、投影根清空，`bundle-profile.json` 随之收敛。

- 旧实例升级时，这些目录里的受管文件按迁移规则提议删除，可逐文件选择保留本地内容；用户自己改过的文件不会被覆盖。
- `product-design` 是 OpenAI 的第三方 Codex 插件，不属于模板，也不再随模板、Profile 或新实例分发。需要时由使用者按插件官方方式自行安装；生命周期路由不再把 `product-design:index` 列为必选或支持技能，`yss-prototype-stage` 与 `yss-design-system` 里「有已选视觉稿时可调用」的说明仅在已安装时适用。
- `platform_skills` 机制保留，当前登记为空。

## `yss-harness-upgrade` 更名（2026-10-08）

安装和实例维护入口统一为 `setup-yss-harness`，支持用户级独立调用、环境分流及有效授权内的规划、应用与验收。新请求命中旧 ID 返回 `skill-retired` 并指向新技能；活跃源码不保留旧目录、投影、Registry alias 或 lock 条目。

已发布 CLI 的固定 Bundle、历史批准与既有实例保持原状。旧 Bundle 的名称只作历史识别与读取，补装前用实际 `skills list` 核对；新名称进入实例分发依赖后续固定来源 CLI 发行。既有工程按明确同步或迁移计划更新，无法安全退役的定制旧文件保留为明确例外。

## `grill-me` 入口退役（2026-09-24）

`grill-me` 仅转发到 `grilling`，现已硬退役。新请求直接使用 `grilling`；旧 ID 返回 `skill-retired`，不保留兼容目录、投影、Registry 或 lock 条目。历史候选与冻结证据只读保留。

## 后端组件源码索引双轨迁移（2026-09-19）

后端组件 Skill 的单一 `references/source-index.md` 已迁移为平台线选择页。生成证据分别保存在 `source-index.boot2-java8.md` 与 `source-index.boot3-java17.md`，来源根分别由 `YSS_SOURCE_ROOT_BOOT2_JAVA8` 与 `YSS_SOURCE_ROOT_BOOT3_JAVA17` 显式提供。

- 平台线缺失、源码根错配、组件 tree 漂移或组件子树 dirty 均返回 `blocked`；禁止退回另一代索引，也不能用源码可编译替代构件兼容认证。
- 历史提交中的单轨索引只作只读证据；当前刷新不得覆盖另一平台线或把两个变量指向同一代源码。

## 前端 Skill 面二次收敛（2026-09-20）

以下入口已硬退役，不保留运行时 alias、物理目录、投影、Registry 条目或 lock 条目：

- `page-skeleton`：页面目录、职责拆分和组合流程由 `yss-ui-business-page-generation` 持有。
- `component-selection-imports`：组件路由、真实导出和受控 Ant Design Vue 回退由 `yss-ui` 及其 `references/component-routing.md` 持有。
- `page-list-module`：页面编排归 `yss-ui-business-page-generation`，请求参数与异步状态归 `yss-hook`，表格 API、分页、选择态和高度归 `ytable-usage`。
- `page-form-module`：页面容器生命周期归 `yss-ui-business-page-generation`，Schema、模式、联动和分步行为归 `yss-formily` 路由的专项 Skill。
- `yss-use-table-height`：YTable/YEditTable 高度分别归 `ytable-usage`、`yedit-table-usage`。
- `yss-use-tree-height`：YTree 高度归 `ytree-usage`。
- `vue3-best-practices`：请求竞态、单一参数源和组件状态规则归 `yss-hook`；长整型与普通 number 的类型边界以 `yss-api-integration` 为准。

上游名称 `use-table-height`、`use-tree-height` 不再作为 Registry alias，只在 `.yss-skills-manifest.json` 的排除清单和历史证据中出现。活跃合同必须直接使用替代入口；命中旧 ID 返回 `skill-retired`。

## 后端设计与脚手架入口硬退役（2026-09-20）

以下入口已完成硬退役，不保留 alias、物理目录、投影、Registry 条目或 lock 条目：

- `yss-mvc-design`：新工作使用 `yss-technical-design`。MVC schema、规则和 API impact 的 OpenAPI review 条件依赖由技术设计入口持有。
- `yss-mvc-data-analysis-project-initializer`：数据分析 Profile 的新建能力已退役；新工作先生成通用 MVC，再按需使用 `setup-yss-harness` 接入治理；历史合同只读审计。
- `yss-backend-scaffold-parent`：新工作使用 `yss-ddd-scaffold-generator`；工程基线由生成器内部 `references/engineering-baseline.md` 和验证器持有。

硬退役统一规则：

- 旧 Slice、Technical Design 或 Scaffold Contract 因 Registry、Profile 或 generator 摘要变化变为 `stale`，必须重新编译和批准。
- 新请求命中旧 ID 返回 `skill-retired`，迁移路径只从本文件和永久 tombstone 查询。
- 历史冻结证据保持只读；活跃调用者必须直接使用替代入口，不得恢复兼容壳。

## DDD 分层包装与前端组件总入口收敛（2026-09-15）

以下入口已硬退役，不保留 alias、物理目录、投影或 lock 条目：

- DDD 嵌套包装：`yss-backend-scaffold-adapter`、`yss-application-layer-reference`、`yss-domain-layer-reference`、`yss-infrastructure-layer-reference`、`yss-web-layer-reference`。
- 旧数据分析初始化器：`yss-mvc-scaffold-generator`，新工作统一使用 `yss-layered-mvc-scaffold-generator`；`mvc-data-analysis-v1` 仅供历史审计，不再新建。
- 前端组件总入口：`yss-components`。

DDD 脚手架的 Parent 工程约束由 `yss-ddd-scaffold-generator/references/engineering-baseline.md` 内部持有。生成后的 Application、Domain、Infrastructure、Web 和 Adapter 实现从 `yss-ddd-scaffold-generator/references/layer-skill-routing.md` 路由到顶层权威 Skill，不再把普通参考目录暴露为可发现 Skill。

前端页面统一从 `yss-ui` 路由：完整页面使用 `yss-ui-business-page-generation`，组件选型与导入使用 `yss-ui/references/component-routing.md`，表格、树、Formily 和 Hook 使用各自专项 Skill；组件高度由对应表格或树专项持有。没有独立 Skill 的复杂组件契约集中在 `yss-ui/references/specialized-components.md`。`yss-formily` 保留为薄路由器，不再复制表单代码骨架和专项规则。

旧 ID 只允许存在于本迁移记录、retired/obsolete 清单、负向测试和不可变历史证据中。

## 技能面收敛与前端入口合并（2026-09-05）

以下 Skill 已一次性硬退役，不保留 alias、兼容目录、投影或 lock 条目：

- 通用路由与维护工具：`ask-matt`、`dispatching-parallel-agents`、`loop-me`、`migrate-to-shoehorn`、`scaffold-exercises`、`setup-pre-commit`、`setup-ts-deep-modules`、`teach`、`writing-beats`、`writing-fragments`、`writing-shape`。
- 前端重复或失效入口：`prototype-page-acceptance`、`yss-page-module-development`（及旧名 `page-module-development`）、`yss-microapp-commit`（及旧名 `microapp-commit`）。

新工作迁移到：

- 通用生命周期路由直接使用 `yss-product-lifecycle`；并行执行遵循 `.template-spec/process/subagent-collaboration.md` 和运行时原生协调能力。
- 前端业务页面统一使用 `yss-ui` + `yss-ui-business-page-generation`，按影响面加载组件、Formily、表格、树、API、主题和高度专项 Skill。
- 原型还原使用批准且摘要当前的 Visual Baseline、`frontend_implementation_plan` 与 `frontend_implementation_verification`；只做 type-check 不构成还原通过。
- 前端与微应用提交统一使用 `frontend-commit`，scope 以仓库真实规则和业务模块为准，不再按目录机械映射。
- 已退役的个人工作流、教学、练习、写作实验和 Shoehorn 专项迁移能力不再随 YSS 模板分发；需要时由使用者在目标仓库单独安装。

历史冻结证据和候选快照继续只读保留。活跃 Registry、Recipe、任务包、模板、脚本和文档不得再把这些 ID 作为正向输入。

## 实现合同与源码索引技能硬替换（2026-09-04）

`yss-router` 已由 `yss-implementation-contract-compiler` 硬替换；`yss-source-index` 已由 `yss-skill-source-index-refresh` 硬替换。两个旧 ID 不保留 alias、兼容目录、投影或 lock 条目，也不能作为 Recipe、合同、模板或脚本的正向输入。

同步升级内容：

- Recipe 只引用 dotted capability；类型化依赖只由 `.template-spec/agents/yss-skill-registry.yaml` 持有。
- 旧 schema v1 输入明确拒绝并返回迁移提示，不自动升级。
- 历史冻结证据和不可变候选快照不改写。旧 ID 仅可继续出现在本迁移记录、`OBSOLETE` 阻断集合及负向测试中。

## high-fidelity-html-prototype

`high-fidelity-html-prototype` 已退役，不再作为 实现合同编译器 alias、默认发现入口或独立物理技能存在。

新工作迁移到：

- 阶段合同：`yss-prototype-stage`
- 原型档位与主入口：`yss-prototype-stage` 的 H1/H2 路由
- Codex 产品设计能力：按档位条件使用 `product-design:index`
- 当前 H1/H2：根 `DESIGN.md` 驱动的离线 HTML/CSS/JS；旧 Provider 路线见下方退役记录
- 真实组件核验：不属于原型档位；进入已批准切片后由 `yss-ui` 基于目标 lockfile 执行，并写入前端实现验证
- 独立低保真评审：`prototype-review`

## 2026-09-28 入口收敛

以下旧 Skill ID 已硬退役：新调用返回 `skill-retired` 和迁移提示，不能自动执行替代入口或改变阶段状态。历史证据只读保留。

| 旧入口 | 承接位置 |
|---|---|
| wait-what | 普通解释对话，按文档写作规范或 yss-write-docs 调整表达 |
| to-questionnaire | 当前生命周期外部输入问卷，保留 external-input-required 与答案回流合同 |
| improve-codebase-architecture | codebase-design 显式架构审计模式及可选 HTML 报告 |

Data Analytics 平台包从本模板及 frontend 分发退出；不卸载用户另装插件。frontend-commit / java-backend-commit 保留专项入口并读取内部 git-commit-core。prototype 仅做逻辑与状态试验；正式 UI 由生命周期产品设计阶段承接。

存量实例先预览同步计划。只按旧版本基线移除未修改的受管文件，用户修改保留并报告冲突；不自动迁移历史审批、问卷或快照。

## 2026-11-07：重新引入前端脚手架技能

`yss-frontend-scaffold-generator` 以原生 CLI 最小工程入口重新引入，Frontend 默认、Spec 按需、Backend 排除。此前旧实现退役记录保留；不恢复旧 Node 生成器、capability/recipe 或迁移协议。实际支持以 `yss scaffold frontend --help` 为准。
