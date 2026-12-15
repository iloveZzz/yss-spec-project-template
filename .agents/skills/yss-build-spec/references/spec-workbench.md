# 工作台登记、续办与已登记改名

使用工作台登记、写入或核对 `<!-- yss-spec {JSON} -->` 元数据、读取续办上下文（`request`）、回写答复或延期（`respond`），或改名已登记主规格文件时读取本文。普通不涉及工作台的起草、审查或只读询问无需加载。

## 工作台登记与续办

仅获委托修订指定原型时，规格流程的写入范围限于该原型，已有工作台登记可作为查阅依据。工作台登记或进展回写有另行有效授权时，按该授权的范围接续。

阶段进度、验收和交付结果按项目根的[共用工作台指南](../../../../.template-spec/agents/workbench-progress.md)读回。生成或更新产物后登记同一主文件，核对摘要和进度。交接或换会话接手时，用[规格交接与续办核对](spec-handoff.md#交接提示)携带实际采用版本、原验收和仍待处理的事项。本轮改变其他 Spec 采用的共用材料时，按[关联 Spec 收尾](../../../../.template-spec/agents/workbench-progress.md#关联-spec-收尾)核实采用范围和原验收。

在获授权的工作台操作中，当前 CLI 支持登记时，在主 Spec 或关联材料保存/更新后自动登记同一主 Spec，无需再次确认；用户明确不使用工作台时遵从该选择。先查看 `yss version`、`yss workbench --help` 和对应子命令帮助；以下接口只适用于帮助实际列出它们的 CLI，模板更新不会使旧版获得新命令：

先从当前会话启动信息、已有续办文本等核实工作台数据目录。使用自定义目录时，以下所有命令统一使用 `yss workbench --data-dir <已核实的绝对路径> ...`；只有确认使用默认目录时才省略。已有目录不可改用默认目录重新登记，可查事实自行核实，不要求用户重复提供。

轻量 CLI 的在线命令只复用 YSS Desktop 服务。`NOT_READY` 时保留本地 Spec 与待同步项，提示启动桌面并核对数据目录，继续不依赖工作台的已授权工作。快速查看可用 `yss workbench local-scan --root <项目绝对路径> --json`，注明未核对登记态和待落盘账本。非阻断 Hook 保留 `--if-running` 兼容旧版。请求结果不明时先核对原请求及实际版本，不换库或重复提交。

```sh
yss workbench register --root <项目绝对路径> --source <主Spec的项目相对路径> --json
yss workbench --if-running register --root <项目绝对路径> --source <主Spec的项目相对路径> --refresh-only --json
yss workbench request --spec-id <实际登记返回的ID> --json
yss workbench respond --spec-id <实际ID> --question-id <原问题ID> --question-digest <当前问题摘要> --kind answer --answer '<用户实际答复>' --request-id <稳定请求ID> --json
```

刷新已登记主 Spec 的标题与来源索引时优先加 `--refresh-only`（未登记路径返回 `registered: false`，避免改名时误造重复 Spec）；日常查询与单机/团队客观进度推进详见默认技能 `yss-spec-progress` 与 [共用工作台指南](../../../../.template-spec/agents/workbench-progress.md)。

`register` 读取主 Spec 的一个 `<!-- yss-spec {JSON} -->` 元数据块，复用该项目和主文件的登记；附属材料放在 `resources`，不再各登记为独立 Spec。JSON 使用 `schemaVersion: 1`、`scope`、`contentStatus: "draft" | "ready"`、`resources` 和 `questions`。无状态时按草稿处理，不能由登记成功推导确认。资源含 `kind`（`supplement`/`prototype`/`interaction`/`other`）、`label`、`targetType`（`local`/`web`）、`target`（项目内相对路径或 HTTP(S) URL）；只填实际存在且可核对的材料。当前工作台无法锁定 web 资源版本，确认前须将相应资源项替换为已核验的项目内本地快照，使用 `targetType: "local"`；原链接可保留在正文来源中，同时保留 web 资源项仍会阻塞确认。问题含 `id`、`title`、`kind`（`research`/`decision`）、`impact`、`recommendation`、`blocking`、`affectedScope`、`status`（`open`/`resolved`/`deferred`）、`resolution` 和可空的 `appliedDecisionId`。正文中的问题详情与该索引保持一致，未决与延期不得改成 resolved 来获得 ready。

正文链接相对所在文档，`resources.target` 相对项目根，两者不混用；只有实际构建后才把原型资源指向 `dist/index.html`。支持新命名识别的 CLI 只将同目录同 key、无自身元数据且被主文档明确本地引用的 `<key>-interaction.md`（kind=interaction）或 `<key>-design.md`（kind=supplement/other）归主；有效自身元数据始终代表独立 Spec，其他参考文件不因被引用而归并。旧 `spec.md + interaction.md` 的无元数据推断保留。新命名归并须核验实际程序行为，不能仅凭相同命令帮助或模板更新推断旧二进制支持；兼容性未核实时只显式登记主路径，说明附件发现/归并尚未验证。

`request` 只读取续办上下文。终端 `request --json` 从 `result.text` 取文本，`respond --json` 保存成功后从 `result.responseId` 取真实答复 ID。工作台页面的 `GET /api/specs/<specId>/request` 在响应对象的 `text` 返回全文。工作台内 Pi 接收续办文本，使用 `ask_spec_question` 时从该工具的答复文本取得真实 ID。多行或含引号的答复使用宿主结构化参数或安全传参。

读取全文先定位当前问题数组。用每项的 `question.id` 找原问题，`digest` 对应当前摘要，`response.id` 标识该项的答复。分列历史原文的格式在当前数组内仅保留有效 `response`，并标明待回写、已回写、待复查或待答用途。历史区保留原文、原 ID 和复查原因，供追溯。页面复制的有效答复只覆盖所选内容。

已发布的 CLI 3.14.0（`74f3f5c`）把最近答复放在同一个问题数组，即使它已经失效。逐项核对同一 Spec 和问题的身份、`response.questionDigest` 与当前 `digest`、`state` 及实际适用范围。`open` 保留未决，`needsReview` 和 `overdue` 只供复查。即使是 `pendingWriteback`，也要核对延期的排除范围、日期和条件。问题变更、范围不符、被替换、已到期或已触发复查的记录只作历史。原数组无法还原的历史注明未知。回写前对照原问题的 `appliedDecisionId`、状态、`resolution` 和实际 FR/AC。已采纳且条款一致时直接引用，即使再次续办也跳过该次写入。建议、原型模拟和未保存的编辑均不能作为用户决定。

延期使用 `respond --kind defer`，按实际帮助传 `--reason`、`--impact`、`--excluded-scope`，并提供 `--review-at YYYY-MM-DD` 和当地 `--review-utc-offset-minutes`（中国为 `480`），或提供 `--review-when` 条件。按该安排保存的 `reviewUtcOffsetMinutes` 计算当地日期，到 `reviewAt` 当天及以后即待复查，包括旧版仍列为 `pendingWriteback` 的延期。旧记录有复查日期而无法核实保存时区时，保留原文并列为待复查。对 `reviewWhen` 查证实际触发事实，尚未核实时保留原条件并说明待核实。若已触发，按授权在原问题的 `impact` 补充事实和依据，将问题重开为 `open`。已采纳延期的原 `appliedDecisionId` 保留供追溯。续期需要当前版本的新安排与真实保存 ID。

有效延期只回写安排。保留 `reason`、`impact`、`excludedScope` 和原复查日期及时区或条件，在原问题写入 `status: "deferred"`、说明延期依据的非空 `resolution`，并以 `appliedDecisionId` 引用本次真实延期答复 ID。三项缺一仍待回写。再次登记后核对主 Spec、资源、问题及内容状态，再报告实际结果。

登记失败不等于内容丢失：保留已保存产物，明确失败步骤、主文件位置和具体错误；修复路径、元数据或 CLI 能力后重试同一主文件，不另建重复 Spec。不支持新接口时仍交付可读文件和查看方式，明确工作台尚未登记或更新；不能称登记、回写关联或确认已完成。

## 记录已取得的内容确认

跨会话接续时，按原始答复核对用户实际采用的范围与材料版本，保留答复出处。业务取舍已答复时，核对其覆盖范围；整稿确认沿用用户针对当前采用材料给出的明确决定。

使用 `spec-status` 回读 `result.content` 的 `scope`、`artifactDigest`、`canConfirm` 和已有的 `confirmedVersion`。若已确认的摘要和范围匹配，直接沿用。CLI 提供 `confirm-content` 时，可记录该真实决定，再回读确认版本。

```sh
yss workbench confirm-content --spec-id "<实际ID>" --scope "<用户已确认的完整内容范围>" \
  --artifact-digest "<用户采用版本的产物摘要>" --request-id "<本次写入的稳定请求ID>" \
  --expected-revision "<当前工作台修订号>" --json
```

确认或答复后若需导出有效账本或重试挂起落盘，按用户授权执行 `yss workbench ledger-export --spec-id "<实际ID>" --request-id "<稳定ID>" --json` 或 `yss workbench ledger-retry --spec-id "<实际ID>" --json`（仅写 `.yss/spec-ledger/`，不执行 `git add/commit/push`）。

旧版通过同一工作台的规格页面记录采用版本。生命周期验收和交付按各自目标与证据上报。用户确认的版本与当前材料不一致时，先核对实际变化和原决定的适用范围。

## 改名已登记的主规格文件

`key` 不是工作台 Spec ID。明确要求改名已登记文件时，先沿用原数据目录核实 specId 与新路径是否被启用或停用记录占用；安全改名并同步正文相对链接、项目相对 resources、个人资源及受影响原型入口，再通过原 Spec 的“主规格相对路径”编辑保存，最后登记新路径并核对返回仍为原 ID。不能先登记新路径制造第二条记录，停用也不会释放占用。保持原问题、答复和历史；路径也参与产物摘要，纯改名后仍需重新核对确认，不改写旧确认。文件与工作台修改不是跨目录事务，失败时修复同一记录并说明当前路径，不创建补偿 Spec，也不覆盖并发改动。
