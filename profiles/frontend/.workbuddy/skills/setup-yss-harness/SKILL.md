---
name: setup-yss-harness
description: 在 macOS 或 Windows 安装和升级 YSS CLI，同步工程技能，初始化产品 Home，生成 Java 或 Vue 工程，配置 Git、工单和规格同步，排查冲突与技能发现问题。
---

# 安装与接入 YSS

按用户目标选择操作，沿用已有路径和授权。程序升级、工程同步和独立技能更新分别执行。

| 用户目标 | 操作 |
| --- | --- |
| 查版本、安装状态、同步冲突或技能发现 | 保持只读。用 `version`、`doctor`、命令预览或[宿主发现参考](references/host-compatibility.md)定位问题 |
| 安装或升级 CLI | 安装或升级 Rust 程序，回读工具收据、生效入口及模板来源。工作台按需另装 YSS Desktop |
| 单独安装或更新 Agent 技能 | 按指定宿主和范围使用独立技能来源 |
| 给工程安装、补装或更新受管技能 | 按目录状态使用 `init`、`attach`、`skills ensure` 或 `sync` |
| 完整初始化或接入单个工程 | 按[工程初始化与协作配置](references/project-onboarding.md)安排源码、技能、Git、远程、Issue tracker 与 triage 标签。已有配置优先复用，目标未定时继续能独立完成的工作 |
| 组建或巡检产品/工程 Home Repo 与多仓关系 | 交由 `yss-home-repo` 处理（盘点关联仓、维护对齐工作台的 `REPOSITORIES.md`、本机绑定与多仓漂移体检） |

已有 CLI 时，macOS 用 `command -v yss`，Windows PowerShell 用 `Get-Command yss -All` 查入口。核对实际程序的 `yss version --json`、`yss help` 和目标命令帮助。未安装时直接按下文初装。示例中的 `yss` 指本轮核实的程序。

## 安装或升级程序

优先采用用户指定版本。未指定时查询所选来源的最新正式 Release，排除草稿、预发布和未来发行。固定版本、来源、完整 Rust target 与归档摘要，核实当前系统有对应资产。轻量 CLI 内嵌模板与技能，工程命令无需 Node.js 或桌面服务。YSS Desktop 独立提供工作台。

### 选择发行包

