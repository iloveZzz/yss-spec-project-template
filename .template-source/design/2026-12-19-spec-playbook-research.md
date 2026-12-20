# YSS 工作台下一大版本调研｜让 Spec 回到需求与验收

2026 年 12 月 19 日 · 产品方向研究 · 覆盖工作台、CLI、模板与技能 · 供版本取舍使用

**最新回查。** [四份真实规格](#从真实规格打开原型)中有两份能在正文打开原型，现行 Playbook 却没有对应演示记录。入口取自当前规格可用的原型及交互说明。历史演示仍按原记录查证。

**本轮产品决定。** 三页的顺序为「规格」「Playbook」「需求与验收」。Playbook 保留四个入口，按要回答的问题选择「查依据」「核对约定」「看原型」「查实测」。决定随条款，改动、回执和发布记录随相应版本，独立材料可从「全部证据」找到。用户可以直接问“这条验收在哪个版本上测过”，看完原件就离开。无需开轮、选阶段、清待办或更新任何状态。

**初次调查发现的两个问题**是草稿能否如实阅读，以及一份实测能否在没有任何进度记录时被找到。现场数据和源码解释了截图中的草稿误报。当时的团队上报格式又要求每份普通报告都填步骤状态。即使把十个页签减到三个，这两处问题仍会留下。

| 本次明确的方向 | 建议落实方式 |
| --- | --- |
| 保留「规格」 | 默认打开正文。标题、来源和必要的版本差异随正文展示。 |
| 「规则与验收」改为「需求与验收」 | 保持功能需求（FR）、验收条件（AC）的原编号和业务约束。需求和验收各能独立检索，互相定位。 |
| 「生命周期」改为「Playbook」 | 按四个问题查证。取消八阶段导航，原件按原范围保留。全部证据默认收起各组。 |
| 其余七项彻底移除 | 删除对应页面、入口、提醒和 Spec 专属的管理记录。不换名字、不收进“更多”、不设旧版入口。清理时区分流程数据与用户原件，详见第六节。 |

本轮用新版实现重新核对了第四节。此前保留八个阶段入口的建议已被用户选择的四入口方案取代。对应[产品规格](../../../yss-cli/docs/spec/2026-12-19-spec-playbook/2026-12-19-spec-playbook-spec.md)和[交互演示](../../../yss-cli/prototypes/2026-12-19-spec-playbook/dist/index.html#evidence)同步修订。第一、二、五、六节中的现场观察和代码引用描述首轮调查快照，不能据此断言当前安装版仍有同一问题。

## 一、同一份 Word 预览规格，为什么给出了两种相反的提示

### 截图与现场回读

第一张图同时显示「主规格来源暂不可用」和「正文可读，元数据正常」。第二张图在没有开启本轮跟踪时，把 8 个问题放进分析阶段，把 10 条验收写成「待验」。读者需要先解释系统状态，才能判断可否看稿、有没有测过。

我按截图中的工程名和完整相对路径，在当时唯一运行的工作台中只读匹配到一条登记。北京时间 13:44 至 13:45，用已装 CLI 的 `query`、`spec-status`、`clauses` 和 `spec-source` 回读。正文与条款查询的来源摘要一致。以下是当时的事实，截图与回读相隔约十分钟。

| 读到的事实 | 能支持的回答 | 不能据此断言 |
| --- | --- | --- |
| 正文可读，来源摘要存在，元数据没有报错。4 份补充材料均可访问 | 可以阅读这份规格 | 需要先修复文件 |
| 内容为草稿，8 个决定提醒、8 个阻塞项，未取到采用范围或完整材料摘要，未设置本轮目标 | 可以核对当前写了什么 | 草稿已获认可，或团队已接手 |
| 8 条 FR，10 条 AC。正文第 199 行表头只有编号、场景与可观察结果，第 201–210 行没有明确的 FR 编号 | 10 条验收均可独立阅读，需求对应关系未明示 | 8 条需求都缺少验收，或可用相同尾号自动配对 |
| 条款来源为 `none`，10 条均为 `noEvidenceSource`，每条证据数为 0，解析告警为 0 | 此次工作台查询没有找到可引用的实测 | 10 条全部没测、全部失败，或已构成团队待办 |

样本定位为 `pd-spec` 中的 `docs/spec/2026-12-19-word-doc-preview-enhance/2026-12-19-word-doc-preview-enhance-spec.md`。报告只记录辨别问题所需的结构和数量，没有复制正文、附件或个人会话。未检查该业务的其他测试系统。

### 源码能解释两个现象

1. **草稿被提示为来源故障。** [服务端读取正文](https://github.com/iloveZzz/yss-cli/blob/5f4e67b44b262e3ad97bba5036f8d4797c2ad11e/workbench-node/src/contexts/spec-governance/infrastructure/workbench.ts#L868-L899)时已有正文摘要，整套材料摘要则要在内容就绪、没有阻塞项时才尝试生成。[详情页](https://github.com/iloveZzz/yss-cli/blob/5f4e67b44b262e3ad97bba5036f8d4797c2ad11e/ui/src/views/SpecDetail/index.vue#L305-L306)要求正文可读、元数据无错并且有采用版或材料摘要。[顶部提示](https://github.com/iloveZzz/yss-cli/blob/5f4e67b44b262e3ad97bba5036f8d4797c2ad11e/ui/src/views/SpecDetail/components/LifecycleOverview.vue#L294-L310)把这组条件未满足且无采用范围的情形统一写成来源异常。[下方线索](https://github.com/iloveZzz/yss-cli/blob/5f4e67b44b262e3ad97bba5036f8d4797c2ad11e/ui/src/views/SpecDetail/components/lifecycle-stage-meta.ts#L300-L306)只检查正文可读性就同时宣称元数据正常。把现场值代入两条分支，恰好得到截图中的两句话。
2. **验收定义被当成执行欠项。** [无目标时的八阶段视图](https://github.com/iloveZzz/yss-cli/blob/5f4e67b44b262e3ad97bba5036f8d4797c2ad11e/ui/src/views/SpecDetail/components/LifecycleOverview.vue#L177-L181)采用参考信息。[分析卡取未决问题数，验证卡取已识别 AC 总数](https://github.com/iloveZzz/yss-cli/blob/5f4e67b44b262e3ad97bba5036f8d4797c2ad11e/ui/src/views/SpecDetail/components/lifecycle-stage-meta.ts#L128-L244)。这个分支没有检查每项的实测记录。条款服务本身已能区分[未接入来源和离线无法核实](https://github.com/iloveZzz/yss-cli/blob/5f4e67b44b262e3ad97bba5036f8d4797c2ad11e/workbench-node/src/contexts/spec-governance/domain/spec-clauses-model.ts#L341-L372)。

**建议同一份稿在新版这样呈现。** 以下是文案示意，未改动现场。

> **规格**　Word 受控预览增强 · 草稿　　阅读正文
>
> **需求与验收**　需求 8 条　验收 10 条　　验收表未注明对应需求，可按编号查看。
>
> **Playbook › 验证**　当前可读来源中未找到这份稿的实测记录。　查看验收原文

“草稿”说明正在阅读哪份文本。文件确实打不开才在原位显示读取错误。只缺一份附件，就在引用它的位置说明。未形成完整材料摘要不会遮住正文。

## 二、哪些复杂度可以删，哪些信息确实有人用

### 历史动机和反例

| 时间与来源 | 当时解决的问题 | 本次取舍 |
| --- | --- | --- |
| 11 月 17 日 [协作事项 #164](https://github.com/iloveZzz/yss-spec-project-template/issues/164)、[PR #165](https://github.com/iloveZzz/yss-spec-project-template/pull/165) | 真实跨仓试点把工程进展放在业务工单，模板事项只关联最终证据。GitHub 和本地合并提交 `e30d37ec` 可互证 | YSS 已有将执行与证据分开的实例。跨仓仍应回答“哪几个工程、哪些版本一起试过” |
| 11 月 28 日[原生命周期规格](../../../yss-cli/docs/spec/2026-11-28-spec-lifecycle/2026-11-28-spec-lifecycle-spec.md#L15-L23)，含 12 月 4 日隔离对照 | 同一批登记的个人标记和有效查询口径不同。两条验收仅上报一条通过时，旧版曾显示 100% | 删除总进度。完整列出原始验收条件，不能只列收到结果的项 |
| 12 月 7 日[团队协作规格](../../../yss-cli/docs/spec/2026-12-07-spec-lifecycle-team-collaboration/2026-12-07-spec-lifecycle-team-collaboration-spec.md#L15-L51) | 两人、两台设备需要核对同一份材料，执行、查原件和签收的权限不同 | 去掉开轮和步骤，保留材料身份、实际决定人和查阅权限 |
| 12 月 12 日 `aa38f713` 至 12 月 17 日 `dab6ca8d` | 工作台增加阶段引导、双栏布局及定时状态同步。期间[增量采用规格](../../../yss-cli/docs/spec/2026-12-15-spec-incremental-adoption/2026-12-15-spec-incremental-adoption-spec.md#L32-L48)记录，旧样本 35 份中有 19 份提示重新确认，均无内容阻塞项 | 已有局部采用与复用依据的思路值得保留。删除每份 Spec 常驻的进度研判。该历史样本集中在一项工程，不能推算全体用户的误报率 |

**推断。** 这些能力原来分别服务于过程协调、跨端续办和结果核实。叠在同一详情页后，一份普通草稿也需要解释整套执行规则。删掉页面会减少可见入口。真正减负取决于没有开轮、没有 Bot 任务、没有问题台账时，用户能否直接看到实际结果。

### 89 份仓内文档给出的界面约束

对两仓 Git 跟踪的 `docs/spec/*/*-spec.md` 逐份运行[现行条款解析器](https://github.com/iloveZzz/yss-cli/blob/5f4e67b44b262e3ad97bba5036f8d4797c2ad11e/workbench-node/src/contexts/spec-governance/domain/spec-clauses-parser.ts#L301-L317)。按文档内 AC 的 `frRefs` 长度分组，跨文档同号独立计数。源码与本机已构建解析器对 89 份输入的完整返回逐份一致。上节工作台样本单列，未混入此表。

| 样本 | 文档 | FR | AC | 未显式连到本篇 FR | 连到 1 条 FR | 连到多条 FR | 关联对数 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| yss-cli | 79 | 670 | 1,260 | 40 | 479 | 741 | 2,401 |
| 模板仓 | 10 | 90 | 169 | 3 | 63 | 103 | 307 |
| 合计 | **89** | **760** | **1,429** | **43** | **542** | **844** | **2,708** |

- **一份验收经常证明多个需求。** 844 条占样本 AC 的 59.1%。按需求树逐层重复铺开会出现 2,708 个关联位置。若再把 43 条独立项补在树尾，就有 2,751 个显示位置。直接以 AC 为单位只需 1,429 行。例如[增量采用](../../../yss-cli/docs/spec/2026-12-15-spec-incremental-adoption/2026-12-15-spec-incremental-adoption-spec.md#L165-L196)的 27 条 AC 对应 51 个关联位置，实际仍只有 27 条验收。
- **没有解析告警也可能没有关系。** 9 份文档存在未关联 AC，其中 6 份的所有 AC 都没有解析出本篇 FR。43 条未关联项中有 31 条所在文档零告警。另有 2 份未识别出两类标准编号。[原文示例](../../../yss-cli/docs/spec/2026-12-14-bot-memory-chinese/2026-12-14-bot-memory-chinese-spec.md#L24-L48)和[无标准编号的验收章节](../../../yss-cli/docs/spec/2026-12-14-bot-memory-relevance/2026-12-14-bot-memory-relevance-spec.md#L65)都应能读。
- **改显示名无需批量改稿。** 在内存中将命中的两份标题“规则与验收”替换为“需求与验收”，另将 11 份文档中命中的表格单元格“规则”替换为“需求”。两次对照均未改变 FR、AC 编号序列及 AC→FR 关系。另用同一条合成 AC 对照，列名“规则”“需求”都能识别两个 FR，删去该列则关系为空、无告警。[解析规则](https://github.com/iloveZzz/yss-cli/blob/5f4e67b44b262e3ad97bba5036f8d4797c2ad11e/workbench-node/src/contexts/spec-governance/domain/spec-clauses-parser.ts#L77-L92)已接受两种用词。没有验证改稿对历史版本摘要的影响，建议只改界面和新稿示例。

以上数量衡量文档结构，无法衡量阅读时长或需求质量。建议在「需求与验收」同一页提供 **需求 / 验收** 两种列表视角。选需求看关联验收，按 AC 搜索能直接打开唯一原文和证据。未注明关系的验收留在完整列表。未识别出编号时直接定位原章节，避免空白页、强制补号和自动猜配。

## 三、pstack 真正值得借用的设计

本次重新核对 Lauren Tan 在 Cursor 官方仓库的 [pstack 0.15.51](https://github.com/cursor/plugins/blob/37a77f767cd0a409a746e00bff005f6a9166d218/pstack/.cursor-plugin/plugin.json)，固定提交 `37a77f767cd0a409a746e00bff005f6a9166d218`。与仓内[上次 0.15.43 调研](2026-11-19-pstack-skills-research.md)分开取证。下表依据原文件，没有安装或执行插件。

**按用户要解决的问题选择做法。** [主模式](https://github.com/cursor/plugins/blob/37a77f767cd0a409a746e00bff005f6a9166d218/pstack/skills/poteto-mode/SKILL.md#L106-L110)列出 22 种任务做法。[任务选择指南](https://github.com/cursor/plugins/blob/37a77f767cd0a409a746e00bff005f6a9166d218/pstack/docs/guide/02-poteto-mode.md#L1-L25)先区分解答问题、修复缺陷、新增行为等目标，再为选中的任务生成执行步骤。YSS 借用前一项。四个查证问题来自本次产品取舍，pstack 没有规定这四类。

| 同一用户任务 | pstack 的实际做法 | YSS 采用的部分与边界 |
| --- | --- | --- |
| 问“这个现象怎么解释” | [Help](https://github.com/cursor/plugins/blob/37a77f767cd0a409a746e00bff005f6a9166d218/pstack/skills/poteto-help/SKILL.md#L7-L17)区分咨询和执行，[Investigation](https://github.com/cursor/plugins/blob/37a77f767cd0a409a746e00bff005f6a9166d218/pstack/skills/poteto-mode/playbooks/investigation.md#L5-L14)追到实现与来源，[Why](https://github.com/cursor/plugins/blob/37a77f767cd0a409a746e00bff005f6a9166d218/pstack/skills/why/SKILL.md#L7-L9)回到原始裁决 | 只读回答能定位到原文或实际观察。问原因不触发改稿、派工或修复 |
| 同一句需求有多种解释 | [Reframe](https://github.com/cursor/plugins/blob/37a77f767cd0a409a746e00bff005f6a9166d218/pstack/skills/reframe/SKILL.md#L7-L14)寻找可区分解释的信号，[提示词指南](https://github.com/cursor/plugins/blob/37a77f767cd0a409a746e00bff005f6a9166d218/pstack/skills/poteto-help/references/prompting.md#L3-L16)强调目标、可判断的结果、所需证明和约束 | 会话中先查事实。仍需业务取舍时，只问改变结果的那一项。最终决定进入对应需求和验收，无独立问题池 |
| 决定一种交互是否可行 | [Prototype](https://github.com/cursor/plugins/blob/37a77f767cd0a409a746e00bff005f6a9166d218/pstack/skills/poteto-mode/playbooks/prototype.md#L7-L14)先明确要决定的事，试不同做法并在实际界面观察 | 可用交互样例验证方案。YSS 约定的高保真原型仍可长期使用。样机观察只支持设计判断 |
| 修复后判断问题是否消失 | [Bug fix](https://github.com/cursor/plugins/blob/37a77f767cd0a409a746e00bff005f6a9166d218/pstack/skills/poteto-mode/playbooks/bug-fix.md#L5-L11)用原操作复验，[Prove It Works](https://github.com/cursor/plugins/blob/37a77f767cd0a409a746e00bff005f6a9166d218/pstack/skills/principle-prove-it-works/SKILL.md#L7-L11)要求直接核对目标对象 | 在同一 AC 下给出原现象、复现条件和复验结果。编译结果只说明能否编译 |
| 换人继续 | [Session pickup](https://github.com/cursor/plugins/blob/37a77f767cd0a409a746e00bff005f6a9166d218/pstack/skills/poteto-mode/playbooks/session-pickup.md#L5-L11)查既有记录、实际差异和原目标 | 接手人复用与现版相符的证据。读到记录无需重跑任务，也不自动取得执行权 |
| 判断是否已交付 | [Opening a PR](https://github.com/cursor/plugins/blob/37a77f767cd0a409a746e00bff005f6a9166d218/pstack/skills/poteto-mode/playbooks/opening-a-pr.md#L5-L9)说明范围与验证，[Shipping](https://github.com/cursor/plugins/blob/37a77f767cd0a409a746e00bff005f6a9166d218/pstack/skills/poteto-mode/playbooks/shipping.md#L5-L10)核实候选变化和真实合入终点 | 区分已提出合并、已合入目标分支、环境实测。纯报告或约定本地验收的任务到相应结果为止 |

**明确舍弃的部分。** 主模式要求复制步骤到待办，[Feature](https://github.com/cursor/plugins/blob/37a77f767cd0a409a746e00bff005f6a9166d218/pstack/skills/poteto-mode/playbooks/feature.md#L5-L17)有固定检查项、委派和开 PR，[多阶段计划](https://github.com/cursor/plugins/blob/37a77f767cd0a409a746e00bff005f6a9166d218/pstack/skills/poteto-mode/playbooks/multi-phase-plan.md#L3-L11)以可勾选计划交付。这些做法服务于执行编排。Spec 没有必要同步它们，也不从 pstack 继承自动委派、外发或合并权限。

再从三个角度核对这种设计的适用边界。

- [Atlassian Team Playbook](https://www.atlassian.com/team-playbook/plays)允许团队按问题挑选练习，没有统一首项。[OpenSpec 的工作流说明](https://github.com/Fission-AI/OpenSpec/blob/b63cc4fb9a9c57b3685d2189113107eefca8ffcb/docs/workflows.md#L5-L34)允许实施时回到前面的材料，但仍有产物依赖。YSS 用户可从任一问题开始，按需交叉核对同一材料。
- [Cucumber 的示例和结果定义](https://cucumber.io/docs/gherkin/reference/#then)把业务规则落到具体场景及外部可观察的结果。YSS 可直接用中文写清条件、动作、预期，保留原 Markdown 体例。
- [GitLab 测试报告](https://docs.gitlab.com/ci/testing/unit_test_reports/)本身不决定作业状态，[作业产物](https://docs.gitlab.com/ci/jobs/job_artifacts/)还可能到期。证据要能指向具体断言、版本和观察。绿色流水线或一个后来失效的链接都不足以单独证明业务验收。

## 四、为什么取消四个独立阶段

**判据是换一个入口能否改变核实方法和可回答的问题。** 用户要查的是“这句从哪里来”“哪些范围定了”“演示了什么”“实际发生了什么”。同一份回执可能同时含发送事实、测试观察和签收意见。按整份文件来自哪个环节分组，会迫使读者先了解材料流转经过。

### 实际实现里的两处错位

在 `yss-cli@5b1ef1ac`，桌面[证据阅读器](../../../yss-cli/ui/src/views/SpecDetail/components/PlaybookReader.vue#L13-L20)按一条记录包含哪些阶段逐组筛选。跨组引用一条观察在逻辑上可行，简单相加就有重复计算的风险。历史[原答复](../../../yss-cli/workbench-node/src/contexts/spec-governance/infrastructure/legacy-facts.ts#L11-L18)进分析组，条款列表可能为空。[范围决定与确认](../../../yss-cli/workbench-node/src/contexts/spec-governance/application/spec-reader.ts#L137-L161)可归入规格。找“谁确认了这个例外”时，读者不应先猜答复的存储形式。旧答复没有可核实的对应条款时，只按原范围保留，不能因归组而新增认可。

[证据协议](../../../yss-cli/workbench-node/src/protocol/spec-reader.ts#L1-L17)、[查阅端的分类](../../../yss-cli/ui/src/services/spec-reader.ts#L1-L12)、[旧链接解析](../../../yss-cli/ui/src/services/desktop-spec-navigation.ts#L1-L16)都涉及旧名称。只改按钮会遗漏深链和条款限定。未来对接时应先用原件定位具体事实，保留明确的条款限制。旧阶段名本身既不能证明事实，也不能把一张回执自动搬到实测里。这里是源码走查，未统计用户点击率。

| 去掉的入口 | 原来有价值的工作 | pstack 的对照与取舍 | YSS 的去向和反例 |
| --- | --- | --- | --- |
| 分析 | 比较反例，知道谁做了取舍 | Investigation 找原因，Reframe 分清可区分的情形。提议和决定需要不同的证明 | 样本及反例归「查依据」。有权人采纳的例外在「核对约定」跟随条款和原版本。只有建议不能标为认可 |
| 交接 | 接手人弄清拿到了什么 | Session pickup 还要查真实状态。发送动作只回答提供过什么 | 对应版材料旁可看发送和接收记录。无条款的孤立回执仍可检索。发送成功不等于对方取用 |
| 实施 | 解释哪个改动进入受测对象 | [Refactoring](https://github.com/cursor/plugins/blob/37a77f767cd0a409a746e00bff005f6a9166d218/pstack/skills/poteto-mode/playbooks/refactoring.md#L5-L11)先确定要保住的行为，Bug fix 再用原操作查结果 | 版本旁给出所属工程和改动，测试看「查实测」。代码提交不能单独证明行为正确，提交消息写了 AC 也不够 |
| 交付 | 证明产物实际到达哪个终点 | Opening a PR 和 Shipping 解决不同任务，合入有独立依据 | 发布或回执只跟实际到达的目标。申请、合入、部署、验收分开说。测试环境可见不能证明生产生效 |

### 三种选择放在同一个例子里

假设接手人拿着一张写有“候选 13”的测试报告，要回答“主干上的相同操作复验了吗”。下表比较信息路径，未进行计时实验。

| 选择 | 怎样查 | 代价 |
| --- | --- | --- |
| 继续保留八阶段 | 先找到验证报告，再分别查实施和交付的版本 | 用户需要从多个入口手工判断是不是同一个制品。保留顺序容易被误读成工作进展 |
| 四个问题外再加「查版本」 | 从实测和独立版本页交叉查 | 对只追发布的人更直接。每次查实测仍需要版本信息，容易维护两份记录 |
| **本轮选择的四入口** | 打开「查实测」，就在受测组合旁对照改动和发布目标。没有对应实测时到「全部证据」按原件或版本搜 | 没有单独的发布总览。必须保证仅有回执时也能被发现，且不能拿近似版本来补空 |

**重新考虑的条件。** 若试用者能从实测找到版本，却反复无法凭回执号或版本名独立找到已授权的材料，先改进「全部证据」检索。若验证存在持续独立的跨版本追查需求，再评估专门入口。当前没有证据表明某个阶段的点击频率低。

### 四个入口各自怎么用

| 想确认的事 | 入口与对照动作 | 够回答时停在哪里 |
| --- | --- | --- |
| “用户真的遇到过吗？” | 查依据。回到原始报告或反馈，对照样本和反例 | 只陈述样本，不能代替负责人决定 |
| “当时说可以归档，指的是哪种机会？” | 核对约定。对照原条款和答复，找出例外适用范围 | 只认原版中明确获认可的部分，后续文稿独立核对 |
| “主管和普通员工看到的列表有区别吗？” | 看原型。给出能复现的版本、演示输入和分支 | 模拟切换可证明交互设计，静态图只能说明画面 |
| “查重提示还多报一个人吗？” | 查实测。对照同一操作的列表、提示、候选组合和目标环境，单读体验意见 | 实测和体验反馈各自保留。缺少主干或生产证据时不外推 |

四个入口平级、可重入、可为空。直接进入时，「全部证据」按材料类型分组，各组默认收起，只展示组名和可读条数。独立版本材料可在这里查，首页不增加第五个入口。条款内切换问题或查看版本材料不扩大范围。同一处观察只计一次，能否知晓材料存在、能否看摘要、能否读原件分别判断。

**在离线原型中对照两种情况。** [一条复验](../../../yss-cli/prototypes/2026-12-19-spec-playbook/dist/index.html#versions)旁可读到候选构建的改动、测试组取用回执和隔离环境的发布依据。切到首次实测时，后来的发布记录不能跟过去。[只有回执](../../../yss-cli/prototypes/2026-12-19-spec-playbook/dist/index.html#receipt)时，在「全部证据」检索 `B07` 能读到原文，四个问题均无可归入的观察。以上是模拟案例，以下案例使用仓内已有记录。

### 从真实规格打开原型

12 月 19 日复查发现，直接从演示记录找原型会漏掉已经登记的入口。以个人工作台中四份在用规格为例，用同一实例的 `yss workbench spec-reader --if-running` 查询。原型相关记录只按这版工作台的 `stages` 含 `prototype` 统计，不把目录数、材料数或记录数当通过数。

| 个人工作台只读样本 | FR / AC | 标题旁的原型 / 说明 | 原型相关记录 / 全部 | 对设计的影响 |
| --- | --- | --- | --- | --- |
| 会诊与跟进富文本编辑器 | 9 / 10 | 1 / 1 | 0 / 14 | 没有原型记录仍须直接打开原型 |
| 业务实体关系与随诊中心能力优化 | 12 / 16 | 1 / 1 | 0 / 13 | 与上一份共用入口，各自有独立说明 |
| 医疗 SCRM 一期 MVP 主规格 | 13 / 21 | 1 / 8 | 19 / 213 | 说明需要按名称选。19 条记录都没有显式条款，不宜自动挂到同号 AC |
| Word (.docx) 受控预览查看态增强与结构化分析 | 8 / 18 | 0 / 0 | 0 / 10 | 正文可读，不能凭工程中有原型就给出入口 |

**实际打开。** 在运行中的 Candidate 浏览器页进入第一份规格。点击标题旁的交互说明，读到了该说明正文。再点击共享原型，隔离预览实际出现「联系人管理 · 医疗 SCRM」。两次按 Esc 都回到原链接。切到现行 Playbook 找不到同名入口。打开的是共享应用，未据此认定富文本编辑器分支已演示或已验收。没有改动这些规格、回答或工作台登记。

**核对来源。** 第一份规格在 `docs/spec/2026-12-17-record-rich-editor/` 中登记了同目录交互说明、`prototypes/contacts/index.html` 与五份普通补充资料。源码入口引用 `/src/main.ts`，现场另有 `dist/index.html`。工作台[读取标题链接](../../../yss-cli/workbench-node/src/contexts/spec-governance/application/spec-reader.ts)时按登记的本地目标取出原型和说明，和证据查找分开。[规格页](../../../yss-cli/ui/src/views/SpecDetail/index.vue)把它们交给[现有预览](../../../yss-cli/ui/src/features/document-viewer/ui/ResourceViewer.vue)，[原型入口解析](../../../yss-cli/workbench-node/src/contexts/spec-governance/application/prototype-files.ts)可为源码入口核对同目录构建物。新版沿用这条路径，不能把正文里的临时开发端口写死。个人页的本地路径也不能直接搬到团队页。

**另查仓库反例。** 在此次补登记前，按 `git ls-files 'docs/spec/*/*-spec.md'` 读取两个工作树的受跟踪文件，pd-spec（35429cd1）6 份、yss-cli（5b1ef1ac）80 份，其中 83 份有可解析的元数据。39 份同时登记了原型和说明，11 份只有说明。工作台动效规格列了三个原型，外观规格的一张画廊明确标作参考。86 份按文件计，前表的 `wiki/scope.md` 不在这个口径内。仓内能读到文件不能证明工作台已经登记或预览可用。《YSS 工作台 Spec 阅读与查证》原先仅有正文链接，本次补齐了标题旁的两项材料。现有实例按来源查询未找到该稿，未新增登记。

**设计取舍。** 在[看原型](../../../yss-cli/prototypes/2026-12-19-spec-playbook/dist/index.html#prototype)把同源快捷链接放在演示记录之外。[零记录仍能试用](../../../yss-cli/prototypes/2026-12-19-spec-playbook/dist/index.html#links)，[多份材料](../../../yss-cli/prototypes/2026-12-19-spec-playbook/dist/index.html#multi)按用途选择。对照 W3C 的[链接用途](https://www.w3.org/WAI/WCAG22/Understanding/link-purpose-in-context.html)和[模态窗口键盘交互](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)，用名称区分目标，关闭后将焦点送回触发处。以上样例仅模拟查阅路径，未复制客户正文或打包客户应用。

### 用现成的跨仓记录试排一次

下例按[联系人试点原始记录](2026-11-17-full-lifecycle-spec.md#L303-L319)与[验收边界](2026-11-17-full-lifecycle-spec.md#L339-L351)重组，属于历史材料走查。本次未重新运行服务，也未重验原始日志。

> **查实测　AC-18 · 合入前候选组合**
>
> 后端 `e8b13269` 与前端功能候选 `2032809` 的浏览器场景有 6 项通过记录。同一后端包重启后，另有新浏览器上下文读回记录。
>
> **查实测　AC-18 · 合入后的主干组合**
>
> 后端 `01190cde` 与前端 `29fed889` 合入主干后的组合另测了主链 1 项。
>
> **适用边界**　不能把合入前的 6 项写成主干全量复验，也没有生产发布结论。

这些记录回答了“哪一版、在哪儿、实际做过什么”。目标分支上的合入依据随对应组合查看。两条实测分别描述合入前后，不合并为一个总数。页面不需要维护两套结果或显示试点进度。

## 五、证据如何产生和复用

### 首轮调查时的能力与限制

已有[条款查询](https://github.com/iloveZzz/yss-cli/blob/5f4e67b44b262e3ad97bba5036f8d4797c2ad11e/workbench-node/src/contexts/spec-governance/application/spec-clauses-service.ts#L870-L999)会读取正文，并择取团队、本地归档或 Bot 本机结果。[Bot 证据读取](https://github.com/iloveZzz/yss-cli/blob/5f4e67b44b262e3ad97bba5036f8d4797c2ad11e/workbench-node/src/contexts/spec-governance/application/delivery-evidence.ts#L59-L118)能区分实际观察、人工回执、失败和旧版本。[团队协议](https://github.com/iloveZzz/yss-cli/blob/5f4e67b44b262e3ad97bba5036f8d4797c2ad11e/workbench-node/src/contexts/team-forge/domain/team-protocol.ts#L171-L206)已经区分受测版本、上游输入、环境、观察与交付终点。可以复用这些事实。现有的单一状态选择无法完整表达多份证据同时存在、结论相反的情况。

**本次做了一个内存对照。** 在本机加载首轮快照中的 [`parseAction`](https://github.com/iloveZzz/yss-cli/blob/5f4e67b44b262e3ad97bba5036f8d4797c2ad11e/workbench-node/src/contexts/team-forge/domain/team-protocol.ts#L207-L245)，用同一份合成的团队 `report` 逐项删字段，只测试输入格式，没有联网提交。

| 对照 | 实际解析结果 |
| --- | --- |
| 带轮次、目标版本、步骤、`state=done` 和一条实测 | 接受，1 条证据 |
| 保留实测，只删 `state` | 拒绝，缺 `state` |
| 保留实测，删轮次、目标版本、步骤和 `state` | 拒绝，四项均缺 |
| 保留这些流程字段，删 `evidence` | 接受，证据默认为空数组 |

这说明首轮调查时的普通团队上报以步骤状态为必要信息。格式接受不代表业务验收会通过。协议还存在依赖当前轮次的 `reverify`。**建议把“无轮次、无步骤、无进度，仍可按权限引用真实证据”作为下一大版本的首项能力**。不创建虚拟轮次、默认步骤或隐藏的 `done` 满足旧接口。

### 原件只产生一次

1. **先从现有工作取证。** 规格正文和明确的决定提供需求依据。设计说明、交接文本、代码差异、已有验收记录、合入或环境回执各自在原工程产生。按[现有结果交付约定](https://github.com/iloveZzz/yss-spec-project-template/blob/0771af2e9df45a3a33bee883e32db7b388e5782d/.agents/skills/implement/references/delivery-results.md#L5-L21)选一个适合接收人的载体。没有指定载体时，局部任务可以只在原会话交付，私聊不默认共享。
2. **只引用能定位的结果。** 对已明确引用、允许查阅的原件，按原 Spec、条款或场景、适用版本和具体观察建立可重建的索引。新成果没有持久出处且明确要求留证时，在原有交付说明或获准的证据位置写一次最小事实。不要求按阶段交报告、填表、补日志或维护资源收藏。未获准保存的临时观察不宣称下次可读。
3. **两个视角共读。** 「需求与验收」从条款查观察，「Playbook」按问题查相同观察。相同原件的同一处观察只引用一次。一个报告可以支撑多条 AC，但要能指出各自的断言。同一条 AC 也可以有多个环境、多个相互独立的观察。仅仅同名、同目录、链接存在或提交提到某个编号，不能当作已验证。
4. **决定与实测各自说清。** 对实际需要业务决定的事项，在原会话问清并按授权写回正文和验收。决定人、适用范围与可公开出处随结论保留。体验条款需看到获准体验人的真实反馈。移除统一确认动作，不把“没有待办”解释为认可，不从阅读、保存、通过测试推导写入或发布授权。

读者首屏只需一句结果和出处。展开时才回答“针对什么、在哪个版本和环境、做了什么、观察到什么、谁在何时提供、原件在哪里”。这些是阅读需要，能从原件取得的部分由系统带出。调研不填构建号，纯文本不填运行环境。

### 哪些证据可以继续用

| 遇到的情况 | 应显示的事实 | 应避免的误导 |
| --- | --- | --- |
| 只改排版、同一材料被再次读到 | 原条款、依赖与观察仍相符，沿用原出处 | 重复上报、重测或重新要求确认 |
| AC 同号改义、原型分支变化或输入版本变化 | 标明原观察适用的旧条件。只核对受影响的条款和共同依赖，无法判断时写清限制 | 只凭编号沿用旧结论，或让无关结果全部失效 |
| 同一场景先失败、后补测，或两份结果相反 | 并列条件、差异和直接复验依据。只有同一问题在相应条件下得到复验，才说明已修复 | 用最新时间覆盖反例，或在 Playbook 另设变更时间线 |
| 只有 CI、模拟、单端测试或人工意见 | 写清实际覆盖，混合验收分别展示人的判断和客观观察 | 把单端通过拼成真实联调，把签收推成全部测试通过 |
| 原件到期、团队离线、当前账号无权 | 区分“原件已不可复核”“仅上次可见记录”和权限限制。无权知道存在时连标题、数量、路径都不返回 | 把不可读当作未发生，或由本机结果冒充团队结论 |
| 只有团队共享 AC，没有本地正文 | 展示有权读取的原验收并交代来源限制。[当前团队读取](https://github.com/iloveZzz/yss-cli/blob/5f4e67b44b262e3ad97bba5036f8d4797c2ad11e/workbench-node/src/contexts/spec-governance/application/spec-clauses-service.ts#L1200-L1238)确有此情形 | 伪造完整正文或把未解析的 FR 显示成“零需求” |

证据可以有通过、失败、相互矛盾或暂时无法核实的观察。结论只落在具体条款、版本和环境，不向上折算出阶段完成度、全稿状态、成熟度或“证据齐备率”。

## 六、七项彻底移除，进度也从其他入口退出

**建议把“不再留存”落实到 Spec 自有功能和专属流程数据。** 七项不保留折叠区、侧栏、弹窗、旧版开关、平行的 Agent 台账或换名后的列表。已有项目文件、真实业务结论及外部系统中的独立对象按其原来的所有权处理。本次研究未删除任何数据。

| 移除项目 | 从 Spec 删除的能力及专属记录 | 真正有用的信息如何出现 |
| --- | --- | --- |
| 待确认事项 | 问题池、计数、答复表单、延期、催办、清零条件、待回写状态 | 有分歧时在对话中解决。已决定的业务行为进入正文和 AC。未知范围不作为确定承诺，不建替代清单 |
| 下一步与依据 | 推荐动作、阻塞摘要、态势问答卡、自动研判和建议缓存 | 按用户问题查原始证据。页面不生成下一步 |
| 关联资源 | 资源清单、增删排序、手工关联和个人资源副本 | 原型、交互说明在正文相应位置直接打开，实际用到的原件在证据旁打开。无独立附件总表 |
| 研发关联 | 仓库、分支、Issue、PR/MR 绑定表和状态轮询 | 某个提交或合并结果能证明具体事实时，在该证据内引用原件，无研发看板 |
| Bot 工程任务 | 详情内建任务、派发、补验队列、任务状态和 Spec 专属任务映射 | 独立 Bot 工作在原业务入口办理。只有获准共享的实际产物可成为证据，不能在 Playbook 操作 Bot |
| 变更历史 | 详情时间线、进度事件、个人阶段备注、旧轮浏览、兼容历史 | 查询某条证据时只显示它依据的版本和必要反例。原仓 Git 记录不复制进 Spec |
| 设置 | Spec 私有标题、路径、启停偏好表单和旧配置副本 | 默认跟随主文件。唯一可信迁移沿用身份，歧义或同名冲突由工程登记处理，禁止静默改绑 |

**连同旧生命周期删除**顶部“探索中 / 未开轮 / 核对待定范围”、步骤指引、完成标准、目标表单、个人阶段填报、阶段状态、里程碑、自动结案、版本与进展时间轴和“高级与兼容工具”。选择查证问题只改变正在看的证据。真实作业仍有自己的运行、取消、授权和错误处理。

### 容易遗漏的入口

| 位置及依据 | 下一版应做的事 |
| --- | --- |
| [本机详情](https://github.com/iloveZzz/yss-cli/blob/5f4e67b44b262e3ad97bba5036f8d4797c2ad11e/ui/src/views/SpecDetail/index.vue#L93-L117)、[页头与工具栏](https://github.com/iloveZzz/yss-cli/blob/5f4e67b44b262e3ad97bba5036f8d4797c2ad11e/ui/src/views/SpecDetail/index.vue#L508-L535)、[团队详情](https://github.com/iloveZzz/yss-cli/blob/5f4e67b44b262e3ad97bba5036f8d4797c2ad11e/ui/src/views/SpecDetail/TeamDetail.vue#L26-L84) | 两种详情使用相同的三个页签，默认规格。去掉轮次概览和 DSH 工具栏里的处理待办。支持旧链接安全落到仍有效的正文、条款或证据，不再解释派发等动作参数 |
| [现有条款页](https://github.com/iloveZzz/yss-cli/blob/5f4e67b44b262e3ad97bba5036f8d4797c2ad11e/ui/src/views/SpecDetail/components/SpecClausesPanel.vue#L557-L717)、[条款状态](https://github.com/iloveZzz/yss-cli/blob/5f4e67b44b262e3ad97bba5036f8d4797c2ad11e/workbench-node/src/contexts/spec-governance/domain/spec-clauses-model.ts#L3-L57) | 复用解析、搜索、定位、版本比对。去掉问题影响、任务创建、进度比例和汇总状态。验收原文与实际观察分列 |
| [首页 Spec 推进](https://github.com/iloveZzz/yss-cli/blob/5f4e67b44b262e3ad97bba5036f8d4797c2ad11e/ui/src/views/Workbench/index.vue#L283-L333)、[列表](https://github.com/iloveZzz/yss-cli/blob/5f4e67b44b262e3ad97bba5036f8d4797c2ad11e/ui/src/views/Specs/index.vue#L197-L264)、[桌面菜单](https://github.com/iloveZzz/yss-cli/blob/5f4e67b44b262e3ad97bba5036f8d4797c2ad11e/workbench-node/src/entrypoints/desktop/menu-bar.ts#L8-L25)、[深链校验](https://github.com/iloveZzz/yss-cli/blob/5f4e67b44b262e3ad97bba5036f8d4797c2ad11e/ui/src/services/desktop-spec-navigation.ts#L18-L45) | 去除 Spec 进度分组、按进度隐藏记录、待办和失效筛选。可按工程、标题、正文或条款查找。旧收藏只保留仍有含义的部分。工作台其他审批与运行告警独立保留 |
| [读取与提醒](https://github.com/iloveZzz/yss-cli/blob/5f4e67b44b262e3ad97bba5036f8d4797c2ad11e/workbench-node/src/contexts/spec-governance/application/spec-reads.ts#L120-L216)、[后台同步](https://github.com/iloveZzz/yss-cli/blob/5f4e67b44b262e3ad97bba5036f8d4797c2ad11e/workbench-node/src/contexts/spec-governance/application/spec-sync.ts#L211-L248)、[命令说明](../../../yss-cli/docs/cli-help.md#L226-L253) | 停止计算个人、团队、归档的综合进度及下一步。同步只反映正文和证据来源变化。停用 `spec-advance`、`recommend-status` 及旧生命周期查询和问题写入入口。正文、条款、决定出处、权限及并发保护独立保留 |
| [工作台指南](https://github.com/iloveZzz/yss-spec-project-template/blob/0771af2e9df45a3a33bee883e32db7b388e5782d/.template-spec/agents/workbench-progress.md#L9-L20)、[规格编制](https://github.com/iloveZzz/yss-spec-project-template/blob/0771af2e9df45a3a33bee883e32db7b388e5782d/.agents/skills/yss-build-spec/SKILL.md#L8-L20)、[日常进度技能](https://github.com/iloveZzz/yss-spec-project-template/blob/0771af2e9df45a3a33bee883e32db7b388e5782d/.agents/skills/yss-spec-progress/SKILL.md#L6-L14)、[自治技能](https://github.com/iloveZzz/yss-spec-project-template/blob/0771af2e9df45a3a33bee883e32db7b388e5782d/.agents/skills/yss-spec-autopilot/SKILL.md#L7-L20) | 让模板和 Agent 停止要求启轮、上报状态、清问题和推荐下一步。现有调研、分析、规格编制、设计和实施技能按任务选用查证方法，无需另建八个技能。自治执行依旧需要独立授权 |
| [Spec 分发](../../.template-source/distribution/bundle-profile.json)、[Backend 分发](../../profiles/backend/.template-source/distribution/bundle-profile.json)、[Frontend 分发](../../profiles/frontend/.template-source/distribution/bundle-profile.json) | 三套清单的两种安装范围都列有 `yss-spec-progress`。改版需同步共享源、宿主副本及清单，检查存量安装提示。非阻断钩子只在用户启用的范围内刷新来源，不重写用户配置 |

仅在详情目录以外的 `ui/src` 检索写死上述旧页签的 `tab` 跳转，就命中 9 个文件，包括 [Issue 阅读页](https://github.com/iloveZzz/yss-cli/blob/5f4e67b44b262e3ad97bba5036f8d4797c2ad11e/ui/src/views/Issues/components/IssueReader.vue#L58)、[首页内容提醒](https://github.com/iloveZzz/yss-cli/blob/5f4e67b44b262e3ad97bba5036f8d4797c2ad11e/ui/src/views/Workbench/components/ContentAttention.vue#L79-L86)和 [Bot 导航](https://github.com/iloveZzz/yss-cli/blob/5f4e67b44b262e3ad97bba5036f8d4797c2ad11e/ui/src/domains/bot/overview-navigation.ts#L98)。这是静态检索下限。菜单、保存视图和拼接链接还要单独核对。

### 旧数据处理原则

- **退役后不再保存。** 关闭旧入口与写入者，旧客户端不能把进度重新写回来。专属问题队列、推荐、阶段标记、旧映射、冗余偏好和时间线清出新版活动数据，不作长期兼容副本，也不迁成“证据”。
- **先辨别唯一原件。** 有些决定只留在旧答复里，有些实测只留在团队回执中。仅提取能核实、获准保存的业务结论、适用范围、原件或出处。若旧记录就是唯一原件，先验证迁出后仍能按原权限读取，再清理流程外壳。未答问题不假定同意，不把建议变成规则。旧稿中的未定内容仍按原文理解。
- **分清删除权限。** 不批量改写仓内文档、删除用户附件、改写 Git 历史、清理外部工单或停止已获授权的运行任务。本轮未核实共享存储、旧备份及历史仓库的销毁权限和保留期限。实际迁移需按数据归属处理，不能把隐藏入口当作已完成销毁。

## 七、版本取舍与验证建议

**建议优先打通一条从正文到验收、再到原件的路径。** 用真实草稿验证无目标也能阅读，用旧版跨仓结果验证多版本证据不会混在一起，再让新产生的证据独立于旧上报流程。只读路径可先验证，发布形态统一撤掉旧入口和写入者。

| 路径 | 用户可直接查证 | 需要维护过程数据吗 | 代价与判断 |
| --- | --- | --- | --- |
| 只减少页签 | 部分。旧判断仍能把草稿报成故障 | 需要，旧服务和提醒仍在 | 改动较小，违背“不再留存” |
| 所有证据只挂 AC | 验证较直接 | 可以取消 | 调研出处、原型试验、交接与合入经常跨条款，甚至发生在编号之前，容易丢失或重复挂接 |
| **三页共用原文和证据** | **既可从 AC 直达，也可按问题查跨条款原件** | **无需维护 Spec 进度** | 需要调整团队上报与多端读取，并处理旧数据归属。最符合本次目标 |

**明确接受的代价。** 用户将无法从 Spec 查看谁在做、卡在哪里、何时结束，也不会收到统一催办。执行协调回到实际承担该工作的工程、任务或会话。只要能回答“约定是什么、证据在哪、能证明到哪一步”，这项取舍就成立。若试用暴露无人能查到接收方实际拿到的版本，先补交接凭据。只有出现独立的排期或责任管理需求，才另行评估协作工具。

### 怎么判断这次真的变轻了

以下是建议用于版本对照的任务，没有宣称新版已完成或通过测试。

| 给使用者的任务 | 应当看见的结果 |
| --- | --- |
| 读截图中的草稿，找出修订显示的验收 | 正文可读，8 条需求、10 条验收可检索。无开轮、催办或来源误报。未明确关联的 AC 不消失 |
| 一条 AC 对应两条需求，从两端分别查 | 到达同一条 AC 和同一份观察。查不到编号时仍能读相应章节 |
| 只提交某条 AC 的实测，随后从另一设备读取 | 不填写步骤和进度，不创建虚拟轮次。获权者能回到同一版本与原件。重复提交不产生第二份结果 |
| 只改一条验收，然后查询旧报告 | 变更项能看到旧条件和实际观察，独立且仍适用的证据原样复用。新失败不会被旧成功盖住 |
| 用只读账号、断网和过期原件分别查看 | 权限不扩大，离线结果注明读取时点，无法复核的原件不被解释为业务失败 |
| 从旧收藏、首页、菜单栏、Issue、团队入口和 DSH 进入，重启后再试 | 只有三个页签，无旧待办、进度或隐藏页面回流。旧链接不会触发写入，独立作业仍可安全管理 |
| 查联系人主干组合，说明是否已生产发布 | 答出合入前后各自测过的范围和生产证据缺口，不靠进度推断交付 |

如果要验证用户收益，让产品、研发、验收人员用同一组材料分别完成旧版和候选版的查找任务，交替先后次序。记录首次找到正确原件的时间、反复跳转、额外填报、错认版本和把“没有证据”当成“没有做”的情况。若候选版仍要先填状态才能留证，或更容易引用到错误版本，优先修正取证方式。若主要困难是跨入口寻找同一材料，先改善按条款、场景和版本定位。没有样本前不估算节省比例。

**实施前需要界定旧数据的销毁范围。** 建议清除仅供 Spec 流程管理使用的数据，业务原件仍由原工程或服务保管。若要求同时清除仓内旧稿、独立 Bot 数据、共享服务或备份中的原始内容，需要逐类确认所有权与影响。这个区别不影响三页方向。

## 取证范围与限制

- 原型入口复查使用 `yss 4.4.1-dev.20261219.1` 和同一存活的个人实例，回查四份 pd-spec 登记，在 Chrome 里实际打开其中一份的两个链接。86 份材料登记样本来自 pd-spec 与 yss-cli，和首轮模板仓与 yss-cli 的 89 份条款样本分开计算。离线原型的[复核与修复](../../../yss-cli/prototypes/2026-12-19-spec-playbook/README.md#本轮原型链接复核与修复)另列。
- 上轮补查 `yss-cli@5b1ef1ac68b85ac3517b9192f8708ca585b042ce`，重新核对上列官方 pstack 固定版本。补查限于查证问题、版本证据和独立回执的发现路径，原型使用模拟数据。未对正式客户端、存量服务和团队数据作变更。
- 首轮模板工作树为 `yss-spec-project-template@0771af2e9df45a3a33bee883e32db7b388e5782d`。使用本仓 [yss-research](https://github.com/iloveZzz/yss-spec-project-template/blob/0771af2e9df45a3a33bee883e32db7b388e5782d/.agents/skills/yss-research/SKILL.md)。关联实现仓为同级 `yss-cli@5f4e67b44b262e3ad97bba5036f8d4797c2ad11e`。首轮源码链接固定到当时提交。跨仓相对链接按两个工作树同级放置解析。历史文档描述当时问题，现行行为以本次代码和实际回读为准。
- 首轮本机 `yss --version` 返回 `4.4.1-dev.20261219`、macOS ARM64，来源提交与实现仓相同。只读查询了一份截图对应的登记。没有独立核验截图拍摄时运行的桌面二进制版本。未直接读取数据库，未导出用户资料。
- 语料口径为每仓 `git ls-files 'docs/spec/*/*-spec.md'`。Node.js 26.15.0 直接加载 `parseSpecClauses`，逐份比对源码和本机构建输出。表格更名与团队格式实验均在内存完成。文档样本含历史材料，数量不代表活跃 Spec 或真实用户行为。解析器输出也没有逐条人工标注为业务真值。
- 查阅了本地 Git、历史规格和验收记录、GitHub 事项及合并请求、固定版本的 pstack 源码和公开文档。未核验内部 GitLab 的实时流水线、团队生产数据、使用统计或留存政策，未开展访谈、正式客户端新版界面测试或迁移演练。研究结论不构成对现有团队数据的删除指令。
