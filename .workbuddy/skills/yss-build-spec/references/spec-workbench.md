# 工作台登记、续办与已登记改名

使用工作台登记、写入或核对 `<!-- yss-spec {JSON} -->` 元数据、读取续办上下文（`request`）、回写答复或延期（`respond`），或改名已登记主规格文件时读取本文。普通不涉及工作台的起草、审查或只读询问无需加载。

## 工作台登记与续办

仅获委托修订指定原型时，规格流程的写入范围限于该原型，已有工作台登记可作为查阅依据。工作台登记或进展回写有另行有效授权时，按该授权的范围接续。

阶段进度、验收和交付结果按项目根的[共用工作台指南](../../../../.template-spec/agents/workbench-progress.md)读回。生成或更新产物后登记同一主文件，核对摘要和进度。交接或换会话接手时，用[规格交接与续办核对](spec-handoff.md#交接提示)携带实际采用版本、原验收和仍待处理的事项。本轮改变其他 Spec 采用的共用材料时，按[关联 Spec 收尾](../../../../.template-spec/agents/workbench-progress.md#关联-spec-收尾)核实采用范围和原验收。

在获授权的工作台操作中，当前 CLI 支持登记时，在主 Spec 或关联材料保存/更新后自动登记同一主 Spec，无需再次确认；用户明确不使用工作台时遵从该选择。先查看 `yss version`、`yss workbench --help` 和对应子命令帮助；以下接口只适用于帮助实际列出它们的 CLI，模板更新不会使旧版获得新命令：

先从当前会话启动信息、已有续办文本等核实工作台数据目录。使用自定义目录时，以下所有命令统一使用 `yss workbench --data-dir <已核实的绝对路径> ...`；只有确认使用默认目录时才省略。已有目录不可改用默认目录重新登记，可查事实自行核实，不要求用户重复提供。

收到明确批准或执行指令时，先按项目根 `.template-spec/agents/workbench-progress.md` 的「当轮记录规格决定」处理。离线记录获准的仓库决定后，仍须区分登记态、个人进度和团队受理。

轻量 CLI 的在线命令只复用 YSS Desktop 服务。`NOT_READY` 时保留本地 Spec 与待同步项，提示启动桌面并核对数据目录，继续不依赖工作台的已授权工作。快速查看可用 `yss workbench local-scan --root <项目绝对路径> --json`，注明未核对登记态和待落盘账本。非阻断 Hook 保留 `--if-running` 兼容旧版。请求结果不明时先核对原请求及实际版本，不换库或重复提交。

```sh
yss workbench register --root <项目绝对路径> --source <主Spec的项目相对路径> --json
yss workbench --if-running register --root <项目绝对路径> --source <主Spec的项目相对路径> --refresh-only --json
yss workbench request --spec-id <实际登记返回的ID> --json
yss workbench respond --spec-id <实际ID> --question-id <原问题ID> --question-digest <当前问题摘要> --kind answer --answer '<用户实际答复>' --request-id <稳定请求ID> --json
```

刷新已登记主 Spec 的标题与来源索引时优先加 `--refresh-only`（未登记路径返回 `registered: false`，避免改名时误造重复 Spec）；日常查询与单机/团队客观进度推进详见默认技能 `yss-spec-progress` 与 [共用工作台指南](../../../../.template-spec/agents/workbench-progress.md)。

`register` 读取主 Spec 的一个 `<!-- yss-spec {JSON} -->` 元数据块，复用该项目和主文件的登记；附属材料放在 `resources`，不再各登记为独立 Spec。JSON 使用 `schemaVersion: 1`、`scope`、`contentStatus: "draft" | "ready"`、`resources` 和 `questions`。无状态时按草稿处理，不能由登记成功推导确认。资源含 `kind`（`supplement`/`prototype`/`interaction`/`other`）、`label`、`targetType`（`local`/`web`）、`target`（项目内相对路径或 HTTP(S) URL）；只填实际存在且可核对的材料。当前工作台无法锁定 web 资源版本，确认前须将相应资源项替换为已核验的项目内本地快照，使用 `targetType: "local"`；原链接可保留在正文来源中，仅作参考的链接标为 `usage: "reference"`，不参与确认。问题含 `id`、`title`、`kind`（`research`/`decision`）、`impact`、`recommendation`、`blocking`、`affectedScope`、`status`（`open`/`resolved`/`deferred`）、`resolution` 和可空的 `appliedDecisionId`。正文中的问题详情与该索引保持一致，未决与延期不得改成 resolved 来获得 ready。

正文链接相对所在文档，`resources.target` 相对项目根，两者不混用；只有实际构建后才把原型资源指向 `dist/index.html`。支持新命名识别的 CLI 只将同目录同 key、无自身元数据且被主文档明确本地引用的 `<key>-interaction.md`（kind=interaction）或 `<key>-design.md`（kind=supplement/other）归主；有效自身元数据始终代表独立 Spec，其他参考文件不因被引用而归并。旧 `spec.md + interaction.md` 的无元数据推断保留。新命名归并须核验实际程序行为，不能仅凭相同命令帮助或模板更新推断旧二进制支持；兼容性未核实时只显式登记主路径，说明附件发现/归并尚未验证。

`request` 只读取续办上下文。终端 `request --json` 用 `result.text` 读摘要，当前问题从 `result.questions` 读取，历史从 `result.history` 追溯。工作台页面的 `GET /api/specs/<specId>/request` 直接返回相应字段。新版同时读取 `adoptedScope`、`teamScopeMatched`、`progress` 和 `effectiveStatus`。有团队轮但采用范围尚未匹配或团队离线时，只按已核实的团队受理范围续办。旧版字段缺失时，用 `team show` 另核对轮次、采用版本、阻塞与下一步。

按每项的 `question.id` 找原问题，`digest` 对应当前摘要，`response.id` 标识该项的答复。核对待回写、已回写、待复查或待答状态。页面复制的有效答复只覆盖所选内容。获授权使用 `respond --json` 保存后，从 `result.responseId` 取真实答复 ID。工作台内 Pi 使用 `ask_spec_question` 时从该工具的答复文本取得真实 ID。多行或含引号的答复使用宿主结构化参数或安全传参。

已发布的 CLI 3.14.0（`74f3f5c`）把最近答复放在同一个问题数组，即使它已经失效。逐项核对同一 Spec 和问题的身份、`response.questionDigest` 与当前 `digest`、`state` 及实际适用范围。`open` 保留未决，`needsReview` 和 `overdue` 只供复查。即使是 `pendingWriteback`，也要核对延期的排除范围、日期和条件。问题变更、范围不符、被替换、已到期或已触发复查的记录只作历史。原数组无法还原的历史注明未知。回写前对照原问题的 `appliedDecisionId`、状态、`resolution` 和实际 FR/AC。已采纳且条款一致时直接引用，即使再次续办也跳过该次写入。建议、原型模拟和未保存的编辑均不能作为用户决定。

延期使用 `respond --kind defer`，按实际帮助传 `--reason`、`--impact`、`--excluded-scope`，并提供 `--review-at YYYY-MM-DD` 和当地 `--review-utc-offset-minutes`（中国为 `480`），或提供 `--review-when` 条件。按该安排保存的 `reviewUtcOffsetMinutes` 计算当地日期，到 `reviewAt` 当天及以后即待复查，包括旧版仍列为 `pendingWriteback` 的延期。旧记录有复查日期而无法核实保存时区时，保留原文并列为待复查。对 `reviewWhen` 查证实际触发事实，尚未核实时保留原条件并说明待核实。若已触发，按授权在原问题的 `impact` 补充事实和依据，将问题重开为 `open`。已采纳延期的原 `appliedDecisionId` 保留供追溯。续期需要当前版本的新安排与真实保存 ID。

有效延期只回写安排。保留 `reason`、`impact`、`excludedScope` 和原复查日期及时区或条件，在原问题写入 `status: "deferred"`、说明延期依据的非空 `resolution`，并以 `appliedDecisionId` 引用本次真实延期答复 ID。三项缺一仍待回写。再次登记后核对主 Spec、资源、问题及内容状态，再报告实际结果。

登记失败不等于内容丢失：保留已保存产物，明确失败步骤、主文件位置和具体错误；修复路径、元数据或 CLI 能力后重试同一主文件，不另建重复 Spec。不支持新接口时仍交付可读文件和查看方式，明确工作台尚未登记或更新；不能称登记、回写关联或确认已完成。

## 按决定采用本轮变化

先读 `request` 和[本轮决定与受理](../../../../.template-spec/agents/workbench-progress.md#本轮决定与受理)。当前工程、登记、采用版和团队轮须对应。普通 Agent 复用原会话与 CLI，工作台沿用现有 DSH 原生会话。核实 `yss workbench spec-change --help` 和运行中服务能力后再使用以下接口。旧版不支持时保留原采用依据及待同步差异，不能把整稿确认当作局部采用。

1. `yss workbench spec-change status --spec-id "$YSS_SPEC_ID" --json` 只读返回当前上下文。以 `accepted` 为采用范围，用 `sourcePath`、`clauses` 和原文定位变化。核对 `latest` 是否为本人的同一次操作，已采用且仍一致的条目直接沿用。先看真实答复关联，涉及元数据或问题处置时走原答复入口。
2. 有明确决定与文件写权时，普通会话可直接执行 `yss workbench spec-change apply --spec-id "$YSS_SPEC_ID" --json`。从标准输入传一次 JSON，不要求用户手工维护文件。用稳定的 `operationId`、可追溯到真实指令的 `decisionId` 和上一步原值 `baseDigest`、`sourceDigest`、`checkoutDigest`。首次采用时保留返回的空基线。已有工作台答复用真实 ID，普通会话的指令出处不能冒充工作台答复。
3. `groups` 每组用独立 `id`，`clauses` 列明本次采用的原 FR、AC 编号，单个编号只出现一次。每条 `edits` 用项目相对 `path`、能唯一定位的原片段 `before` 和替换内容 `after`。删除须写 `reason`。只采用已写好的条款时无需重写。明确获准移除保障后才在 `exclude` 填原编号 `id` 和排除理由 `reason`。用 `materials` 明列本组已核实的关联材料 `path`，原型按实际页面源码填写 `inputs`，保留共用依赖。仅采用部分时不能因省略材料清单而带入未认可的材料。
   - 新答复仍由 `respond` 登记。将已有且仍适用的真实答复放入对应的 `groups[].answers`，例如 `[{"questionId":"OQ-01","responseId":"真实答复ID"}]`，随该范围一起回写。正文一致时只补缺少的关联。
   - 自动隔离构建仅支持已关联的本地 Vite 原型，产物须为单一 `prototypes/<项目>/dist/index.html`。多产物原型沿用已授权的工程构建方式，核验实际产物和依赖后再采用。
4. DSH 通过原有入口一次预览全部差异。CLI 预览为相同输入的 `spec-change preview`，只供核对。遵循宿主的文件确认机制，由 YSS 按预览授权写入。预览失效、来源不明或并发改到同一条款时，保留两份依据，只核对冲突处。
5. 回读每组的 `state`、`files`、`impact`、采用版本和缺口。已写文件、整组采用、团队受理分别核实。即使 `completed` 为真，`team: "notSubmitted"` 仍表示尚未上送团队。结果不明先用 `spec-change status --spec-id "$YSS_SPEC_ID" --operation-id "$OP" --json` 取原回执。解决原阻塞后，对同一 `apply` 入口传 `{"operationId":"原操作ID","resume":true}` 只补缺口，不换号重放成功部分，不覆盖后续编辑。

## 记录已取得的内容确认

跨会话接续时，按原始答复核对用户实际采用的范围与材料版本，保留答复出处。业务取舍已答复时，核对其覆盖范围；整稿确认沿用用户针对当前采用材料给出的明确决定。

使用 `spec-status` 回读 `result.content` 的 `scope`、`artifactDigest`、`canConfirm` 和已有的 `confirmedVersion`。若已确认的摘要和范围匹配，直接沿用。仅当用户决定覆盖当前全部材料、验收与适用交互，且 CLI 提供 `confirm-content` 时，才可记录该整稿决定，再回读确认版本。

```sh
yss workbench confirm-content --spec-id "<实际ID>" --scope "<用户已确认的完整内容范围>" \
  --artifact-digest "<用户采用版本的产物摘要>" --request-id "<本次写入的稳定请求ID>" \
  --expected-revision "<当前工作台修订号>" --json
```

确认或答复后若需导出有效账本或重试挂起落盘，按用户授权执行 `yss workbench ledger-export --spec-id "<实际ID>" --request-id "<稳定ID>" --json` 或 `yss workbench ledger-retry --spec-id "<实际ID>" --json`（仅写 `.yss/spec-ledger/`，不执行 `git add/commit/push`）。

旧版通过同一工作台的规格页面记录采用版本。生命周期验收和交付按各自目标与证据上报。用户确认的版本与当前材料不一致时，先核对实际变化和原决定的适用范围。

## 改名已登记的主规格文件

`key` 不是工作台 Spec ID。明确要求改名已登记文件时，先沿用原数据目录核实 specId 与新路径是否被启用或停用记录占用；安全改名并同步正文相对链接、项目相对 resources、个人资源及受影响原型入口，再通过原 Spec 的“主规格相对路径”编辑保存，最后登记新路径并核对返回仍为原 ID。不能先登记新路径制造第二条记录，停用也不会释放占用。保持原问题、答复和历史；路径也参与产物摘要，纯改名后仍需重新核对确认，不改写旧确认。文件与工作台修改不是跨目录事务，失败时修复同一记录并说明当前路径，不创建补偿 Spec，也不覆盖并发改动。
