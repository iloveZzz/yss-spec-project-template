# 技能迁移说明

> 本文件记录历史变更；其中退役技能不是当前可调用入口。当前技能以注册表及可用库为准，本文不提供兼容或迁移执行步骤。


本轮技能改名与当前可用写法见[技能地图](profile-skills.md#技能改名)。

- `handoff` → `yss-deliver-pr-mr`（通过 PR/MR 交付材料）。
- `wayfinder` → `yss-map-decisions`（梳理大型任务的决策与依赖）。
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

当前实现、技术设计、战术设计、测试和业务审查方法不受旧章节的阶段准入或当时退役措辞限制；其中 `yss-analyze-business` 的当前目录与注册表仍有效。历史章节只作来源解释，不据此重新编译、批准或恢复旧命令。

## 历史记录

以下内容描述当时版本，不作为当前命令、阶段或批准要求。当前可用入口以技能目录和注册表为准。

本文记录已退役技能入口的迁移路径。退役技能不保留物理目录、投影或 lock 条目；本文件是历史名称的唯一持久兼容说明。

## 投影根收敛与 `product-design` 移出（2026-10-13）

`.agents/skills` 是唯一技能目录；新实例不再分发 `.claude/skills`、`.codex/skills`、`.cursor/skills`、`.pi/skills`，注册表和锁不再关联运行时与投影根。运行环境按其实际能力引用 canonical 技能，不依赖投影自动发现。

- 原生旧实例通过 `yss sync --plan` 审阅这些目录内受管文件的删除，包括旧投影清单；可逐文件选择 `keep-local`。定制内容进入冲突处理，不自动覆盖；保留决定由后续同步继续遵守。
- `product-design` 不再随 Profile 或新实例分发，需要时由使用者自行安装官方插件；模板不代为安装。
- `platform_skills` 机制保留，当前登记为空；实例锁仍计算并核验 `effectiveHash`。

## `yss-harness-upgrade` 更名（2026-10-08）

安装和实例维护入口统一为 `setup-yss-harness`，支持用户级独立调用、环境分流及有效授权内的规划、应用与验收。新请求命中旧 ID 返回 `skill-retired` 并指向新技能；活跃源码不保留旧目录、投影、Registry alias 或 lock 条目。

已发布 CLI 的固定 Bundle、历史批准与既有实例保持原状。旧 Bundle 的名称只作历史识别与读取，补装前用实际 `skills list` 核对；新名称进入实例分发依赖后续固定来源 CLI 发行。既有工程按明确同步或迁移计划更新，无法安全退役的定制旧文件保留为明确例外。

## `grill-me` 入口退役（2026-09-24）

`grill-me` 仅转发到 `grilling`，现已硬退役。新请求直接使用 `grilling`；旧 ID 返回 `skill-retired`，不保留兼容目录、投影、Registry 或 lock 条目。历史候选与冻结证据只读保留。

## DDD 分层包装入口收敛（2026-09-15）

以下嵌套包装已硬退役，不保留 alias、物理入口或投影：`yss-backend-scaffold-adapter`、`yss-application-layer-reference`、`yss-domain-layer-reference`、`yss-infrastructure-layer-reference`、`yss-web-layer-reference`。旧 `yss-mvc-scaffold-generator`、`yss-mvc-data-analysis-project-initializer`、`yss-mvc-design` 和 `yss-backend-scaffold-parent` 同样不作为 Backend Agent 能力分发；数据分析 Profile 新建入口已退役，改用通用 MVC 后按需 `setup-yss-harness`，MVC 设计使用 `yss-technical-design`。

DDD 脚手架的 Parent 工程约束由 `yss-ddd-scaffold-generator/references/engineering-baseline.md` 内部持有。生成后的分层实现从 `yss-ddd-scaffold-generator/references/layer-skill-routing.md` 路由到顶层权威 Skill。旧 ID 只允许存在于本迁移记录、retired/obsolete 清单、负向测试和不可变历史证据中。

## 研究入口收敛（2026-09-11）

`research` 物理 Skill 迁移到 `yss-research`；仅保留 `research` 作为兼容 alias。Registry、角色配置、投影和 lock 使用新的 canonical ID，历史冻结证据不改写。

## 实现合同与源码索引技能硬替换（2026-09-04）

`yss-router` 已由 `yss-implementation-contract-compiler` 硬替换；`yss-source-index` 已由 `yss-skill-source-index-refresh` 硬替换。两个旧 ID 不保留 alias、兼容目录、投影或 lock 条目，也不能作为 Recipe、合同、模板或脚本的正向输入。

- Recipe 只引用 dotted capability；类型化依赖只由 `.template-spec/agents/yss-skill-registry.yaml` 持有。
- schema v1 明确拒绝并返回迁移提示，不自动升级。
- 历史冻结证据不改写；旧 ID 只允许留在本迁移记录、`OBSOLETE` 阻断集合和负向测试。

## high-fidelity-html-prototype

`high-fidelity-html-prototype` 已退役，不再作为 实现合同编译器 alias、默认发现入口或独立物理技能存在。

迁移到：

- 阶段合同：`yss-prototype-stage`
- Codex 产品设计主入口：`product-design:index`
- Ant Design v6 事实与 CLI 证据：`yss-antd-design`
- 独立低保真评审：`prototype-review`

当前分支不执行旧生命周期迁移；旧原型资产只作为上游输入，由 `harness-orchestrator` 重新判定实际影响并路由到四角色 Harness Agent 流程。不得创建旧角色、旧阶段或同名兼容目录。

## yss-product-lifecycle

`yss-product-lifecycle` 已退役，不再作为 实现合同编译器 alias、默认发现入口、公开技能或独立物理技能存在。

迁移到：

- 正式编排入口：`harness-orchestrator`
- 领域战术设计：`architecture-agent` 使用 `yss-tactical-design`

## yss-stage-decision

`yss-stage-decision` 已退役，不再作为 实现合同编译器 alias、默认发现入口或独立物理技能存在。

迁移到：

- 正式编排入口：`harness-orchestrator` 的 `harness-entry`
- 领域战术设计：`architecture-agent` 使用 `yss-tactical-design`

当前流程从已批准的上游 Spec / 战略设计进入 Harness Entry。遇到旧 Discovery / 战略设计调用或旧阶段资产时返回 `blocked`，引用 `harness-agent-contract-v1` 并交回 Orchestrator。不得创建同名兼容目录，也不得恢复旧阶段决策包为现行路由。

## 2026-09-14：HTML 原型与 Provider 退役

`yss-antdv-next-design`、`yss-antd-design` 从当前技能、默认生成路线及分发中移除。新原型使用 `yss-prototype-stage` 的 html-css-js 适配器；历史原型、fact pack、截图及用户决定保持只读。在途继续演进时新建 HTML 工作版本，重新验证并确认；普通同步不直接删除消费项目的历史或用户修改资产。

## 2026-09-28 入口收敛

以下旧 Skill ID 已硬退役：新调用返回 `skill-retired` 和迁移提示，不能自动执行替代入口或改变阶段状态。历史证据只读保留。

| 旧入口 | 承接位置 |
|---|---|
| wait-what | 普通解释对话，按文档写作规范或 yss-write-docs 调整表达 |
| to-questionnaire | 当前生命周期外部输入问卷，保留 external-input-required 与答案回流合同 |
| improve-codebase-architecture | codebase-design 显式架构审计模式及可选 HTML 报告 |

Data Analytics 平台包从本模板及 frontend 分发退出；不卸载用户另装插件。frontend-commit / java-backend-commit 保留专项入口并读取内部 git-commit-core。prototype 仅做逻辑与状态试验；正式 UI 由生命周期产品设计阶段承接。

存量实例先预览同步计划。只按旧版本基线移除未修改的受管文件，用户修改保留并报告冲突；不自动迁移历史审批、问卷或快照。
