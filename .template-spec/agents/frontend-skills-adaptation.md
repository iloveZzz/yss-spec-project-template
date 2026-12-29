# Frontend 技能来源与适配

本记录说明 2026-11-07 导入的来源、分发范围与本仓取舍，不是应用验收或审批材料。最初三个技能的共享内容源均为根 `.agents/skills`；Frontend 按显式白名单选择分发，Spec 按需可用但不增加默认安装，Backend 不分发这三个技能。安装后按目标工程的技能目录发现，不依赖来源工程或本机绝对路径。

## 本次来源

| 技能 | 直接来源与读取版本 | 分发文件 |
|---|---|---|
| vue-best-practices | SCRM `pd-spec/.agents/skills/vue-best-practices`；HEAD `6cb922195bab1cfab68832e70545bf5e9a3ee354` | 25 个：SKILL、LICENSE、upstream.json、22 份参考 |
| create-adaptable-composable | SCRM `pd-spec/.agents/skills/create-adaptable-composable`；同一 HEAD | 3 个：SKILL、LICENSE、upstream.json |
| yss-frontend-application | SCRM `scrm-frontend/.agents/skills/yss-frontend-application`；HEAD `9cb5093f5eca12eeec73b04e7be663fad845ae87` | 初次导入 19 个，包含技能、菜单元数据、参考和示例资产。当前分发范围见下文 |

读取时上述来源技能范围均没有 Git 未提交变更；未修改来源 SCRM 工程。文件统计排除 `.DS_Store` 和 `__pycache__`。应用技能来源共 31 个文件，未导入 `evals/` 下的 12 个文件和 来源工程的节流测试，不分发脚本或测试套件。

