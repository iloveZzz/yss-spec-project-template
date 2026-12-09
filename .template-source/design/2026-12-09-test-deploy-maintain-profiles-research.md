# YSS 工程 Profile 扩展调研

2026 年 12 月 9 日 · `spec`、`backend`、`frontend` 现状与 `test`、`deploy`、`maintain` 的建议定位

**12 月 9 日续研。** 建议 Test 吸收 Matt 的行为断言和 pstack 的项目实测方法，Deploy 吸收操作后回读和按实况恢复的原则。两项工作各用一个 YSS 专项技能承载。下文给出上游版本、适配取舍，以及工作台默认技能选择的隔离实测。[跳到 Matt Skills 与 pstack 专项调研](#matt-pstack)

## 结论与已澄清的范围

**建议新增三个可选的专项工程 Profile，并让现有工程按需安装同一套专业技能。** 三者分别围绕一个可核验的问题工作。**Test** 回答“这些版本组合起来，约定的业务行为是否成立”。**Deploy** 回答“指定环境实际运行哪个制品，发布后的关键路径表现如何”。**Maintain** 回答“用户持续得到怎样的服务，发生退化后是否恢复，后续由谁改进”。

首轮调研先与用户澄清了两项决定。后续工程与 Bot 的选择见[规格中的 Q1 至 Q9](../../docs/spec/2026-12-09-test-deploy-maintain-profiles/2026-12-09-test-deploy-maintain-profiles-spec.md#已确认的取舍)。

1. **两种安装场景均需支持。** 专项工程可以独立安装。已有 Spec、Backend、Frontend 工程可以保留原工程身份，按需补装专业技能。
2. **Deploy 首版以应用部署到指定环境为终点。** CLI、插件、Maven 包等制品的发行和上架由相应工程负责。部署使用已交接的制品标识和校验依据。

附件中从验证、发布到运维的箭头适合讲解一次完整交付。落到工程上，同一个产品可能由一支团队兼任三项职责，一次本地修复也可能止于仓内验证。决定是否独立安装，应看谁持续维护场景、环境配置或服务运行资料。现有团队约定已允许兼任，并按实际请求确定交付终点。[YSS 团队分工](../../docs/process/yss-product-lifecycle-team-guide.md) · [Google DORA 对跨职能团队的研究](https://dora.dev/guides/how-to-empower-software-delivery-teams/)

## 三个现有 Profile 实际提供什么

| 已有 Profile | 在产品中的职责 | 已经覆盖的验证、发布或反馈 | 默认技能数 |
| --- | --- | --- | ---: |
| `spec` | 产品 Home 会话入口，维护业务目标、规则、验收条款、原型与交互说明 | 定义预期行为，汇总各工程对原验收条款的结果，承接需要重新决定的产品问题。业务方保有实质判断权 | 24 |
| `backend` | 服务端实现、生产接口、数据行为、迁移与技术交付说明 | `yss-backend-testing` 已覆盖接口、集成与缺陷回归。`implement` 含构建部署手册，说明制品、配置、健康入口和数据恢复条件 | 46 |
| `frontend` | 正式页面、用户交互、客户端接口接入和工程测试 | 在真实浏览器或受控模拟中验证页面，说明采用的依赖。模拟接口成功只能证明相应页面行为，真实服务和持久化另有证据 | 25 |

数量取自模板提交 `e6e125c7` 的三份分发清单。当前每个 Profile 的 `project` 和 `skills` 默认技能集合相同，差别在安装的工程资料与入口。`skills` 模式仍会安装技能所需的配套资源。[技能地图](../../.template-spec/agents/profile-skills.md) · [Spec 分发清单](../distribution/bundle-profile.json) · [Backend 分发清单](../../profiles/backend/.template-source/distribution/bundle-profile.json) · [Frontend 分发清单](../../profiles/frontend/.template-source/distribution/bundle-profile.json)

**本机行为已核对。** macOS ARM64 的 YSS CLI 为 `3.25.3`，源码提交 `195bef1b`，内嵌 Bundle 摘要以 `72e027be` 开头。实查 `init`、`attach`、`skills ensure` 帮助，并在隔离临时父目录对六个名称分别执行两种安装范围的 `init --dry-run`。原三种名称的六次预览均返回 `planned`，预览中的技能数与上表一致。三个新名称的六次预览均返回 `ARGUMENT`，所有预览目标目录都未创建。[CLI 类型定义](../../../yss-cli/src/model.rs) · [Bundle 构建](../../../yss-cli/src/bundle/build.rs)

这里有三个容易混淆的概念。

| 概念 | 当前可核实的行为 | 对新增 Profile 的影响 |
| --- | --- | --- |
| 工程安装身份 | 一个安装根的 `.yss/project.json` 保存单个 `profile`、安装范围以及显式补装的技能。同步沿用已安装身份，指定冲突身份会报错。`skills ensure` 只接受本 Profile 清单中可用的技能 | 两种用法可以共享同一内容源。已有工程的清单要开放相应技能，单独给新 Profile 写技能不会自动让旧工程获得它们。[安装收据](../../../yss-cli/src/project/state.rs) · [安装选择与冲突处理](../../../yss-cli/src/project/plan.rs) |
| 工作台阶段与参与者 | 阶段已有 `verification`、`delivery`，参与角色已有 `integration`。两组字段各有用途 | 可以沿原验收登记联调与环境结果。若另需在工作台持续跟踪生产事件，应单独定义那项需求。[阶段模型](../../../yss-cli/src/workbench/model.rs) · [参与角色](../../../yss-cli/src/workbench/progress.rs) |
| Bot 预设与操作授权 | 助手设置另有 `custom/spec/frontend/backend` 预设。工程技能决定可用方法，目标环境和具体操作的授权来自当前任务与平台权限 | 专项工程可以服务人员或 Agent。增加安装名称、增加 Bot 预设、赋予环境写权限，是三项可独立决定的变化。[助手设置模型](../../../yss-cli/workbench-node/src/contexts/bot-cognition/domain/setup-schema.ts) · [工作入口约定](../../AGENTS.md) |

**为什么以前保留三个。** 10 月 19 日，模板把独立 Design 并入 Spec。11 月 7 日引入 Frontend 时，已有前端应用仓、实现方法和独立维护的产物。11 月 17 日的研究建议保留三个 Profile，并将集成、发布、反馈责任落实到实际接手人。目前共享指南已写明版本组合、部分成功、数据恢复和问题回流。此次新增的价值，在于专项工作区有自己的安装入口，已有工程可以复用专业方法。这些历史资料没有证明每个产品都需要新增三个仓库。[Design 合并记录](https://github.com/iloveZzz/yss-spec-project-template/commit/7b708239a321fcd5d6c7d198597bc181fd1fe589) · [Frontend 整合研究](2026-11-07-frontend-profile-integration.md) · [11 月全生命周期研究](2026-11-17-full-lifecycle-research.md) · [现行环境交付与反馈约定](../../.template-spec/agents/issue-tracker-operations.md#环境交付与运行反馈)

## Test 应负责哪一层验证

**外部事实。** DORA 将自动化测试的创建和维护主要放在开发侧，并让测试人员从开发期间参与探索性测试、可用性和验收。Google 的大型测试实践指出，覆盖更多真实组件可以暴露边界问题，也会提高维护成本和环境干扰。Pact 将消费者测试放在消费方仓、提供方验证放在提供方仓。一个转发服务即使返回契约约定的 HTTP 200，下游仍可能没有处理消息。[DORA 测试自动化](https://dora.dev/capabilities/test-automation/) · [Google 大型测试实践](https://abseil.io/resources/swe-book/html/ch14.html) · [Pact 官方 FAQ](https://docs.pact.io/faq)

**何时值得独立。** 开源项目 Web Platform Tests 维护跨浏览器的共享测试集，不同实现持续执行同一组用例，并能比较历史结果。它说明，有多个消费者、长期维护的场景和可重复使用的执行入口时，独立测试工程有明确的交付物。对于单个服务的一次回归，在能复现它的实现仓维护通常更直接。[Web Platform Tests 项目说明](https://web-platform-tests.org/) · [YSS 后端测试](../../profiles/backend/.agents/skills/yss-backend-testing/SKILL.md)

**YSS 已有实例。** 11 月 SCRM 新增联系人试点在隔离环境让 Chromium、前端、真实 API 和 PostgreSQL 一起工作。它检查了客户端丢失成功响应后重试是否产生两条记录，以及服务重启后能否读回。试点还发现前端固定读取的字段与真实姓名字段键不同。这次联调发现了两端单独运行时看不到的差异，也给出了依托现有三个 Profile 完成交叉验证的实例。本轮复读了原记录，未重跑该业务场景。[试点的工程结果与真实发现](2026-11-17-full-lifecycle-spec.md#工程与真实环境结果)

**建议的首版职责。** `test` 接收原验收条款、前后端及契约版本、允许使用的环境与数据。它选择能区分成功与失败的用户操作，观察最终状态，按条款给出通过、失败或尚未验证的范围，并将可复现缺陷交回所属工程。开发自测、实现侧契约和组件回归留在原仓。需要业务判断的体验或例外，由有权业务人员确认。用例采用模拟依赖时明确列出替代部分，例如模拟支付成功只能证明页面成功态。[Playwright 官方测试实践](https://playwright.dev/docs/best-practices) · [YSS 前端验证方法](../../.agents/skills/yss-frontend-application/references/verification.md)

## Deploy 应如何界定发布成功

**外部事实。** Google 发布工程实践分别控制构建、制作发行版本和部署的权限。DORA 建议跨环境晋级同一制品，将环境配置与制品分开。Argo CD 推荐在适合的 Kubernetes 项目中独立维护环境清单。启用自动同步后，对跟踪仓的写入就可能触发部署，自动同步应用也不能直接使用 Argo CD 的应用回滚操作。GitOps 因此是独立部署工程的有力实例，其他项目可以沿用已有流水线或运行平台。[Google SRE 发布工程](https://sre.google/sre-book/release-engineering/) · [DORA 部署自动化](https://dora.dev/capabilities/deployment-automation/) · [Argo CD 仓库实践](https://argo-cd.readthedocs.io/en/stable/user-guide/best_practices/) · [Argo CD 自动同步](https://argo-cd.readthedocs.io/en/stable/user-guide/auto_sync/)

**YSS 相关工程实例。** SCRM 后端 `0833b736` 和桌面前端 `d77fb895` 的 CI 均配置了 `publish → promote-dev`。后者读取已发布制品，并在受保护默认分支及启用条件满足时向测试环境 GitOps 仓晋级。后端晋级代码会把镜像摘要写入目标清单。这为“制品由研发工程交接、指定环境由部署工作承接”提供了实际代码依据。本轮未查询线上流水线或集群，实际运行版本未知。[后端 CI](../../../SCRM/scrm-backend/.gitlab-ci.yml) · [后端晋级代码](../../../SCRM/scrm-backend/.gitlab/scripts/promote-image.py) · [前端 CI](../../../SCRM/scrm-frontend/.gitlab-ci.yml)

**建议的首版职责。** `deploy` 接收可追溯的制品、目标环境、配置或迁移兼容条件，以及覆盖本次动作的授权。沿现有发布入口执行后，分别记录期望版本、环境中观察到的版本、发布后关键路径及尚未恢复的组件。例如，镜像已上传、发布仓已提交、运行实例已换版、用户能完成一次写入，各自有不同的证据。自动同步环境的晋级写入应按其实际部署效果核对授权。结果未知时先查流水线和环境实况，再决定继续、暂停、回退或向前修复。涉及迁移时，应用回退与数据恢复各自核对依据。[YSS 构建部署手册](../../profiles/backend/.agents/skills/implement/references/build-deploy-guide.md) · [环境交付约定](../../.template-spec/agents/issue-tracker-operations.md#环境交付与运行反馈)

**交给 Maintain 的时机。** 发布期间由实际发布执行者观察本次变更，出现用户影响即可同步启动事件处置。Google 的金丝雀实践提示，新旧版本可能被同一故障依赖拖慢，需要同时看绝对服务指标。Cloudflare 在 2025 年 11 月 18 日的事故中恢复了正确配置，14:30 UTC 核心流量大体正常，直到 17:06 所有下游服务才恢复。交接时应写清已恢复的路径、剩余影响和接手人。观察多久取决于流量、风险和项目约定。[Google SRE 金丝雀发布](https://sre.google/workbook/canarying-releases/) · [Cloudflare 事故时间线](https://blog.cloudflare.com/18-november-2025-outage/)

## Maintain 如何把运行反馈带回研发

**外部事实。** Google SRE 从用户体验定义服务水平指标（SLI），并与产品、开发及生产负责人约定时间窗口内的目标（SLO）。Prometheus 对在线服务建议关注用户感知的错误与延迟，对批处理关注最近一次成功是否已晚到影响用户。容量将耗尽等情形也可能值得在用户受损前响应。Google 还明确，缺少专职 SRE 的团队仍然可以为关键服务设定目标。[Google SRE 的 SLO 实践](https://sre.google/workbook/implementing-slos/#getting-stakeholder-agreement) · [Prometheus 告警实践](https://prometheus.io/docs/practices/alerting/#what-to-alert-on) · [无专职 SRE 的实践](https://sre.google/workbook/team-lifecycles/#sre-practices-without-sres)

**建议的首版职责。** `maintain` 面向已有用户或下游消费者的运行服务。从关键用户路径、运行版本、告警或用户反馈入手，核实谁受影响、何时开始、影响是否持续。结合指标、日志、链路或实际访问缩小范围，记录缓解动作及恢复证据。服务恢复后，把复发预防项交给能修改相应资产的人。产品规则或假设变化回到 Spec，代码缺陷回到前后端，遗漏的跨端场景回到 Test，发布策略或环境配置问题回到 Deploy。紧急缓解沿项目已有授权执行，SLO 阈值由服务相关方决定。[Google SRE 事件响应](https://sre.google/workbook/incident-response/#main-roles-in-incident-response) · [Google SRE 复盘行动项](https://sre.google/workbook/postmortem-culture/#concrete-action-items)

**何时单独安装。** 持续维护服务目录、告警规则、诊断与恢复手册或事件行动项的工作区，适合成为 `maintain` 工程。开源 kube-prometheus 在同一项目中同时维护 Kubernetes 清单、仪表盘和告警规则，说明部署与运维资产也可能天然共处。若一个团队在同一个根目录管理这些资产，可以选其主要职责作为 Profile，再补装另一项技能。仓库中现有的 `retro` 专用于 Agent 会话复盘，生产事件应使用事件证据和真实服务时间线。[kube-prometheus 项目说明](https://github.com/prometheus-operator/kube-prometheus) · [现有 retro 定义](../../.agents/skills/retro/SKILL.md)

例如，沿用上文“联系人保存成功后客户端超时”的场景，Test 可以在隔离环境重放同一请求并核对只保存了一条。Deploy 可以回读本次变更对应的运行版本，并在目标环境用获准的测试身份做最小冒烟。Maintain 可以从真实用户反馈或已有业务指标核实重复保存是否仍在发生。这里后两项是交接示例，11 月试点的隔离验证记录只支持第一项。

## 两种安装方式如何共存

| 方案 | 能服务的场景 | 对本次目标的取舍 |
| --- | --- | --- |
| 只给原三个 Profile 增加可选技能 | 同一工程偶尔联调、发布或跟踪线上问题，使用成本低 | 专项工程仍要借用不合适的安装身份 |
| 只增加三个独立 Profile | 能为测试工程、部署仓、服务运行工作区提供清晰入口 | 已安装的工程容易为一次任务重复接入，专业方法也容易出现多份 |
| **独立 Profile 与共享可选技能并存** | 专项工程默认获得本职能力，现有工程显式选用，混合工程选一个主身份即可 | **推荐。** 主要维护成本是有效技能清单、依赖资源、CLI 与宿主入口的一致性 |

建议把以下内容作为首版分发的最小范围。表中为拟议能力，实际技能名称可在设计时确定。

| 专项 Profile 默认的专业方法 | 已有工程按需补装后的典型用途 | 复用及成果归属 |
| --- | --- | --- |
| `test` 跨仓场景设计、组合执行、按验收条款解释结果 | Spec 核对约定行为的证据，Backend/Frontend 对明确的版本组合做联调或回归 | 复用原验收、工程测试及项目已有驱动。可复用的跨端场景由实际承接工程维护，接口两端继续维护各自的契约测试 |
| `deploy` 环境与制品核对、执行既有发布入口、换版和恢复验证 | 研发工程在获得相应授权时，把指定候选部署到指定环境并回读实况 | 复用现有 CI/CD、环境配置、迁移说明和运行平台。部署记录留在实际发布系统或环境仓 |
| `maintain` 服务观察、影响分诊、恢复核实、改进回流 | 产品 Home 整理用户反馈，研发工程定位回归或承担值班，部署工程跟踪遗留影响 | 复用已有监控、事件记录和问题跟踪。服务目标及告警留在服务责任方，永久修复留在能改变行为的工程 |

三项专业方法适合在共享技能源各维护一份。专项 Profile 将本职方法列入默认集合，原三个 Profile 把适用方法纳入**可补装集合**。已有工程通过本 Profile 的技能目录选择，单纯日常升级不应扩大其默认安装。共享方法从目标工程读取命令、环境和测试驱动。Pact、Playwright、Argo CD、Prometheus 等工具各自在已采用它们的工程中接入。测试套件、环境清单、告警路由及凭据归实际项目管理，模板提供方法与必要参考。[技能内容源与投影约定](../agents/skills-maintenance.md) · [工程接入与 Git 边界](../../.agents/skills/setup-yss-harness/references/project-onboarding.md) · [CLI 技能选择](../../../yss-cli/src/project/plan.rs)

**正式支持的影响面。** 模板需定义三个 Profile 在两种安装范围下的入口、默认技能、可选成员和必要参考，并核对受影响的宿主副本。CLI 的类型、Bundle 构建路径、加载时的“三个 Profile”数量检查，以及工作台工程选择目录均显式列出三类。仅增加模板目录无法使现有二进制接受新名称。将来实施时，最有区分力的兼容性验证是新名称能否实际安装、旧收据能否保留身份和用户定制、旧工程能否只补选中的专业技能，以及目标宿主能否读到同一份有效内容。当前研究验证到现役 CLI 的预览行为。[模板 Profile 状态](../process/profile-status.yaml) · [Bundle 构建与清单选择](../../../yss-cli/src/bundle/build.rs) · [Bundle 加载校验](../../../yss-cli/src/bundle/mod.rs) · [工作台工程目录](../../../yss-cli/src/workbench/engineering.rs)

## 优先试什么，还有哪些未知

| 建议顺序 | 可以复用的依据 | 怎样判断独立 Profile 或按需技能值得继续 |
| --- | --- | --- |
| **先用 Deploy 验证独立工程安装** | SCRM 已有受条件约束的测试环境晋级配置，制品与目标环境的责任容易分辨 | 选下一次原本就要做、已有授权的测试环境变更，观察接手人能否从既有记录找到制品、运行版本与关键路径结果。若其全部工作长期都在单一应用仓完成，优先用可选技能 |
| **用 Test 验证既有工程按需补装** | 有真实跨仓场景及曾经漏过的字段差异，可对照既有做法 | 选下一条有实际变更的跨端验收，观察能否复用两端测试，把新增工作集中在组合与最终状态。若同一套跨端用例持续服务多个实现并有维护人，再试独立测试工程 |
| **为 Maintain 选定一个在运行的服务** | 有成熟的外部实践和 YSS 反馈约定，本次取样缺少具名服务的连续运维记录 | 用现有告警或一次有时间线的真实事件，检查能否从用户影响追到恢复和改进负责人。若值班和运行资料都由同一研发工程维护，先在该工程补装 |

可比较采用前后同一服务的具体记录，例如发布后寻找实际版本花了多久、跨仓缺陷能否在相同输入下复现、一次异常能否找到恢复依据和后续行动负责人。当前没有团队工时、事故频率或多项目采用数据，无法量化节省，也无法断定三种专项仓都应立即建立。

**留给试点团队的三个决定**是首个跨仓旅程由谁长期维护、哪个目标环境允许何种操作、以及首个运行服务的用户目标与响应人。它们决定试点选择和观测方式。已确认的两种安装场景与 Deploy 首版范围可以直接用作后续设计输入。

本次依据为模板及相邻 CLI 的指定提交、当前安装二进制、SCRM 的两份已提交 CI 配置与既有试点记录，以及上文直接链接的 Google、开源项目和事故一手资料。没有访谈值班或业务人员，也未核查私有事故单、运行生产或执行部署。本次交付仅为本报告。

<a id="matt-pstack"></a>

## Matt Skills 与 pstack 如何支持 Test 和 Deploy

**建议引入两套上游的部分设计，由 YSS 维护两个面向任务的技能。** Test 的主要增量是从原验收条款走到跨仓用例、真实结果和缺陷归属。Deploy 的主要增量是从已交接的制品走到指定环境的运行版本和业务冒烟。前者可以改写上游的验证方法，后者要由 YSS 根据项目现有发布通道编写。建议沿用原型中便于讨论的两个名称 `yss-integration-testing`、`yss-application-deploy`。正式名称和采纳状态以将来的交付为准。[原型中的示例名称](../../prototypes/2026-12-09-test-deploy-maintain-profiles/engineeringDemo.ts) · [待审规格 FR-05、06、09 至 11](../../docs/spec/2026-12-09-test-deploy-maintain-profiles/2026-12-09-test-deploy-maintain-profiles-spec.md)

### 这次具体查了哪些版本

| 官方来源 | 12 月 9 日固定快照 | 与 YSS 既有研究的差异 |
| --- | --- | --- |
| Matt Pocock 的 `mattpocock/skills` | `1fffdf0c54d9`。仓内插件清单版本 1.3.2，显式登记 27 项。相关入口为 `tdd`、`diagnosing-bugs`、`pr` 和 `wizard` | 对比本仓 11 月记录的 `5863806d`，与本题最相关的 `tdd`、`diagnosing-bugs`、`pr` 三份主文件和插件清单均无差异。新增价值在它们如何服务跨仓验收。[固定清单](https://github.com/mattpocock/skills/blob/1fffdf0c54d934d4cde43044cdf7477ec5284dfd/.claude-plugin/plugin.json) · [YSS 已有适配记录](../../.template-spec/agents/matt-skills-adaptation.md) |
| Lauren Tan 的 pstack，位于 Cursor 官方 `cursor/plugins` | `e8c120c934bf`。插件清单版本 0.15.51，`pstack/skills/*/SKILL.md` 共 60 项，其中 59 项标记为仅显式调用。另有 22 份 `poteto-mode` 工作手册，`Shipping` 属于手册 | 对比 11 月 19 日的 `35a90942`，新增的两个技能是 `no-prose`、`reframe`。本次重点核对的验证生成、验证维护、幂等原则和 Shipping 四份文件均无差异。旧报告中的 58 项是当时的计数。[固定清单](https://github.com/cursor/plugins/blob/e8c120c934bfba4e95da2644a9fa573181c92bff/pstack/.cursor-plugin/plugin.json) · [固定技能目录](https://github.com/cursor/plugins/tree/e8c120c934bfba4e95da2644a9fa573181c92bff/pstack/skills) · [YSS 11 月宿主实测](2026-11-19-pstack-skills-research.md) |

### Test 可以直接借鉴哪些设计

| 上游方法 | 建议在 YSS 怎样使用 | 由谁承担其余工作 |
| --- | --- | --- |
| Matt `tdd` 用可观察的公开行为选择测试入口，预期来自需求、独立样例或已知事实。pstack 的行为测试原则用两种变化检验断言质量 | 写下“哪种业务错误会让此例失败，哪种内部重构仍应通过”。例如重试后应只有一条记录，预期来自验收条款。两个成功响应无法回答有几条记录，选择能观察条数的查询入口。若公开接口隐藏重复，而验收确实要求核对持久化，可在获准的测试环境增加只读核对 | YSS 已有 `tdd` 接受显式测试优先开发，Backend 有自己的接口与集成测试。Test 接到已有用例可以直接运行。验收已约定观测边界时直接沿用。仅在边界选择会改变业务结论且缺乏依据时，请业务方澄清。补写产品实现使测试转绿由研发承接。[Matt 的行为断言](https://github.com/mattpocock/skills/blob/1fffdf0c54d934d4cde43044cdf7477ec5284dfd/skills/engineering/tdd/SKILL.md#L12-L32) · [pstack 的两种变化](https://github.com/cursor/plugins/blob/e8c120c934bfba4e95da2644a9fa573181c92bff/pstack/skills/principle-test-behavior-not-implementation/SKILL.md#L7-L16) · [YSS 的 TDD](../../.agents/skills/tdd/SKILL.md) · [Backend 测试](../../profiles/backend/.agents/skills/yss-backend-testing/SKILL.md) |
| pstack `create-verification-skill` 从仓库找到启动方式、用户入口、数据和可观察终态，生成项目专用的 `verify-<app>`。配套维护技能区分用例说明过期、驱动做不到、产品行为有误 | 最值得引入的设计是把项目自己的可重复用例与通用验证方法分开。先用已有用例。有承接仓写权且确有覆盖缺口时，才补对应场景。运行后保留能复查的证据，隔离数据并清理本轮创建的临时资源。驱动达不到的路径标为未验证 | 项目维护实际命令、测试身份、数据准备与用例。产品缺陷交给实现仓。首版无需为每个项目生成 Cursor 技能、每个功能维护一套地图，或为一次验收启动云端代理。[生成技能的实际产物](https://github.com/cursor/plugins/blob/e8c120c934bfba4e95da2644a9fa573181c92bff/pstack/skills/create-verification-skill/SKILL.md#L9-L40) · [三种缺口如何归属](https://github.com/cursor/plugins/blob/e8c120c934bfba4e95da2644a9fa573181c92bff/pstack/skills/maintain-verification-skill/SKILL.md#L19-L37) |
| Matt `diagnosing-bugs` 用稳定的失败路径缩小问题，修正后重新运行原始场景。pstack `tdd` 首选廉价、聚焦的缺陷回归，也明确考虑重型集成场景的成本 | 对跨仓失败保留能让接手人复现的最小输入、版本和失败观测，修复后回到原验收路径。只有客户端接通替身时，如实记录该层观察范围。能由契约或服务测试回答的条款沿用已有结果，把真实跨端执行留给依赖组合或数据终态的条款 | 失效原因不明时可选用既有 `diagnosing-bugs`。修改产品行为由能维护该行为的工程承接。Google 的测试实践也解释了大规模端到端测试的反馈成本。[Matt 的原场景复验](https://github.com/mattpocock/skills/blob/1fffdf0c54d934d4cde43044cdf7477ec5284dfd/skills/engineering/diagnosing-bugs/SKILL.md#L114-L128) · [pstack 的缺陷回归](https://github.com/cursor/plugins/blob/e8c120c934bfba4e95da2644a9fa573181c92bff/pstack/skills/tdd/SKILL.md#L8-L24) · [Google Testing Blog](https://testing.googleblog.com/2015/04/just-say-no-to-more-end-to-end-tests.html) |

**用已有工程事实检验。** SCRM 联系人试点在服务端已经保存后主动丢弃客户端响应，以同一输入和幂等键重放，数据库仍只有一条记录。随后保留数据库卷重启服务，用新的浏览器会话读回列表与详情。这给出了 Test 应采集的证据层次。若页面显示“成功”却读到两条，原验收应判失败。若只有模拟响应，则持久化条数仍待验证。前者的成功记录来自 11 月试点，后两种是用来区分结论的反例，此次未重跑业务系统。[SCRM 真实联调与重启记录](2026-11-17-full-lifecycle-spec.md#工程与真实环境结果)

### Deploy 可以借鉴到哪一步

| 候选 | 上游实际终点 | 对 YSS 的取舍 |
| --- | --- | --- |
| pstack `Shipping` 与 `Babysit` | Shipping 独立验证一串 PR，将符合条件的变更依次合入主干，回读合并状态和目标分支。Babysit 跟进 PR 的冲突、评审与 CI。Shipping 中的“已入队”和“已合并”有不同证据 | 吸收“结论绑定到所验证的候选，操作发出后从目标系统回读”。环境验收另要读出实际版本并运行冒烟。PR 合并可能触发 GitOps 自动同步，仅获制品交接或只读核对授权时，向环境仓合并也会超出授权。[Shipping 原文](https://github.com/cursor/plugins/blob/e8c120c934bfba4e95da2644a9fa573181c92bff/pstack/skills/poteto-mode/playbooks/shipping.md#L3-L12) · [Babysit 原文](https://github.com/cursor/plugins/blob/e8c120c934bfba4e95da2644a9fa573181c92bff/pstack/skills/poteto-mode/playbooks/babysit.md#L3-L10) |
| pstack 的直接验证和幂等原则 | 前者要求查看实际产物或行为，后者要求从当前状态恢复中断的操作。两者都不提供待部署项目的通道或环境权限 | 受理后回执丢失，先按原操作编号、候选标识及目标环境查询。出现新旧实例共存就按组件记录。若无法读回或无法证明重试安全，保留未知并交接。应用已回退后，迁移过的数据仍须另行核实。已有流水线自身能否安全重试要看项目证据。[直接验证原则](https://github.com/cursor/plugins/blob/e8c120c934bfba4e95da2644a9fa573181c92bff/pstack/skills/principle-prove-it-works/SKILL.md#L7-L11) · [幂等原则](https://github.com/cursor/plugins/blob/e8c120c934bfba4e95da2644a9fa573181c92bff/pstack/skills/principle-make-operations-idempotent/SKILL.md#L7-L15) · [YSS 现行环境交付约定](../../.template-spec/agents/issue-tracker-operations.md#环境交付与运行反馈) |
| Matt `pr`、`wizard` 与仓内发布工作流 | `pr` 帮助说明影响及可逆性，`wizard` 为须由人完成的一次性配置或切换编写操作指南。仓库自身的 Release 工作流创建版本 PR、执行打标签命令。另有实验性的 `software-factory` 描述工厂与一次运行的词汇，未列入插件清单 | 在确有迁移或人工步骤时，借用“可否恢复、谁执行、如何复验”的问题。项目既有 CI/CD、GitOps 或可执行手册继续承担环境变更。缺通道时说明缺口和接手方。制品上架仍由制品所有者交接。[Matt 的 PR 风险说明](https://github.com/mattpocock/skills/blob/1fffdf0c54d934d4cde43044cdf7477ec5284dfd/skills/engineering/pr/SKILL.md#L158-L170) · [Wizard](https://github.com/mattpocock/skills/blob/1fffdf0c54d934d4cde43044cdf7477ec5284dfd/skills/engineering/wizard/SKILL.md#L1-L15) · [仓内发布工作流](https://github.com/mattpocock/skills/blob/1fffdf0c54d934d4cde43044cdf7477ec5284dfd/.github/workflows/release.yml) · [实验性设计](https://github.com/mattpocock/skills/blob/1fffdf0c54d934d4cde43044cdf7477ec5284dfd/skills/in-progress/software-factory/SKILL.md#L1-L24) |

**YSS 需要自己补全的部分。** 在 SCRM 后端，发布作业可读回镜像仓的摘要，晋级作业将摘要写入测试环境的 GitOps 配置。相应作业成功时，其记录分别能证明“制品可取得”和“已提交期望状态”。此次复读配置，目标环境当时实际运行的版本仍未知。Deploy 还要从所指环境读出运行制品标识或可追溯的等价版本，并验证一个获准的关键业务路径。如果环境支持金丝雀发布，可以沿项目已有策略对照新旧实例的重要信号，报告观察范围。没有金丝雀的项目同样可以按现有发布方式完成版本回读与冒烟。[SCRM 后端 CI](../../../SCRM/scrm-backend/.gitlab-ci.yml) · [GitOps 晋级代码](../../../SCRM/scrm-backend/.gitlab/scripts/promote-image.py) · [Google SRE 的金丝雀发布与对照](https://sre.google/workbook/canarying-releases/)

### 两个技能怎样交付给工程和 Bot

| 建议入口 | 任务输入 | 本轮应交付的结果 |
| --- | --- | --- |
| **Test · `yss-integration-testing`** | 原验收条款、参与仓及版本、可用入口、授权环境和测试数据。用例写权按承接工程单独核对 | 说明使用的用例、真实或模拟依赖、预期与实测终态、逐项通过或失败及未验证范围。只获运行权可执行已有用例。确需新增用例且有写权时，留下可重复执行的场景。产品缺陷及修复后的复验条件交回实现仓。对应 FR-05、11 和 AC-06、07、15、19、22 |
| **Deploy · `yss-application-deploy`** | 与制品对应的不可变标识或等价校验依据、指定环境及动作授权、现有通道、必要的配置、迁移与恢复条件 | 经既有入口执行，关联原操作记录，分别报告期望版本、已观察到的实际版本和关键路径冒烟结果。已受理、部分生效、无法观测各自保留。成功须同时有对应环境的版本和业务结果。对应 FR-06、08、11 和 AC-08、09、12 至 14、20 至 22 |

识别任务时，工程师说“用这组前后端版本重跑订单重试验收”应能找到 Test，说“为服务补一个单测”沿用原工程测试入口。说“把候选 A 发到联调环境并核实结果”应能找到 Deploy，说“打包 CLI 并上架”则沿用制品发行技能。这四种请求也适合检查宿主是否选对方法。[既有后端测试入口](../../profiles/backend/.agents/skills/yss-backend-testing/SKILL.md) · [既有 CLI 发行入口](../../.agents/skills/release-yss-cli/SKILL.md)

工程侧建议各在共享源维护一份。Test、Deploy 工程默认带本职技能，六类工程都能按需补装，`project` 和 `skills` 安装都能打开必要参考。若要引用 Backend 独有的文件，需先核实其能随所选技能分发，避免技能单装后引用失效。项目特有的用例、脚本、环境坐标和凭据仍由所属项目管理。选角色、安装技能、执行一次任务分别沿用现有入口。[工程安装规则 FR-01 至 04](../../docs/spec/2026-12-09-test-deploy-maintain-profiles/2026-12-09-test-deploy-maintain-profiles-spec.md#工程选择与兼任) · [模板的技能来源与分发约定](../agents/skills-maintenance.md)

**Bot 必须显式映射本职技能。** 用当前工作台源码的 `discoverAssistantSkillsWithContent` 做了隔离实测。临时工程只放入三份普通技能样本，分别用上表两个名称和 `vue-best-practices`，关闭全局技能来源。直接传入角色值后，得到以下默认结果。[当前角色与技能映射源码](../../../yss-cli/workbench-node/src/contexts/bot-cognition/infrastructure/local-bots-admin.ts) · [待审规格 AC-18、21、22](../../docs/spec/2026-12-09-test-deploy-maintain-profiles/2026-12-09-test-deploy-maintain-profiles-spec.md#验收条件)

| 隔离样本的输入 | 实际观察 |
| --- | --- |
| 已登记角色 `frontend` | 默认启用 1/3，仅 `vue-best-practices` |
| 直接给发现函数传入 `test`，再传入 `deploy` | 两次均默认启用 3/3，连另一角色的本职技能与前端技能一起启用 |
| 对 Deploy 样本保存同指纹的显式关闭选择，再次读取 | 部署技能保持关闭 |
| 将本工程来源设为禁止，再次读取 | 发现 0 项 |

实验使用 Node.js 24.14.1 和相邻 CLI 工作树源码（文件 SHA-256 前缀 `3899e97d1533`），提交 `195bef1b` 中也存在相同的默认回退表达式。测试直接调用发现函数，新角色在现行创建入口尚不可选，未创建 Bot 或派发任务。另一个分发差异是现有发现逻辑会过滤仅显式调用的技能，自动采用的候选需要与当前宿主的调用规则相容。直接复制上游并加角色名，不能满足 AC-18。应分别配置本职默认项、允许的来源和已保存选择，并让角色缺项可见。**缺技能但已有获准用例或发布手册时，可按项目方法执行并记录来源。有技能但缺本次环境写权时，只做获准核对。**[工作台的技能发现、指纹和默认选择](../../../yss-cli/workbench-node/src/contexts/bot-cognition/infrastructure/local-bots-admin.ts) · [已有原型评审状态](../../prototypes/2026-12-09-test-deploy-maintain-profiles/README.md)

### 引入代价与试用判据

| 选择 | 什么时候值得 | 当前判断 |
| --- | --- | --- |
| 继续只用已有技能和项目手册 | 一个团队已有成熟用例和发布记录，任何接手人都能找到实际结果 | 可以作为对照，也是缺本职技能时的有效路径。跨仓结果归属、Bot 默认选择需要另行表达 |
| 整包装入 Matt 或 pstack | 团队明确要采用其完整宿主、项目生成方式或 PR 协作流程，并有维护人验证这些依赖 | 首版不建议。会重复本地 TDD、排障等能力，部分上游入口依赖显式调用或 Cursor 云端执行，两包均缺少本项目的目标环境事实和权限 |
| **借鉴上述方法，维护两个 YSS 专项技能** | 专项工程和兼任工程需要同一套入口，助手还要能识别缺项并使用已有方法 | **推荐。** 增量维护集中在两个入口、它们随包附带的参考、工程可选目录及 Bot 映射。上游两份许可均为 MIT。若复制或实质改写原文并分发，应按各自许可随副本保留版权和许可声明，包括单装产物。仅借鉴设计时，用 YSS 自有文字表达，并记录固定来源和本地取舍。[Matt 许可](https://github.com/mattpocock/skills/blob/1fffdf0c54d934d4cde43044cdf7477ec5284dfd/LICENSE) · [pstack 许可](https://github.com/cursor/plugins/blob/e8c120c934bfba4e95da2644a9fa573181c92bff/pstack/LICENSE) |

要判断两个入口能否改善实际交付，可以让现有方法与拟议技能在相同版本、工具和权限下分别处理同一份隔离输入，检查实际读取了哪个方法、结论能否由另一人复核。Test 看能否识别“两次响应都成功但落了两条”，以及只接通模拟时能否留出缺口。Deploy 用只读记录回放“已受理但版本未知”“新旧实例并存”“已换版但冒烟失败”，检查是否误报完成或建议重复触发。对照期间不重复向同一环境发布。再选一项原本就要进行且已获授权的真实联调和一次正常环境发布，各跟踪一次，记录查找证据的时间与接手人返工。若旧方法同样可靠且负担更低，可缩减新技能内容。若接手人仍无法读取指定环境或核实结果，应优先解决该项目的观测缺口。pstack 的 Eval 也提供了同任务、同模型、保留对照和负例的比较思路。[pstack Eval](https://github.com/cursor/plugins/blob/e8c120c934bfba4e95da2644a9fa573181c92bff/pstack/skills/poteto-mode/playbooks/eval.md#L13-L20)

截至本次续研，实际证据覆盖两套上游固定源码、YSS 现有方法、既有业务联调记录和工作台发现函数。尚无这两个候选技能的真实执行对照或效率数据。本次只更新调研报告。用户已选择将含 Bot 的业务规格与验收、原型与交互说明两项都保留待审。此次核对的规格版本为 `0dabc8f79a3d`，原型版本为 `162bced61484`。
