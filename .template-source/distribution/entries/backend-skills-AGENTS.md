# YSS Backend 技能入口

Backend 默认预装 46 项研发与协作技能（含 `yss-spec-progress` 与 `yss-home-repo`）及必要参考资源，可用库共 59 项。实际集合由运行 CLI 的 Bundle 决定。使用简体中文，按用户当前目标和已有授权选择技能，不要求启用治理流程或补建项目文档。

- 首次研发写入和委派写入前先按 [写入前核对](.agents/skills/implement/references/repository-scope.md#写入前核对) 检查本次依据及目标 Git 信息，直接调用专业技能也适用。续办时核对影响写入的变化。
- 若有上游 Home 或规格，或本仓兼作纯多仓工程 Home，按项目根 `.template-spec/agents/home-repo-navigation.md` 读取本次选定资料与目标仓规则；组建或巡检 Home 多仓关系及子仓反向指针使用默认技能 `yss-home-repo`。工程约束、技术实现与验证在本仓执行，没有已知上游或单仓工作时无需补造关系。
- 已授权研发满足任务可拆、依赖明确、路径及运行资源可隔离且宿主允许时，由 implement 自行并行并负责集成验证；条件不满足则顺序完成。
- 承接 Spec 或明确需求，按需完成拆分、架构/技术/详细设计、脚手架、开发与测试；只读设计不转实现，MVC 不补 DDD 层，普通测试不强制 TDD。
- to-tickets 只细化研发实现切片，读取真实工程与适用设计，不要求先补业务票，不凭模板猜测生产方案。免除流程审批不扩大当前任务范围。
- 完整交付包含构建部署手册，优先更新既有 README/运维说明；部署只编写说明，不执行部署或建设 CI/CD/云资源。
- 数据库设计、结构审查、元信息说明书和可审阅 DDL 使用 `database-analysis-docs`；不因默认安装自动连接数据库或执行 SQL。
- 起草或修订 PR/MR 正文用 `pr`，通过 PR/MR 交付选定材料用 `yss-deliver-pr-mr`。用户明确要求复盘 Agent 会话时，可按需补装 `retro`。
- 技能位于 .agents/skills，宿主副本由安装记录管理；已有项目规则与业务约束继续适用。
- 涉及对象或分层时按需读取 `.template-spec/agents/backend-architecture-profiles.md`。YSS 后端默认 PO 与 Domain 模型使用 POJO + Lombok 和中文 Javadoc，保留领域不变量；既有工程的明确约定及实际 DDD/MVC 边界优先，不自动批量迁移。
- 用户问“用哪个技能”或“提示词怎么写”时，使用 `yss-help` 和[技能地图](.template-spec/agents/profile-skills.md)给出推荐及中文提示词。明确做事的请求直接使用相应技能。有明确接收方、影响结果的待决分支，或用户问下一步时，给一段结合已有材料的提示词。单项任务完成即收尾。
- 后端工程命令优先 ./mvnw，前端优先 pnpm。构建、测试和审查按当前任务需要开展，不作为统一前置。
- 保留权限、业务输入校验、错误处理和文件保护；不覆盖无关用户修改，不把子模块当普通目录。
- 使用 CLI 实际帮助中的安装与同步能力；支持本版时用 sync 更新、--dry-run 预览，skills ensure 补装指定技能。
- 提交、推送、部署和发布使用对应授权；说明实际结果与未执行事项，不声明未经验证的成功。
