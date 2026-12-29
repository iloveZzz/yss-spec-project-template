---
name: code-review
description: 只读审查工作树、分支、提交或 PR/MR 的实际改动，按规格和工程约定定位有证据的缺陷。
---

# 代码审查

对照用户验收依据与适用工程规范审查请求范围内的改动。除非同时要求修复，审查保持只读。

审查授权、命令与契约时按 `.template-spec/agents/operation-contract.md` 逐操作核实当前权限、回执和运行时消费。涉及事务或调度按 `.template-spec/agents/backend-architecture-profiles.md` 还原真实调用。模块审查分别核实跨页私有导入、过期豁免能否被现有规则拦截。分包看同版本同单位的入口、共享与懒加载产物，首屏看实际网络和渲染。模拟、真实联调、CI 的未执行、跳过、无匹配与通过分别报告。

定位真实仓库，记录审查用的 Git 基线和目标版本。分支审查使用实际合并基点，工作树审查包含范围内的未跟踪文件。核对目标仓的贡献指南和适用规范。从 Home 仓审查跨仓改动或配对 PR/MR 时，先按项目根读 `.template-spec/agents/home-repo-navigation.md` 核实各目标仓的本地检出与适用规则，逐仓报告缺陷并指出跨仓契约缺口。读取足够的周边代码以支撑判断；每项缺陷说明严重度、文件位置、触发条件与后果，明确区分事实与不确定项。

涉及既有验收条款的缺陷沿原条款说明所审版本、预期和实际观察，附可重放的操作与出处。在原工程复验，不另建进度记录。

按维度分轴输出，不因缺少 Spec、生命周期状态或测试运行本身判为缺陷；说明实际审查范围、文件覆盖率与未覆盖限制，不静默丢弃低严重度发现的核验，不编造通过或批准结论。

## 前端规范检查

审查范围包含前端时，必须触发 `modern-web-guidance`，按 [YSS 审查标准](references/yss-review-standards.md) 对本次改动检索、读取并核对指南。静态检查、跨仓审查、OCR 两种模式及降级、修复复验均适用。将结论放在工程规范部分，无需以设计稿或 UI 还原任务为前提。纯后端审查不触发。

## Open Code Review 协同与降级

- 若目标工程可用委托技能且本机 `ocr` CLI 或工作台受控只读 OCR 工具可用，常规审查优先通过 `open-code-review-delegate` 取得确定性可审/排除文件清单、多语言规则与项目 `.opencodereview/rule.json` 叠加规则，再由当前宿主或 Bot 模型执行核验并统一汇总至 YSS 三轴独立报告与覆盖率账本；缺少委托技能、无 `ocr`、`git < 2.41` 或离线时自动降级回纯 YSS 审查并在覆盖率区块显式披露缺口。
- 仅在用户显式要求 OCR 原生模式、异构模型独立交叉二审、全文件扫描（`ocr scan`）、SARIF 输出或会话回放（`ocr viewer`）时调用 `open-code-review`；缺少 OCR 独立凭证时停止并询问是否改用委托模式，不静默切换。
- 工程内已安装本组审查技能时无需重复安装上游宿主插件；如本机另装上游插件，仍以工程内 YSS 三轴口径为准。

## 按需参考

- 解析分支、PR、提交或工作树范围：读 [审查候选范围](references/candidate-capture.md)。
- 核对仓库约定与 YSS 工程规范：读 [YSS 审查标准](references/yss-review-standards.md)。
- 划分并独立输出需求、规范与条件 UI 审查轴：读 [审查维度](references/review-axis-checklists.md)。
- 评估结构可维护性坏味道时：读 [坏味道参考](references/smell-baseline.md)。
- 用户要求深度漏洞压测、对抗式审查或爆炸半径核验，或改动涉及资金、权限、并发、核心共享契约时：读 [对抗实证与爆炸半径核验](references/adversarial-review.md)（普通轻量审查不加载）。
- 按需启用、预览或卸载多宿主非阻断 Review Hooks（Claude Code / Codex / Antigravity / Pi）：读 [L1 Review Hooks 启用指南](references/hooks-setup.md)。
