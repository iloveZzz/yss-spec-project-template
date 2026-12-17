---
name: to-spec
description: 按明确请求，将已确认的讨论、业务分析和设计综合为业务规格正文，复用已有决定并按授权保存或发布。
disable-model-invocation: true
---

# 规格综合

交付或实质修订主 Spec 时，当轮按声明的完整范围核对正文、验收、真实取舍和约定材料。审查通过且齐备就写 `contentStatus: "ready"` 并回读，实际出现新缺口才退回 `draft`。纯文字规格不补造原型。已决定的事项落实到条款与验收，不再新建开放问题。就绪只表示内容齐备。

用户在看过当前稿后明确批准、授权执行或要求实现时，按项目根 `.template-spec/agents/workbench-progress.md` 的「当轮记录规格决定」当轮回写并复核，交接前办完可写部分。仅要求审查修稿不新增批准。

仅用户显式调用。专注将已谈妥的讨论、决策摘要与设计直接综合为主 Spec 业务规格正文，不重新访谈已决范围；模板维护不创建虚构产品资产，查询或局部修订不扩大为完整需求工作。

## 综合次序

1. **继承上下文与术语**：直接继承当前讨论、决策摘要、区分反例、稳定编号与有效决定，沿用已有根 `CONTEXT.md` 词汇；只有仍缺会改变规则或验收的真正业务选择时才定点澄清。
2. **核对归属并可见告知**：本次会写入规格、交互说明或工作台记录前，先读 `.agents/skills/yss-build-spec/references/spec-workflow.md#保存位置与命名`；首次写入前先在会话发一条用户可见消息，说明本轮沿用或新建的 Spec 归属及业务依据（归属待决时先只问决定范围的一问）。
3. **综合正文、验收与原型状态**：按 `.agents/skills/yss-build-spec/references/spec-workflow.md` 共享方法起草或修订主 Spec 正文与验收（没有第二套模板或批准体系）：
   - 前序讨论若经历多轮翻案，以最终决策摘要与最新有效答复为准，并在回复或草稿摘要中列出「本次已淘汰的早期方案（1 行/条）」，防止旧草稿污染终稿。
   - 正文保留业务概念、唯一性及既有技术事实的来源与含义，不硬编码易过期的源码路径、物理表/DDL、生产 API 契约或实现切片；**若 `yss-prototype-logic` 或原型验证产出了比散文更精确的业务规则片段（状态转移表、权限/校验判定矩阵、边界案例表），允许精简内联并统一标注 `[来自原型验证，仅表达已定业务规则，非生产实现契约]`**。
   - 原型与交互说明为按需产物（已有原型或交互设计时一并关联收口）：若当前范围不依赖待补原型且正文审查通过、范围内无未决项，当轮写入 `contentStatus: "ready"`，用户确认「业务规格与验收」后可直接进入 `implement`；仅当本次范围约定或依赖原型对齐且尚未产出时，保持 `contentStatus: "draft"`、不凭讨论虚构原型，并在结果中明示欠项及补齐入口（`yss-design-ui`、`yss-prototype-logic` 或 `yss-build-spec`）。
4. **成稿正文审查**：主 Spec 正文与验收成稿后、提交确认或标记就绪前，必读并执行 `.agents/skills/yss-build-spec/references/spec-workflow.md#spec-正文审查`（实质修订核对受影响条款与验收）。
5. **按授权保存、登记与交接**：
   - 保存或发布到 tracker：读 `.agents/skills/yss-build-spec/references/spec-tracker.md`（无 tracker 仍可完成授权草稿）。
   - 工作台登记、确认或答复回写：读 `.agents/skills/yss-build-spec/references/spec-workbench.md`。
   - 交接提示与续办核对：读 `.agents/skills/yss-build-spec/references/spec-handoff.md`。

## 职责边界与交付

业务票仅在明确要求拆票时作为规格组织形式输出，不自动建票；“确认 Spec”“准备交研发”不触发 DDL/索引、生产 API 或实现切片，明确技术设计或开发请求按研发任务承接。返回实际引用、检查、已淘汰旧方案（如有）、未决项、产物欠项及留给研发的技术设计，后续写入按实际委托开展。
