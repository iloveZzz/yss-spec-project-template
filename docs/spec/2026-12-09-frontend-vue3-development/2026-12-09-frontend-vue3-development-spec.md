# YSS Frontend Profile Vue 3 研发能力增强规格

<!-- yss-spec {"schemaVersion":1,"scope":"Frontend Profile 的 Vue 3 技能分发、设计与验证导航、首期隔离验收","contentStatus":"ready","resources":[],"questions":[{"id":"OQ-01","title":"首期是否内置组件测试基线","kind":"decision","impact":"决定 Frontend Starter 是否承担组件测试依赖、配置和命令的维护","recommendation":"增强 Frontend Profile 技能，组件测试工具由项目按需采用","blocking":false,"affectedScope":"FR-01、FR-03、AC-01、AC-04","status":"resolved","resolution":"用户在当前聊天答复「按推荐继续」，采纳方案 A","appliedDecisionId":null},{"id":"OQ-02","title":"首期是否包含真实业务项目试点","kind":"decision","impact":"决定真实业务工程结果是否属于首期验收证据","recommendation":"首期在隔离环境验收，真实业务项目试点后续推进","blocking":false,"affectedScope":"FR-05、AC-06、AC-07、AC-08","status":"resolved","resolution":"用户在当前聊天选择「A · 隔离验证，真实试点后续（推荐）」","appliedDecisionId":null}]} -->

## 背景与目标

Frontend Profile 已覆盖 Vue 3 组件、VueUse、shadcn-vue、FormKit、异步反馈和 Google Modern Web Guidance。应用技能已经建议使用 Vue Router、Pinia 和 Vue 测试工具，但开发者通过 Profile 暂时找不到对应的三个 Vue 专题入口。设计对照、Vue 组件行为检查、契约模拟和浏览器复核也需要按任务选择，尤其是抽屉焦点、异步响应顺序和失败恢复这类无法仅凭构建判断的行为。 [前端应用技能](../../../.agents/skills/yss-frontend-application/SKILL.md) · [按场景启用的前端能力](../../../.agents/skills/yss-frontend-application/references/optional-capabilities.md) · [现有质量工具](../../../.agents/skills/yss-frontend-application/references/quality-tooling.md)

本期让开发者在已接入或新接入的 Frontend 工程中发现、使用对应技能，并用一个可运行的隔离场景检验这些指导。模板维护者以候选 Bundle 的实际安装、补装和同步结果核对分发范围。

## 需求与验收

### FR-01 默认提供 Vue 测试技能

Frontend 的 `project` 和 `skills` 两种安装模式均默认分发 `vue-testing-best-practices`。适用场景包括组件行为、依赖生命周期的 composable、异步 DOM 更新和竞态、Pinia 测试实例，以及 Teleport 弹层。技能按实际项目已有的测试命令与依赖提供方法。普通研发任务仍按影响决定检查深度。

#### 验收条件

| 验收编号 | 对应需求 | 前提与操作 | 可观察结果及不变项 | 验收方式 |
| --- | --- | --- | --- | --- |
| AC-01 双模式新装 | FR-01、FR-02 | 从同一候选 Bundle 分别按 Frontend `project`、`skills` 新装。查看各自的技能清单和适用宿主入口。 | 两种模式默认提供可读取的 `vue-testing-best-practices`。Router 和 Pinia 专题均列为可按需补装，初始安装中缺省。 | 实测 |
| AC-04 受管分发清单 | FR-01、FR-03 | 核对候选 Bundle 的分发清单、来源、许可证、相关引用和 Starter 依赖及脚本。 | 三项新技能均可定位到源码和适配说明，随包提供的相对引用可打开。两种 Frontend 模式的技能地图与实际安装结果一致。Starter 依赖和脚本与本期增强前一致。Spec、Backend 分发按各自原基线核对。 | 实测 |
| AC-07 保存失败和重试 | FR-01、FR-05 | 在详情抽屉编辑记录 B，让首次保存明确失败，再通过对应动作重试成功。 | 失败可见且保留编辑内容。重试成功后，详情和列表显示同一份已保存数据，原失败反馈结束。失败与重试的证据注明模拟数据及入口。 | 实测 |

### FR-02 按需提供路由与共享状态技能

Frontend 两种安装模式均可按需补装 `vue-router-best-practices` 和 `vue-pinia-best-practices`，每项可独立选用。路由技能覆盖深链、同一路由参数变化、守卫和前进后退。Router 4 是上游技能基线，项目使用其他大版本时，以锁定版本和官方迁移资料为准。Pinia 技能覆盖共享状态的所有者、响应式读取和会话或租户切换后的清理。页面草稿归页面，需要共享的筛选可由 URL 表达，服务端数据沿用项目的请求层。