以 [YSS CLI 4.4.3](https://github.com/iloveZzz/yss-cli/releases/tag/v4.4.3) 为例，两个平台共用一份 [SHA256SUMS](https://github.com/iloveZzz/yss-cli/releases/download/v4.4.3/SHA256SUMS)。其他版本按其实际资产选择，不沿用示例版本或摘要。

| 平台 | 归档 | 在下载目录计算 SHA-256 |
| --- | --- | --- |
| macOS 13.5 及以上，Apple Silicon | `yss_4.4.3_aarch64-apple-darwin.tar.gz` | `shasum -a 256 yss_4.4.3_aarch64-apple-darwin.tar.gz` |
| Windows x64，PowerShell | `yss_4.4.3_x86_64-pc-windows-msvc.zip` | `(Get-FileHash .\yss_4.4.3_x86_64-pc-windows-msvc.zip -Algorithm SHA256).Hash.ToLowerInvariant()` |

只下载当前平台的包时，按完整文件名匹配清单中的唯一一行。对比归档本身的 64 位小写摘要，不能用解压后程序的摘要代替。来源不明、条目缺失、重复或摘要不符时停止安装。

### 已有 Rust 安装

默认使用 [GitHub 公开发行](https://github.com/iloveZzz/yss-cli/releases)，匿名读取。已确认授权升级到 4.4.3 且入口所在目录有 Rust 工具收据时，可执行以下命令。仅要求预览时止于第一条。

```text
yss upgrade --to 4.4.3 --dry-run --json
yss upgrade --to 4.4.3 --json
yss version --json
```

`--to` 指定稳定版本。目标安装不在当前程序目录时，预览和执行均显式传 `--tool-root <实际工具目录>`。核对预览中的 `targetVersion`、`target`、`archiveSha256`。同版同包且程序完整时可返回 `unchanged`。禁止降级，不强行覆盖同版本不同来源的程序。

`--source gitlab` 只访问 CLI 固定的 `https://gitlab.yss.test:9443/yss/yss-cli`，不会跟随工程的 Git 远端。仅此在线来源使用显式 CA `YSS_GITLAB_CA_FILE` 和有项目、Release、资产读取权限的受限 PAT `YSS_GITLAB_TOKEN`。核实完整项目路径、Web URL 和动态正数项目 ID。令牌只经内存中的受限请求头发送，URL、参数、日志和产物保持无凭据。

### 首次安装与离线升级

使用其他 GitLab 实例时，从用户指定项目的同一版本 Release 下载平台归档和校验清单，按上表核对。HTTP 镜像需通过可信渠道复核同一归档的摘要。双端发布相同包时可对照同版本 GitHub Release 的 SHA256SUMS。若组织策略阻止下载，保留安全设置，报告受阻文件。不要把内网地址传给 `--source`，也不要向镜像发送固定来源的令牌。`--artifact` 和 `--sha256` 必须配对，不能与 `--source` 混用。

首次安装或替换旧 Go 入口时，先核验归档摘要。检查归档根目录仅有 `yss` 或 `yss.exe` 和 `release-manifest.json`，拒绝越界、链接、重复路径与特殊文件。在独立的物理临时目录解包，核对清单的 `format: yss.release`、`formatVersion: 1`、构建来源、精确 target 和程序载荷摘要。核实后才运行新程序查看版本和帮助。初装在 Git 工作树外选择新目录或空目录，保留旧安装及收据。

```text
<已核验程序> upgrade --artifact <归档绝对路径> --sha256 <归档摘要> --tool-root <工具目录> --dry-run --json
<已核验程序> upgrade --artifact <归档绝对路径> --sha256 <归档摘要> --tool-root <工具目录> --json
<工具目录中的程序> doctor --root <工具目录> --json
```

已有 Rust 安装离线更新时可用原程序，目标指向原工具目录。使用真实物理路径，避免 `..` 和符号链接。安装后对照 `.yss/tool.json` 的 `build` 和 `archiveSha256`，分别核实程序版本、架构、来源提交、Bundle 和归档摘要。按授权更新 PATH 或入口链接，保留恢复方式，重新解析入口并运行 `yss version --json`。使用 `yss license` 查看本机程序的许可证。

遇到 `NOT_READY` 核实正式发行与平台资产。遇到 `NETWORK` 核实网络、来源、CA 或访问权限，保留原来源重试。遇到 `DIGEST_MISMATCH` 停止使用该归档，核查发行摘要。不要自动切换来源。

### 轻量 CLI 与桌面服务

为桌面打包或校验准备 CLI 时，按上节固定最新正式版，比较本机入口与发行清单的版本、target、构建来源及 Bundle 摘要。仅获打包授权时使用隔离程序，不替换用户安装。已获升级授权时，升级后同时核对终端入口与桌面服务实际调用的版本。桌面优先使用 `YSS_WORKBENCH_ENGINEERING_CLI` 指定的路径，否则按服务进程的 PATH 和平台默认目录查找。通过工作台工程目录接口核对 `processVersion` 和 `bundleDigest`。若仍命中旧版，检查覆盖路径和常驻服务，按授权重启后复核。

先核对目标版本帮助。轻量版工程命令、脚手架、团队远程客户端和 `workbench local-scan` 独立运行。使用本机在线功能时启动 YSS Desktop，在设置中选对目录，运行 `yss workbench instances --root . --json` 核实实例。多个实例匹配时指定 `--data-dir <绝对路径>`。运行 `yss workbench` 取得一次性浏览器链接后退出，`--no-open` 只显示链接。在线命令默认只复用已运行服务，兼容 `--if-running` 和 `--port 0`。

从 3.26.6 升级 CLI 保留业务库、原运行缓存、常驻偏好及在途作业。独立保留旧程序、收据和备份，升级器禁止直接降级。需要接管更早的 Rust 数据时，先在旧版本核对未完成作业、取回草稿，原始 JSON 先在旧入口转为 SQLite。经授权停服后，在桌面资源目录调用随包组件，先核对所装桌面版本的维护命令，参见[桌面维护说明](https://github.com/iloveZzz/yss-cli/blob/v4.4.3/docs/desktop-build.md)。macOS 使用 `./node-runtime/node ./app/dist/cli.js`，Windows 使用对应的 node.exe。

```text
./node-runtime/node ./app/dist/cli.js adopt --data-dir <旧库隔离副本> --backup-dir <独立新备份目录>
./node-runtime/node ./app/dist/cli.js storage-upgrade-wal --data-dir <已接管目录> --cold-backup <独立冷备文件路径>
./node-runtime/node ./app/dist/cli.js storage-downgrade-delete --data-dir <已接管目录>
```

以上操作按需单独执行。仅当已明确决定原样带入历史待恢复作业时，接管可加 `--carry-recovery-required`。保留备份、目录锁和恢复检查。恢复后在桌面设置选择目标目录。

## 可选的规格来源同步

仅按用户对目标工程和宿主的授权设置、迁移或移除来源刷新，见[来源同步](references/spec-hooks.md)。常规安装和技能同步保留宿主配置。

## 项目中的受管技能

新建或接管时按工程主责选择 Profile 和安装范围。`spec` 用于业务规格与产品设计，`backend`、`frontend` 用于后端、前端研发，`test` 用于跨仓联调验收，`deploy` 用于应用部署，`maintain` 用于运行维护，`review` 用于独立代码审查与 Open Code Review 协同。兼任时在当前身份下补装对应专业技能；工程内已安装 YSS 托管的 `open-code-review-delegate` / `open-code-review` 技能时无需重复安装上游宿主插件。先用所装 CLI 的 `init --help` 与工程的 `skills list` 核实可选类型与方法。

- `project` 是新安装默认范围，包含技能和项目资料。新产品 Home 通常用 `spec/project`。
- `skills` 包含技能、宿主入口和必要引用资源。已有工程只需要项目内技能时使用相应 Profile 的 `skills`，仍需留意自定义 `AGENTS.md` 等入口可能冲突。

**前端初始化。** `frontend` 的 `project` 和 `skills` 均必装 `modern-web-guidance`。在 `init`、`attach` 或首次同步到该技能的新版本后，按目标工程 `.agents/skills/modern-web-guidance/SKILL.md` 完成检索和正文读取，核实后再报告前端已初始化。YSS 命令只安装文件，未完成时单列原因。预览、只读查询及其他 Profile 不执行此步骤。

新目录或空目录用 `init`，已有普通目录用 `attach`，已接入项目用 `sync`。同步读取当前程序的内嵌 Bundle。更新公开技能仓不会改变已发布的 CLI。核对目标工程 `.yss/project.json` 中的 `profile`、`installation`、`explicitSkills` 和 `bundleDigest`。升级 CLI 后，只有需要更新受管工程时才对目标根执行同步。常规同步沿用原工程类型、安装范围和显式选项，按新 Bundle 重算默认技能。`sync --profile` 仅校验工程类型。

```text
yss init --root <新目录> --profile spec --installation skills
yss attach --root <已有工程> --profile backend --installation skills
yss sync --root <受管目录> --dry-run --json
yss sync --root <受管目录> --json
yss doctor --root <受管目录> --json
```

按目标选择命令。跨版本同步先查看预览的 `result.changes` 和 `result.preserved`，确认增删范围与用户授权一致再写入。同步后核对收据的 `bundleDigest` 与当前程序 `version --json` 的 `result.bundleDigest`。检查 `doctor` 的 `result.differences`，保留用户定制。相同来源再次预览应无待写入项。不同平台的文件模式可能不同，跨平台核验时还要看模板提交和受管文件内容。

明确要求切换安装范围时才传 `--installation project|skills`。例如切换到 `project` 时用 `yss sync --root <受管目录> --installation project --dry-run --json` 核对 `changes` 中的新增、替换、删除和 `preserved` 中的保留项。退出选集且未修改的受管文件可能被删除。预览符合目标后执行同一命令，去掉 `--dry-run`。

补装前从同一安装根 `skills list` 的 `available` 选技能。`skills ensure` 将位置参数加入显式选集，再按当前 Bundle 重算受管选集。跨 Bundle 补装或只授权改动单项时，先核对预览。变化在授权内时去掉 `--dry-run` 执行。超出范围时保留现状，说明涉及的受管文件。若预览报冲突，按下文诊断处理。

```text
yss skills list --root <受管目录> --json
yss skills ensure <可用技能名> --root <受管目录> --dry-run --json
```

新项目接入或源码生成成功后，报告若有 `nextSteps`，按本次目标选择适用项。执行其中的 `command` 前核实目录、Profile 和安装范围，使用已核验二进制的绝对路径，把 `args` 作为独立参数传递。`program` 是调用名。只有文字指引时按当前帮助处理。

团队共享、从新 clone 维护与同仓多安装根，读取[Git 接入与技能共享](references/project-portability.md)。核实宿主是否发现或实际读到目标技能，使用[宿主发现与跨工程技能](references/host-compatibility.md)。涉及产品/工程 Home 组建、多仓仓库地图、本机工作区绑定或漂移体检，使用 `yss-home-repo`；仅从 Home 只读进入关联仓时，按项目根读取 `.template-spec/agents/home-repo-navigation.md`。

## 独立或用户级技能

从[公开技能仓](https://github.com/iloveZzz/yss-spec-dev-skills)选择实际存在的技能。使用 [skills CLI](https://github.com/vercel-labs/skills) 时，先读取 npm 元数据和 `node --version`，再用所选精确版本核对帮助、列出和安装技能。

```text
npm view skills@latest version engines.node --json
npx skills@<已核实版本> add iloveZzz/yss-spec-dev-skills --list
npx skills@<已核实版本> add iloveZzz/yss-spec-dev-skills --skill setup-yss-harness --agent codex
```

默认安装到当前项目。用户要求用户级安装时加 `--global`，宿主参数按实际目标填写，例如 Claude Code 使用 `--agent claude-code`。同名时先查已有来源、内容和宿主发现路径，保留用户定制。环境不适合运行 skills CLI 时，可将选定技能、引用资源与许可证放入宿主确认支持的目录。独立技能沿自身安装来源更新，受管项目按项目收据同步。

## 一次准备研发项目

确认创建完整项目时，复用产品名、英文标识、领域、规模、范围原话和目标目录。逐仓区分新建、复用与跳过。推荐 Spec 兼任 Home、七模块 DDD 和 Vue 3。允许显式选择六模块、MVC、资源或仅源码。咨询只说明命令。既有根仓内生成不另建 Git 或自动建立地图。

1. 查实际版本、`yss init --help` 和所选子命令帮助。完整项目需要 `yss scaffold catalog --json` 的 `result.productHome` 为 `true`，七模块还需 `result.architectures` 包含 `ddd7`。缺少能力时，在写入前说明可升级或改选的方案。核对目录交叠、子模块、地图标识、已有检出、配方和授权。逐仓预览共享与本机影响，一次确认后按顺序执行。
2. 新建 Home 用 `yss init --profile spec --root ./care-spec --project-name 客户协作平台 --project-key care`，按输入追加 `--business-domain`、`--team-size`、`--product-scope`。核对 README、身份、词汇、Wiki、规格、原型和决策入口。范围说明默认不算主规格。
3. 应用按对应脚手架技能生成，同时传 `--product-name 客户协作平台 --home-id spec`（沿用真实地图标识）。仅在选择工程技能时接着 `attach --installation skills`。复用默认只核对与登记。保留历史收据，依据当前模块与入口描述现状。只补资料时逐项展示缺口，手工正文、已登记范围和未选仓不动。
4. 对获准新仓建立本地空基线，按 `yss-home-repo` 核实真实检出、创建或沿用 REPOSITORIES.md、反向入口与忽略且未跟踪的本机绑定。工作台可用时核实登记，离线时单列未登记。未选提交就保留未提交状态，选中也仅提交核过的本次共享成果。个人文件、锁与事务排除。构建和启动另按选择执行，汇报每仓结果及证据，失败只重试缺项。频道创建单独确认。

## 生成工程源码

按 `yss scaffold catalog --json`、目标子命令帮助和实际 Bundle 选择生成器。`ddd7` 生成七模块工程，ACL 是空骨架，Web 放在 Adapter。`ddd` 保留含 `*-client` 的六模块结构，`mvc` 生成分层 MVC 工程。Java 的五个必填参数见下例，技术参数由默认配方或唯一匹配补齐，也可显式指定平台与坐标。4.4.3 内嵌的默认候选配方为 YSS 4.0.0-SNAPSHOT、Spring Boot 4.2.1、Java 17。按 `result.defaultRecipeId` 匹配 `result.platforms[].recipes[]`，核对平台版本和验证范围。组件快照在目标环境的可用性需另行核实。已有应用的依赖版本不会随技能同步迁移。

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

已授权生成源码和安装技能时，连续执行 scaffold 与 `attach --profile <对应Profile> --installation skills`。DDD/MVC 对应 `backend`，Vue 对应 `frontend`。完整接入按[工程初始化与协作配置](references/project-onboarding.md)核实已有远程内容，再安排生成或复用已有 checkout。若生成成功而接入冲突，保留源码和原有入口，分别报告两项结果及冲突路径。

## 诊断与恢复

`yss doctor --root <项目或工具根> --json` 按现有收据检查安装、差异与事务。需要核对项目写入范围时，用本轮实际命令的 `--dry-run --json` 查看当前 Bundle 会带来的变化。预览只返回本轮结果，实际执行依当前现场重新判断。

| 观察结果 | 处理 |
| --- | --- |
| `CONFLICT` | 从 `error.path` 或 `error.context.paths` 找到路径，比较收据基线、本地内容和目标 Bundle。保全本地定制。受管文件两侧都变时，人工合并写回同一路径后重试仍可能冲突。只有写入已授权且能核实旧基线时，才考虑先备份定制、恢复基线、同步后重放定制或转放项目自有文件。缺基线或首次接入同名文件时保留现场，说明冲突及可选处理 |
| `LOCKED` 或 `CONCURRENT_CHANGE` | 等同一根的写入结束，重新检查现场并预览；可安全重试时再继续 |
| `RECOVERY_REQUIRED` 或 `result.transactions.pending` 有记录 | 用 `yss recover --root <根目录> --dry-run --json` 核对恢复条件及范围，按授权执行并回读 `doctor`。恢复预检发现文件漂移时保留现场 |
| `result.transactions.cleanupPending` 有记录 | 用 `recover` 重试已提交事务的清理，再回读清理状态。单有清理待办时，预览可能返回 `unchanged`。Windows 程序被占用时分别报告提交和清理结果，入口缺失时使用经校验的独立程序恢复 |
| 工作台返回 `NOT_READY` 或实例不匹配 | 启动 YSS Desktop，核对目录、协议及能力。离线快速查看用 `yss workbench local-scan --root . --json`。写入未核实先查询原请求，不自动改库重试 |

Rust 项目收据是 `.yss/project.json`（`format: yss.project`、`formatVersion: 1`）。发现旧 Go 标记、旧 `.yss.json` 或旧工具收据时保留旧目录，按授权在合适的新目录接入。旧插件、保存计划和 `plan/apply` 等已退役入口以当前帮助为准。保护现有收据、本地文件、路径权限、符号链接和子模块边界。

报告实际版本和来源、写入的根与安装范围、程序入口或宿主发现结果，以及尚未完成的操作。
