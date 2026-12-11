# 代码审查工程

使用简体中文。代码审查任务优先从[代码审查主入口](.agents/skills/code-review/SKILL.md)进入，默认保持只读，结合[Open Code Review 委托模式](.agents/skills/open-code-review-delegate/SKILL.md)完成确定性文件筛选、多语言规则解析与 YSS 三轴独立报告；仅在明确需要异构模型交叉二审或全仓扫描时显式调用[Open Code Review 原生模式](.agents/skills/open-code-review/SKILL.md)。

本工程的 `.opencodereview/rule.json` 归项目自主维护（默认开启 `merge_system_rule: true`），升级同步不覆盖本地规则定制；本机未安装 `ocr` CLI 或 `git < 2.41` 时自动降级回纯 YSS 审查并在覆盖率区域披露缺口。多仓审查按 `yss-home-repo` 核实仓库拓扑与只读边界；工程身份、目录与按需补装语言规范技能使用 `yss-help` 和 `setup-yss-harness`。
