---
name: yss-spec-progress
description: 查询 Spec 进度，按用户明确的批准、授权执行或答复同步当前版本及仓库账本，按需管理非阻断 Hooks。
---

# Spec 进度查询、客观状态同步与非阻断 Hooks

本技能供 Spec、Backend、Frontend 查询状态、同步进度、按用户明确决定写入和管理可选非阻断 Hook。轻量 CLI 通过 YSS Desktop 已有服务操作本机工作台。团队远程命令独立运行。先核对所装版本帮助。

接受“批准通过”等独立指令时，按项目根 `.template-spec/agents/workbench-progress.md` 的「当轮记录规格决定」和模式 C 当轮办理，核对批准与执行各自范围。纯查询只报告差异。桌面离线可在获准的仓库用支持 `local-decide` 的 CLI 记录明确决定，回读 `local-scan`，不更改团队进度。

与重型自治技能的边界：
- 本技能**不**启动编码实现循环、独立自动验收、故障检修或 PR/MR 创建。
- 需要从已确认 Spec 一路自治推进到验证与 PR/MR 创建时，由用户显式调用 `yss-spec-autopilot`；本技能绝不隐式触发或升级为 `yss-spec-autopilot`。

## 一、先核实 CLI 能力与数据目录

执行任何工作台命令前，先确认本机 CLI 能力与目标目录：

1. 核实 `yss version --json` 与相关子命令帮助；如本机 CLI 尚未升级至支持 `instances`、`--source`、`spec-advance`、`local-scan`、`--if-running` 等新命令，降级采用当前实际支持的只读命令并明确提示升级 CLI，不假设旧二进制具备新能力。
2. **定位目标工作台数据目录**：
   - 若用户或续办文本指定了自定义 `--data-dir <绝对路径>`（或环境变量 `YSS_WORKBENCH_DATA_DIR`），后续所有 `yss workbench` 命令统一沿用该 `--data-dir`；
   - 未显式指定 `--data-dir` 或遇到 `AMBIGUOUS_WORKBENCH` 时，先执行只读命令查看本机全部运行中工作台实例（不冷启动离线工作台）：
     ```sh
     yss workbench instances --root "<工程根目录>" --json
     ```
     仅 1 个运行中实例匹配当前仓时可直接复用；若存在多个候选实例或新建登记遇非默认运行实例，必须向用户列出候选 `dataDir` 与 `specCount` 请其确认，绝不自行猜库写入另一份工作台。
3. 跨仓（`backend`/`frontend` 或产品 Home）定位关联 Spec 时，先按项目根读 `.template-spec/agents/home-repo-navigation.md` 与 `.template-spec/agents/workbench-progress.md`，结合 `yss workbench project-list --root "<工程根目录>" --json`、`yss workbench query --root "<工程根目录>" --entity spec` 或 `yss workbench team list` 关联目标 Spec；无任何关联时温和说明并正常结束，不凭空登记或报错阻塞。

## 二、模式 A：纯只读查询（零写入）

用户询问“有哪些 Spec、做到哪一步、还差什么、下一步该做什么、工作台/团队状态如何”时，仅执行只读查询，**不修改工作台数据库、不写文件、不启动研发**：

1. **检索清单**：
   ```sh
   yss workbench --if-running query --root "<工程根目录>" --entity spec --progress-basis effective --activity active --json
   ```
   - 需要查停用或已结束记录时补 `--activity all --include-closed`；需要按个人标记筛选时改用 `--progress-basis personal`；结果中的 `dataDir` / `databaseId` 可用于核对当前命中的真实工作台实例。
   - 切勿使用已退役的 `query --entity task` 或 `impact`。
2. **定位单个 Spec 详情与推荐下一步（优先自然路径 `--source`，也兼容 `--spec-id`）**：
   ```sh
   yss workbench spec-status --root "<工程根目录>" --source "<主Spec相对路径>" --json
   yss workbench recommend-status --root "<工程根目录>" --source "<主Spec相对路径>" --json
   yss workbench lifecycle-status --root "<工程根目录>" --source "<主Spec相对路径>" --json
   ```
   - 日常单 Spec 读写命令均支持 `--source <主Spec相对路径>`（配合可选 `--root`）与 `--spec-id <SpecID>` 二选一互斥，减少手工抄写本地随机 `specId` 的出错面；未登记路径会返回 `NOT_FOUND` 而绝不新建重复记录。
   - 接手先用 `request` 核对可执行的采用版。帮助与运行服务均支持时，以 `yss workbench spec-change status --spec-id "<SpecID>" --json` 核对 `accepted` 与尚未纳入的内容。团队协作同时查询 `yss workbench team show --spec-id "<TeamSpecID>" --json`。按项目根 `.template-spec/agents/workbench-progress.md` 的「本轮决定与受理」区分个人标记、已受理目标、阻塞原因和下一步。
   - 区分报告 `effective`（有效进度三层投影：团队轮次 > 个人/归档证据 > 个人态）与 `personal`（个人 8 阶段记录），同时说明内容确认态、未决问题（`open`/`deferred`）、账本冲突（`needsReview`/`tamperedId`/`renameChain.ambiguous`）与待落盘账本（`pendingFlushCount`）。
