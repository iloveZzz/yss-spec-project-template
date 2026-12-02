---
name: to-spec
description: 按明确请求，将已确认的讨论、业务分析和设计综合为业务规格正文，复用已有决定并按授权保存或发布。
disable-model-invocation: true
---

# 规格综合

仅用户显式调用。直接继承当前讨论、决策摘要、已有分析、区分反例、稳定编号和有效决定，淘汰已被推翻的方案，不重新访谈已决范围；只有仍缺会改变规则或验收的真正业务选择时才澄清。模板维护不创建虚构产品资产，普通草稿不要求治理身份。

本次会写入规格、交互说明或工作台记录前，先读 `.agents/skills/yss-build-spec/references/spec-workflow.md#保存位置与命名`。首次写入前先在会话发出一条用户可见消息，说明本轮沿用或新建的 Spec 归属及业务依据；归属待决定时先只问决定范围的一问，再按答复继续。

使用 `.agents/skills/yss-build-spec/references/spec-workflow.md` 的共享方法，没有第二套模板或批准体系。本技能专注将已谈妥的规则与设计综合为主 Spec 业务规格正文（已有原型或交互设计时一并关联与收口交互说明）。原型与交互说明为按需产物：若当前范围不依赖待补原型（如纯业务规则、后端/CLI、或已有页面上的行为/动效/状态修订），正文审查通过且范围内未决项已解决即可标为 `contentStatus: "ready"`，用户确认「业务规格与验收」后可直接进入 `implement`；仅当本次范围明确约定或依赖视觉/交互/状态原型对齐且尚未产出时，保持 `contentStatus: "draft"`，不凭讨论虚构原型，在结果中明确欠项并说明补齐原型可接 `yss-design-ui`、`yss-prototype-logic` 或 `yss-build-spec`。查询或局部修订不扩大为完整需求工作。

主 Spec 正文与验收成稿后、提交评审或标记就绪前，按 `.agents/skills/yss-build-spec/references/spec-workflow.md#spec-正文审查` 执行双向核对来源、规则组合反例与可验收性检查；实质修订核对受影响条款与验收。

业务票仅在明确要求拆票时作为规格组织形式输出，不自动建票或增加第四类交付物。业务概念、唯一性与既有技术事实保留含义和来源，原型模拟不升级为生产契约；“确认 Spec”“准备交研发”不触发 DDL/索引、生产 API 或实现切片。明确技术设计或开发请求按研发任务承接，不改变本技能的业务规格职责。

保存/发布使用 `.agents/skills/yss-build-spec/references/spec-tracker.md`；没有 tracker 仍可完成授权草稿，实际发布前补明确配置。涉及工作台登记、续办读取或答复/延期回写时读 `.agents/skills/yss-build-spec/references/spec-workbench.md`；需要交接提示或续办版本核对时读 `.agents/skills/yss-build-spec/references/spec-handoff.md`。返回实际引用、检查、未决项、产物欠项和技术设计留给研发的边界，不自动批准、建 PR 或启动下游。
