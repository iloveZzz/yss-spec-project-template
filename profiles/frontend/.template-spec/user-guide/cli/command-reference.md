# 命令参考

先运行 `yss version` 和 `yss --help` 核对所装程序和模板来源。下文工作台入口按轻量 CLI 设计，旧版以其实际帮助为准。

## 按场景选择命令

| 场景 | 命令 | 目标或结果 |
| --- | --- | --- |
| 新建方法项目或 Home | `init` | 不存在的目录或空目录 |
| 接入已有普通工程 | `attach` | 尚未接入 YSS 的已有目录 |
| 更新受管模板与技能 | `sync` | 已接入 YSS 的安装根 |
| 查看技能 | `skills list` | 当前 Profile 的可用技能和实际安装状态 |
| 补装技能 | `skills ensure <名称...>` | 所选技能、依赖与资源 |
| 查看生成配方 | `scaffold catalog` | Java 平台、版本、证据和 Frontend 环境声明 |
| 生成 Java 骨架 | `scaffold ddd` / `scaffold mvc` | 全新目标工程目录 |
| 生成 Vue 骨架 | `scaffold frontend` | 已有父目录中的全新目标工程目录 |
| 升级 CLI 程序 | `upgrade` | 独立工具目录 |
| 诊断项目或工具安装 | `doctor` | 安装来源、文件差异、冲突和事务状态 |
| 恢复未完成事务 | `recover` | 未完成写入的恢复或已提交事务的安全清理 |
| 打开个人 Spec 与工程工作台 | `workbench` | 本机浏览器、工程维护、Pi Agent 与历史执行记录 |
| 登记或刷新主 Spec | `workbench register` | 已授权的来源同步 |
| 查看 Spec 和原件 | `workbench spec-reader` | 正文与可核实的依据 |
| 只读查询 | `workbench snapshot` / `workbench query` / `workbench clauses` | 当前可读的工程、规格或条款 |
| 离线核对 | `workbench local-scan` | 工程文件和原始决定 |
| 团队在线查看 | `workbench team show` | 当前账号获准阅读的规格 |
| 核对程序与用法 | `version` / `help` | 实际版本、来源与帮助 |

写入命令默认直接执行。需要预览时，在同一条命令加 `--dry-run`，查看后再决定是否执行。init、attach、sync、skills ensure、scaffold 生成、upgrade 和 recover 支持预览。预览只读取和校验本次输入，在线升级预览仍访问发行信息。

## Profile 与安装范围

| 参数 | 值 | 用途 |
| --- | --- | --- |
| `--profile` | `spec` | 业务规格、产品设计与产品 Home 工程会话入口 |
| `--profile` | `backend` | Java 后端工程 |
| `--profile` | `frontend` | Vue 前端工程 |
| `--installation` | `project` | 技能、宿主入口及必要项目资料，新安装默认值 |
| `--installation` | `skills` | 项目内技能、宿主入口及必要引用资源 |

init 和 attach 必须指定 root 与 profile。sync 默认沿用原 Profile、安装范围和项目变量，显式 `--installation project|skills` 才切换安装范围。sync 的 `--profile` 用于校验原身份。一个安装根保持一个 Profile。

```text
yss init --root ./my-home --profile spec --installation project
yss attach --root ./existing-service --profile backend --installation skills
yss attach --root ./existing-web --profile frontend --installation skills
yss skills list --root ./my-home
yss skills ensure implement --root ./my-home
yss sync --root ./my-home --dry-run
yss sync --root ./my-home
```

以上示例按各自场景选择执行。init 要求目标不存在或为空，目标不存在时父目录须已存在。已有普通项目用 attach，已有受管项目用 sync。project 和 skills 都安装方法资源，应用源码由 scaffold 单独生成。skills 仍属于项目内安装，用户级独立技能沿原安装来源更新。

