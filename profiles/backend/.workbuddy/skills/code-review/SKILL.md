---
name: code-review
description: 审查分支、合并请求、指定版本或工作树的改动，对照仓库规范、规格及适用的界面设计，指出缺陷及其依据。
---

# 代码审查

对照用户验收依据与适用工程规范审查请求范围内的改动。除非同时要求修复，审查保持只读。

定位真实仓库、Git 基线与当前改动。从 Home 仓审查跨仓改动或配对 PR/MR 时，先按项目根读 `.template-spec/agents/home-repo-navigation.md` 核实各目标仓的本地检出与适用规则，逐仓报告缺陷并指出跨仓契约缺口。读取足够的周边代码以支撑判断；每项缺陷说明严重度、文件位置、触发条件与后果，明确区分事实与不确定项。

涉及既有验收条款的缺陷保留原验收引用、所审候选版本、预期行为与观察结果，可观察时附复现步骤。获授权上报已登记 Spec 时，按项目根读 `.template-spec/agents/workbench-progress.md` 核对当前轮次并记录待复验发现。

按维度分轴输出，不因缺少 Spec、生命周期状态或测试运行本身判为缺陷；说明实际审查范围与未覆盖限制，不编造通过或批准结论。

## 按需参考

- 解析分支、PR、提交或工作树范围：读 [审查候选范围](references/candidate-capture.md)。
- 核对仓库约定与 YSS 工程规范：读 [YSS 审查标准](references/yss-review-standards.md)。
- 划分并独立输出需求、规范与条件 UI 审查轴：读 [审查维度](references/review-axis-checklists.md)。
- 评估结构可维护性坏味道时：读 [坏味道参考](references/smell-baseline.md)。
- 用户要求深度漏洞压测、对抗式审查或爆炸半径核验，或改动涉及资金、权限、并发、核心共享契约时：读 [对抗实证与爆炸半径核验](references/adversarial-review.md)（普通轻量审查不加载）。
