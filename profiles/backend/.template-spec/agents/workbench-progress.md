# 生命周期进度查询与上报

已登记的 Spec 在工作台、DSH 原生会话、Bot 工程交付、日常终端研发及 PR/MR 跟进中共用本指南。业务规则继续由原主 Spec 及关联材料维护，工作台汇总有效进度与个人阶段标记。

## 一、Node.js 工作台现役命令与双模边界

使用任何工作台命令前，先以 `yss version --json` 与 `yss workbench --help` 核实本机 CLI 能力；如原工作台使用自定义数据目录，后续所有命令统一在 `workbench` 后沿用同一 `--data-dir <绝对路径>`。

| 场景 | 现役命令 | 说明 |
| --- | --- | --- |
| 检索 Spec 清单 | `yss workbench query --entity spec --progress-basis effective\|personal --json` | `effective` 严守三层投影（活跃团队轮次 > 个人/归档证据 > 个人态），`personal` 查个人标记；查停用或终态补 `--activity all --include-closed` |
| 单项状态与双视图 | `yss workbench spec-status --spec-id <SpecID> --json` | 同时返回 `effective`、`personal`、`stageRecords`、`content`（含未决问题与账本状态）与 `sourceHealth`，互不覆盖 |
| 确定性推荐下一步 | `yss workbench recommend-status --spec-id <SpecID> --json` | 按 1–7 优先级只读给出 `recommendedAction`，绝不自动触发内容确认或业务验收 |
| 生命周期详情与续办 | `yss workbench lifecycle --spec <SpecID> --json` / `lifecycle-status --spec-id <SpecID> --json` / `request --spec-id <SpecID> --json` | 只读查看阶段记录、有效汇总与续办上下文；`lifecycle-issue --spec-id <SpecID> --json` 仅保留只读查询 |
| 纯离线扫描（零冷启动） | `yss workbench local-scan --root <工程根> [--spec-path <相对路径>] --json` | 工作台未运行时直接扫描主 Spec 元数据与 `.yss/spec-ledger/`；查询需标明“工作台未运行，未核对登记态与待落盘账本” |
| 连接桌面工作台 | 在线命令默认只连接已运行的服务，兼容 `--if-running` | 轻量 CLI 不启动服务。遇到 `NOT_READY` 时请启动 YSS Desktop 并选择原目录，Hook 离线扫描且不阻断工作 |
| 刷新登记与标题 | `yss workbench register --root <工程根> --source <主Spec相对路径> [--refresh-only] --json` | `--refresh-only` 仅刷新已登记启用项，未登记路径返回 `registered: false` 不新建重复条目 |
| 单机推进个人客观进度 | `yss workbench spec-advance --spec-id <SpecID> --stage <阶段> --stage-progress <unmarked\|doing\|blocked\|done\|skipped> ... --request-id <稳定ID> --json` | 更新单机 8 阶段记录与 `stage`/`status`/`nextAction`/`blocker`；支持 `--expected-revision` 乐观锁与 `requestId` 幂等 |
| 团队共享轮次查询与上报 | `yss workbench team list\|show\|locate\|report\|submit\|pending\|receipt\|bind` | 存在活跃团队共享轮次时优先通过 `team report` 上报步骤状态与逐项实测 `evidence`；断网 `--save-only` 暂存，联网 `team submit` 补交 |
| 用户授权的决定与账本 | `confirm-content`、`respond`、`ledger-export`、`ledger-retry` | **仅在用户明确答复或确认后调用**；`ledger-export`/`ledger-retry` 只落盘 `.yss/spec-ledger/`，严禁自动 `git add/commit/push` |

**已按 W2-DEF-01 退役的历史单机入口（严禁再调用）**：
- `workbench query --entity task`、`workbench impact`
- `workbench progress *`（含 `begin` / `set-goal` / `report` / `confirm` / `reconcile` / `cancel-goal` / `reopen-goal` / `observe-inputs` / `quality` / `research-sources`）
- `workbench review-materials`、`workbench lifecycle-confirm`、`workbench lifecycle-auto-confirm`、`workbench lifecycle-issue --input ...`

上述命令在 Node.js `3.25.x` 工作台中会直接返回明确退役指引；团队轮次的开轮与人工业务验收决定请到团队工作台页面办理。

## 二、从哪里读本轮状态

| 要核对的事实 | 读回位置 |
| --- | --- |
| 用户确认了哪版内容、覆盖什么范围、有无阻塞问题 | `spec-status` 的 `result.content`（`status`、`scope`、`canConfirm`、`blockers`、`artifactDigest`、`confirmedVersion`、`questions`） |
| 有效进度 vs 本机个人阶段 | `spec-status` / `lifecycle` 的 `result.effective` 与 `result.personal` / `result.stageRecords` |
| 下一步建议动作与阻塞归因 | `recommend-status` 的 `result.recommendedAction`、`recommendedStage`、`recommendationItems` |
| 当前采用条款与本人原操作回执 | 帮助与服务均支持时，`yss workbench spec-change status --spec-id "$YSS_SPEC_ID" --json`，查询原回执时加 `--operation-id "$OP"` |
| 团队共享轮次、采用版本与必验覆盖 | `yss workbench team show --spec-id <TeamSpecID> --json` |
| 仓库离线元数据与 `.yss/spec-ledger/` 账本异常 | `yss workbench local-scan --root <工程根> --json` |