**共享验收**　[AC-01](#fr-01-默认提供-vue-测试技能)，[AC-06](#fr-05-用隔离场景完成首期验收)。

#### 验收条件

| 验收编号 | 对应需求 | 前提与操作 | 可观察结果及不变项 | 验收方式 |
| --- | --- | --- | --- | --- |
| AC-02 按需补装技能 | FR-02、FR-03 | 在新装项目中通过受管技能入口分别补装 Router 或 Pinia 专题。完成后再次查询，再重复请求已装专题。 | 每次只增加选定专题及其适用资源。另一个专题保持补装前的状态。重复请求保持同一份安装，记录反映实际状态。 | 实测 |

### FR-03 来源可查，安装范围清楚

三个技能采用会话已核实的 `vuejs-ai/skills` 源码与 MIT 许可。每项技能提供可定位的上游路径、采用提交以及 YSS 适配说明，在 Frontend Profile 的技能地图、候选 Bundle 和适用宿主入口中呈现一致的职责与安装范围。

项目通过现有 YSS 入口发现、补装和同步受管技能，沿用 YSS 锁格式和文件保护规则。技能安装与应用依赖安装由各自的项目入口管理。仓库存在用户自有文件或同名定制时，按现有规则保留或报告冲突。Spec 与 Backend Profile 的分发沿用本期增强前的配置。

**共享验收**　[AC-02](#fr-02-按需提供路由与共享状态技能)，[AC-04](#fr-01-默认提供-vue-测试技能)。

#### 验收条件

| 验收编号 | 对应需求 | 前提与操作 | 可观察结果及不变项 | 验收方式 |
| --- | --- | --- | --- | --- |
| AC-03 存量工程升级 | FR-03 | 准备由本期增强前版本安装的 Frontend `project` 和 `skills` 工程，分别同步到候选 Bundle。准备自有文件和一个有不同内容的冲突样本。 | 两种模式下的默认测试技能均可发现。自有文件保留，冲突样本按项目的既有策略处理并有可读结果。同步后再预览能够区分已对齐项和仍需处理的冲突。 | 实测 |

### FR-04 形成设计到实际页面的可查路径

Frontend 原有导航补充一条完整的设计、实现与复核路径。开发者从适用的 `yss-design-ui`、`prototype-review`、已选原型和项目 `DESIGN.md` 取得设计与状态依据，用项目本地 shadcn-vue 组件、语义 token 与已有交互约定实现。涉及现代 CSS、无障碍、性能或浏览器兼容时，按现有触发条件查阅 `modern-web-guidance`。

设计与前端协作者可用宿主已有的视觉审查工具做精修。组件测试覆盖用户可观察的组件行为与确定性状态变化。实际浏览器负责焦点、布局、键盘和跨组件交互证据。若使用模拟接口或自动无障碍扫描，交付说明记录各自覆盖的行为。 [项目设计规则](../../../profiles/frontend/DESIGN.md) · [Google Modern Web Guidance](https://github.com/GoogleChrome/modern-web-guidance) · [Vue 测试指南](https://vuejs.org/guide/scaling-up/testing.html)

#### 验收条件

| 验收编号 | 对应需求 | 前提与操作 | 可观察结果及不变项 | 验收方式 |
| --- | --- | --- | --- | --- |
| AC-05 从原型到实现 | FR-04 | 从 Frontend 指引接手一个已有设计依据的抽屉，按设计复核、实现与现场检查顺序走读。 | 可定位原型或交互依据、主题与组件、测试边界和实际浏览器核对项。能够指出哪些状态适合组件测试，哪些焦点、布局和键盘结果需要实际浏览器观察。 | 实测 |
| AC-08 抽屉键盘与焦点 | FR-04、FR-05 | 用键盘打开抽屉、经过相关控件并关闭，执行时保持原触发控件仍在页面。分别在桌面与一个实际记录的窄屏宽度观察。 | 键盘可完成相关动作，关闭后焦点返回原触发控件。两种视口的编辑字段、错误反馈和保存动作均可直接查看或通过正常滚动到达。记录实际浏览器、视口和复核结果。 | 实测 |

### FR-05 用隔离场景完成首期验收

首期使用同一候选 Bundle，在隔离目录核对新装、按需补装和既有项目同步，并运行一条「列表 → 详情抽屉 → 编辑保存」的代表流程。场景可使用模拟数据，让每次验收都可安排同样的迟到响应、保存失败及重试条件。记录候选版本、运行方式、数据边界、实际使用的技能指导及对应的观察结果。

真实业务项目试点后续单独推进。选用确实在办、权限明确且有实际验收项的工程。若后续需要外部平台、提交、推送、发布或跨仓写入，沿对应授权执行。

**共享验收**　[AC-07](#fr-01-默认提供-vue-测试技能)，[AC-08](#fr-04-形成设计到实际页面的可查路径)。

#### 验收条件

| 验收编号 | 对应需求 | 前提与操作 | 可观察结果及不变项 | 验收方式 |
| --- | --- | --- | --- | --- |
| AC-06 迟到详情隔离 | FR-05、FR-02 | 模拟记录 A 的详情请求较慢。先从列表打开 A，趁 A 尚未返回切换到 B，先返回 B 再返回 A。 | 当前详情仍为 B。A 的迟到结果没有覆盖 B 的内容、编辑对象或当前反馈。 | 实测 |

## 业务范围与约束

### 范围与使用场景

| 使用者和场景 | 本期应能完成的动作 |
| --- | --- |
| 在 Frontend 工程开发或复核 Vue 组件的开发者 | 从默认技能找到 Vue 组件与 composable 的测试方法，沿用项目依赖和验证入口。 |
| 处理深链、路由参数、导航守卫或跨页面状态的开发者 | 根据实际项目版本查阅或按需补装对应专题，定位路由、页面、共享状态与请求层的职责。 |
| 做原型交接、设计还原或复核的设计与前端协作者 | 从现有 YSS 入口取得设计依据、原型版本和主要状态，选取适用的组件、平台指南和浏览器验证方法。 |
| 维护 Frontend Profile 的模板维护者 | 在隔离目录验证新装、按需补装、存量同步和一条从列表到保存的任务路径。 |

Vue 3、TypeScript、Vite、shadcn-vue、Reka UI 与现有项目设计约定继续作为本期基线。新增交付集中在技能与相应导航。项目仍按需采用组件测试工具，Starter 维持现有依赖和脚本范围。真实业务试点、Storybook 组件目录、Stitch 接入、请求层替换与框架升级各自作为后续独立范围。Storybook 适用于出现长期维护的共享组件和重复状态复核需求时再评估。 [Frontend Starter](../../../profiles/frontend/.template-spec/templates/frontend-starter/package.json) · [前端技能来源与适配](../../../profiles/frontend/.template-spec/agents/frontend-skills-adaptation.md)

### 验收要求

候选版本、命令使用方式与场景的具体构造由实施确定。上述预期用于确认本期功能范围，实施结果须按实际运行记录。代表场景的适用范围是模板能力和模拟业务流程。

### 已确认的取舍

| 编号 | 本轮聊天答复 | 采用结果 |
| --- | --- | --- |
| OQ-01 | 用户答复「按推荐继续」。 | 采用 A。增强 Frontend Profile 的开发、测试与设计技能。组件测试依赖、配置与命令由项目按需采用。见 FR-01、FR-03 和 AC-01、AC-04。 |
| OQ-02 | 用户选择「A · 隔离验证，真实试点后续（推荐）」。 | 首期采用候选 Bundle 安装与同步以及隔离运行证据。真实业务项目试点后续单独推进。见 FR-05 和 AC-06 至 AC-08。 |

当前正文与验收可供评审。两项答复覆盖具体取舍，整份规格的内容确认以用户对本稿的后续答复为准。代表流程由实施验收构造，本稿范围为模板维护规格。

### 采用依据

| 材料 | 采用范围 |
| --- | --- |
| [Frontend Profile 清单](../../../profiles/frontend/.template-source/distribution/bundle-profile.json)与 [Frontend 使用说明](../../../profiles/frontend/.template-spec/user-guide/cli/tutorial-frontend.md) | 以 `f35f3f25` 为调研基线，2026-12-09 复核本次涉及的分发状态。验收以实施时实际工作树与候选 Bundle 为准。 |
| [vuejs-ai/skills](https://github.com/vuejs-ai/skills/tree/198f0cd8f7f9c0a3d9b566ccc16de6677519ee78/skills)与 [skills.sh 目录](https://skills.sh/vuejs-ai/skills) | 采用在固定提交中已核实的三个专题。以 GitHub 中对应的 `SKILL.md`、引用与许可为来源依据。 |
| [Vue Router 5 迁移指南](https://router.vuejs.org/guide/migration/v4-to-v5.html)与 [Pinia 测试指南](https://pinia.vuejs.org/cookbook/testing.html) | 核对技能示例的版本边界和适用测试场景。 |
| [Storybook Agent 指南](https://storybook.js.org/docs/ai/connect)与 [Google DESIGN.md](https://github.com/google-labs-code/design.md) | 后续共享组件复核和新设计探索的候选参考。 |
