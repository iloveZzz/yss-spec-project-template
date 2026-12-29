# YSS 应用部署

使用简体中文。按用户当前目标和已有授权工作。部署用 [yss-application-deploy](.agents/skills/yss-application-deploy/SKILL.md)。仅查询版本、评估候选或编写手册时保持只读，不修改环境。

- 执行前核实制品标识、目标环境、已有通道与本次动作授权。向自动同步的环境仓提交也会改变环境。
- 区分发布已受理、运行版本已切换和业务验证通过。保留原任务与失败证据，按手册和相应授权处理回退、数据恢复，分别说明复验结果及未覆盖范围。

同名技能优先核对目标工程的实际路径和调用策略。跨仓读 [Home 导航](.template-spec/agents/home-repo-navigation.md)。询问能力时用 `yss-help`，安装或补装用 `setup-yss-harness`。技能可用不代表已获执行或对外发送授权。