### 本轮决定与受理

接手先读可执行的已采用内容，核对本次使用的规则、验收、材料版本和终点。`request --json` 的 `result.text` 是摘要，问题、历史分别查 `result.questions` 和 `result.history`。支持时，从 `result.adoptedScope` 读已采用内容，从 `result.progress` 核对轮次、目标版本、在线状态和待办。若有团队轮但 `result.teamScopeMatched` 未核实，先查 `team show`，不能用本机采用版覆盖团队已受理的范围。

当前文件与采用版的差异单列，未纳入的内容不能驱动研发、减少必验项或重开已结束的轮次。采用原文或共享依赖缺失时标明待核实的最小范围，保留其余已证独立的工作。个人讨论及其存在标记、计数留在有权账号的原设备。

| 当前事实 | 应办动作 |
| --- | --- |
| 咨询、草稿、排版调整或同一要求已生效 | 沿用原结论。只读查询不写入，单纯文件变化不催签 |
| 有权人明确提出本轮调整 | 保留原决定与出处。需团队受理时，由有 `decide` 权限的人在工作台提交本轮声明 `declareChange`，指明受影响的步骤或条目。只有受理后才按团队回执显示等待 |
| 等待后果认可，或决定已定、尚缺调轮权 | 保留旧凭证，暂停冲突动作及相关收尾。独立项继续。前者仅补问缺失的后果，后者由有 `manage` 权限的人按已定目标纳入，不能改写业务决定 |
| 明确维持原规则或纳入变化 | 前者由有业务决定权者解除对应等待，后者核对受理版本、影响范围与回执。按仍有效的依据重新计算，不重派、不代签 |
| 未收到回执或团队断线 | 标明最近核实的结果。恢复后查原操作及当前权限，只补尚未受理的部分，不以本机状态代替团队结果 |

按本人当前权限合并同一原因，只突出待本人决定、待本人签收和确有阻塞的事项。团队 `toSign` 仅代表当前账号可办理的条目，`tasks` 用于定位其他待办。已答待回写由获权 Agent 处理。区分探索中、进行中、已完成，另列取消、无记录、无法读取和待核实。详情可查八阶段，无需逐阶段补签。

## 三、双模进度同步步骤

日常查询与轻量客观状态同步推荐直接使用默认预装技能 **`yss-spec-progress`**；重型长程自治实现与自动验收仅在用户显式调用 **`yss-spec-autopilot`** 时执行。

### 1. 团队协作模式（存在活跃团队共享轮次）

1. 先用 `yss workbench team show --spec-id "$YSS_TEAM_SPEC" --json` 核对 `roundId`、`goalVersion`、采用版本、步骤与权限（需 `report` 权限；仅 `view` 权限无法上报）。
2. 完成实现或验收后，按步骤与实际观察组织 `report.json`（包含 `kind: "report"`、`operationId`、`projectId`、`roundId`、`goalVersion`、`candidate`、`step`、`state: "doing"|"done"|"blocked"`、`summary` 与逐项 `evidence`），执行：
   ```sh
   yss workbench team report --spec-id "$YSS_TEAM_SPEC" --input report.json --json
   ```
3. 在支持按条目上报的版本，`items` 限定本次条目。跨版先从 `progress.items` 逐项核对 `independentFrom`、归属与等待原因，不能用同一步骤中一个可办条目放行整步。迟报保留原 `goalVersion`、`bindingId` 与原候选，不能改成新版已完成。
4. `candidate` 是本轮目标基线。报告的 `basis` 记录实际受测仓库 `repository`、交付版本 `version` 和所有相关输入 `inputs`（每项含仓库与版本）。附冻结产物时版本对应 `frozenDigest`。确定无上游输入才填空数组。按事实记录适用环境 `environment` 和可核实的组件摘要 `component`。逐项 `evidence` 写明操作、观察、结论、环境和约定原件，`endpoint` 单列实际交付凭证。不能凭测试通过推定已合入或已部署。
5. 断网时加 `--save-only` 暂存，恢复联网后先查 `team receipt`，未受理时按原 `operationId` 和载荷执行 `team submit`。再查 `team show`。回执 `gaps` 表示缺证，保留原进度与回执，拿到实际依据后再补报。原回执不能改载荷重用。

新轮先核对采用清单、来源、遗漏和必要工作。查因任务可采用明确委托中的交付条件与实际交接，空清单无法证明完成。混合 AC 在实测和本人签收都齐后只计一项，方式不明先核实。退回或失败后重放原操作及新增要求，在 `resolves` 指向原退回或失败，由有权验收人按约定复签。复验被作废时不能退回到退回前的通过记录。

