---
name: java-backend-commit
description: "显式请求时为 Java 后端起草提交信息、拆分改动或排查提交钩子。仅明确要求提交时写入 Git 历史。"
disable-model-invocation: true
---

# Java 后端规范提交

## 触发条件

- 用户要求为 Java 后端项目生成 commit message、检查提交规范或执行 `git commit`。
- 需要将跨层改动（接口、领域、持久化、迁移、测试）拆分为可独立构建和回滚的原子提交。
- commitlint、`commit-msg` 或 `pre-commit` hook 拒绝提交，需要按规则修复。
- 适用于 Java、Spring Boot、Maven、Gradle、单体服务和多模块后端仓库。

## 不适用场景

- Vue、React 等前端或微前端仓库，以及前端组件库自身的提交与发版：遵循独立前端规格或目标仓已安装的提交规范；本 profile 不臆造跨目录链接。
- 仅请求代码实现，不涉及提交信息或 `git commit` 操作。
- 要求执行提交，但无对应代码改动，或改动范围不匹配。
- 合并提交、发布提交、自动依赖机器人提交和数据库基线发布：遵循仓库专用流程，不套用本技能的常规模板。

## 执行合同

先读取 [公共提交合同](../git-commit-core/SKILL.md)，再读取 [专项 scope 与示例](references/scope-and-examples.md)。公共合同负责授权、暂存保护、消息格式、hook 和提交后核验，本入口负责以下专项判断。

读取根 pom.xml 或 Gradle 构建和相关模块；优先 ./mvnw、./gradlew 验证。scope 依次为仓库枚举、artifactId/子项目、服务/限界上下文、跨模块能力；不按 controller/service/repository 拆分提交。已在共享环境执行的 Flyway/Liquibase 版本迁移不得静默改写，须报告风险；数据库基线发布遵循专用流程。

仅起草消息时可用用户提供的差异或摘要，标明未核对的范围，不暂存或提交。实际提交缺少公共合同、无代码改动或请求与改动不匹配时，保留现场并说明缺口。多个逻辑变更无法安全拆分时先给出拆分方案；发现凭据或意外大文件只报告路径。不以更换 type、删除破坏性标记或绕过 hooks 掩盖规则冲突。
