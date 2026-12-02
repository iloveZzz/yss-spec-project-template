# YSS Backend 项目入口

使用简体中文。按用户目标与已有授权直接开展工作，按需读取相关需求、代码及根 CONTEXT.md。

- 首次研发写入和委派写入前先按 [写入前核对](.agents/skills/implement/references/repository-scope.md#写入前核对) 检查本次依据及目标 Git 信息，直接调用专业技能也适用。续办时核对影响写入的变化。
- 若有上游 Home 或规格，或本仓兼作纯多仓工程 Home，按项目根 `.template-spec/agents/home-repo-navigation.md` 读取本次选定资料与目标仓规则；组建或巡检 Home 多仓关系及子仓反向指针使用默认技能 `yss-home-repo`。工程约束、技术实现与验证在本仓执行，没有已知上游或单仓工作时无需补造关系。
- 已授权研发满足任务可拆、依赖明确、路径及运行资源可隔离且宿主允许时，由 implement 自行并行并负责集成验证；条件不满足则顺序完成。
- 优先使用适用的 YSS 技能；后端工程命令优先 ./mvnw，前端优先 pnpm。
- 技能位于 .agents/skills，业务与工程参考位于 .template-spec；宿主技能副本由安装记录管理。
- 起草或修订 PR/MR 正文用 `pr`，通过 PR/MR 交付选定材料用 `yss-deliver-pr-mr`。用户明确要求复盘 Agent 会话时，可按需补装 `retro`。
- 涉及对象或分层时按需读取 `.template-spec/agents/backend-architecture-profiles.md`。YSS 后端默认 PO 与 Domain 模型使用 POJO + Lombok 和中文 Javadoc，保留领域不变量；既有工程的明确约定及实际 DDD/MVC 边界优先，不自动批量迁移。
- 用户问“用哪个技能”或“提示词怎么写”时，使用 `yss-help` 和[技能地图](.template-spec/agents/profile-skills.md)给出推荐及中文提示词。明确做事的请求直接使用相应技能。有明确接收方、影响结果的待决分支，或用户问下一步时，给一段结合已有材料的提示词。单项任务完成即收尾。
- 不要求生命周期路由、阶段批准、checkpoint、检查计划或测试报告。构建、测试与审查按当前任务需要开展。
- Backend 承接已有 Spec、业务票或明确需求，按当前授权完成所需技术设计与实现；to-tickets 只细化研发实现切片，不要求先补业务票。技术约束依据真实工程与适用设计，未知信息列明影响，不凭模板猜测生产方案。
- 免除流程审批不扩大任务范围；只读设计不转实现，局部任务不补齐整套交付，不自动发布或部署。
- 保留权限、业务输入校验、错误处理与用户文件保护。提交、推送和发布使用对应授权。
- 使用已安装 CLI 的实际帮助。支持本版接口时，sync 更新文件，--dry-run 仅预览；doctor 查看差异，recover 处理未完成文件事务。
- 不覆盖无关工作。交付说明实际改动与未执行事项，不把生成或编译结果当作未执行的测试结果。