两个 Vue 技能原始来源均为 [vuejs-ai/skills](https://github.com/vuejs-ai/skills/tree/198f0cd8f7f9c0a3d9b566ccc16de6677519ee78)，`sourceRevision` 为 `198f0cd8f7f9c0a3d9b566ccc16de6677519ee78`，许可证为 MIT；metadata 版本分别为 `19.1.0` 和 `17.0.0`。原有 `upstream.json` 与 LICENSE 原样保留，不用本次适配内容替换上游 revision。

原来源记录的局部修补继续保留：Vue SFC 类型示例补 `lang="ts"`，fallthrough 属性存在性判断避免缓存过期，composable 的 document 访问保留 SSR 检查。YSS 应用技能没有独立 `upstream.json` 或技能级 LICENSE；其历史第三方研究、来源与限制保留在技能 `references/source-adaptation.md`，不据此新增许可证声明。

## 本仓适配

- `vue-best-practices/SKILL.md`：将“所有 Vue 任务必须使用”和四份参考全量必读改为响应性、SFC、数据流、组合式职责按需读取；纯文案、颜色、间距不触发。项目约定与授权优先，SFC 顺序沿用项目习惯，不因技能安装获得实现、提交或发布权限。
- `create-adaptable-composable/SKILL.md`：明确只在接口确需响应式/普通输入时使用，保留 callback 与 getter 的区别；`toValue` 和 `toRef` 归一化签名要求 Vue 3.3+，Nuxt 以实际解析的 Vue 版本为准。只读 review 不转实现。
- 应用 SKILL 与 `bootstrap`、`project-structure`、`quality-tooling`、`vueuse`：移除未分发 starter、结构检查命令、评估目录和测试文件的依赖；初始化按目标工程现有方法或核验后的官方工具，检查使用真实存在的工程入口，不新增统一脚本门禁。
- `openapi`、`source-adaptation`：将来源版本、模板、已验证描述明确标为历史观察，本次文档导入不证明客户端生成或应用运行成功。
- `verification`：保留工程、同条件视觉、关键交互三类还原证据，模拟/真实服务分开；独立评审只按用户明确要求或实际需要安排，不作为统一交付前置。
- `integration-design`：改为本次职责与分发边界，替换来源三技能/脚手架实施方案。其余工程、设计交接、组件与可选能力参考保持原内容。

2026-12-14 更新。应用技能保留三个示例资产，分别为 `assets/frontend-handoff.md`、`assets/openapi/orval.config.ts`、`assets/openapi/transport.ts`。轻量单页读取改用 Starter 已有的 `@vueuse/core`，不再随技能分发旧请求库的补丁与专属许可文件。首次导入的历史数量不代表当前包体。

初次导入未纳入 `yss-frontend-scaffold-generator`，后续重新引入见下文。当时的组件规则由应用技能内置，2026-11-21 起按下文分发独立的 `shadcn-vue`。组件复用与生成遵循实际锁定版本、本地组件、Tailwind 4 与 Reka；不采用上游 AUTO、`@latest`、强制表单库或嵌入 CLI 对项目授权的扩张。保留 pnpm、Vue 3、TypeScript、按需使用 VueUse、现有工程保护与取消不等于撤销的边界。

## 副本与证据边界

根 `.claude/skills` 的三个技能入口是指向 canonical 内容的链接；根 `.workbuddy/skills` 保持普通副本。Frontend 复用根共享主源，其 WorkBuddy 有效副本位于 `profiles/frontend/.workbuddy/skills`。本说明在 Frontend 的 `.template-spec/agents` 下保留同内容副本，随 Spec 与 Frontend 对应安装模式的资源清单分发。

初次导入执行范围、技能内相对 Markdown 引用、来源/许可证保留及副本一致性核对。没有运行应用构建、接口生成、浏览器视觉/交互、技能宿主发现或真实接口联调；没有提交、推送或发行。结构核对不能替代这些运行证据。

## 最小工程整合

以 SCRM `a5a331548bf7d2d4c46153506c4b823b4bcd14eb` 为固定参考，新增第四个共享前端技能 `yss-frontend-scaffold-generator`。Frontend 默认 13、可用 17；Spec 默认 16、Backend 默认 41 不变。轻量技能调用原生 CLI，静态 starter 仅在 Frontend Bundle 中，安装技能不复制它。请求与 OpenAPI 按任务接入；来源、许可和裁剪详见新技能包内 references/source-adaptation.md。Spec 的设计升级仍在原有 yss-design-system 中，不新增 Design Profile。

## 官方组件按需接入（2026-11-08）

三个现有技能补齐官方组件发现、固定兼容来源、必要依赖/配置、现有主题适配和实际验证；共享正文为项目根 `.agents/skills/yss-frontend-application/references/component-engineering.md`。该自包含叶子随 Spec/Frontend 的设计技能在 project、skills 两种模式分发，不安装完整应用技能；默认/可用技能集合不变。大版本升级、已有定制和全局主题变化先提供具体方案，由用户决定。starter 仅增加 YSS 自有组件配置，不更新固定组件、许可、依赖锁或主题；上游来源身份保留，规则适配不冒充上游升级。


## 2026-11-17 共享研发与拆票入口

按用户要求，Frontend 两种安装模式默认加入共享 `implement` 和 `to-tickets`，默认 15 项、可用库 19 项；仍由根 `.agents/skills` 提供唯一内容源。`implement` 协调明确研发，应用技能负责专业实现；`to-tickets` 仅在明确拆票时按意图区分业务和工程结果，研发任务也可单独读取工程拆分方法，不强制建立票据。局部开发与只读 review 直接使用应用技能。

新增入口沿用 Matt 原始来源记录与授权边界。需要追溯该次适配时，查模板源的 `.template-spec/agents/matt-skills-adaptation.md`，本段记录当时的选集。白名单、两模式资源、注册表、锁记录、前端 WorkBuddy 副本及入口文档同步更新。以上属于本地候选，实际安装内容以对应 CLI Bundle 为准，不代表公开发布或所有宿主已验证。


## 2026-11-17 历史记录（已停用）

2026-12-19 起，按 `.template-spec/agents/spec-reader.md` 查阅原件。业务分歧在原会话处理，独立作业仍沿原入口管理。下述旧方法只作历史记录。

### 原生命周期进度关联

Frontend 应用技能与共享 implement 按需读取 旧版进度指引，在日常终端、工作台作业及 PR/MR/CI 跟进中沿同一 Spec 身份与目标版本上报实际前端、后端和集成版本及证据。前端工程、视觉/交互验证和真实联调各自关联实际结果，确认与手工更正接续其适用范围及版本。既有任务及原验收继续使用，新增目标沿用户实际决定处理。

本轮同步根与 Frontend 的应用技能和共享 implement WorkBuddy 副本、PR/MR 叶子、两模式 skillReferences、共享进度方法白名单及来源说明副本。保留单一共享主源、默认成员、发现元数据和许可证，新 CLI 接口使用实际帮助核实后的契约。此处记录模板本地适配，实际安装、自然发现、浏览器与接口联调结果沿各次执行证据说明。

## 2026-11-21 前端组件与 hooks 基座

Frontend 的 `project` 和 `skills` 默认安装以下两个 skills.sh 技能。Spec 可按需补装。来源锁定上游提交，`skills-lock.json` 的 `upstreamHash` 记录 skills.sh CLI 针对原技能返回的摘要。YSS 维护的入口、参考与许可随 Bundle 分发。

| 技能 | 来源与版本 | YSS 分发内容 |
| --- | --- | --- |
| `shadcn-vue` | [skills.sh 目录](https://skills.sh/unovue/shadcn-vue/shadcn-vue) · [unovue/shadcn-vue v2.9.0](https://github.com/unovue/shadcn-vue/tree/39cb0b277f009e47de2dc62c4217755fb9a27eec/skills/shadcn-vue) | 保留组件组合、样式、CLI、MCP 和 registry 方法及 MIT 许可证。按需读取工程配置；安装和更新参考贴合本地组件、定制和实际 CLI。 |
| `vueuse-functions` | [skills.sh 目录](https://skills.sh/vueuse/skills/vueuse-functions) · [vueuse/skills 固定提交](https://github.com/vueuse/skills/tree/004812b4aa0815f5745ac30a6a7dc4927aec7b3d/skills/vueuse-functions) | 从该提交所用的 VueUse 15.0.0 文档精选 14 份函数参考，按浏览器交互、防抖节流、倒计时、串行轮询和日期显示组织入口。附技能和函数文档的 MIT 许可证。 |

Vue 3 组件行为与可适配的自定义 hook 继续使用已适配的 [vue-best-practices](https://skills.sh/vuejs-ai/skills/vue-best-practices) 和 [create-adaptable-composable](https://skills.sh/vuejs-ai/skills/create-adaptable-composable)。两项均通过 skills.sh 的 `skills add` 在临时工程按原始提交核对，保留上文记录的本地适配。技能安装与应用的 npm 依赖各自按需处理。

## 2026-11-23 加载与过渡及官方技能快照

Frontend 的 `project` 和 `skills` 默认加入 `yss-frontend-loading`。Spec 可按需补装。该技能依据 SCRM 的规格、桌面与移动实现和既有浏览器回归提炼加载范围、旧数据归属、操作约束与失败恢复，从该技能的 `references/scrm-case-study.md` 可查案例与固定版本。分发方法为共享主源、Claude 入口和 WorkBuddy 副本。

`shadcn-vue` 沿用原有默认入口和 v2.9.0 来源锁。随包附上该固定版本的八份官方材料和 MIT 许可证，覆盖组件选型、CLI 与 preset、表单与组合、主题、Registry 和 MCP。官方材料通过本地入口按需读取，按目标项目版本、定制及授权使用命令。上游安装摘要继续表示原始技能内容；快照路径及相对回链的修改见 `shadcn-vue/upstream.json`。

## 2026-11-25 VueUse 官方函数参考

2026-12-28 将 `vueuse-functions` 同步到 [VueUse 15.1.0 的技能提交](https://github.com/vueuse/skills/commit/1d68392e1c11b29cfbe95bb116e49889f260eb00)。对照上表的初始版本合并 8 份函数参考，保留 YSS 的倒计时和请求示例修订。来源摘要按 skills.sh 的原始技能目录算法计算，覆盖上游入口和 270 份参考。Frontend 的 `project` 和 `skills` 默认分发该技能、完整函数索引及 270 份离线参考。索引保留官方调用标记，主入口用常见工程场景引导按需查阅。既有参考的示例修正、MIT 许可和来源摘要继续随包分发，适配见 `vueuse-functions/upstream.json`。实际调用以项目安装的 VueUse 版本为准。

## 2026-11-25 FormKit 官方技能

Frontend 的 `project` 和 `skills` 默认分发官方单项技能 `formkit`，Spec 可按需补装。来源为 `formkit/formkit` v2.10.0 的 `packages/cli/assets/skills/formkit`，使用 MIT 许可证。技能包保留官方文档索引、核心表单、验证、Schema 和自定义输入方法。来源详情见技能目录的 `upstream.json`。[固定 Git 提交](https://github.com/formkit/formkit/tree/922642ee49989216c281e5cc8442ce01dc5986a0/packages/cli/assets/skills/formkit)

使用时先核对工程框架、锁文件和 FormKit 版本，优先采用 Vue 或 Nuxt 的适用资料。输入组件和语义主题沿用工程已有的 shadcn-vue，FormKit npm 依赖按任务采用。此说明随 Spec 与 Frontend 的两种安装模式通过 `skillReferences` 提供。

已采用 FormKit 的新建或改造表单推荐使用独立 `schemas/<name>.form.schema.json`。包内的 `references/yss-formkit-schema.md` 和 JSON 示例说明本地渲染定义、受限动态字段及应用校验与写入的边界。Vue 接入参考补充了局部 Provider、既有校验和按接口契约恢复写入的方法。

本地适配参考 SCRM `scrm-frontend` 在 `96f972d` 基线上的试点工作树。获客来源展示局部 Provider、本地控件、Zod 4 和原请求恢复，患者模板以自动化对照验证 `FormKitSchema` 渲染与既有提交投影的接线。获客来源的独立 JSON 当时属于后续接线设计，随技能提供的独立 JSON 为 YSS 本地示例。

## Google Modern Web Guidance

2026-12-01 首次引入 npm `modern-web-guidance@1.0.3`（源码提交 `cee1948ec7b01c87573c095703278ee80074563e`）。当前适配 [GoogleChrome/modern-web-guidance v1.0.5](https://github.com/GoogleChrome/modern-web-guidance/tree/f86bda736bdb4cf7391e097b74adb0c2c8b700d0)，对应 [npm 包源码](https://github.com/GoogleChrome/modern-web-guidance-src/tree/2dec81681c6730166f45a76ed27c0b202c148cf1)。上游技能正文与 npm 包内同名文件一致，原文 SHA-256 见 `upstream.json`。随包保留 Apache-2.0 许可。

Frontend 的 `project` 和 `skills` 都必装本技能，前端应用、脚手架和代码审查技能显式依赖它。Review 两种模式也预装本技能，不向被审工程写入配置。Spec 仍可选装。指南由 CLI 提供，模板不复制整套语料。前端首次安装提供用户自有 `.mwgrc`，保留定制，默认 `widely` 且关闭遥测。Vue starter 锁定开发依赖 `modern-web-guidance@1.0.5`。已有工程可使用固定版本的 `pnpm dlx`，无需改写依赖。Agent 在目标工程实际检索并读到指南正文后才算初始化完成，工具不可用时报告未完成。

集成边界确立「目标工程约定 / `DESIGN.md` > YSS 前端核心技能（`shadcn-vue` / `formkit` / `vueuse-functions` / `yss-frontend-loading` / `vue-best-practices`）> `modern-web-guidance`」优先级，禁止用原生 HTML 控件绕过本地 UI 底座。前端审查、检查和验证必须按本次改动检索，注明指南依据、证据和缺口。开发按领域检索（现代 CSS、A11y/语义、CWV 性能、安全、原生 Web API、自研原语）；模板默认以 Baseline Widely Available 为基线且禁止为单个前沿特性引入重型外部 Polyfill（允许各工程在自身 `AGENTS.md` 覆盖）；开发采纳指南时简述关键取舍，`legacy-scan` 仅限显式存量现代化体检，不纳入日常开发与 CI。此说明随 Spec、Frontend 和 Review 的两种安装模式通过 `skillReferences` 提供。

## 高保真原型复核与工程实现接续

`prototype-review` 记录已确认的体验、实际检查与演示边界。项目根 `.agents/skills/prototype-review/references/frontend-handoff.md` 随 `yss-frontend-application` 在 Spec 和 Frontend 的两种安装模式分发，独立复核能力按各 Profile 原有集合提供。应用技能用目标工程的组件、语义主题、路由和服务落实设计决定。`yss-frontend-loading` 从真实请求、权限与回执实现等待及恢复。交付沿本次工程、浏览器视觉及交互证据核对实际结果。
