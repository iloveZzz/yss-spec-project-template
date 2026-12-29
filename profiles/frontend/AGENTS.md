# Frontend 模板源

沿用仓库根 [AGENTS.md](../../AGENTS.md)。这里维护前端白名单、工程参考和 starter。模板任务不生成产品成果。

- 按 [Frontend 分发清单](.template-source/distribution/bundle-profile.json)核对[项目入口](../../.template-source/distribution/entries/frontend-project-AGENTS.md)与[技能入口](../../.template-source/distribution/entries/frontend-skills-AGENTS.md)，区分技能安装与生成应用。
- Vue、FormKit、shadcn-vue 和前端应用等技能统一改仓库根 `.agents/skills`，不另建 Frontend 主源。按[维护说明](../../.template-source/agents/skills-maintenance.md)同步白名单内的副本、参考和有效哈希。
- 修改前端实现时读取选定设计和工程现状，命令优先 `pnpm`。前端审查、检查、验证及修复复验使用 `modern-web-guidance`，记录实际核对的指南和未验证范围。纯文档维护不初始化应用。