3. **离线查询**。在线命令默认只连接已运行服务，`--if-running` 兼容旧版。返回 `NOT_READY` 时提示启动 YSS Desktop 并核对目录。快速只读查看可使用纯 Rust 扫描，未完成的写入保留待同步状态。
   ```sh
   yss workbench local-scan --root "<工程根目录>" --json
   ```
   并在回复中明确标明**「工作台未运行（离线模式），未核对登记态与待落盘账本」**。

## 三、模式 B：推进客观状态与进度

用户已授权同步客观进度、上报或刷新时，沿用当前授权。纯查询留在模式 A。

1. **先读后写、核对阻断**：
   - 执行 `spec-status` 与 `recommend-status`（团队 Spec 同时执行 `team show`），核对 `sourceHealth`、`content`、未决阻塞 OQ、账本冲突及 `revision`。
   - 存在未决阻塞问题、未排除影响范围的延期、账本并发冲突（`needsReview`）、篡改异常或业务歧义时，**暂停受影响阶段的推进**，显式列出阻塞项与影响范围交回用户，不得替业务拍板。
2. **刷新已有登记**：
   - 对已登记主 Spec 执行 `yss workbench register --root "<工程根目录>" --source "<主Spec相对路径>" --refresh-only --json` 刷新标题与来源元信息；若返回 `registered: false`，先核对是新建还是已登记改名（改名按 `.agents/skills/yss-build-spec/references/spec-workbench.md` 办理，禁止重复建档）。
3. **双模分流写入**：
   - **存在活跃团队共享轮次**：优先走团队上报，**不得用单机状态替代团队共享主进度**：
     ```sh
     yss workbench team report --spec-id "<TeamSpecID>" --input "<report.json>" --json
     ```
     按项目根 `.template-spec/agents/workbench-progress.md` 的「团队协作模式」核对条目范围、实际交付版本、上游输入与实测环境。断网时加 `--save-only` 暂存，恢复后先查 `team receipt`，未受理的原请求再用 `team submit` 补送。回执列出 `gaps` 时说明已保存的进度和仍缺的证据，补证用新操作保留原回执。
   - **单机模式（无活跃团队轮次）**：使用 `spec-advance` 推进个人阶段与客观状态（优先 `--source "<主Spec相对路径>" --root "<工程根目录>"` 或沿用 `--spec-id "<SpecID>"`，并附稳定 `--request-id` 与可选 `--expected-revision`）：
     ```sh
     yss workbench spec-advance --root "<工程根目录>" --source "<主Spec相对路径>" --stage "<阶段>" --stage-progress "<unmarked|doing|blocked|done|skipped>" --stage-note "<客观依据>" --status "<unmarked|todo|doing|blocked|done|canceled>" --next-action "<下一步>" --request-id "<稳定请求ID>" --json
     ```
     - 严禁尝试已退役的单机命令（`progress set-goal`/`report`/`confirm`/`reconcile`/`begin`、`review-materials`、`lifecycle-confirm`、`lifecycle-auto-confirm`、`lifecycle-issue --input`）。
     - 若对含活跃团队轮次的 Spec 执行 `spec-advance`，仅保存个人私有标记并在结果中明示团队轮次仍为主进度。
4. **回读验证**：写入后必须重新执行 `spec-status`（或 `team show`）回读实际保存值，如实汇报变更前后状态、是否仍待用户确认内容或人工业务验收。

以当前身份核对已采用范围、待写回的真实答复和实际进度。团队在办轮次以服务已受理事实为准，个人标记与归档另列。正文编辑不改变采用版，不自动重签或重开。相同原因只提示一次，区分待本人决定、待本人签收、阻塞和待 Agent 回写。个人草稿及其存在标记、计数不得进入共享视图或续办文本。无法在线核实时注明最后可核实的依据，不降级写入工作台或团队状态。

