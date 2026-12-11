# Backend 技能覆盖层

全团队工作方式见[通用用户手册](../../.template-spec/user-guide/用户手册.md)，团队讲义与练习见[培训材料](../../.template-spec/user-guide/培训材料.md)，后端日常路径见[后端手册](.template-spec/user-guide/后端子项目用户手册.md)。

Backend 的 `project` 与 `skills` 两种安装均预装 48 项技能（含 `yss-spec-progress` 与 `yss-home-repo`），可用库共 64 项，其余 16 项按需补装。共享源与本目录覆盖按文件合成，安装数量和内容由实际运行 CLI 的 Bundle 决定。

起草或修订 PR/MR 正文用默认技能 `pr`，通过 PR/MR 交付选定材料用 `yss-deliver-pr-mr`。用户明确要求复盘 Agent 会话时可补装 `retro`。

承接 Spec 的业务规则、验收与产品原型说明，完成所需拆分、架构/技术/详细设计、脚手架、开发、测试和构建部署手册。`implement` 组织当前研发任务，`to-tickets` 细化实现 Slice，`yss-technical-design` 统一设计深度，`database-analysis-docs` 负责数据库分析、设计说明书与可审阅 DDL，`yss-backend-testing` 负责一般测试。DDD 内部建模才使用 `yss-tactical-design`；MVC 保留既有 Service 边界。Backend `yss-prototype-logic` 只验证技术假设，不承担产品 UI。

按任务选择已安装能力，局部修复只完成受影响部分；TDD 仅在明确要求测试优先时采用。完整交付优先更新既有 README/运维说明，结构参考 `.template-spec/templates/build-deploy-guide-template.md`；部署只交付手册，不创建 CI/CD、云资源或执行部署。无需阶段门禁、合同资格或统一测试报告。

入口见 `AGENTS.md`；专有技能源为 `.agents/skills`，WorkBuddy 为 `.workbuddy/skills` 的有效完整副本。根 `./mvnw` 优先，保留业务权限、校验、事务、错误处理与文件保护。提交、推送、PR/MR、发布、交接和索引写入沿用对应动作授权；预装和读取方法本身不授权这些动作。

已授权研发满足任务可拆、依赖明确、路径及运行资源可隔离且宿主允许时，由 implement 自行并行并负责集成验证；条件不满足则顺序完成。具体方法见 `.agents/skills/implement/SKILL.md`。
