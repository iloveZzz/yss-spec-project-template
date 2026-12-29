---
name: yss-ddd-scaffold-generator
description: 新建 YSS 多模块 Java 空工程时，按目标架构选择七模块 ddd7 或六模块 ddd，保护已有工程。
---

# YSS DDD 工程生成

配套新建产品时核实 CLI 支持 `--product-name` 和 `--home-id`，成对传入实际产品名与 Home 地图标识。复用手工上游入口，禁止写入本机路径。仅在获准自检时按 README 用 `./mvnw -o -Pscaffold-local -DskipTests clean package` 加载内存库，启动时再启用同名 Spring 配置，绑定本机，核对健康后停止本次实例。

完整新产品推荐 `yss scaffold ddd7`。先核对 `catalog` 的 `architectures` 与实际子命令帮助。`ddd7` 比六模块 `ddd` 多独立 ACL 空模块，Application 可依赖它，Infrastructure 不直接依赖 Client 或 ACL。Web 是 Adapter 子模块。权限骨架不含业务策略。旧工具不支持时停止该选择并提示升级或主动改选，禁止降级或手拼。已有仓按当前根 POM 与入口判断，历史收据只说明初始选型。

## 先选择操作

- 新建 DDD 工程时，先读取 `yss --version`、`yss scaffold catalog --json`。七模块读 `yss scaffold ddd7 --help`，六模块读 `yss scaffold ddd --help`，按实际支持选择平台。
- 已有工程的功能开发、修复或重构，先读取现有代码、POM 和约定，按 [分层实现路由](references/layer-skill-routing.md) 增量维护。
- 仅安装 Backend 技能时，使用 `setup-yss-harness` 按实际帮助执行 `init/attach --profile backend --installation skills`。
- CLI 缺失时先使用 `setup-yss-harness` 安装。现装 CLI 缺少目标能力时，先说明版本或平台限制，再按 [资产使用边界](references/standalone-generation.md) 评估 fallback。

## 新建工程

先从已核实的 CLI 帮助检查工程参数 `--project-name`、`--base-package`、`--output-dir`、`--group-id`、`--project-version`。从 `scaffold catalog --json` 的 `defaultRecipeId` 核对当前配方与平台，区分内嵌版本和目标环境已验证可用的依赖。显式值优先，仅补齐唯一组合；歧义按提示补参数，未知版本需明确 Parent 等缺项。参数示例见 [CLI 命令](references/command-examples.md)，平台选择见 [平台说明](references/platform-selection.md)。

新目标默认不存在，实际帮助支持 `--into-empty` 时可显式选用已核实的独立空目录。核对写入授权、路径、符号链接和 Git 子模块边界，保留 CLI 的输入、版本兼容校验与文件保护。`--dry-run` 仅预览，实际生成使用去掉该参数的命令。

六模块与七模块都包含 `*-client`、`*-domain`、`*-application`、`*-infrastructure`、`*-adapter` 和 `*-bootstrap`，七模块另含 `*-acl`。嵌套的 `*-adapter/*-web` 不计入顶层模块数。`client` 承载对外契约，Application 和 Web 通过同一工程版本依赖它。校验 API 跟随所选 Boot 平台。旧 CLI 的处理见 [资产使用边界](references/standalone-generation.md)。`assets/reference` 提供教学资料，业务实现按需求添加。

生成完成后按 [产物核对](references/generation-workflow.md) 检查实际文件。构建或运行按当前任务需要使用工程根 `./mvnw`，报告实际结果。仅要源码时交付生成结果。已要求项目技能时，沿用本轮核验的 CLI 继续 `attach --root <生成目录> --profile backend --installation skills`，保留接入冲突现场。
