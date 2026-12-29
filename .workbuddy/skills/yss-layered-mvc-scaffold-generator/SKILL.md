---
name: yss-layered-mvc-scaffold-generator
description: 新建分层 MVC Java 空工程时生成 YSS 服务层和持久层骨架。存量工程按现有分层增量维护。
---

# YSS 分层 MVC 工程生成

配套新建产品时核实 CLI 支持 `--product-name` 和 `--home-id`，成对传入实际产品名与 Home 地图标识。复用手工上游入口，禁止写入本机路径。仅在获准自检时按 README 用 `./mvnw -o -Pscaffold-local -DskipTests clean package` 加载内存库，启动时再启用同名 Spring 配置，绑定本机，核对健康后停止本次实例。

## 先选择操作

- 新建 MVC 工程时，先读取 `yss --version`、`yss scaffold catalog --json` 和 `yss scaffold mvc --help`。现装 CLI 支持目标平台及参数时，使用 `yss scaffold mvc` 生成。
- 已有 MVC Service、Controller 或 Repository 的维护，先读取现有代码、POM 和工程约定，使用适用 YSS 分层技能增量编辑。Service 继续承担用例规则和事务。
- 仅安装 Backend 技能时，使用 `setup-yss-harness` 按实际帮助执行 `init/attach --profile backend --installation skills`。
- CLI 缺失时先使用 `setup-yss-harness` 安装。现装 CLI 缺少目标能力时，先说明版本或平台限制，再读取 项目根 `.agents/skills/yss-ddd-scaffold-generator/references/standalone-generation.md` 评估资产 fallback。

## 新建工程

先从已核实的 CLI 帮助检查工程参数 `--project-name`、`--base-package`、`--output-dir`、`--group-id`、`--project-version`。从 `scaffold catalog --json` 的 `defaultRecipeId` 核对当前配方与平台，区分内嵌版本和目标环境已验证可用的依赖。显式值优先，仅补齐唯一组合；歧义按提示补参数，未知版本需明确 Parent 等缺项。参数示例见工程根 `.agents/skills/yss-ddd-scaffold-generator/references/command-examples.md`，DDD 与 MVC 使用相同参数集合。

新目标默认不存在，实际帮助支持 `--into-empty` 时可显式选用已核实的独立空目录。核对写入授权、路径、符号链接和 Git 子模块边界，保留 CLI 的输入、版本兼容校验与文件保护。`--dry-run` 仅预览，实际生成使用去掉该参数的命令。

按 [架构说明](references/architecture.md) 核对 `server/service/repository` 空骨架、POM、机械启动配置、Maven Wrapper 和 `.yss/scaffold.json` 来源收据。项目根 `.agents/skills/yss-ddd-scaffold-generator/assets/reference` 保留为教学资料。业务 API、Service 规则、持久化实现和教学 reference 按后续需求另行实现。

构建或运行按当前任务需要使用工程根 `./mvnw`，报告实际结果。仅要源码时交付生成结果。已要求项目技能时，沿用本轮核验的 CLI 继续 `attach --root <生成目录> --profile backend --installation skills`，保留接入冲突现场。
