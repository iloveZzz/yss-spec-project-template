# 一次准备研发项目

仅生成源码时直接读下方「生成工程源码」。确认创建完整项目时，复用产品名、英文标识、领域、规模、范围原话和目标目录。逐仓区分新建、复用与跳过。推荐 Spec 兼任 Home、七模块 DDD 和 Vue 3。允许显式选择六模块、MVC、资源或仅源码。咨询只说明命令。既有根仓内生成不另建 Git 或自动建立地图。

1. 查实际版本、`yss init --help` 和所选子命令帮助。完整项目需要 `yss scaffold catalog --json` 的 `result.productHome` 为 `true`，七模块还需 `result.architectures` 包含 `ddd7`。缺少能力时，在写入前说明可升级或改选的方案。核对目录交叠、子模块、地图标识、已有检出、配方和授权。逐仓预览共享与本机影响，一次确认后按顺序执行。
2. 新建 Home 用 `yss init --profile spec --root ./care-spec --project-name 客户协作平台 --project-key care`，按输入追加 `--business-domain`、`--team-size`、`--product-scope`。核对 README、身份、词汇、Wiki、规格、原型和决策入口。范围说明默认不算主规格。
3. 应用按对应脚手架技能生成，同时传 `--product-name 客户协作平台 --home-id spec`（沿用真实地图标识）。仅在选择工程技能时接着 `attach --installation skills`。复用默认只核对与登记。保留历史收据，依据当前模块与入口描述现状。只补资料时逐项展示缺口，手工正文、已登记范围和未选仓不动。
4. 对获准新仓建立本地空基线，按 `yss-home-repo` 核实真实检出、创建或沿用 REPOSITORIES.md、反向入口与忽略且未跟踪的本机绑定。工作台可用时核实登记，离线时单列未登记。未选提交就保留未提交状态，选中也仅提交核过的本次共享成果。个人文件、锁与事务排除。构建和启动另按选择执行，汇报每仓结果及证据，失败只重试缺项。频道创建单独确认。

## 生成工程源码

按 `yss scaffold catalog --json`、目标子命令帮助和实际 Bundle 选择生成器。`ddd7` 生成七模块工程，ACL 是空骨架，Web 放在 Adapter。`ddd` 保留含 `*-client` 的六模块结构，`mvc` 生成分层 MVC 工程。Java 的五个必填参数见下例，技术参数由默认配方或唯一匹配补齐，也可显式指定平台与坐标。按 `result.defaultRecipeId` 匹配 `result.platforms[].recipes[]`，核对平台版本和验证范围。组件快照在目标环境的可用性需另行核实。已有应用的依赖版本不会随技能同步迁移。

```text
yss scaffold catalog --json
yss scaffold ddd7 --help
yss scaffold ddd7 --project-name care-api --base-package com.example.care --group-id com.example --project-version 1.0.0-SNAPSHOT --output-dir . --dry-run --json
yss scaffold frontend --help
yss scaffold frontend --project-name care-web --output-dir . --dry-run --json
```

按选择执行。父目录必须已存在。若应用属于产品 Home，预览和执行均传入已核实的 `--product-name` 和 `--home-id`。授权生成时去掉 `--dry-run`。

默认要求目标目录尚未存在。若对应子命令的帮助列出 `--into-empty`，可在独立空目录中生成 Vue、DDD 或 MVC 工程。仍以父目录作为 `--output-dir`，目录名作为 `--project-name`。先预览目录和 Git 边界，保留已有内容及事务记录。已有源码的工程按原工程增量改造。

Vue 生成器复制内嵌 starter 并修改 `package.name`。只请求源码时交付源码和运行所需条件，若要运行则先核对 `result.frontend.engines.node`、`packageManager` 与生成工程的声明。4.4.3 的 Vue 模板使用 Node.js `^24.14.1` 和 `pnpm@10.34.10`，首次安装运行 `pnpm install --frozen-lockfile`。`.yss/scaffold.json` 记录生成来源，应用源码由项目维护。

已授权生成源码和安装技能时，连续执行 scaffold 与 `attach --profile <对应Profile> --installation skills`。DDD/MVC 对应 `backend`，Vue 对应 `frontend`。完整接入按[工程初始化与协作配置](project-onboarding.md)核实已有远程内容，再安排生成或复用已有 checkout。若生成成功而接入冲突，保留源码和原有入口，分别报告两项结果及冲突路径。
