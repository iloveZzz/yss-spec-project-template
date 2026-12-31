# YSS Skills 与项目模板

面向中文研发团队的业务分析、规格、产品设计、Java 后端和 Vue 前端技能集合。按当前任务选择必要技能与技术参考，由 Agent 直接完成实现和资料整理。

除另有许可声明外，本仓库的原创内容采用 [MIT + NO CLAUDE 许可证（MITNC-1.0）](LICENSE)。协议第 2 条将 Anthropic 及条款定义的其他主体排除在授权范围之外。第三方内容和单独授权的组件（如 [yss-design-ui](.agents/skills/yss-design-ui/LICENSE)）沿用各自的许可。

源码、Issue 和 PR 默认在 [GitHub](https://github.com/iloveZzz/yss-spec-project-template) 管理；`origin` 为主远端，GitLab 保留为显式选择的次级协作入口。不自动双向同步或双发。完整新工程没有已确认 tracker 且已核实唯一 GitHub/GitLab 代码项目时，默认关联该项目的 Issues 并报告；已有项目沿用已确认配置。不能把模板源码仓当成业务项目仓。

## 使用

先读 [AGENTS.md](AGENTS.md)。共享技能位于 [.agents/skills](.agents/skills)，[Backend](profiles/backend) 保存后端专有内容，[Frontend](profiles/frontend) 按白名单分发共享技能。Spec 保存业务规格与产品设计，并作为产品 Home 的默认工程会话入口；Frontend 承接设计还原与应用工程，Backend 承接服务端研发。资料按需读取，不要求生命周期路由、阶段批准、检查计划或测试报告。

全团队使用路径见[用户手册](.template-spec/user-guide/用户手册.md)，讲义、演示步骤和实操练习见[培训材料](.template-spec/user-guide/培训材料.md)，专题入口见[手册索引](.template-spec/user-guide/用户手册索引.md)。文档命令基线为 CLI 3.8.0 与内置 Template 5.8.0，当前 main 的来源核验、运行接续和 PR/MR 跟进增量在相关章节注明。

从一个项目理解完整研发过程，阅读[客户跟进项目 Demo](.template-spec/user-guide/客户跟进项目全生命周期Demo.md)，包含三仓 DDD 主线、MVC 对照、技能选择与问题处理，以及测试环境发布和业务验收。

技能目录可携带直接支撑生成、转换或可选非阻断 Spec 同步钩子的确定性工具；本仓不新增安装包装脚本、通用测试套件、提交钩子和强制门禁（多宿主非阻断钩子配置归用户工程所有，不纳入 Bundle）。GitLab CI 在 Linux 上构建当前模板对应的 Rust CLI，并验证项目安装、同步和脚手架生成，不生成或发布 Linux 发行包；使用 `yss-linux` 标签的 Runner 需要采用相同架构，以便复用构建产物。生成工程、同步技能、整理导出和准备发布由 Agent 直接操作保留的资产；安装或发布也可使用现有 CLI 的实际能力。后端工程命令优先 ./mvnw，前端优先 pnpm；是否运行构建、测试或审查由当前任务决定。

本地开发环境推荐 Node.js 26.15.0，具体工程仍按其 `engines.node` 和 `packageManager` 选择工具链。模板 GitLab CI 的 CLI 界面任务固定使用 Node.js 24.14.1 和 pnpm 10.15.0，以匹配其固定的 CLI 源码；随产品打包的 Node.js 版本由对应产品的构建配置决定。

## 内容与维护

- `.agents/skills/`：共享技能内容源、参考资料和模板资产。
- `.claude/skills/`：共享技能链接；`.workbuddy/skills/`：普通文件副本。
- `profiles/backend/`：Backend 技能与资料覆盖层。
- `profiles/frontend/`：Frontend 技能与资料覆盖层，按任务加载。
- `.template-spec/`：业务、设计和工程参考。
- `.template-source/distribution/`：分发清单与客户端入口。
- `skills-lock.json`：技能来源和安装目录信息；`yss-public-skills.json`：公开技能清单。

修改内容源后同步受影响副本和清单，具体操作见 [Skills 维护](.template-source/agents/skills-maintenance.md)。公开技能仓为 [yss-spec-dev-skills](https://github.com/iloveZzz/yss-spec-dev-skills)，仅在用户要求发布时更新。

业务权限、输入校验、错误处理和用户文件保护仍属于实现职责。提交、推送、部署、发行使用对应授权，实际结果如实报告。

既有 yss CLI 的安装包和内置行为独立于本仓，本次目录变化不会改写已安装的二进制。新模板与具体 CLI 版本的安装、同步兼容性须以实际使用结果为准。

Template 5.35.0 配套 [CLI 4.8.0](https://github.com/iloveZzz/yss-cli/releases/tag/v4.8.0)。主稿和变更模板补充共享验收条件与关联变更的写法，工作台指引覆盖选测、复验、本人体验与补录。联调工具在组装前检查部署清单、实例、路由与观测时间。已有工程可先预览同步差异，再核对助手绑定的技能来源。

Template 5.34.0 配套 [CLI 4.7.0](https://github.com/iloveZzz/yss-cli/releases/tag/v4.7.0)。联调时先核对已有实测、反例和受影响的依赖，按需补验。新增可选的工程实测索引工具，便于追溯构建输入和运行记录。规格可按原验收编号查找拆分后的条件，保留历史结论的原始归属。

Template 5.33.1 是 [CLI 4.6.0](https://github.com/iloveZzz/yss-cli/releases/tag/v4.6.0) 实际内嵌的版本。在 5.33.0 基础上，规格与验收指引区分可独立失败的条件和同一结果的多项观察，按需记录验证范围与环境，并保留原有编号。

Template 5.33.0 更新了工程入口和技能。七类工程的 AGENTS.md 按任务说明技能选择、操作范围和交付依据。精简技能描述，按需加载安装、帮助与前端参考资料，补齐选装依赖。各工程的默认技能、可用集合和调用限制保持不变。

Template 5.32.0 配套 [CLI 4.5.0](https://github.com/iloveZzz/yss-cli/releases/tag/v4.5.0)。Spec 在每项需求下列出验收条件，支持跨需求共享场景，并区分实测和角色体验。同步更新业务分析、研发交接、原型复核、代码审查和测试指引。

Template 5.31.0 配套 CLI 4.4.0。前端和测试工程默认安装原型复核技能，测试工程增加故障诊断。同步 Spec 认可记录、原位点击反馈规范和空目录脚手架指引。

Template 5.30.0 配套 CLI 4.3.0。新增 OpenUI 业务原型技能和声明式字段改稿示例，统一桌面与移动端弹层交互规范。

Template 5.29.0 配套 CLI 4.2.0。桌面打包指引改为本地构建，并补充最新正式版 CLI 的来源校验和联调步骤。

Template 5.28.0 配套 CLI 4.1.0。完善已确认范围内的 Spec 维护、既有决定与回执复用，以及按变更影响接续研发的技能指引。

Template 5.27.0 配套 CLI 4.0.0。技能说明适配独立 CLI、桌面工作台和 DSH 插件，并支持复用既有规格决定、按变更影响接续研发。

Template 5.26.2 配套 CLI 3.26.2。新增务实前端 DDD 架构规范与 Frontend Starter 零依赖边界门禁（ESLint 边界规则），并同步前端技能与引导文档。

Template 5.26.1 配套 CLI 3.26.1。升级 Java 脚手架 Maven Wrapper 至 3.3.4（`only-script`）并固定 Maven 3.9.16，新增 Backend `mvnd` 技能并同步后端 Profile 清单与文档。

Template 5.26.0 配套 CLI 3.26.0。新增 Test、Deploy、Maintain 三类工程，分别提供业务验收、部署与回退、运行维护的专项技能和入口。更新 Spec、原型、代码审查和故障诊断指引。

Template 5.25.3 配套 CLI 3.25.3。新增默认技能 `yss-spec-progress` 与 Claude Code / Codex / Antigravity / Pi 非阻断三点 Spec Hooks，配合工作台运行实例自动发现与 `--source` 自然路径寻址，避免多数据目录串库或误建重复 Spec。

Template 5.25.2 配套 CLI 3.25.2，沿用 5.25.1 的模板与技能内容。

Template 5.25.1 配套 CLI 3.25.1。更新 setup-yss-harness 的安装与升级指引，补充 Node.js 工作台数据接管、Java 脚手架默认参数和 DDD 客户端模块说明。

Template 5.25.0 配套 CLI 3.25.0。新增 DSH 桌面与插件构建、YSS 工作台桌面打包、Spec 自动推进技能，并完善 Backend 的 OpenAPI 快照、复合主键、配置重验与 Excel 导入导出指引。

Template 5.24.0 配套 CLI 3.24.0。新增 Spec 技能组合最佳实践，更新逐项验收、审查报告、本地验收续修和交付指引，并为按需安装的技能补充分发相应工作台资料。

Template 5.23.2 配套 CLI 3.23.2。更新 Spec 工作台进度指引，支持直接上报阶段结果，并说明何时需补充检查输入、版本和证据。

Template 5.23.0 配套 CLI 3.23.0。更新团队用户手册，以贯穿示例说明从产品 Home、规格与原型到研发、验证和交付的工作；补充从 GitHub 或 GitLab 主工单接手续办、核对输入与上报证据的指引。

Template 5.22.0 配套 CLI 3.22.0。Spec、Backend 和 Frontend 默认提供 `yss-home-repo`，统一产品 Home 与关联工程的接入、导航和巡检。工程配置与工单设置归入 `setup-yss-harness`，并完善业务澄清、规格编写、研发交接和前端技能分发。

Template 5.21.4 配套 CLI 3.21.4，供项目初始化、技能安装和脚手架生成使用。

Template 5.21.3 配套 CLI 3.21.3，供项目初始化、技能安装和脚手架生成使用。

Template 5.21.2 配套 CLI 3.21.2，补充关联 Spec 收尾和共享材料变化核验指引。

Template 5.21.1 配套 CLI 3.21.1，完善安装、同步与工程接入指引。

Template 5.21.0 配套 CLI 3.21.0。Spec 默认提供 A2UI 原型技能，后端技能完善 DDD 契约与线协议指南，并更新产品 Home 续办说明。

Template 5.20.2 配套 CLI 3.20.2。A2UI 原型技能增加 shadcn-vue 组件目录、预览和按需装配。

Template 5.20.1 配套 CLI 3.20.1。Spec 和 Frontend 可按需安装 A2UI 交互原型技能。

Template 5.20.0 配套 CLI 3.20.0。本版更新 Spec 生命周期指南，统一研发验收结果的记录与交付方法。

Template 5.19.2 配套 CLI 3.19.2。本版更新配套版本说明。

Template 5.19.1 配套 CLI 3.19.1。本版更新配套版本说明。

Template 5.19.0 配套 CLI 3.19.0。本版为配套发行，CLI 新增基于 Tauri 的桌面应用，提供 macOS ARM64 和 Windows x64 安装包，浏览器工作台仍可通过 CLI 启动。

Template 5.18.4 配套 CLI 3.18.4。CLI 工作台更新侧栏导航与项目、规格入口，并补充规格进展核验和读取状态。

Template 5.18.3 配套 CLI 3.18.3。CLI 工作台采用紧凑的浅色毛玻璃布局，支持查询 Spec 生命周期状态和确认阶段，并可按工程授权 Pi 执行和查看关联的 GitLab CI 作业证据。

Template 5.18.2 配套 CLI 3.18.2。前端应用技能可按已确认的新版原型更新受影响的页面，也可只读对照正式前端与原型。已确认采纳的正式前端变更可回写原型与交互说明，交接记录采用版本、差异和可复验的验收依据。

Template 5.18.1 配套 CLI 3.18.1。Issue tracker 配置由项目维护，同步沿用已有配置。工作台续办手册明确从已登记目标读取进度摘要，并补齐关联材料核实的命令示例。

Template 5.18.0 配套 CLI 3.18.0。三个 Profile 默认提供 `pr`，Spec 还默认提供 `retro`。规格续办会核对原型和交互说明的版本及其影响，保留仍适用的用户决定。权限和失败恢复等会影响验收的发现可记录为可重放的反例。

Template 5.17.1 配套 CLI 3.17.1。本版更新内嵌模板的配套版本说明。Pi 模型搜索与本次运行选择由 CLI 工作台提供。

Template 5.17.0 配套 CLI 3.17.0。完整 Spec 在提交确认或交接前审查正文和验收，核对已采用的业务依据、规则组合及可观察结果。Frontend 两种安装模式默认加入 FormKit 技能，提供 Schema 指南和独立 JSON 示例，并补齐 VueUse 离线函数参考。Spec 可按需安装 FormKit 技能。

Template 5.16.1 配套 CLI 3.16.1。高保真原型和设计预览统一文本输入与下拉聚焦的单边框，保留错误及高对比提示。「查询与详情」新增长列表与编辑场景，用于复核短窗口滚动、同筛选刷新、草稿保护和焦点归还。

Template 5.16.0 配套 CLI 3.16.0。Frontend 默认加入前端加载与过渡技能，附带固定版本的 shadcn-vue 官方参考。应用工程可接续高保真原型复核，保留已确认的体验，并按目标工程组件、主题与请求状态实现。工作台指引补充关联材料、局部凭证和已交付目标的续办方法。

Template 5.15.0 配套 CLI 3.15.0。Frontend 默认加入 `shadcn-vue` 和 `vueuse-functions`，并对齐 Vue 脚手架的组件主题。技能描述使用清晰的触发场景与结果，原生英文技能保留英文主描述。`yss-help` 按目标工程和宿主推荐可用技能。规格交接记录分批范围、受影响的既有决定和实现计划，便于研发接续。

Template 5.14.0 配套 CLI 3.14.0。Spec 分别记录「业务规格与验收」和「原型与交互说明」的确认范围、采用版本和用户答复。依赖 Spec 的研发写入核对这两项确认及范围内的未决问题，首次写入和委派写入均核对目标 Git 仓库、分支与相关改动。Frontend 的两个安装范围均提供共享的仓库核对指南。

Template 5.13.0 加入 `yss-help` 中文技能导航，统一业务分析、产品规格、界面设计、逻辑试验、文档、决策建图与 PR/MR 交付入口。七个技能的新旧名称和升级写法见[技能地图](.template-spec/agents/profile-skills.md#技能改名)。编制或修改规格、交互说明和原型前先说明 Spec 归属。仅委托修订指定原型时，写入范围限于该原型。后端 `yss-repository` 新增标准库 Python PO/Mapper 生成工具，复用已审阅模型和显式工程配置，保护已有不同内容的文件。

当前源码按原文、需求与验收和 Playbook 查阅规格。历史版本曾提供的进度技能、问题管理与三点钩子已停用。工程获准迁移保存同步时使用 `setup-yss-harness`，详见[来源同步](.agents/skills/setup-yss-harness/references/spec-hooks.md)。

当前模板源码中，Spec 默认 24 项、可用 80 项，Backend 默认 47 项、可用 65 项，Frontend 默认 25 项、可用 37 项。Test 默认 5 项，Deploy、Maintain 各默认 3 项，Review 默认 8 项。前端审查、检查和验证必须触发 `modern-web-guidance`，按本次改动核对指南。原三类工程的 `project` 和 `skills` 模式均默认提供 `yss-home-repo`（组建与巡检产品/工程 Home、维护对齐工作台的 `REPOSITORIES.md`、本机绑定与多仓漂移体检）与 `pr`（起草或修订 PR/MR 正文）；Spec 默认提供显式调用的 `yss-spec-autopilot`（按已确认 Spec 自动推进实现、独立验收、有界检修直至 PR/MR 创建），Backend 和 Frontend 可按需补装；原 `setup-matt-pocock-skills` 已退役并入 `setup-yss-harness`。用户明确要求复盘 Agent 会话时用 `retro`，Spec 默认安装，Backend 和 Frontend 可按需补装。实际通过 PR/MR 交付选定材料用 `yss-deliver-pr-mr`。Spec 可按需补装 `formkit`、`modern-web-guidance`、`package-yss-desktop`。指定 OpenUI 或按业务组件组合原型可用 `yss-openui-prototype`（Spec 预装，Frontend 按需补装）。Spec 默认提供 `yss-a2ui-prototype`，Frontend 可按需补装，用于制作 A2UI 1.0 交互原型。Frontend 两种安装模式默认提供加载与过渡、官方 shadcn-vue 技能资料、VueUse 函数参考、官方 FormKit 技能、`codebase-design` 模块接口设计及必装的 `modern-web-guidance`。前端接入须[完成初始化](.template-spec/user-guide/cli/tutorial-frontend.md#初始化-modern-web-guidance)，实际检索并读取指南。安装内嵌新版模板的 CLI 后，按项目实际范围同步。[技能地图](.template-spec/agents/profile-skills.md)

`scaffold frontend` 从 CLI 3.3.0 起支持。Frontend Profile 从 CLI 3.2.0 开始支持，3.1.4 及以前不支持。参见 [Frontend 接入](.template-spec/user-guide/cli/tutorial-frontend.md)。GitLab CI 固定 CLI 配套构建源码 `f2e0a952123fbd9f12d3703b8df2b03d02b670cb`，版本为 3.7.0。该提交用于构建工具，正式 CLI 的最终源码与模板来源以 Release 产物记录为准。实际远程执行结果以对应流水线为准。

新建 Vue 工程使用 CLI 3.3.0 起支持的 `yss scaffold frontend --project-name my-frontend --output-dir .`，父目录须存在且目标须不存在，先查看实际帮助。若用户同时要求生成工程和安装技能，Agent 使用已核实的 CLI 连续执行生成与 `attach --installation skills`；应用源码与技能资源分别维护。

Home 的分发、真实多仓 Demo、复审修复和验证范围见[验证报告](.template-source/design/2026-11-15-spec-home-repo-validation.md)。使用包含新版模板的 CLI Bundle 才会取得这些方法；模板发行不会自动更新已安装的 CLI 或项目。