换包即使目标版本未变，也要重新核实联调和实际终点。只有受测组件、全部相关输入、规则与环境仍相同，才可沿用对应的组件实测。新轮满足全部条件由服务结案一次，旧轮保留人工约定。结案不授予提交、合并、部署或其他事项的签收权。
4. 若对存在活跃团队轮次的 Spec 执行单机 `spec-advance`，仅保存本机私有标记并返还团队轮次提示，不会覆盖团队主进度。

### 2. 单机模式（未接入 Team Server 或无活跃团队轮次）

1. 先用 `spec-status` 与 `recommend-status` 核对来源健康、未决阻塞问题与 `revision`；存在未决阻塞问题、账本并发冲突（`needsReview`）或篡改告警时，暂停依赖该决定的阶段推进。
2. 对已登记主 Spec 执行 `yss workbench register --root "$ROOT" --source "$SPEC_PATH" --refresh-only --json` 刷新标题与来源索引。
3. 使用稳定的 `--request-id` 与可选 `--expected-revision` 调用 `spec-advance` 更新客观阶段与状态：
   ```sh
   yss workbench spec-advance \
     --spec-id "$YSS_SPEC_ID" \
     --stage implementation \
     --stage-progress doing \
     --stage-note "已完成核心逻辑与边界校验" \
     --status doing \
     --next-action "执行端到端验收" \
     --request-id "adv-20261209-01" \
     --expected-revision "$YSS_REVISION" \
     --json
   ```
   - `status=blocked` 必须提供非空 `--blocker`；阶段 `blocked`/`skipped` 必须提供非空 `--stage-note`。清空字段请显式使用 `--clear-blocker` / `--clear-stage-note`。
   - 停用 Spec 或存在活动/`recoveryRequired` 作业占锁的工程会拒绝写入（`LOCKED` / `CONFLICT`）。
   - 重试同一逻辑操作沿用原 `--request-id` 和原载荷（幂等）；同 ID 配不同载荷会报冲突；修订号过期会报乐观锁冲突。
4. 写入后回读 `spec-status --spec-id "$YSS_SPEC_ID" --json`，确认个人阶段、状态与摘要一致，并在交付/PR 摘要中附候选快照（`HEAD` commit、`git status --short`）与逐项 AC 实测证据。

## 四、用户授权决定与账本同步（红线边界）

以下操作**绝不在自动推进或 Hook 中自动执行**，仅在取得用户明确答复或确认后调用：

- **记录答复或延期**：核对 `spec-status` / `request` 的当前问题 `digest` 后执行 `yss workbench respond --spec-id "$YSS_SPEC_ID" --question-id OQ-01 --question-digest "$DIGEST" --kind answer --answer "..." --request-id "resp-01" --json`（延期传 `--kind defer`、`--reason`、`--impact`、`--excluded-scope` 及 `--review-at` + `--review-utc-offset-minutes` 或 `--review-when`）。并发冲突裁决后若正文 `appliedDecisionId` 未对齐会进入 `pendingWriteback`，须按授权回写正文对齐后再继续。
- **记录已明确采用的范围**：有权人已明确本轮变化及其后果时沿用原指令。仅在既有采用与增量恰好覆盖全部当前材料且获准记录时，使用 `spec-status` 原值执行：
  ```sh
  yss workbench confirm-content --spec-id "$YSS_SPEC_ID" \
    --scope "$YSS_CONFIRMED_SCOPE" \
    --artifact-digest "$YSS_CONFIRMED_DIGEST" \
    --request-id "confirm-01" \
    --expected-revision "$YSS_REVISION" --json
  ```
- **账本导出与落盘重试**：
  ```sh
  yss workbench ledger-export --spec-id "$YSS_SPEC_ID" --request-id "export-01" --json
  yss workbench ledger-retry --spec-id "$YSS_SPEC_ID" --json
  ```
  - `ledger-export` 幂等导出当前有效账本至 `.yss/spec-ledger/`，拒绝覆盖冻结失配旧确认（`frozenLegacyConfirmed`）。
  - 目录只读导致落盘失败挂起时，恢复可写权限后执行 `ledger-retry` 复用原事件 ID 补落盘，不造重复事件。
  - 账本同步仅写文件，**严禁自动执行 `git add`、`git commit` 或 `git push`**。

## 五、交接、关联 Spec 与离线降级

### 关联 Spec 收尾

- **交接与续办**：跨会话接手时沿用同一 `--data-dir`、`specId`（团队 Spec 沿用 `TeamSpecID` 与 `roundId`）、主文件相对路径与采用版本，优先读取 `request` / `spec-status` / `team show`，核对 `materialChanges` 与未决问题后再继续。
- **变更共用材料后的关联 Spec 复查**：若本轮修改了被其他 Spec 引用的共用规则、原型或契约，使用 `yss workbench query --entity spec --progress-basis effective --include-closed --json` 结合 `spec-status` 与 `recommend-status` 定位受影响的关联 Spec 并注明待复核范围（不再使用已退役的 `workbench impact` 或 `review-materials`）。
- **离线或旧版 CLI 降级**：工作台离线且仅需快速核对时使用 `local-scan` 并明确标注“工作台未运行，未核对登记态与待落盘账本”；工作台回写失败或旧版 CLI 缺少命令时保留待同步项并继续当前已授权工作，不伪造已同步回执。
