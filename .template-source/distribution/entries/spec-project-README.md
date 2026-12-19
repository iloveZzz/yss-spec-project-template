# __YSS_PROJECT_NAME__

本项目使用 YSS 技能与参考资料，承载产品定义、业务规格和原型，并作为关联工程的默认 Home 会话入口。任务按当前目标直接开展，入口见 [AGENTS.md](AGENTS.md)；工程技术方案、实现与验证保存在各自仓库。

全团队工作方式见[用户手册](.template-spec/user-guide/用户手册.md)，讲义、演示和练习见[培训材料](.template-spec/user-guide/培训材料.md)，专题入口见[手册索引](.template-spec/user-guide/用户手册索引.md)。

完整案例见[客户跟进项目 Demo](.template-spec/user-guide/客户跟进项目全生命周期Demo.md)，沿同一项目学习技能协作、研发、问题修复与测试环境交付。

- 技能：`.agents/skills/`；宿主副本按安装记录同步。
- 业务词汇：`CONTEXT.md`；相关资料：`.template-spec/`。
- 工程关系：优先使用独立根 `REPOSITORIES.md`（由 `yss-home-repo` 盘点、维护并对齐工作台导入契约，规避受管 `README.md` 升级冲突）；本机检出路径可保存在 gitignored 的 `.yss/home-local.json`。CLI 安装只提供方法，不自动配置真实关系。
- 支持本版接口的 CLI 可用 `yss sync --root . --dry-run` 预览、`yss sync --root .` 更新，`yss doctor --root .` 查看本地差异。
- `yss skills list --root .` 列出技能，`yss skills ensure <技能> --root .` 补装；命令以当前 `yss help` 为准。

用户业务文件与本地修改保留；不要求阶段门禁、批准包或测试报告。提交、推送、部署与发布按用户授权执行。

Spec 以业务规格为核心交付，按任务需要附高保真交互原型及交互说明；需要原型对齐时，核心操作可操作、纯展示可用高保真静态稿、无 UI 用业务逻辑或状态原型，覆盖范围按风险选择（低保真草稿不单独算完整原型交付）；不依赖原型的纯业务规格经审查确认后即可进入实现。普通查询和局部修订只完成当前范围。

业务票仅按明确拆票请求组织，不是额外必交付物；确认规格或准备交研发不会自动生成票据、DDL/索引、生产 API 契约或实现切片。明确技术设计或开发请求作为研发任务按授权承接，原型模拟不构成生产承诺；具体职责见 AGENTS.md。

需求分歧在原会话按实际依据澄清，沿原规则、验收和相关原型落实授权修订。按需查阅 `.template-spec/agents/spec-reader.md`。

`project` 与 `skills` 默认安装同一组 24 个 Spec 能力入口，包括 `yss-home-repo`（Home 多仓关系治理）、`yss-spec-autopilot`（显式 Spec 自动推进）、`pr`（PR/MR 正文）、`retro`（Agent 会话复盘）及 `implement`（明确研发请求）。`code-review` 仍按需补装。跨仓任务核实实际工作树、目标规则、采用版本与各仓结果，不因安装或产品规格确认自动研发。
