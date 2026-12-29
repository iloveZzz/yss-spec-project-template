# Backend 模板源

沿用仓库根 [AGENTS.md](../../AGENTS.md)。这里维护 Backend 专有技能、覆盖层与工程分发资源，模板任务不生成产品成果。

- 先核对 [Backend 分发清单](.template-source/distribution/bundle-profile.json)。消费者实际读到的是[项目入口](../../.template-source/distribution/entries/project-AGENTS.md)或[技能入口](../../.template-source/distribution/entries/backend-skills-AGENTS.md)。
- 本目录 `.agents/skills` 只保存后端专有内容及差异。核对共享源与覆盖层合成后的技能、引用和调用策略，保留后端专有职责。按[维护说明](../../.template-source/agents/skills-maintenance.md)同步副本与有效哈希。
- 涉及工程约定时核对真实 POM、模块和版本，区分七模块、六模块、既有五模块 DDD 和 MVC。研发命令优先根 `./mvnw`。
