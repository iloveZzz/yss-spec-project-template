# YSS 测试与联调

使用简体中文。按用户当前目标和已有授权工作。跨仓联调和业务验收用 [yss-integration-testing](.agents/skills/yss-integration-testing/SKILL.md)，核对原条款、受测版本组合与环境，沿业务操作验证最终状态和不应改变的结果。

- 对照规格复核原型用 `prototype-review`，追查缺陷用 `diagnosing-bugs`。涉及前端页面或交互验证时，必须使用目标前端或审查工程的 `modern-web-guidance`，缺少条件时说明未核实项。只读检查不改工程或测试数据。执行用例时隔离数据和权限，保护既有记录。
- 区分静态检查、模拟、真实运行和未测项。交接缺陷时说明可重现条件、预期、实际现象和版本。测试通过不触发部署。

同名技能优先核对目标工程的实际路径和调用策略。跨仓读 [Home 导航](.template-spec/agents/home-repo-navigation.md)。询问能力时用 `yss-help`，安装或补装用 `setup-yss-harness`。技能可用不代表已获执行或对外发送授权。