混合验收按原 AC 计一次，实测与人工签收缺一不可。只按 `toSign` 展示待本人签收项。换包后重新核实联调和终点。保留失败、退回及作废记录，按当前候选重放原操作再由有权人复签。旧轮保留原约定。日常进度与 Hook 不提交本轮声明、不采用变化、不启动自治研发、不签收、不提交代码或部署。

## 四、模式 C：仅限用户明确授权的决定与账本落盘

以下操作涉及用户业务决定或账本落盘，**绝不在自动推进或 Hook 中隐式执行**，仅在用户给出明确答复/指令后调用：

- **记录真实答复或延期**：先核对 `request` / `spec-status` 返回的当前 `questionId` 与 `questionDigest`，再执行 `yss workbench respond --root "<工程根目录>" --source "<主Spec相对路径>" --question-id "<OQ>" --question-digest "<摘要>" --kind answer|defer ... --request-id "<稳定ID>" --json`（亦可改传 `--spec-id "<SpecID>"`）；并发冲突裁决后若正文 `appliedDecisionId` 未对齐，先按授权回写正文再继续。
- **记录已明确采用的范围**：首次或增量采用均可复用有权人明确指令。只在已采用内容与本次明确变化恰好覆盖当前材料、对应验收和适用交互，且获准记录时，用 `spec-status` 读回的 `scope` 与 `artifactDigest` 原值执行 `yss workbench confirm-content --root "<工程根目录>" --source "<主Spec相对路径>" --scope "<完整范围>" --artifact-digest "<摘要>" --request-id "<稳定ID>" --expected-revision "<修订号>" --json`（亦可改传 `--spec-id "<SpecID>"`）。
- **导出或重试落盘账本**：`yss workbench ledger-export --root "<工程根目录>" --source "<主Spec相对路径>" --request-id "<稳定ID>" --json`（幂等导出有效账本，拒绝覆盖冻结失配旧确认）；目录权限恢复后对挂起事件执行 `yss workbench ledger-retry --root "<工程根目录>" --source "<主Spec相对路径>" --json`（复用原事件 ID）。
- 所有账本落盘仅写文件，**严禁自动执行 `git add`、`git commit`、`git push`**。

## 五、模式 D：按需配置、验证与卸载多宿主非阻断 Hooks

Hook 为**可选启用、非阻断、fail-open**，宿主配置文件（`.claude/settings.json`、`.codex/hooks.json`、`.agents/hooks.json`、`.pi/settings.json`）不纳入 YSS 模板受管分发，避免 `yss sync` 冲突。详细配置模板、宿主差异与排障见 [多宿主 Hooks 启用与排障指南](references/hooks-setup.md)。

按用户选择目标宿主（`claude` / `codex` / `antigravity` / `pi` / `all`）执行技能内确定性配置脚本：

```sh
# 预览增量写入（不改文件）
node .agents/skills/yss-spec-progress/scripts/configure-hooks.mjs --host all --root "<工程根目录>" --dry-run

# 增量启用（保留既有配置、重复运行幂等、损坏 JSON 拒绝覆写）
node .agents/skills/yss-spec-progress/scripts/configure-hooks.mjs --host pi --root "<工程根目录>"

# 卸载受管条目（保留用户既有配置）
node .agents/skills/yss-spec-progress/scripts/configure-hooks.mjs --host pi --root "<工程根目录>" --uninstall
```

- 为 Codex 启用 `.codex/hooks.json` 时，必须提醒用户：需确认该仓库已被 Codex 信任并启用 `/hooks`；对于经 `apply_patch` 或 shell 未触发 `PostToolUse` 的编辑，`Stop` 钩子会自动兜底校验与提醒。
- 为 Pi 启用 `.pi/settings.json` 扩展时，必须提醒用户：需信任当前项目目录（交互模式按提示确认，或 CLI 传 `--approve` / `-a`）。
- 需要临时关闭所有 Spec Hooks 时，设置环境变量 `YSS_SPEC_HOOK=off`。

## 六、不可逾越的红线

1. **不替代用户业务确认**：查询、Hook 和客观推进不得调用 `confirm-content`，不得代签。有明确授权时按模式 C 记录一次。未覆盖的修改先隔离，整稿接口不得代为扩大范围。
2. **不替业务拍板**：遇到未决 `open` 问题、未排除范围的 `deferred`、账本 `needsReview` 冲突或篡改告警时必须暂停受影响推进。
3. **不越权执行 Git 写操作**：状态查询、推进、账本导出/重试与三点 Hook 全程严禁 `git add`/`commit`/`push`/切分支。
4. **不绕过权限与安全保护**：严守 Team Server 项目/角色权限与本机工作台只读会话、`LOCKED` 占锁、`stalled` 保护及路径边界。