CLI `3.13.0` 内嵌 Template `5.13.0`，默认加入 `yss-help` 并采用新版技能名称。已有工程先升级 CLI，再预览和执行 `sync`，随后用 `skills list` 与目标宿主菜单核对实际入口。曾手动补装旧名时，仍需该能力且新名尚未安装的，可用 `skills ensure <新ID> --root <安装根>` 补装；旧名的 `retired` 诊断与新名安装状态分别核对。新旧名称、职责及提示词见[技能改名](../../agents/profile-skills.md#技能改名)。

CLI `3.6.0` 起在 init、attach 和 scaffold 成功后返回 `nextSteps`。Spec project 的指引要求 Agent 核实 Home 工程关系，真实地图由项目维护。scaffold 的指引可包含 attach skills 命令。`command.args` 是独立参数数组，Agent 沿用本次已核验的程序绝对路径执行。dry-run、sync 和 skills ensure 的 nextSteps 为 `[]`。Home 配置示例见 [Spec / Home 教程](tutorial-spec.md)。

## 生成源码

```text
yss scaffold catalog --json
yss scaffold mvc --project-name sample-api --base-package com.example.sample --output-dir . --group-id com.example --project-version 1.0.0-SNAPSHOT --dry-run
yss scaffold frontend --project-name sample-web --output-dir . --dry-run
```

当前 Template 的 Java 默认配方为 YSS `4.0.0-SNAPSHOT`、Spring Boot `4.2.0`、Java `17`。工程名、基础包、输出父目录、groupId 与工程版本五项必填，技术参数按 catalog 约束补齐。catalog 中的验证状态和范围限定配方证据，生成后按目标工程验证构建与运行。Vue 所需 Node/pnpm 从 catalog.frontend 和生成的 package.json 读取。目标工程必须不存在，包括已有空目录。实际生成时父目录须已存在，Frontend 预览也要求父目录存在。完整操作见 [Backend](tutorial-backend.md) 和 [Frontend](tutorial-frontend.md)。

## 升级、诊断与恢复

```text
yss upgrade --to <正式版本> --tool-root <工具目录> --dry-run
yss upgrade --artifact <归档绝对路径> --sha256 <实测SHA-256> --tool-root <工具目录> --dry-run
yss doctor --root <项目或工具目录> --json
yss recover --root <项目或工具目录> --dry-run
```

在线升级默认从 GitHub `iloveZzz/yss-cli` 读取正式 Release，可用 `--source gitlab` 显式选择固定 GitLab 来源。GitLab 需要 `YSS_GITLAB_CA_FILE` 和有读取权限的 `YSS_GITLAB_TOKEN`。来源失败后保留错误并由用户或 Agent 处理，离线归档与 `--source` 分开使用。首次安装、摘要校验与工具目录要求见 [安装与升级](install-and-verify.md)，文件冲突及事务处理见 [维护与恢复](tutorial-maintenance.md)。

## 输出与帮助

```text
yss help sync
yss workbench query --help
yss version --json
```

`--json` 返回 `format: "yss.output"`、`formatVersion: 1` 的单对象信封。成功时 status 为 ok，业务结果在 result，error 为 null。失败时 status 为 error，result 为 null，error 提供错误码、中文消息及可用上下文。普通成功报告同样是 JSON 业务对象。帮助支持 `-h` 与 `--help`，程序版本支持 `version` 与单独运行的 `--version`。旧 plan/apply、合同、门禁和插件执行接口已退役。

## 工作台查阅与来源同步

使用含 `spec-reader` 的新版 CLI 和同版服务。先核对 `yss workbench --help`，自定义数据目录时在所有 `workbench` 后附加 `--data-dir <绝对路径>`。沿用同一工程、主文件和已登记 ID。工作台未运行时仍能直接读获准的工程原件。

```sh
source=docs/spec/2026-11-14-user-batch-import/2026-11-14-user-batch-import-spec.md
yss workbench local-scan --root . --spec-path "$source" --json
yss workbench query --entity spec --root . --json
yss workbench spec-reader --root . --source "$source" --json
yss workbench clauses --root . --source "$source" --json
```

个人或获准的团队规格有三个阅读入口。“规格”查原文和出处，“需求与验收”对照原有 FR/AC 和场景，“Playbook”按调研、分析、规格、原型、交接、实施、验证、交付查证。八类按需选用，不按先后解锁。不同版本、环境和操作者的结果分别核实。没有证据时只说明未找到或不可读。个人资料不自动分享。

查条款时，将 `yss workbench clauses` 返回的 FR、AC 编号及数量与主稿逐项比对，用每条 AC 的 `frRefs` 核对「对应需求」列。例如 `AC-FORM-03` 引用 `FR-FORM-01、FR-FORM-02` 时，应读出这两条需求。缺项时检查主稿版本、需求与验收是否分节、编号是否重复、是否完整列出已有 FR。不能按尾号补配。

先查原件、样本与已有决定。仍需取舍时，在原会话引用分歧和对照场景，说明影响与建议。收到决定且获准修改后，沿原文修订需求、验收和受影响的交互说明、原型，核对实际变化并注明出处和版本。部分认可只覆盖相应范围。旧稿保留原文，无需录入问题或上报进度。

仅在获准登记来源时运行 `yss workbench register --root . --source "$source" --json`。后续只更新已登记主文件可用 `yss workbench --if-running register --root . --source "$source" --refresh-only --json`。旧配置由工程所有者管理。获准迁移保存同步时，参照 `setup-yss-harness/references/spec-hooks.md`，先核实已启用的宿主再更新。其他命令沿用各自权限。独立作业从原作业入口查看和继续。
