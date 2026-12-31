---
name: setup-yss-harness
description: 安装升级 YSS CLI，初始化或同步工程与技能，配置 Git、工单、规格来源或生成脚手架，排查安装和发现问题。
---

# 安装与接入 YSS

按用户目标选择操作，沿用已有路径和授权。程序升级、工程同步和独立技能更新分别执行。

已有 CLI 时，macOS 用 `command -v yss`，Windows PowerShell 用 `Get-Command yss -All` 查入口。核对实际程序的 `yss version --json`、`yss help` 和目标命令帮助。未安装时由 Agent 按初装说明完成，不依赖旧插件。示例中的 `yss` 指本轮核实的程序。

| 用户目标 | 操作 |
| --- | --- |
| 查版本、安装状态、同步冲突或技能发现 | 保持只读。用 `version`、`doctor`、命令预览或[宿主发现参考](references/host-compatibility.md)定位问题 |
| 初装、升级、离线替换或核对 CLI 与桌面版本 | 读[程序安装与升级](references/cli-installation.md)。安装程序不自动迁移工程 |
| 只装某个宿主或用户级技能 | 读[独立技能](references/standalone-skills.md)。不替换项目收据管理的文件 |
| 初始化、补装或更新工程内技能 | 按下方「项目中的受管技能」区分目录状态与安装范围 |
| 配置 Git、工单或接入已有工程 | 读[工程初始化与协作配置](references/project-onboarding.md) |
| 准备多仓研发项目或生成 Java、Vue 源码 | 读[工程生成](references/project-generation.md)。只安装技能不生成源码 |
| 组建或巡检产品与工程 Home | 用 `yss-home-repo` 核实仓库关系与本机绑定 |
| 按授权配置、迁移或移除规格来源刷新 | 读[来源同步](references/spec-hooks.md)。可选钩子归工程所有，不随技能安装 |

先区分用户要查询、预览还是执行。`--dry-run` 只预览，不保存计划，不算已安装。安装、升级和同步分别核对目标与授权。现有配置、业务资料或自管入口冲突时保留现场，只处理已核实的范围。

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

## 诊断与恢复

`yss doctor --root <项目或工具根> --json` 按现有收据检查安装、差异与事务。差异为零的工程仍可能有随包更新。用本轮实际命令的 `--dry-run --json` 核对变化，按技能合并展示各平台副本，单列模板、脚本、本地保留项和冲突。实际执行依当前现场重新判断。工作台与终端分别核实程序和随包来源，更新后按需核对原助手已选来源，保留显式选择。

| 观察结果 | 处理 |
| --- | --- |
| `CONFLICT` | 从 `error.path` 或 `error.context.paths` 找到路径，比较收据基线、本地内容和目标 Bundle。保全本地定制。受管文件两侧都变时，人工合并写回同一路径后重试仍可能冲突。只有写入已授权且能核实旧基线时，才考虑先备份定制、恢复基线、同步后重放定制或转放项目自有文件。缺基线或首次接入同名文件时保留现场，说明冲突及可选处理 |
| `LOCKED` 或 `CONCURRENT_CHANGE` | 等同一根的写入结束，重新检查现场并预览；可安全重试时再继续 |
| `RECOVERY_REQUIRED` 或 `result.transactions.pending` 有记录 | 用 `yss recover --root <根目录> --dry-run --json` 核对恢复条件及范围，按授权执行并回读 `doctor`。恢复预检发现文件漂移时保留现场 |
| `result.transactions.cleanupPending` 有记录 | 用 `recover` 重试已提交事务的清理，再回读清理状态。单有清理待办时，预览可能返回 `unchanged`。Windows 程序被占用时分别报告提交和清理结果，入口缺失时使用经校验的独立程序恢复 |
| 工作台返回 `NOT_READY` 或实例不匹配 | 启动 YSS Desktop，核对目录、协议及能力。离线快速查看用 `yss workbench local-scan --root . --json`。写入未核实先查询原请求，不自动改库重试 |

Rust 项目收据是 `.yss/project.json`（`format: yss.project`、`formatVersion: 1`）。发现旧 Go 标记、旧 `.yss.json` 或旧工具收据时保留旧目录，按授权在合适的新目录接入。旧插件、保存计划和 `plan/apply` 等已退役入口以当前帮助为准。保护现有收据、本地文件、路径权限、符号链接和子模块边界。

报告实际版本和来源、写入的根与安装范围、程序入口或宿主发现结果，以及尚未完成的操作。
