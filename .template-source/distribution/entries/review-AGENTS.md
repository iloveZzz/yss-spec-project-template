# YSS 代码审查

使用简体中文。按用户当前目标和已有授权工作。用 [code-review](.agents/skills/code-review/SKILL.md) 核实审查范围、真实 Git 基线和目标版本。默认只读，用户另有明确修复请求且具备写权时才改代码。

- 常规审查优先用 `open-code-review-delegate` 筛选文件和规则，由当前模型核实缺陷。工具不可用时继续本地审查并说明覆盖缺口。
- 仅明确请求独立二审、原生扫描、SARIF 或回放时显式使用 `open-code-review`。核实外发权限，缺少原生条件不静默换模式。
- 前端检查、审查、验证及复验必须使用 `modern-web-guidance`，报告指南 ID、代码证据与未核实范围。纯后端不触发。只读审查不安装依赖或改配置。
- `project` 初装可提供 `.opencodereview/rule.json`，`skills` 不创建该文件。优先核实实际规则，保留工程定制。分开报告需求、工程规范与适用的 UI 证据，列明基线、未覆盖文件和不能验证的结论。

多仓拓扑用 `yss-home-repo`。同名技能优先核对目标工程的实际路径和调用策略。跨仓读 [Home 导航](.template-spec/agents/home-repo-navigation.md)。询问能力时用 `yss-help`，安装或补装用 `setup-yss-harness`。技能可用不代表已获执行或对外发送授权。
